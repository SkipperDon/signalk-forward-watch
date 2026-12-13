# signalk-forward-watch — Open Items

Tracked issues, PRs, and known bugs requiring action. Updated 2026-12-12.

---

## Immediate — before next npm publish

### BUG: headingTrue passed in radians, GpsCalculator expects degrees (PR #5)
**Status:** PR open from macjl — fix confirmed correct, test missing  
**Root cause:** `app.getSelfPath('navigation.headingTrue.value')` returns radians (Signal K specification — all angular values in radians). `GpsCalculator.calculate()` is documented and coded to expect degrees. The result is that targets are placed in completely the wrong direction for any heading other than near 0°.

| Actual heading | SK value (rad) | Passed as degrees | Positional error |
|---|---|---|---|
| North (0°) | 0 | 0° | 0° |
| East (90°) | 1.5708 | 1.57° | 88.4° off |
| South (180°) | 3.1416 | 3.14° | 176.9° off |
| West (270°) | 4.7124 | 4.71° | 265.3° off |

**Fix (from PR #5):** Multiply `navigation.headingTrue.value` by `180 / Math.PI` before passing to `gpsCalc.calculate()` in `index.js:245`.  
**Before merging:** Add a unit test proving the conversion — PR validation was `node --check` (syntax only), not functional.  
**File:** `index.js:245`

---

### MISSING: CHANGELOG.md has no v0.2.7 entry
**Status:** Version bumped to 0.2.7 (commit `4437efc`), tgz packed — no changelog entry written.  
**What v0.2.7 adds (BUG-328 watchdog):**
- `plugin/watchdog.js` — pure `shouldFire()` (testable, no SK dependency)
- `plugin/detector.js` — `detectWithTimeout()` — Promise.race auto-restarts ONNX worker on stall
- `index.js` — tracks `lastFrameAt`; fires `notifications.forwardwatch.watchdog` alarm when no inference frames for `detection_interval × 3`s; clears on recovery
- `test/watchdog.test.js` — 5/5 passing
- Description updated to include docks and people  
**File:** `CHANGELOG.md`

---

### ~~VERIFY: SOG units — knots vs m/s mismatch risk~~ VERIFIED CLEAN 2026-12-12
`alert-state.js:6` defines `MS_TO_KNOTS = 1.94384`; line 58 converts: `sogKn = sogMs * MS_TO_KNOTS` before comparing against `this.stoppedKn`. No bug.

---

### PUBLISH BLOCKED: npm token expired 2026-11-09
**Status:** v0.2.7 is built and packed (`signalk-forward-watch-0.2.7.tgz`) but cannot be published.  
**Action (operator):** Renew Granular token at npmjs.com — scope to `signalk-forward-watch`, Read+Write, bypass 2FA. See CREDENTIAL_VAULT.md §11b.  
**Note:** Publishing access on npmjs.com must be set to "allow bypass tokens" (not "Require 2FA").

---

## Closed PRs — decisions recorded

### PR #5 — headingTrue radians fix (macjl) — ACCEPTED 2026-12-12
Fix applied to `index.js:245`. Test suite added (`test/gps-calculator.test.js`, 8 cases). Folded into v0.2.7 changelog (pre-publish). PR closed with thanks.

### PR #4 — Multiple AIS targets per class (macjl) — DECLINED 2026-12-12
Problem is real (two same-class detections share one vessel context, last write wins). Fix approach (expanding MMSI range with digit-encoded class markers) adds complexity to code that Issue #7 replaces. The `targets.camera:<id>` tracker in v0.3.0 solves this properly.

### PR #3 — Managed FFmpeg container grabber (macjl) — DECLINED 2026-12-12
Targets containerized SK deployments. FW runs on bare-metal Pi with SK as a systemd service — Docker/Podman not part of that stack. New `signalk-container` plugin dependency. No automated tests for 274-line addition.

---

## Architecture — v0.3.0

### PROPOSAL: Publish as targets.camera:* (Issue #7 from dirkwa)
**Status:** DESIGN LOCKED — dirkwa confirmed tracker algorithm 2026-12-13. PR offer accepted.

**Tracker algorithm (Dirk, 2026-12-13 — ACCEPTED):**
- Convert each detection to true bearing: `boatHeading + cameraOffset + frameAngle`
- Keep box height as range proxy (unchanged from current approach)
- Greedy match to existing tracks of same class: nearest predicted bearing within ~5° gate AND box-height ratio 0.5–2.0
- **New track:** requires 2 consecutive detections — single false positives never surface
- **Lost track:** coasts 2–3 missed frames, then drops and publishes null (per sensor-targets convention)
- **IDs:** monotonic counter, never reused while plugin runs → `targets.camera:<camera>-<n>`
- Crossing same-class boats may swap IDs — acceptable; fusion/collision alerts recover on next frames
- **Adaptive interval:** shorten to 1–2 s while tracks are active (makes all matching more reliable)

**Class split for bearing-only targets (Dirk, 2026-12-13 — ACCEPTED — key insight):**
- `debris`, `log`, `buoy`: publish position (rough range) + speed=0 → `signalk-collision-alerts` CAN evaluate (CPA from own motion is meaningful for stationary objects)
- `boat`, `kayak`, `ship`: publish position only, omit course+speed → collision-alerts skips these → FW's own alarm stays on for these classes
- Result: one alarm per object, no duplicates, no lost coverage

**Remaining design questions:**
- Interval reduction trigger: threshold for "something is in frame" (active track count ≥ 1?)
- Bearing accuracy data for SK RFC signalk-server#3127: collect from real-world deployments

**Next step:** Dirk to open PR for tracker + targets.camera output. Fake AIS kept as opt-in.

---

## Housekeeping

### ROADMAP.md is outdated
`ROADMAP.md` still shows v0.2.0 as "Planned" — the project is now at v0.2.7. Update it to reflect released versions and actual v0.3.0 plans (targets.camera proposal above).
