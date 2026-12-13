# signalk-forward-watch — Training Data Audit

**Purpose:** Identify and license-clear every source that makes up the 21,719-image training set for a public community model collaboration with Karl-Erik Gustafsson (vision-ai / archipelago project).

**Status:** PRIMARY SOURCE IDENTIFIED — one license check remaining (see action item)
**Last updated:** 2026-12-13
**How sources were found:** `Y:\backup of d3kos versions\forward-watch-complete.tar.gz` (3.65 GB) + `data.yaml` + training scripts in same directory on network drive TEYKO2SERVER.

---

## What was actually used to train the model

The `forward-watch-complete.tar.gz` archive contains two folders:

| Folder in archive | Used? | Notes |
|---|---|---|
| `kaggle-datasets/yolov8-ship-detection/v2/` | **YES — primary source** | Full YOLO dataset with images + labels. File naming: `MVI_XXXX_VIS_frameNNN.rf.<hash>.txt` — the `.rf.` suffix is Roboflow's image hash pattern, meaning these images were annotated/processed through Roboflow. `MVI_` prefix matches SeaShips-style video frame naming. |
| `kaggle-datasets/nasa-marine-debris/nasaa.csv` | **NO — CSV only** | Only a metadata CSV was archived, no images. NASA marine debris contributed nothing to the training images. |

**The fish-training folder** (`Y:\backup of d3kos versions\fish-training\`) is a **completely separate project** — it contains `train_fish_model_483species.py` for a fish species identification model and has nothing to do with forward-watch marine detection.

**The other Roboflow/Kaggle download scripts** (`download_roboflow_datasets.py`, `download_kaggle_datasets.py`) in `C:\Users\donmo\Downloads\` appear to have been preparatory work. The final training used the single dataset in `forward-watch-complete.tar.gz`.

---

## License — CONFIRMED 2026-12-13

| Dataset | Kaggle URL | License | Commercially redistributable |
|---|---|---|---|
| **YOLOv8 Ship Detection** (amirmo) | `kaggle.com/datasets/amirmo/yolov8-ship-detection` | **GPL 3** | **Yes — with conditions** |

### What GPL 3 means for the community model

GPL 3 is a strong **copyleft** license. It is NOT the same as CC BY 4.0.

| Permitted | Required |
|---|---|
| ✅ Share / redistribute the dataset | ⚠️ Anyone you share it with must also receive it under GPL 3 |
| ✅ Commercial use | ⚠️ Any combined dataset must also be GPL 3 |
| ✅ Modify and build on it | ⚠️ Karl-Erik's combined model/dataset would need to be GPL 3 or compatible |
| ✅ Train a model on it | ❓ Whether trained model weights are a "derivative work" is legally unsettled — most practitioners treat weights as not bound by GPL, but this is not established law |

### Key implication for collaboration

You CAN share the 21.7k images with Karl-Erik under GPL 3. He CAN use them. But:

1. The combined dataset must be released as GPL 3
2. Karl-Erik's `vision-ai` plugin is currently MIT-licensed — combining GPL 3 training data into a jointly-distributed dataset does not automatically relicense his plugin code, but the **dataset itself** must stay GPL 3
3. Karl-Erik needs to know this upfront — he may prefer to keep his training data separate if he wants to retain MIT licensing flexibility

### The model weights question

`forward-watch.onnx` and `best.pt` are currently distributed as part of the Apache 2.0 `signalk-forward-watch` package. If GPL 3 training data makes the weights a derivative work, the plugin license should be GPL 3 (not Apache 2.0). This is a known gray area in ML law — most practitioners ignore it, but it's worth noting if the project becomes high-profile.

### Recommendation

Tell Karl-Erik: "The training data is GPL 3. The combined dataset will need to be GPL 3 as well. The model weights license is a gray area — practically speaking this hasn't been an issue in the SK ecosystem, but you should know before we combine datasets."

If he's comfortable with GPL 3 for the shared dataset (and separately MIT for the plugin code), proceed.

---

## Classes in the training data (from data.yaml)

The model was trained with **6 classes** (original v0.1.0 scope):

| ID | Class |
|---|---|
| 0 | ship |
| 1 | boat |
| 2 | debris |
| 3 | buoy |
| 4 | kayak |
| 5 | log |

**Image count:** The archive contains 25,668 label files. The README states 21,719 — the gap (~4k) is YOLO background images (empty label files, no detections). Both numbers are correct; 21,719 is the count of images with at least one annotated object.

**Note:** `dock` and `person` were added to the class list in v0.2.7 but the training data for them is not in the archive — these classes were added to the model schema but may have little/no training data behind them yet. This is consistent with their 0.0% recall on LaRS.

---

## Priority gaps for the community model (from Karl-Erik's LaRS benchmark)

Regardless of the license outcome, these gaps need new data before a community model is meaningfully better:

1. **Swimmer/person** — 0.0% recall in forward-watch (class added to schema but no training data)
2. **Buoy diversity** — 0.0% recall across ALL three models on LaRS-style buoys
3. **Small vessels at distance** — all models below 5% recall on targets <32px

Karl-Erik's ABOships-PLUS is CC BY 4.0 (confirmed) and covers vessels well. If the amirmo dataset also clears, the combined set covers ships + small craft + debris. Person/swimmer data would still need to be sourced separately.

---

## Training configuration (from data.yaml + training script)

- Architecture: YOLOv8n (nano) — `yolov8n.pt` base
- Epochs: 100
- Batch: 8 (8GB VRAM safe on RTX 3060 Ti)
- Image size: 640×640
- GPU: RTX 3060 Ti
- Training time: ~12–24 hours

---

## Coordination with Karl-Erik

Don's forum post asked: GitHub repo, Hugging Face, or Roboflow workspace?

Wait for Karl-Erik's answer. Once the amirmo license is confirmed, reply with: (a) what you can contribute, (b) the class breakdown, and (c) the agreed platform.

---

*Sources found 2026-12-13:*
- `Y:\backup of d3kos versions\forward-watch-complete.tar.gz` — training archive on TEYKO2SERVER NAS
- `Y:\backup of d3kos versions\data.yaml` — YOLO dataset config (path: `C:\kaggle-datasets\yolov8-ship-detection`)
- `Y:\backup of d3kos versions\train_forward_watch_FINAL.py` — training script
- `C:\Users\donmo\Downloads\download_roboflow_datasets.py` — preparatory script (not used in final training)
- `C:\Users\donmo\Downloads\download_kaggle_datasets.py` — preparatory script (not used in final training)
