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
**Status:** Response drafted — awaiting Don's reply to issue  
**Summary:** Signal K now documents `targets.camera:<id>` as the proper context for camera sensor contacts. The current fake-AIS approach (vessels.urn:mrn:imo:mmsi:800000001–006) has three problems:
1. Two objects of the same class share one vessel context — position jumps between them
2. `signalk-target-fusion` may link a radar target to "FW-BOAT" as a real AIS ship
3. Double alarms: FW `notifications.forwardWatch.*` + `signalk-collision-alerts` both fire for the same object

**Proposed direction:**
- Publish each tracked detection as `targets.camera:<id>` with stable per-object ID across frames
- Keep fake AIS vessels as an opt-in for OpenCPN/MFD compatibility over NMEA 0183
- When `signalk-collision-alerts` announces `collisionAlerts = { evaluatesTargets: true }`, FW alarms stand down
- Bearing-only range (box-size estimate) is acknowledged rough — contribute real-world data to RFC SignalK/signalk-server#3127

**Key design question before implementation:** tracker strategy for stable per-object IDs (IoU overlap? bearing+class match across the 5s interval?)  
**Contributor:** dirkwa has offered to help with a PR once direction is agreed.

---

## Housekeeping

### ROADMAP.md is outdated
`ROADMAP.md` still shows v0.2.0 as "Planned" — the project is now at v0.2.7. Update it to reflect released versions and actual v0.3.0 plans (targets.camera proposal above).
