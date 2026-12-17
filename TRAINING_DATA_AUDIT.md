# signalk-forward-watch — Training Data Audit (v3.0 Model)

**Purpose:** Document every source used to train the v3.0 detection model shipped in signalk-forward-watch v0.2.8, for license compliance and community model collaboration.

**Last updated:** 2026-12-17 (v0.2.8 release)
**Replaces:** v2.x audit (21,719-image single-source dataset, pre-v0.2.8)

---

## v3.0 Dataset Summary

| Stat | Value |
|---|---|
| **Total images** | 97,897 |
| **Total annotations** | 243,756 |
| **Train / Val / Test** | ~78,000 / ~14,000 / ~5,000 |
| **Classes** | 8 — ship, boat, debris, buoy, kayak, log, dock, person |
| **Sources** | 11 |
| **Combined license** | **GPL 3** (copyleft — most restrictive source governs) |
| **Architecture** | YOLOv8n (nano), 640×640 |
| **Training** | 100 epochs, patience=20, RTX 3060 Ti |
| **mAP50** | 0.733 |
| **mAP50-95** | 0.445 |

---

## Sources

### 1. forward-watch-dataset (original)
| Field | Value |
|---|---|
| **Creator** | amirmo (Kaggle) |
| **Images** | ~19,500 |
| **Classes** | ship, boat, debris, buoy, kayak, log |
| **License** | ⚠️ GPL 3 |
| **Merge prefix** | `fwd` |
| **Notes** | Original v0.1.x–v0.2.x training data. Provenance: `MVI_` prefix + `.rf.` Roboflow suffix suggests repackaged SeaShips video frames. Do not redistribute this source independently. GPL 3 governs the combined dataset. |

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
| **Notes** | Primary source for person/swimmer class. Added to close the 0% swimmer recall gap identified in Karl-Erik's LaRS benchmark. |

### 4. Marine (no background) v1
| Field | Value |
|---|---|
| **Creator** | marine-object-detection (Roboflow Universe) |
| **Images** | 3,820 |
| **Classes** | boat, buoy, sinker, swimmer, trash |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `mnb` |
| **Class map** | boat→boat, buoy→buoy, sinker→debris, swimmer→person, trash→debris |
| **Notes** | Only source with `swimmer` labeled in open-water maritime context. Explicit debris mapping via sinker+trash. |

### 5. Marine Object Detection v4 (Abdulla Ahli)
| Field | Value |
|---|---|
| **Creator** | abdulla-ahli-srp96 (Roboflow Universe) |
| **Images** | 9,679 |
| **Classes** | Boat, Buoy, Ferry, Flying bird-plane, Kayak, Other, Sail boat, Speed boat, Vessel-ship |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `ahli` |
| **Class map** | Boat→boat, Buoy→buoy, Ferry→ship, Flying bird-plane→discard, Kayak→kayak, Other→discard, Sail boat→boat, Speed boat→boat, Vessel-ship→ship |
| **Notes** | Best single source for kayak class. |

### 6. Different types of light buoys v5 (Wuhan University)
| Field | Value |
|---|---|
| **Creator** | Wuhan University of Technology (Roboflow Universe) |
| **Images** | 2,199 |
| **Classes** | 13 IALA mark types: lateral (port/starboard), preferred channel, cardinal (N/E/S/W), isolated danger, safe water, special, emergency wreck |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `wuhan` |
| **Class map** | all 13 IALA classes → buoy |
| **Notes** | Only dataset with all IALA navigational mark types. Research-grade annotation. |

### 7. final-8classes v3 (seaobjects)
| Field | Value |
|---|---|
| **Creator** | seaobjects-2rxjz (Roboflow Universe) |
| **Images** | 11,660 |
| **Classes** | Boat, breakwater, buoy, civilianship, human, lighthouse, oil-rig, passenger-vessel, warship |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `f8` |
| **Class map** | Boat→boat, breakwater→discard, buoy→buoy, civilianship→ship, human→person, lighthouse→discard, oil-rig→discard, passenger-vessel→ship, warship→ship |

