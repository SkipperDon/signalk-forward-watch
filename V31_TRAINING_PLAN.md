# signalk-forward-watch v3.1 — Training Plan

*Created: 2026-12-17 (S288)*
*Purpose: Document the data sources identified for the v3.1 model retrain, targeting the three known gaps in v3.0: log, swimmer/MOB, and debris.*

---

## v3.0 Known Gaps (from confusion matrix + Karl-Erik LaRS benchmark)

| Class | v3.0 Recall | Problem |
|---|---|---|
| log | ~0% | Only the original forward-watch-dataset as source — no new data found |
| dock | ~0% | jetty images only — not enough diversity |
| person / swimmer | ~42% | Person-on-deck covered; person-in-water (MOB) limited |
| debris | Moderate | Plastic litter covered; large floating debris thin |

---

## New Sources — Confirmed for v3.1

### Swimmers / MOB

| Dataset | Images | License | URL | Gap |
|---|---|---|---|---|
| OceanEye (by eren) | 9,900 | CC BY 4.0 | https://universe.roboflow.com/eren-9nnsb/oceaneye-wfxum | swimmer + boat + buoy + jetski + life_saving_appliances |
| Drowning Detection (by Jimmy) | 9,650 | CC BY 4.0 | https://universe.roboflow.com/jimmy-vqsks/drowning-detection-ik28a | Drowning / Swimming / Not Swimming — MOB scenario |

### Floating Logs / Driftwood

| Dataset | Images | License | URL | Gap |
|---|---|---|---|---|
| Instream driftwood Ob | TBD — check Roboflow | CC BY 4.0 | https://universe.roboflow.com/instreamdriftwoodob/instream-driftwood-ob | floating log in water |
| Riverbank driftwood Ob | TBD — check Roboflow | CC BY 4.0 | https://universe.roboflow.com/riverbank-and-coastal-driftwood/riverbank-driftwood-ob | riverbank + coastal driftwood |

### Debris / Floating Objects

| Dataset | Images | License | URL | Gap |
|---|---|---|---|---|
| 水面漂浮物数据集 (Water Surface Floating Objects) | TBD — check Roboflow | CC BY 4.0 | https://universe.roboflow.com/objectdetection-jdedj/-9uy6g | water surface floating objects |
| IWHR_AI_Lable_Floater_V1 | 3,000 | Verify on Figshare (Nature Scientific Data — expect CC BY 4.0) | https://doi.org/10.6084/m9.figshare.27376851.v1 | River/lake floating debris — plastic, foam, water plants, algae. 23,692 annotations. Research-grade (Nature Scientific Data 2025). Format: XML → needs YOLO TXT conversion before merge. |
| floating matters (by mbc320hsm) | TBD — check Roboflow | MIT | https://universe.roboflow.com/mbc320hsm/floating-matters-xbuvn | floating debris |
| floating wastes (by Bentens Workspace) | TBD — check Roboflow | CC BY 4.0 | https://universe.roboflow.com/bentens-workspace/floating-wastes-wbnzg | floating waste |

---

## Class Map Plan

| Source class | → v3.1 class |
|---|---|
| OceanEye: swimmer | → person |
| OceanEye: boat, jetski | → boat |
| OceanEye: buoy | → buoy |
| OceanEye: life_saving_appliances | → person (treat as MOB marker) |
| Drowning Detection: Drowning, Swimming | → person |
| Drowning Detection: Not Swimming | → discard |
| Instream / Riverbank driftwood | → log |
| 水面漂浮物 / floating matters / floating wastes | → debris |
| IWHR floater: all classes | → debris |

---

## Outstanding Actions Before Training

- [ ] Check image counts for: Instream driftwood, Riverbank driftwood, 水面漂浮物, floating matters, floating wastes (Roboflow dataset pages)
- [ ] Verify IWHR_AI_Lable_Floater_V1 license on Figshare (https://doi.org/10.6084/m9.figshare.27376851.v1)
- [ ] Download all Roboflow datasets (export as YOLOv8 format)
- [ ] Download IWHR dataset from Figshare + write XML→YOLO TXT converter
- [ ] Add new sources to `ml-merge/raw/` and update `merge_datasets.py` SOURCES list
- [ ] Re-run `START_TRAINING.bat` (100 epochs, RTX 3060 Ti)
- [ ] Evaluate against v3.0 baseline (mAP50=0.733) — target improvement on log + swimmer classes

---

## Log / Dock Gap — Custom Data Still Needed

Roboflow has no usable marine floating-log dataset beyond the two driftwood sources above. Dock images remain sparse.

**Custom collection plan (future):**
- Bow camera recording while motoring through areas with floating debris/logs → annotate log frames
- Marina/harbour footage → annotate dock/slip/pontoon structures
- Even 500 labelled frames per class would meaningfully improve recall

---

## Notes

- v3.0 combined license is GPL 3 (original forward-watch-dataset). All new sources are CC BY 4.0 or MIT — compatible. Combined dataset remains GPL 3.
- v3.1 plugin version: TBD (will be v0.2.9 patch if tracker not ready; v0.3.0 if Dirk's PR has landed — Issue #7)
- Dirk's tracker (bearing-gate + targets.camera): awaiting PR — no code submitted as of 2026-12-17

---

*Last updated: 2026-12-17 S288*
