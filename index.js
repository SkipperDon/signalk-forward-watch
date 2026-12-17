const { shouldFire } = require('./plugin/watchdog');
const path = require('path');
const fs = require('fs');
const CameraDiscovery = require('./plugin/camera-discovery');
const RtspGrabber = require('./plugin/rtsp-grabber');
const Detector = require('./plugin/detector');
const GpsCalculator = require('./plugin/gps-calculator');
const SignalkOutput = require('./plugin/signalk-output');
const OpenCPNOutput = require('./plugin/opencpn-output');
const CameraTracker = require('./plugin/camera-tracker');
const { TargetOutput, STATIONARY_CLASSES } = require('./plugin/target-output');
const CollisionAlertsWatch = require('./plugin/collision-alerts-watch');

const NO_CLASSES = new Set();

const MODEL_PATH = path.join(__dirname, 'models', 'forward-watch.onnx');

if (!fs.existsSync(MODEL_PATH)) {
  throw new Error(
    'signalk-forward-watch: bundled model missing at ' + MODEL_PATH +
    ' — reinstall the plugin. This build never downloads models.');
}

module.exports = function(app) {
  const plugin = {
    id: 'signalk-forward-watch',
    name: 'Forward Watch',
    description: 'AI-powered forward watch obstacle detection for Signal K',

    schema: {
      type: 'object',
      title: 'Forward Watch Configuration',
      properties: {
        camera_ip: {
          type: 'string',
          title: 'Camera IP Address'
        },
        camera_user: {
          type: 'string',
          title: 'Camera Username',
          default: 'admin'
        },
        camera_pass: {
          type: 'string',
          title: 'Camera Password',
          format: 'password'
        },
        rtsp_url: {
          type: 'string',
          title: 'RTSP URL — auto-filled or enter manually'
        },
        detection_interval: {
          type: 'number',
          title: 'Detection interval in seconds',
          default: 5,
          minimum: 2,
          maximum: 600
        },
        active_detection_interval: {
          type: 'number',
          title: 'Detection interval in seconds while something is in view',
          description: 'Shorter than the detection interval, so objects are followed reliably from frame to frame.',
          default: 2,
          minimum: 1,
          maximum: 600
        },
        alert_cooldown: {
          type: 'number',
          title: 'Seconds before re-alerting same target',
          default: 30
        },
        audio_alarm: {
          type: 'boolean',
          title: 'Enable audio alarm',
          default: false
        },
        confidence_threshold: {
          type: 'number',
          title: 'Minimum detection confidence 0-1',
          default: 0.4,
          minimum: 0,
          maximum: 1
        },
        camera_targets: {
          type: 'boolean',
          title: 'Publish detections as Signal K sensor targets',
          description: 'Each object in view becomes a targets.camera context that chart plotters, collision alarm and target fusion plugins read.',
          default: true
        },
        opencpn_enabled: {
          type: 'boolean',
          title: 'Also show detections as fake AIS vessels',
          description: 'For OpenCPN and chart plotters fed over NMEA 0183 that do not read Signal K sensor targets. One fake vessel per class.',
          default: false
        },
        stopped_speed_kn: {
          type: 'number',
          title: 'Stopped Vessel Speed Threshold (knots)',
          description: 'Vessel is considered stopped when SOG is below this value. Suppresses alerts when stopped.',
          default: 1.0,
          minimum: 0
        },
        persistence_checks: {
          type: 'integer',
          title: 'Persistence Checks',
          description: 'Number of consecutive detection frames required to raise an alert.',
          default: 3,
          minimum: 1
        },
        clear_checks: {
          type: 'integer',
          title: 'Clear Checks',
          description: 'Number of consecutive frames unseen required to clear an active alert.',
          default: 2,
          minimum: 1
        },
        immediate_alert_m: {
          type: 'number',
          title: 'Alert immediately when closer than (m)',
          description: 'Life-safety override: Objects within this distance raise alerts immediately, skipping persistence checks.',
          default: 75,
          minimum: 1
        },
        camera_bearing_offset: {
          type: 'number',
          title: 'Camera bearing offset (degrees)',
          description: 'Direction the camera faces relative to the bow. 0 = bow, 180 = stern, 90 = starboard, 270 = port. Detections are plotted in this direction on the chart.',
          default: 0,
          minimum: 0,
          maximum: 359
        }
      },
      required: ['camera_ip', 'camera_user', 'camera_pass']
    },

    start: async function(options) {
      app.debug('Starting Forward Watch plugin');

      this.discovery = new CameraDiscovery(app);
      this.grabber = new RtspGrabber(app);
      this.detector = new Detector(app, MODEL_PATH);
      this.gpsCalc = new GpsCalculator(app);
      
      // Pass alert tracker config to SignalkOutput
      this.skOutput = new SignalkOutput(app, {
        persistence_checks: options.persistence_checks ?? 3,
        clear_checks: options.clear_checks ?? 2,
        stopped_speed_kn: options.stopped_speed_kn ?? 1.0,
        immediate_alert_m: options.immediate_alert_m ?? 75,
        audio_alarm: options.audio_alarm
      });
      
      this.ocpnOutput = new OpenCPNOutput(app);
      this.tracker = new CameraTracker();
      this.targetOutput = new TargetOutput(app);
      this.collisionAlerts = new CollisionAlertsWatch();
      this.collisionAlerts.start(app);
      const cameraTargets = options.camera_targets !== false;

      // Load ONNX model
      await this.detector.init();
      app.debug('ONNX model loaded');

      // Resolve RTSP URL
      let rtspUrl = options.rtsp_url;
      if (!rtspUrl) {
        app.debug('No RTSP URL configured — running ONVIF discovery');
        const cameras = await this.discovery.scan();
        if (cameras.length > 0) {
          rtspUrl = cameras[0].rtsp_url;
          app.debug(`Discovered camera: ${rtspUrl}`);
        } else {
          rtspUrl = await this.discovery.buildRtspUrl(options.camera_ip, options.camera_user, options.camera_pass);
          app.debug(`Using fallback RTSP URL: ${rtspUrl}`);
        }
      }

      this.rtspUrl = rtspUrl;
      app.debug(`Starting detection loop every ${options.detection_interval}s`);

      // Track SOG from Signal K for alert suppression
      let currentSogMs = null;
      let unsubscribeSOG = null;

      const sogSubscription = {
        context: 'vessels.self',
        subscribe: [
          {
            path: 'navigation.speedOverGround',
            period: 1000
          }
        ]
      };

      if (app.subscriptionmanager) {
        const unsubs = [];
        app.subscriptionmanager.subscribe(
          sogSubscription,
          unsubs,
          (err) => {
            if (err) {
              app.debug(`SOG subscription error: ${err}`);
            }
          },
          (delta) => {
            if (!delta.updates) return;
            for (const update of delta.updates) {
              for (const val of update.values) {
                if (val.path === 'navigation.speedOverGround') {
                  currentSogMs = val.value;
                }
              }
            }
          }
        );
        if (unsubs.length > 0) {
          unsubscribeSOG = unsubs[0];
        }
      }

      this.startedAt = Date.now();
      this.lastFrameAt = null;
      this._watchdogFired = false;
      const watchdogThresholdMs = (options.detection_interval || 5) * 3 * 1000;
      this.watchdogInterval = setInterval(() => {
        if (shouldFire(this.lastFrameAt, this.startedAt, Date.now(), watchdogThresholdMs) && !this._watchdogFired) {
          this._watchdogFired = true;
          app.handleMessage('signalk-forward-watch', {
            updates: [{
              values: [{
                path: 'notifications.forwardwatch.watchdog',
                value: {
                  state: 'alarm',
                  method: ['visual', 'sound'],
                  message: 'Forward Watch: no inference frames — system may have stalled. Check camera and service.'
                }
              }]
            }]
          });
          app.debug('Watchdog fired — no inference frames');
        } else if (!shouldFire(this.lastFrameAt, this.startedAt, Date.now(), watchdogThresholdMs) && this._watchdogFired) {
          this._watchdogFired = false;
          app.handleMessage('signalk-forward-watch', {
            updates: [{
              values: [{
                path: 'notifications.forwardwatch.watchdog',
                value: {
                  state: 'nominal',
                  message: null
                }
              }]
            }]
          });
          app.debug('Watchdog cleared — inference frames resumed');
        }
      }, (options.detection_interval || 5) * 1000);
      const idleMs = (options.detection_interval || 5) * 1000;
      const activeMs = Math.min(idleMs, (options.active_detection_interval || 2) * 1000);

      // Identifies this start's loop, so a frame still in flight at stop() publishes nothing.
      const loop = {};
      this.loop = loop;

      const detectOnce = async () => {
        try {
          const framePath = await this.grabber.grabFrame(this.rtspUrl);
          if (!framePath) return;

          const detections = await this.detector.detectWithTimeout(framePath, options.confidence_threshold || 0.4, (options.detection_interval || 5) * 2 * 1000) || [];
          if (this.loop !== loop) return;

          // Get boat position from Signal K
          const boatLat = app.getSelfPath('navigation.position.value.latitude') || null;
          const boatLon = app.getSelfPath('navigation.position.value.longitude') || null;
          const boatHeading = (app.getSelfPath('navigation.headingTrue.value') || 0) * (180 / Math.PI);

          // Enrich detections with GPS position
          const enriched = detections.map(d => {
            const gps = this.gpsCalc.calculate(d, boatLat, boatLon, boatHeading, options.camera_bearing_offset || 0);
            return Object.assign({}, d, gps ? {
              position: { latitude: gps.lat, longitude: gps.lon },
              distance: gps.distance_m,
              bearing: gps.bearing_deg,
              quadrant: d.cx < 0.5 ? 'port' : 'starboard'
            } : {});
          });

          const tracks = this.tracker.update(enriched);
          if (cameraTargets) this.targetOutput.send(tracks);

          // signalk-collision-alerts judges the stationary targets from our own motion.
          const handedOverClasses = cameraTargets && this.collisionAlerts.running() ? STATIONARY_CLASSES : NO_CLASSES;

          // Send to Signal K with alert tracker state management and current SOG
          this.skOutput.sendDetections(enriched, currentSogMs, handedOverClasses);
          this.lastFrameAt = Date.now();

          if (options.opencpn_enabled === true) this.ocpnOutput.sendDetections(enriched);
        } catch (err) {
          app.debug('Detection loop error: ' + err.message);
        }
      };

      // Frames come faster while something is in view, so it is followed reliably.
      const scheduleNext = () => {
        this.timer = setTimeout(async () => {
          await detectOnce();
          if (this.loop === loop) scheduleNext();
        }, this.tracker.following() ? activeMs : idleMs);
      };
      scheduleNext();

      this.unsubscribeSOG = unsubscribeSOG;
    },

    stop: function() {
      app.debug('Stopping Forward Watch plugin');
      this.loop = null;
      if (this.timer) clearTimeout(this.timer);
      if (this.watchdogInterval) clearInterval(this.watchdogInterval);
      if (this.grabber) this.grabber.stop();
      if (this.detector) this.detector.terminate();
      if (this.skOutput) this.skOutput.reset();
      if (this.unsubscribeSOG) this.unsubscribeSOG();
      if (this.collisionAlerts) this.collisionAlerts.stop();
      if (this.tracker && this.targetOutput) {
        this.targetOutput.send({ updated: [], lost: this.tracker.reset() });
      }
    }
  };

  return plugin;
};
