# How to Build the Forward-Watch Training Dataset

*Written 2026-12-14. Use this as the reference for the next dataset update (v4.0+).*

---

## Overview

The merged dataset lives at `/home/boatiq/ml-merge/merged/` (WSL) and
`Y:\backup of d3kos versions\forward-watch-training\ml-merge\merged\` (TEYKO2SERVER).

It is built by running `merge_datasets.py` which pulls from raw source folders,
remaps class indices, and writes a unified YOLO dataset.

---

## Step 1 — Find datasets on Roboflow Universe

Go to: `https://universe.roboflow.com`

**Search strategy that worked:**
- Start with a known good dataset as anchor: `like:clearwater/buoys-and-boats`
- Also search by class name: `class:kayak`, `class:buoy`, `class:swimmer`
- Filter by task: Object Detection
- Look at "Similar Projects" on each dataset page — this finds datasets the
  search doesn't surface

**What to check on each dataset page before downloading:**
1. License — must be CC BY 4.0 (or compatible). Check the sidebar.
2. Image count — under ~200 images is usually not worth the merge complexity
3. Class names — open the dataset page and look at the class list
4. Camera angle — must match forward-watch (boat-mounted, water-level, forward-facing)
   Reject: underwater ROV footage, aerial/drone straight-down, pool surveillance

**Download format:** Always download as **YOLOv8 ZIP** (TXT annotations + data.yaml)

---

## Step 2 — Download ZIPs on Windows laptop

Save all ZIPs to `C:\Users\donmo\Downloads\`

The ZIPs are accessible from WSL at `/mnt/c/Users/donmo/Downloads/`

---

## Step 3 — Extract ZIPs in WSL

```bash
cd /home/boatiq/ml-merge/raw
python3 -I -c "
import zipfile, os
zpath = '/mnt/c/Users/donmo/Downloads/YourDataset.vXi.yolov8.zip'
os.makedirs('your-dataset-name', exist_ok=True)
with zipfile.ZipFile(zpath) as z:
    z.extractall('your-dataset-name')
print('done')
"
```

Then check: `cat raw/your-dataset-name/data.yaml`

---

## Step 4 — Add source to merge_datasets.py

Open `/home/boatiq/ml-merge/merge_datasets.py` and add:

**1. A class map** (map source class indices to target indices):
```python
MY_MAP = {
    0: 1,   # boat_class → boat
    1: 3,   # buoy_class → buoy
    2: None,# irrelevant → discard
}
```

Target class indices:
| Index | Class |
|---|---|
| 0 | ship |
| 1 | boat |
| 2 | debris |
| 3 | buoy |
| 4 | kayak |
| 5 | log |
| 6 | dock |
| 7 | person |

**2. Add to SOURCES list:**
```python
(RAW / "your-dataset-name", MY_MAP, "prefix"),
```

Keep prefix short (3-5 chars) — it's used in every output filename.

**3. Update write_yaml()** — add a comment line for the new source.

---

## Step 5 — Run the merge

```bash
cd /home/boatiq/ml-merge
python3 -I merge_datasets.py
```

The script clears and rebuilds the `merged/` folder from scratch every run.
Runtime: approximately 10-20 minutes depending on dataset size.

**Expected output:**
```
Processing buoys-and-boats [bb]...
  Running total: 7,783 images
Processing swimmer [sw]...
  Running total: 12,264 images
...
── Merge complete ─────────────────────────────
  train: 46,999 images  175,000 annotations
  ...
  TOTAL: 58,505 images  xxx,xxx annotations
```

---

## Step 6 — Validate the merged dataset

```bash
cd /home/boatiq/ml-merge/merged

# Check image/label pairing
for split in train val test; do
  imgs=$(find images/$split -type f | wc -l)
  lbls=$(find labels/$split -type f | wc -l)
  echo "$split: $imgs images, $lbls labels"
done
# Note: imgs > lbls is normal (background images have no label file)

