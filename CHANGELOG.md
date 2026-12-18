# Changelog — signalk-forward-watch

All notable changes to this project will be documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [0.3.0] — 2026-12-18

### Added

**Sensor targets (`targets.camera:*`)** — each object the camera follows is published as its own Signal K context, in the server's sensor targets convention, so plotters, target fusion and collision alarm plugins see one target per object instead of one fake vessel per class. A tracker matches detections across frames by true bearing, class and box size; an object is published after two frames and set to `null` after three missed ones. Stationary classes carry speed 0.

**Faster frames while something is in view** — the new *Detection interval while something is in view* (default 2 s) replaces the detection interval while an object is followed.

### Changed

- **Breaking**: `opencpn_enabled` now defaults to `false` and controls the "Also show detections as fake AIS vessels" option only. Upgrading from v0.2.x: enable this option in plugin settings to restore OpenCPN/NMEA 0183 output.
- While `signalk-collision-alerts` runs, Forward Watch's own alarms for the stationary classes stand down (except the immediate alarm), so one object raises one alarm.

### Thanks

Huge thanks to [@dirkwa](https://github.com/dirkwa) for designing and implementing the entire sensor-targets + tracker architecture (PR #9, Issue #7). This release is his work.

---

## [0.2.9] — 2026-12-18

### Fixed

**dock and person classes never reported (detector-worker.js, opencpn-output.js)**

The v3.0 model (shipped in v0.2.8) outputs 8 classes, but `CLASS_NAMES` in `detector-worker.js` only listed the original 6. `parseOutput` used `CLASS_NAMES.length` as its loop bound, so class 6 (dock) and class 7 (person) scores were never evaluated — a person in frame would never produce a detection regardless of confidence. `CLASS_MMSI` and `CLASS_LABEL` in `opencpn-output.js` also lacked entries for the two new classes, so any detection that did reach the output layer was silently dropped on the fake-AIS path.

Fix: `CLASS_NAMES` extended to all 8 classes; `CLASS_MMSI` and `CLASS_LABEL` updated with `dock` / `FW-DOCK` (MMSI 800000007) and `person` / `FW-PERSON` (MMSI 800000008). No model change — this restores output that the model was already producing.

---

## [0.2.8] — 2026-12-17

### Changed

**v3.0 detection model — 8-class YOLOv8n trained on 97,897 images**

Replaces the single-class (ship-only) v2.x model with a full 8-class model trained on 97,897 images and 243,756 annotations from 11 open-licence sources (CC BY 4.0 / GPL 3).

Classes: ship, boat, debris, buoy, kayak, log, dock, person

Training results (100 epochs, RTX 3060 Ti):
- mAP50: 0.733
- mAP50-95: 0.445

Known gaps in this release: log and dock recall is low due to limited training samples for those classes. Person recall is approximately 42% — detections are reported but false negatives are possible. Targeted data collection planned for v3.1.

Model file: `models/forward-watch.onnx` (12 MB, YOLOv8n ONNX, imgsz=640)

---

## [0.2.7] — 2026-12-12

### Added

**Inference watchdog (BUG-328)**

The ONNX inference pipeline can stall silently if the worker thread hangs or the camera RTSP stream drops unexpectedly. Previously, the plugin would stop producing detections with no indication to the skipper.

The watchdog fires `notifications.forwardwatch.watchdog` (state: alarm, visual + sound) when no inference frames are received for `detection_interval × 3` seconds. It clears automatically when inference resumes.

New files and changes:
- `plugin/watchdog.js` — pure `shouldFire(lastFrameAt, startedAt, now, thresholdMs)` function; testable without a Signal K instance
- `plugin/detector.js` — `detectWithTimeout()` — `Promise.race` between the inference call and a configurable timeout; on timeout, terminates and restarts the ONNX worker automatically; `clearTimeout` on normal completion prevents spurious restarts
- `index.js` — tracks `lastFrameAt` per detection cycle; watchdog runs on the same interval as detection and clears the notification when frames resume

**Expanded detection classes**

Docks and people added to the detection class list alongside ship, boat, debris, buoy, kayak, and log.

### Fixed

**headingTrue unit conversion**

Signal K stores `navigation.headingTrue` in radians (Signal K specification: all angular values are in radians). `GpsCalculator.calculate()` is documented and coded to expect degrees. The result was that at any heading other than near-zero, virtual targets were placed in completely the wrong position.

| Actual heading | SK value (rad) | Passed as degrees (bug) | Positional error |
|---|---|---|---|
| North (0°) | 0 | 0° | 0° — coincidentally correct |
| East (90°) | 1.571 | 1.57° | 88.4° off |
| South (180°) | 3.142 | 3.14° | 176.9° off — targets placed nearly opposite |
| West (270°) | 4.712 | 4.71° | 265.3° off |

Fix applied in `index.js`: `(app.getSelfPath('navigation.headingTrue.value') || 0) * (180 / Math.PI)`.

Reported by @macjl (PR #5). SOG (`navigation.speedOverGround`, used for stopped-vessel suppression) was verified correct — `alert-state.js` already converts m/s → knots before threshold comparison.

### Tests

- `test/watchdog.test.js` (new) — 5 cases: `shouldFire()` threshold logic with and without a prior frame, `detectWithTimeout()` stall timeout and empty-array return
- `test/gps-calculator.test.js` (new) — 8 cases: cardinal headings (N/E/S/W), radians-as-degrees bug reproduced and fixed case, `camera_bearing_offset` (stern camera reversal), GPS-unavailable null return, distance clamping for large bounding boxes
- Full suite: **29 pass / 0 fail / 3 skip**

### Pull requests reviewed

- **PR #5** — headingTrue unit conversion (macjl) — accepted; fix applied and tested above
- **PR #4** — multiple AIS targets per class (macjl) — declined; the `targets.camera:<id>` per-object tracker planned for v0.3.0 addresses this more completely than expanding the fake MMSI range
- **PR #3** — managed FFmpeg container grabber (macjl) — declined; targets containerised Signal K deployments; Forward Watch runs on bare-metal Pi with Signal K as a systemd service

### Lab deployment

Deployed to lab Pi 192.168.1.237 at `/home/d3kos/.signalk/node_modules/signalk-forward-watch/` on 2026-12-12. Signal K restarted; version confirmed `0.2.7`.

---

## [0.2.6] — 2026-10-30

### Added
- **Camera bearing offset** (`camera_bearing_offset`) config option — set the direction the camera faces relative to the bow. `0` = bow (default, existing behaviour unchanged), `180` = stern, `90` = starboard, `270` = port. Detections are plotted in the correct direction on the chart for any camera mounting position.

---

## [0.2.5] — 2026-10-07

### Added
- **AlertTracker** (`plugin/alert-state.js`) — stateful alarm logic replaces single-frame decisions.
  - Alarm raises after 3 consecutive detection cycles (debounce).
  - Immediate alarm when estimated target distance ≤ 75 m (life-safety override).
  - Alarm clears after 2 consecutive cycles with no detection.
  - No alarms raised while vessel is stopped (speed < `stopped_speed_kn`, default 1.0 kn) — detections still published.
  - Detection interval configurable via plugin settings; default 5 s, minimum 2 s.
- Regression test suite covering all AlertTracker state transitions (16/16 passing).

### Fixed
- **BUG-235** — False alarms while moored; stopped suppression prevents raise-and-clear on every check.
- **BUG-244** — Alarm state never cleared; `alert-state.js` emits `state: normal` after target is lost.

### Validated
- Sea trial replay (S230 frames, 481 frames, lab replay): moored false alarms 97 → 0; both commercial ships correctly detected; 3 likely false positives remain (lighthouse, dock at 1.4 kn — expected at threshold).

---

## [0.2.4] — 2026-09-10

### Added
- ONNX model bundled with package (no separate download required on first install).
- Existence guard on model path — plugin fails cleanly if model is missing rather than crashing Signal K.

### Changed
- `files` array pinned in `package.json` — only plugin source, model, and README published to npm.
- README updated with v0.2.4 install and configuration instructions.

---

## [0.2.3] — 2026-04-21

### Fixed
- **Geodesy ESM/CJS incompatibility** — `geodesy` v2 uses `"type":"module"`; `require()` on Node 22+ returns a namespace object (silent failure, all detections dropped). Replaced with inline Vincenty spherical haversine in `gps-calculator.js`. `geodesy` dependency removed.
- `.npmignore` hardened — internal docs (`*.txt`, `ROADMAP.md`, `.aao-backups/`) excluded from published package.

---

## [0.2.2] — unpublished

Version number retired; cannot be republished to npm.

---

## [0.2.1] — 2026-03-12

### Fixed
- Signal K version requirement corrected in schema.
- Detection interval default corrected in README.

---

## [0.2.0] — 2026-03-11

### Changed
- **onnxruntime moved to Node.js Worker thread** (`detector-worker.js`). Previously, onnxruntime loaded ~470 MB into Signal K's main heap at `require()` time — even when the plugin was disabled. Worker thread isolates inference; Signal K heap is unaffected regardless of plugin state.

---

## [0.1.1] — 2026-02-28

### Fixed
- Detection interval schema correction.
- Signal K version requirement updated.

---

## [0.1.0] — 2026-02-20

### Added
- Initial release — YOLOv8n + EfficientNet-483 ONNX inference pipeline.
- Signal K plugin integration; detections published as fake vessel targets.
- OpenCPN integration via Signal K.