### 8. 8_final_corrected v1 (seaobjects)
| Field | Value |
|---|---|
| **Creator** | seaobjects-2rxjz (Roboflow Universe) |
| **Images** | 18,883 |
| **Classes** | Boat, beacon, breakwater, buoy, civilianship, fishing boat, lighthouse, passenger-vessel, rig, sailing boat, tug boat, warship |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `fc` |
| **Class map** | Boat→boat, beacon→buoy, breakwater→discard, buoy→buoy, civilianship→ship, fishing boat→boat, lighthouse→discard, passenger-vessel→ship, rig→discard, sailing boat→boat, tug boat→ship, warship→ship |
| **Notes** | Largest single source. `beacon` mapped to buoy for navigational aids diversity. |

### 9. floating-debris v3
| Field | Value |
|---|---|
| **Creator** | Roboflow Universe |
| **Images** | 739 |
| **Classes** | floating-debris |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `fd` |
| **Class map** | floating-debris→debris |

### 10. floating-litter v4
| Field | Value |
|---|---|
| **Creator** | Roboflow Universe |
| **Images** | 6,354 |
| **Classes** | bottles, hardplastic, masks, polystyrene, softplastic |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `fl` |
| **Class map** | all plastic types → debris |
| **Notes** | Improves debris diversity — plastic litter is common marine hazard. |

### 11. coastlineeagleeye v4
| Field | Value |
|---|---|
| **Creator** | Roboflow Universe |
| **Images** | 12,799 |
| **Classes** | boat, jetski, jetty, kayak, person, surfboard |
| **License** | ✅ CC BY 4.0 |
| **Merge prefix** | `cl` |
| **Class map** | boat→boat, jetski→boat, jetty→dock, kayak→kayak, person→person, surfboard→kayak |
| **Notes** | Primary source for dock class (jetty→dock). Also contributes kayak and person near shorelines. |

---

## Class Coverage

| Class | ID | Sources | Status |
|---|---|---|---|
| ship | 0 | fwd, bb, ahli, f8, fc | ✅ Strong |
| boat | 1 | fwd, bb, ahli, f8, fc, cl | ✅ Strong |
| debris | 2 | fwd, mnb, fd, fl | ⚠️ Moderate — plastic litter covered; large floating debris thin |
| buoy | 3 | fwd, bb, mnb, ahli, wuhan, f8, fc | ✅ Good — all 13 IALA types included |
| kayak | 4 | ahli, cl | ⚠️ Thin — two sources, limited diversity |
| log | 5 | fwd only | ❌ Near-zero recall — no additional log data found |
| dock | 6 | cl (jetty) | ❌ Near-zero recall — jetty only, very limited |
| person | 7 | bb, sw, mnb, f8, cl | ⚠️ ~42% recall — person-on-vessel covered; swimmer-in-water limited |

---

## Known Gaps (v3.1 targets)

1. **log** — no new sources found. Single source with limited examples. Needs purpose-built collection or annotation pass on footage with floating logs.
2. **dock** — jetty-only images. Needs marina/harbour imagery with boat slips, pontoons, dock structures.
3. **person / swimmer** — person-on-deck is covered; person-in-water (man overboard scenario) is limited. Needs aquatic/rescue footage.
4. **small distant targets** — all models below 5% recall on targets <32px (Karl-Erik's LaRS finding). Dataset images are predominantly medium/close range.

---

## License Summary

10 of 11 sources are CC BY 4.0. Source 1 (original forward-watch-dataset) is GPL 3.

**Combined dataset license: GPL 3** (copyleft — most restrictive source governs).

| Permitted | Required |
|---|---|
| ✅ Share / redistribute | ⚠️ Recipients must receive it under GPL 3 |
| ✅ Commercial use | ⚠️ Any combined dataset must also be GPL 3 |
| ✅ Train a model on it | ❓ Whether trained weights are a derivative work is legally unsettled |

The plugin code (Apache 2.0) and model weights license are separate questions from the dataset license.

---

## Datasets Evaluated but Not Used

| Dataset | Images | Reason |
|---|---|---|
| USV (ding hangzi) | 7,470 | License not confirmed |
| 2maritime | 6,530 | License not confirmed |
| Buoys (marine-object-detection) | 602 | License not confirmed |
| Cardinal Buoy Detection | 110 | Wuhan dataset has all 13 IALA classes |
| Navigation_mark (pukyong) | 76 | Too small |
| 7_final / 4_final (seaobjects) | 19,100 each | Likely same base images as 8_final_corrected |
| ships-rqvmw | 9,640 | Likely overlaps with buoys-and-boats |

---

*Built S286–S288 2026-12-14 to 2026-12-17. Merge script: `ml-merge/merge_datasets.py`. Contact: GitHub Issues.*