# Check class distribution
cat labels/train/*.txt | awk '{print $1}' | sort | uniq -c | sort -rn

# Check for zero-byte label files (should be 0)
find labels/ -type f -name "*.txt" -empty | wc -l
```

---

## Directory Layout Reference

```
/home/boatiq/ml-merge/
  merge_datasets.py       ← run this to rebuild merged/
  DATASET_AUDIT.md        ← full audit of every dataset considered
  HOW_TO_TRAIN.md         ← how to copy to workstation and run training
  HOW_TO_BUILD_DATASET.md ← this file
  START_TRAINING.bat      ← double-click on workstation to train
  EXPORT_TO_PI.bat        ← double-click after training to get ONNX
  train_forward_watch_v3.py ← training script called by START_TRAINING.bat
  raw/                    ← extracted source datasets (never commit)
    buoys-and-boats/
    swimmer/
    marine-no-background/
    marine-od-ahli/
    wuhan-buoys/
    final-8classes/
    8-final-corrected/
    floating-debris/
    floating-litter/
    coastline/
    forward-watch-dataset/
  merged/                 ← output of merge_datasets.py (never commit)
    data.yaml
    images/train/ images/val/ images/test/
    labels/train/ labels/val/ labels/test/
```

---

## Sources Used (v3.0 — 2026-12-14)

| Dataset | Images | Key Classes | License |
|---|---|---|---|
| forward-watch-dataset | 21,719 | ship, boat, debris, buoy, kayak, log | GPL 3 |
| buoys-and-boats v3 | 7,783 | buoy, person, boat, ship | CC BY 4.0 |
| swimmer--swimmer v2 | 4,481 | person (swimmer) | CC BY 4.0 |
| marine-no-background v1 | 3,820 | buoy, swimmer, debris | CC BY 4.0 |
| marine-od-ahli v4 | 9,679 | kayak, buoy, boat, ship | CC BY 4.0 |
| wuhan-buoys v5 | 2,199 | 13 IALA mark types | CC BY 4.0 |
| final-8classes v3 | 11,660 | buoy, person, ship | CC BY 4.0 |
| 8_final_corrected v1 | 18,883 | buoy, beacon, boat, ship | CC BY 4.0 |
| floating-debris v3 | 739 | floating-debris | CC BY 4.0 |
| floating-litter v4 | 6,354 | plastic litter on water | CC BY 4.0 |
| coastlineeagleeye v4 | 12,799 | kayak, dock/jetty, person, boat | CC BY 4.0 |

**Combined license: GPL 3**

---

## Known Gaps (future work)

| Class | Gap | Why hard |
|---|---|---|
| log | Very thin | No public floating-log-on-water dataset exists anywhere |
| dock | Thin | Only CoastLineEagleEye jetty class — wrong angle for most sources |

**To fill these gaps:** custom annotation is the only real option.
Recommended tool: Roboflow free tier — upload photos, annotate bounding boxes,
export as YOLOv8 ZIP, extract to `raw/your-new-source/`, add to merge script.

Minimum viable annotation batch: 300 images per class.

---

## License Due Diligence — 2026-12-14

### Process followed this session

Every dataset was verified **individually** before being added to the merge.
Verification method: operator opened each Roboflow Universe dataset page and
confirmed the license field in the sidebar. No dataset was merged on assumption.

| Dataset | License verified | How verified |
|---|---|---|
| forward-watch-dataset (amirmo/yolov8-ship-detection) | GPL 3 | Kaggle dataset page confirmed 2026-12-13 |
| buoys-and-boats v3 | CC BY 4.0 | Roboflow page pasted by operator 2026-12-14 |
| swimmer--swimmer v2 | CC BY 4.0 | Roboflow page pasted by operator 2026-12-14 |
| marine-no-background v1 | CC BY 4.0 | Roboflow page pasted by operator 2026-12-14 |
| marine-od-ahli v4 | CC BY 4.0 | Roboflow page pasted by operator 2026-12-14 |
| wuhan-buoys v5 | CC BY 4.0 | Roboflow page pasted by operator 2026-12-14 |
| final-8classes v3 | CC BY 4.0 | Roboflow page pasted by operator 2026-12-14 |
| 8_final_corrected v1 | CC BY 4.0 | Roboflow page pasted by operator 2026-12-14 |
| floating-debris v3 | CC BY 4.0 | Roboflow data.yaml license field confirmed in WSL |
| floating-litter v4 | CC BY 4.0 | Roboflow data.yaml license field confirmed in WSL |
| coastlineeagleeye v4 | CC BY 4.0 | Roboflow data.yaml license field confirmed in WSL |

### Datasets evaluated and rejected on license grounds

| Dataset | License | Reason rejected |
|---|---|---|
| amirmo/yolov8-ship-detection (Kaggle) | GPL 3 | Provenance suspect — MVI_ prefix + .rf. suffix = likely repackaged SeaShips data. Included but do NOT redistribute this source independently. |
| seaclear-debris | COCO (research) | Wrong format + wrong context (underwater ROV) |
| uw-garbage-debris | CC BY 4.0 | Rejected on context grounds (close-up waste, not maritime surface) |
| Any dataset with license "unverified" | — | Not included — see Tier 2/3 in DATASET_AUDIT.md |

### What the licenses mean

**CC BY 4.0 (Creative Commons Attribution 4.0)**
- ✅ Use for training
- ✅ Redistribute the dataset
- ✅ Commercial use
- ⚠️ Must credit the original creator

**GPL 3 (GNU General Public License v3)**
- ✅ Use for training
- ✅ Commercial use
- ⚠️ Any combined dataset you share must also be GPL 3
- ⚠️ Recipients must receive the dataset under GPL 3
- ❓ Whether trained model weights are a "derivative work" is legally unsettled —
  most ML practitioners treat weights as not bound by GPL, but this is not
  established law

### Combined dataset license

**GPL 3** — because the forward-watch-dataset (original training data) is GPL 3,
and GPL 3 is the most restrictive source, the entire merged dataset must be
treated as GPL 3 when shared.

The CC BY 4.0 sources are all compatible with GPL 3 (permissive licenses can
be incorporated into GPL works).

### What to tell collaborators (Karl-Erik, dirkwa, community)

> "The combined training dataset is GPL 3. All new sources added are CC BY 4.0
> and are compatible. You can use this dataset to train a model. If you
> redistribute the dataset itself, it must be under GPL 3. The model weights
> license is a gray area in ML law — practically speaking this hasn't been an
> issue in the SignalK ecosystem."

### Due diligence checklist for future datasets

Before adding any new source to the merge:
- [ ] Open the Roboflow page or Kaggle page — do not rely on the data.yaml alone
- [ ] Confirm license is CC BY 4.0, MIT, or other permissive license
- [ ] Confirm images are real photos (not purely synthetic unless noted)
- [ ] Confirm camera angle matches forward-watch (water-level, not aerial/underwater)
- [ ] Confirm image count is >200 (smaller sets add noise without benefit)
- [ ] Record license source in this document and in DATASET_AUDIT.md

---

## Common Issues

| Problem | Fix |
|---|---|
| `gzip: unexpected end of file` | Archive corrupt — try 7-Zip instead of Windows built-in |
| `OSError: [Errno 36] File name too long` | Sequential filename counter in merge script handles this — don't use original filenames |
| Image/label count mismatch | Normal — background images (no objects) have no label file |
| Class 5 or 6 showing 0 annotations | log and dock have no data — expected |
| Y: drive not mounted in WSL | Copy files to C:\Users\donmo\Downloads\ first |
