# Forward-Watch Dataset Audit
*Compiled: 2026-12-14*
*Purpose: Document every dataset evaluated and used to build the community training set for signalk-forward-watch v3.0*

---

## Final Merged Dataset — COMPLETE ✅

| Stat | Value |
|---|---|
| **Total images** | 58,505 |
| **Total annotations** | ~175,000 |
| **Train / Val / Test** | 46,999 / 8,607 / 2,899 |
| **Classes** | 8 — ship, boat, debris, buoy, kayak, log, dock, person |
| **Combined license** | GPL 3 (most restrictive source governs) |
| **Output location** | `/home/boatiq/ml-merge/merged/` (WSL) · `Y:\backup of d3kos versions\forward-watch-training\ml-merge\merged\` (TEYKO2SERVER) |

**Why this dataset was built:** Karl-Erik Gustafsson benchmarked the existing forward-watch model against LaRS (ICCV 2023, 2,803 water-level frames) and found **0% buoy recall and 0% swimmer/person recall**. The original 21,719-image training set had no swimmer data and minimal buoy diversity. This merge adds 7 new sources specifically chosen to close those gaps.

---

## Sources Used ✅

### 1. forward-watch-complete (original)
| Field | Value |
|---|---|
| **Creator** | amirmo (Kaggle) |
| **Images** | 21,719 (with annotations) / 25,668 total (incl. background) |
| **Classes** | ship, boat, debris, buoy, kayak, log |
| **License** | GPL 3 |
| **Archive** | `Y:\backup of d3kos versions\forward-watch-complete.tar.gz` |
| **Status** | ⚠️ CORRUPT — `gzip: unexpected end of file` on Downloads copy. Skipped in merge. Original may be intact on TEYKO2SERVER. |
| **Notes** | Provenance suspect: `MVI_` prefix + `.rf.` Roboflow suffix = likely repackaged SeaShips video frames. Do not redistribute. |

### 2. Buoys and Boats v3 (clearwater)
| Field | Value |
|---|---|
| **Creator** | clearwater (Roboflow Universe) |
| **Images** | 7,783 |
| **Classes** | barge, beacon, boat, bridge, buoy, cruise, fishing_boat, merchant_ship, person, ship, yacht |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `bb` |
| **Class map** | barge→ship, beacon→buoy, boat→boat, bridge→discard, buoy→buoy, cruise→ship, fishing_boat→boat, merchant_ship→ship, person→person, ship→ship, yacht→boat |

### 3. swimmer--swimmer v2 (maritime-cumkb)
| Field | Value |
|---|---|
| **Creator** | maritime-cumkb (Roboflow Universe) |
| **Images** | 4,481 |
| **Classes** | human |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `sw` |
| **Class map** | human→person |
| **Notes** | Primary source for person/swimmer class. Closes 0% recall gap. |

### 4. Marine (no background) v1
| Field | Value |
|---|---|
| **Creator** | marine-object-detection (Roboflow Universe) |
| **Images** | 3,820 |
| **Classes** | boat, buoy, sinker, swimmer, trash |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `mnb` |
| **Class map** | boat→boat, buoy→buoy, sinker→debris, swimmer→person, trash→debris |
| **Notes** | Only source with `swimmer` labeled in open-water maritime context (not pool). Explicit debris mapping. |

### 5. Marine Object Detection v4 (Abdulla Ahli)
| Field | Value |
|---|---|
| **Creator** | abdulla-ahli-srp96 (Roboflow Universe) |
| **Images** | 9,679 (page stated 6,260 — v4 has more) |
| **Classes** | Boat, Buoy, Ferry, Flying bird-plane, Kayak, Other, Sail boat, Speed boat, Vessel-ship |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `ahli` |
| **Class map** | Boat→boat, Buoy→buoy, Ferry→ship, Flying bird-plane→discard, Kayak→kayak, Other→discard, Sail boat→boat, Speed boat→boat, Vessel-ship→ship |
| **Notes** | Best single source for Kayak class. |

### 6. Different types of light buoys v5 (Wuhan University)
| Field | Value |
|---|---|
| **Creator** | Wuhan University of Technology (Roboflow Universe) |
| **Images** | 2,199 (page stated 913 — v5 has more) |
| **Classes** | 13 IALA mark types: lateral (port/starboard), preferred channel, cardinal (N/E/S/W), isolated danger, safe water, special, emergency wreck |
| **License** | ✅ CC BY 4.0 |
| **Published mAP@50** | 64.6% (university trained model) |
| **Merge prefix** | `wuhan` |
| **Class map** | all 13 IALA classes → buoy |
| **Notes** | Only dataset with all IALA navigational mark types labeled by official category. Research-grade. |

### 7. final-8classes v3
| Field | Value |
|---|---|
| **Creator** | seaobjects-2rxjz (Roboflow Universe) |
| **Images** | 11,660 |
| **Classes** | Boat, breakwater, buoy, civilianship, human, lighthouse, oil-rig, passenger-vessel, warship |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `f8` |
| **Class map** | Boat→boat, breakwater→discard, buoy→buoy, civilianship→ship, human→person, lighthouse→discard, oil-rig→discard, passenger-vessel→ship, warship→ship |

### 8. 8_final_corrected v1
| Field | Value |
|---|---|
| **Creator** | seaobjects-2rxjz (Roboflow Universe) |
| **Images** | 18,883 |
| **Classes** | Boat, beacon, breakwater, buoy, civilianship, fishing boat, lighthouse, passenger-vessel, rig, sailing boat, tug boat, warship |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `fc` |
| **Class map** | Boat→boat, beacon→buoy, breakwater→discard, buoy→buoy, civilianship→ship, fishing boat→boat, lighthouse→discard, passenger-vessel→ship, rig→discard, sailing boat→boat, tug boat→ship, warship→ship |
| **Notes** | Largest single source. `beacon` mapped to buoy — good for navigational aids diversity. |

---

## Class Coverage After Merge

| Class | ID | Original FW | Added Sources | Gap Status |
|---|---|---|---|---|
| ship | 0 | ✅ strong | bb, ahli, f8, fc | ✅ Well covered |
| boat | 1 | ✅ strong | bb, ahli, f8, fc | ✅ Well covered |
| debris | 2 | ✅ some | mnb (sinker+trash) | ⚠️ Thin — no major debris source found |
| buoy | 3 | ⚠️ thin | bb, mnb, ahli, wuhan, f8, fc | ✅ Significantly improved — 13 IALA types now included |
| kayak | 4 | ⚠️ thin | ahli | ⚠️ Thin — only one kayak source found |
| log | 5 | ⚠️ thin | — | ❌ No new data — still thin |
| dock | 6 | ❌ none | — | ❌ No data found |
| person | 7 | ❌ none | bb, sw, mnb, f8 | ✅ Addressed — 0% recall gap targeted |

---

## Datasets Evaluated but Not Used

### Skipped — insufficient size or overlap
| Dataset | Images | Reason |
|---|---|---|
| Cardinal Buoy Detection (arcturus-y5c9z) | 110 | Only east/west cardinal marks — Wuhan has all 13 IALA classes |
| Navigation_mark (pukyong) | 76 | Too small |
| 船　検出　水平方向 (Terutaka Kato) | 48 | Too small |
| DNL_ky | 108 | Too small |
| boats2.0 | 400 | Minimal classes |

### Skipped — likely overlaps with used sources
| Dataset | Images | Reason |
|---|---|---|
| 7_final (seaobjects) | 19,100 | Likely same base images as 8_final_corrected — same creator |
| 4_final (seaobjects) | 19,100 | Same concern |
| ships-rqvmw | 9,640 | Near-identical classes to buoys-and-boats — likely shares source data |

### Skipped — license unverified
| Dataset | Images | Note |
|---|---|---|
| USV (ding hangzi) | 7,470 | License not confirmed before session closed |
| 2maritime | 6,530 | License not confirmed |
| Buoys (marine-object-detection) | 602 | License not confirmed |

### Skipped — not marine detection
| Dataset | Reason |
|---|---|
| tmp (emptyws) | COCO-style (aeroplane, apple, etc.) |
| river_v5 / river_v6 | River context, numeric classes |
| SSL Segmentation Detection | Segmentation format, not detection |
| test (by test) | Single class "boat", likely noise |

---

## License Summary

All new sources are CC BY 4.0. The original forward-watch data is GPL 3.

**Combined dataset license: GPL 3** (copyleft — most restrictive source governs).

| Permitted | Required |
|---|---|
| ✅ Share / redistribute | ⚠️ Recipients must receive it under GPL 3 |
| ✅ Commercial use | ⚠️ Any combined dataset must also be GPL 3 |
| ✅ Train a model on it | ❓ Whether trained weights are a derivative work is legally unsettled |

For community sharing with Karl-Erik: tell him the dataset is GPL 3. The plugin code (Apache 2.0) and model weights license are separate questions.

---

## Remaining Gaps — Future Work

1. **dock** — no training data found anywhere. Needs custom annotation or a purpose-built dataset.
2. **log** — no new sources found. The original forward-watch data is the only source.
3. **kayak** — single source (Abdulla Ahli). A second independent kayak dataset would improve robustness.
4. **debris in water** — `sinker` and `trash` from marine-no-background help but a dedicated marine debris dataset would close this fully.
5. **USV / 2maritime / marine-object-detection Buoys** — these three were not license-verified before session closed. Worth checking for a future merge pass.

---

## Training Configuration

| Parameter | Value |
|---|---|
| Architecture | YOLOv8n (nano) |
| Base weights | yolov8n.pt (COCO pretrained) |
| Epochs | 100 (patience=20 early stop) |
| Batch size | 8 |
| Image size | 640×640 |
| GPU | RTX 3060 Ti (8GB VRAM) |
| Estimated time | 12–24 hours |
| Training script | `train_forward_watch_v3.py` |
| Run instructions | `HOW_TO_TRAIN.md` |

---

*Built 2026-12-14. Contact: signalk-forward-watch GitHub Issues.*
