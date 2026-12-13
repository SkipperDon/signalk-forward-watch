# signalk-forward-watch — Training Data Audit

**Purpose:** Identify and license-clear every source that makes up the 21,719-image training set so a subset can be contributed to a public community model with Karl-Erik Gustafsson (vision-ai / archipelago project).

**Status:** IN PROGRESS — Don to fill in sources from Roboflow workspace  
**Last updated:** 2026-12-13

---

## Why this matters

Karl-Erik's LaRS benchmark (2026-12-13) showed fwd-watch leads on small craft vs COCO and archipelago v1, but has no swimmer class and weak buoy coverage. He proposed combining COCO + ABOships-PLUS + forward-watch annotations into a single publicly-shareable model.

For any image to be contributed, its license must permit:
- Commercial use (the combined model must be freely redistributable, including by plugin users running it on a boat commercially)
- Redistribution of the annotations/dataset
- Derivative works (re-labelling, model training)

**Non-starters:**
- CC BY-NC (non-commercial) — e.g. LaRS ICCV 2023 — cannot be in a shared training set
- Getty / Shutterstock / similar — no redistribution rights
- Scraped images without clear provenance

---

## Sources to audit

Fill in each source from your Roboflow workspace (or wherever the dataset was assembled). Add rows as needed.

| # | Source name | Where held | Image count | License | Commercially redistributable? | Notes |
|---|---|---|---|---|---|---|
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |

**Known publicly-available marine datasets to cross-reference:**

| Dataset | License | Notes |
|---|---|---|
| Roboflow marine-surveillance | Check workspace | Mentioned in Don's forum post as likely source |
| ABOships-PLUS | CC BY 4.0 | Turku archipelago waterbus camera; Karl-Erik used this |
| COCO (persons, boats) | CC BY 4.0 | Commercially redistributable |
| LaRS (ICCV 2023) | CC BY-NC 4.0 | **NOT redistributable** — Karl-Erik confirmed; don't include |
| SeaShips-7000 | Research only | Maritime vessel dataset; check before including |
| Roboflow Universe — "Marine Vessels" | Check each workspace | Varies by uploader |

---

## Clean subset (to contribute)

Once sources are audited, list images confirmed as CC BY 4.0 or more permissive:

| Source | Count | License | Classes covered |
|---|---|---|---|
| | | | |

**Target classes for community model (from Karl-Erik's benchmark gaps):**
- person / swimmer (MOB — highest priority; fwd-watch currently 0.0% recall)
- vessel (ship, boat, sailboat) — all three models weak on tiny targets
- buoy (0.0% recall across all — needs more diverse training data)
- kayak, paddle board (fwd-watch leads; worth including)
- debris, log, dock (fwd-watch only)

---

## Coordination plan

Don's response (2026-12-13) asked Karl-Erik: shared GitHub repo, Hugging Face, or Roboflow workspace?

Recommendation (not yet decided):
- **Roboflow workspace** — easiest for annotation sharing + train-on-the-fly; free tier supports one private workspace
- **Hugging Face dataset repo** — better for long-term public hosting, standard `datasets` library integration, easy citation
- **GitHub** — fine for annotation files but not ideal for 20k+ images

**Next step:** Wait for Karl-Erik's reply on coordination method, then set up the workspace/repo.
