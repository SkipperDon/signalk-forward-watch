# signalk-forward-watch Roadmap

---

## Released

### v0.2.7 — 2026-12-12
- **Inference watchdog** — fires `notifications.forwardwatch.watchdog` alarm when no inference frames for `detection_interval × 3`s; auto-restarts ONNX worker on stall
- **headingTrue unit fix** — `navigation.headingTrue` converted from radians to degrees before target positioning (targets were placed in the wrong direction at all headings except near-zero)
- Expanded detection classes: docks and people added
- Test suite: 29/29 passing (`test/watchdog.test.js`, `test/gps-calculator.test.js`)

### v0.2.6 — 2026-10-30
- **Camera bearing offset** — `camera_bearing_offset` config option; set the direction the camera faces (0=bow, 90=starboard, 180=stern, 270=port); detections plotted correctly for any camera mounting position

### v0.2.5 — 2026-10-07
- **AlertTracker** — stateful alarm logic; alarm after 3 consecutive detections or immediately when target ≤ 75 m; clears after 2 unseen frames; no alarms while vessel is stopped (< `stopped_speed_kn`)
- Fixed BUG-235: false alarms while moored
- Fixed BUG-244: alarm state never cleared

### v0.2.4 — 2026-09-10
- ONNX model bundled with package (no separate download on first install)
- Existence guard on model path — clean failure if model missing

### v0.2.3 — 2026-04-21
- Fixed geodesy ESM/CJS incompatibility — replaced with inline Vincenty haversine; all detections were silently dropped on Node 22+

### v0.2.0 — 2026-03-11
- ONNX inference moved to Node.js Worker thread — Signal K main event loop no longer blocked during inference (~470 MB model loaded once in worker heap)

### v0.1.1 — 2026-02-28
- Hotfix: `detection_interval` schema `maximum: 30` prevented users from raising the interval as a workaround for event loop blocking

### v0.1.0 — 2026-02-20
- Initial release — YOLOv8n + EfficientNet-483 ONNX pipeline; 6 marine classes; ONVIF auto-discovery; Signal K notifications; OpenCPN integration via fake AIS vessels

---

## v0.3.0 — Planned

### Goal
Replace fake AIS vessel targets with proper Signal K sensor target contexts, enabling correct integration with collision tooling and target fusion.

### Changes

**Signal K sensor targets (`targets.camera:<id>`)**
- Each tracked detection published as `targets.camera:<id>` with stable per-object ID across frames
- Per-object tracker (IoU overlap or bearing+class match across the detection interval)
- Fake AIS vessel output kept as an optional mode for OpenCPN and MFDs over NMEA 0183
- When `signalk-collision-alerts` announces `collisionAlerts = { evaluatesTargets: true }`, Forward Watch alarms stand down — no duplicate alerts
- Contributes bearing-only range data to Signal K RFC signalk-server#3127

**Why this matters**
- Currently two objects of the same class share one vessel context — only the last-processed detection is shown
- `signalk-target-fusion` can incorrectly link a radar target to a fake FW vessel as a real AIS ship
- Skipper hears two alarms (FW notification + collision-alerts) for the same object

**Contributor**
- @dirkwa has proposed this direction (Issue #7) and offered to help with a PR once tracker design is agreed

---

## Hardware notes

- Tested on Raspberry Pi 4B and Pi 5 (bare-metal, Signal K as systemd service)
- Pi 5 + Hailo-8L AI HAT+: driver stack in progress; Hailo cannot accelerate the ONNX worker directly but model conversion path under investigation
- Thermal / FLIR cameras: model trained on RGB; grayscale or pseudo-colour may produce detections at reduced confidence — annotated thermal frames welcome as training data
