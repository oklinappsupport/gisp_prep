# AI & GeoAI set: review log (Dec 9, 2026)

Checks run on every item:
- Re-solved from the prompt and options alone, then compared with the key (one defensible answer, or the exact keyed set).
- Arithmetic recomputed in Node (ai-004, ai-005, and the numbers quoted in ai-012 and ai-014 explanations).
- Reference URL fetched (HTTP 200 on Dec 9, 2026) and read; the fact behind the key appears in sources.md.
- Nearest existing question found by word overlap (max Jaccard 0.19) plus a keyword search of dist/bank.js and
  dist/advanced-*.js; close neighbours read by hand (listed below where relevant).
- `node tools/gen-ai/validate.mjs` → OK 20 items; letters A–D 4/5/4/4; key is the unique longest option in 3/17
  single-answer items; pick-the-longest scores 22.5% (limit 33%).

Limitation: the blind re-solve was done by the same AI session that wrote the items (no separate reviewer),
so it checks consistency and facts, not a fresh reader's interpretation.

| id | key | checked | fix |
|---|---|---|---|
| ai-001 | A | Unsupervised = clusters labelled afterwards (BoK AM-08-094). Distinct from pex-f-109 (choosing supervised). | – |
| ai-002 | A | Validation = model choice, test = final estimate (BoK AM-08-094; Google "dividing datasets"). | – |
| ai-003 | B | Downsample majority / upweight minority (Google imbalanced datasets). adv-075 is validation sampling, adv-022 is evaluation; this item is training. | – |
| ai-004 | C (0.50) | 600 / (1000+800−600) = 0.50; distractors 0.60 = 600/1000, 0.75 = 600/800, 0.67 = Dice. IoU definition: Esri Compute Confusion Matrix. | – |
| ai-005 | B (0.72) | P = 0.90, R = 0.60, F1 = 1.08/1.50 = 0.72; 0.75 mean, 0.60 recall, 0.54 product. F1 = harmonic mean (Google). adv-315 tests omission/commission rates, not F1. | – |
| ai-006 | D | UA = TP/(TP+FP) = precision; PA = TP/(TP+FN) = recall (Esri definitions + Google formulas). adv-021/adv-360 are calculations, not this mapping. | – |
| ai-007 | A | Pixel-level random split leaks within-field autocorrelation (Ploton 2020). Neighbours adv-132 (risk of random CV) and adv-076 (hold out another city) test related ideas; this item tests the grouping fix inside a workflow. | – |
| ai-008 | B | Block size from autocorrelation range / variogram (blockCV cv_spatial_autocor). | – |
| ai-009 | C | Semantic segmentation = per-pixel class (Esri deep learning intro). | – |
| ai-010 | D | Image classification = one label per image (Esri). | Moved key from B to D for letter balance. |
| ai-011 | A | Pre-train on unlabeled data, fine-tune with small labeled sets (arXiv 2310.18660 abstract). | – |
| ai-012 | B | Prithvi-EO-1.0: 30 m HLS, 6 bands incl. NIR/SWIR, contiguous US (model card). 30 / 0.3 = 100. adv-292 (Form C) covers region transfer generally; this item is band/resolution mismatch with pre-training. | Explanation wording on pixel size. |
| ai-013 | C | SAM trained without semantic labels; names not collected; zero-shot (arXiv 2304.02643). | – |
| ai-014 | C | Confabulation (NIST AI 600-1). 0.005° × 111.32 km ≈ 0.56 km. | Explanation said "about a kilometre"; corrected to several hundred metres. |
| ai-015 | D | GeoSeries.area is planar in CRS units; invalid for degrees; to_crs first (GeoPandas docs). | – |
| ai-016 | A, C | Confabulation definition and cause (NIST AI 600-1). pex-f-146 tests "treat LLM SQL as a draft"; this item tests why. | – |
| ai-017 | A, B | FGDC lineage = sources + process steps; data quality = accuracy. adv-049 (versions/parameters in lineage) is related; this item is model/training-data/accuracy specific. | Options A/B reworded to be model-specific. |
| ai-018 | B | Non-representative samples → bias (NIST AI RMF); subgroups, honesty about limitations (GISCI Code of Ethics, principles only). | Rewritten: first draft (suburban-trained roof model missing informal housing) was too close to adv-292. |
| ai-019 | A, C | Four points identify 95%; coarse data give little anonymity (de Montjoye 2013). pex-e-150 tests anonymization vs pseudonymization. | – |
| ai-020 | D | Lower threshold → fewer FN, more FP; threshold depends on costs (Google precision/recall page). pex-e-140 tests confidence calibration, not this trade-off. | – |
