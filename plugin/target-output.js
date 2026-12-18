'use strict';

const PLUGIN_ID = 'signalk-forward-watch';

// Objects that barely move through the water. Published with speed 0, so
// collision alarm plugins can judge them from the boat's own motion; for the
// others the camera gives no usable course or speed.
const STATIONARY_CLASSES = new Set(['debris', 'buoy', 'log', 'dock', 'person']);

const LOST_VALUES = [
  { path: 'navigation.position', value: null },
  { path: 'navigation.courseOverGroundTrue', value: null },
  { path: 'navigation.speedOverGround', value: null }
];

/** The Signal K context of a track: one per object, never reused while the plugin runs. */
function targetContext(track) {
  return `targets.camera:forward-watch-${track.detection.class_name}-${track.id}`;
}

// Only detections with a bearing are tracked, and those always have a position.
function targetValues(detection) {
  return [
    { path: 'navigation.position', value: detection.position },
    ...(STATIONARY_CLASSES.has(detection.class_name)
      ? [{ path: 'navigation.speedOverGround', value: 0 }]
      : [])
  ];
}

/**
 * Publishes tracked detections as sensor targets (`targets.camera:*`), where
 * chart plotters, collision alarms and fusion plugins find them.
 */
class TargetOutput {
  constructor(app) {
    this.app = app;
  }

  send({ updated, lost }) {
    for (const track of updated) {
      this.publish(targetContext(track), targetValues(track.detection));
    }
    for (const track of lost) {
      this.publish(targetContext(track), LOST_VALUES);
    }
  }

  publish(context, values) {
    this.app.handleMessage(PLUGIN_ID, { context, updates: [{ values }] });
  }
}

module.exports = { TargetOutput, STATIONARY_CLASSES, targetContext };
