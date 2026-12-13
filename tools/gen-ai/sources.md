# AI & GeoAI set: fact sheet (sources opened Dec 9, 2026)

Every fact an item depends on is listed here with the page it came from. All pages were fetched and read on
2026-12-09 (HTTP 200). Facts are paraphrased; no question text is copied from any source.

## Scope
**GISCI 2026 Exam Blueprint (PDF)**
https://www.gisci.org/Portals/0/PDF's/2026%20GISCI%20Geospatial%20Core%20Technical%20Knowledge%20Exam%C2%AE%20Blueprint.pdf
- "2026 Blueprint Revision – First Exam Usage: June 2027"; effective January 2027.
- Category 9 "Applied Geospatial Technologies" is a new content area (8%).
- KSA 904: awareness of LLMs, appropriate machine learning/GeoAI methods, model training and validation, and
  integrating outputs into GIS. KSA 905: awareness of responsible AI principles (limitations, data governance,
  bias mitigation, privacy and security, ethical use of AI in GIS).
- So the December 2026 exam (2019 blueprint) does not include this category. Items map to the nearest 2019 KSA.

## Machine learning basics
**UCGIS GIS&T BoK AM-08-094 Machine Learning Approaches (Wachowicz & Gao)**
https://gistbok-ltb.ucgis.org/current/concept/AM-08-094
- Supervised learning uses outcome measurements (labels) to guide learning; unsupervised learning has no outcome
  measurements and finds hidden structure / clusters of similar objects. (ai-001)
- Training set fits the model; the validation set estimates generalization error to choose a model; after a final
  model is chosen, a test set estimates its generalization error on new objects. (ai-002)
- Concerns about bias from where training data are collected ("social places that are used to collect training data"). (ai-018 context)

**UCGIS GIS&T BoK AM-08-093 Artificial Intelligence Approaches (Hu et al.)**
https://gistbok-ltb.ucgis.org/current/concept/AM-08-093
- GeoAI = integration of geography and AI; object detection gives both the category and the location (bounding box);
  semantic segmentation = pixel-level classification. (background for ai-009/010)

**Google ML Crash Course: Dividing the original dataset**
https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets
- Use training, validation and test sets; validation for evaluation during development, test set for final evaluation;
  repeated use of a test set makes the model fit it ("wear out"); a good test set contains no duplicates from the
  training set. (ai-002, ai-007)

**Google ML Crash Course: Class-imbalanced datasets**
https://developers.google.com/machine-learning/crash-course/overfitting/imbalanced-datasets
- Majority vs minority class; imbalance hinders learning the minority class; remedies are downsampling the majority
  class (and upweighting it) or upweighting the minority class. (ai-003)

**Google ML Crash Course: Accuracy, recall, precision and related metrics**
https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall
- Precision = TP/(TP+FP); recall = TP/(TP+FN).
- F1 is the harmonic mean of precision and recall: F1 = 2·P·R/(P+R). (ai-005)
- Raising the classification threshold tends to cut false positives and add false negatives; lowering it does the
  opposite; precision and recall often trade off; the threshold should reflect the costs, benefits and risks of the
  problem. (ai-020)

**Google ML Crash Course: Thresholds and the confusion matrix**
https://developers.google.com/machine-learning/crash-course/classification/thresholding
- A probability output is turned into a class with a chosen threshold; 0.5 is not a good choice when classes are
  imbalanced or error costs differ. (ai-020)

## Accuracy assessment
**Esri: Compute Confusion Matrix**
https://doc.esri.com/en/arcgis-pro/latest/tool-reference/spatial-analyst/compute-confusion-matrix.html
(also reachable as pro.arcgis.com/en/pro-app/latest/tool-reference/spatial-analyst/compute-confusion-matrix.htm)
- User's accuracy = pixels correctly classified out of all pixels classified as that class (the rest are false
  positives; commission; read from rows). Producer's accuracy concerns pixels of a known class classified as
  something else (false negatives; omission; read from columns). (ai-006)
- IoU = area of overlap between prediction and ground truth divided by the area of their union. (ai-004)

**Esri: Compute Accuracy For Object Detection**
https://pro.arcgis.com/en/pro-app/latest/tool-reference/image-analyst/compute-accuracy-for-object-detection.htm
- Precision = TP / all predictions; recall = TP / all actual objects; F1 combines them (0–1); IoU threshold
  decides whether a detection counts as a true positive. (ai-005)

## Deep learning task types
**Esri: Introduction to deep learning (What is deep learning?)**
https://pro.arcgis.com/en/pro-app/latest/help/analysis/deep-learning/what-is-deep-learning-.htm
- Image classification assigns one label to a whole image; object detection locates features, typically with a
  bounding box; semantic segmentation classifies each pixel (used for land-use maps); instance segmentation draws the
  boundary of each object; change detection compares two dates. (ai-009, ai-010)

## Spatial autocorrelation and validation
**Ploton et al. 2020, Nature Communications 11:4540**
https://www.nature.com/articles/s41467-020-18321-y
- Validation that ignores spatial autocorrelation gives over-optimistic assessments of predictive power; observations
  within the autocorrelation range should be treated as pseudoreplicates; random K-fold CV conceals poor performance
  beyond that range; spatial buffers/blocks keep test data away from training data. (ai-007)

**blockCV reference: cv_spatial_autocor**
https://search.r-project.org/CRAN/refmans/blockCV/html/cv_spatial_autocor.html
- Provides "a quantitative basis for choosing block size": estimates the spatial autocorrelation range (the range
  over which observations are independent) from an empirical variogram. (ai-008)

**blockCV tutorial 1**
https://search.r-project.org/CRAN/packages/blockCV/vignettes/tutorial_1.html
- Buffered CV excludes observations within a distance of each test point, ideally the range of spatial
  autocorrelation. (ai-008 support)

## Foundation models
**Jakubik et al. 2023, Foundation Models for Generalist Geospatial AI (arXiv 2310.18660)**
https://arxiv.org/abs/2310.18660
- Foundation models are pre-trained on large unlabeled datasets through self-supervision, then fine-tuned for
  downstream tasks with small labeled datasets; Prithvi pre-trained on >1 TB of HLS imagery; fine-tuned for flood
  mapping, burn scars, crop segmentation; labeled data for fine-tuning can be reduced substantially. (ai-011)

**Hugging Face model card: ibm-nasa-geospatial/Prithvi-EO-1.0-100M** (old URL .../Prithvi-100M redirects here)
https://huggingface.co/ibm-nasa-geospatial/Prithvi-EO-1.0-100M
- Pre-trained on HLS V2 L30 (30 m) from the contiguous United States; six bands: Blue, Green, Red, Narrow NIR,
  SWIR 1, SWIR 2; expects time series input. (ai-012)

**Kirillov et al. 2023, Segment Anything (arXiv 2304.02643)** (abstract and PDF read)
https://arxiv.org/abs/2304.02643
- Promptable segmentation model trained on 11M images / >1B masks; transfers zero-shot. Annotators were not asked
  for object names ("did not collect these names"); SAM "is not trained with explicit semantic supervision"; for
  instance segmentation it is combined with an object detector; it can miss fine structures and hallucinate small
  components. (ai-013)

**segment-anything GitHub README**
https://github.com/facebookresearch/segment-anything
- SAM produces object masks from prompts such as points or boxes, or masks for all objects in an image. (ai-013)

## LLMs and code
**NIST AI 600-1, Generative AI Profile (2024)**
https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf
- "Confabulation": GAI systems generate and confidently present erroneous or false content ("hallucinations");
  it is a natural result of generating outputs that approximate the statistical distribution of training data
  (LLMs predict the next token); outputs can contradict earlier statements. Suggests checking outputs against
  ground truth and human oversight. (ai-014, ai-016)

**GeoPandas: GeoSeries.area**
https://geopandas.org/en/stable/docs/reference/api/geopandas.GeoSeries.area.html
- Area is returned in the units of the CRS; may be invalid for a geographic CRS in degrees; use to_crs() to project
  to a planar CRS first; all operations are planar. (ai-015)

## Trustworthy AI, metadata, ethics, privacy
**NIST AI RMF 1.0 (NIST AI 100-1)**
https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf
- Trustworthy AI characteristics: valid and reliable; safe; secure and resilient; accountable and transparent;
  explainable and interpretable; privacy-enhanced; fair with harmful bias managed.
- Systems poorly generalized to data and settings beyond their training increase risk (3.1). (ai-012)
- Computational and statistical bias often stems from non-representative samples. (ai-018)
- Transparency = information about the AI system and its outputs is available to those interacting with it. (ai-017/018)

**FGDC CSDGM, Section 2 Data Quality Information**
https://www.fgdc.gov/metadata/csdgm/02.html
- Lineage = events, parameters and source data that constructed the data set and responsible parties; Source
  Information (source citation, time period of content); Process Step (process description incl. parameters,
  sources used, process date). (ai-017)

**GISCI Code of Ethics**
https://www.gisci.org/Ethics/Code-of-Ethics
- Obligations to society include impacts on subgroups including geographic or demographic minorities; deliver
  quality work and document work (metadata); be forthcoming about limitations of data, software, assumptions,
  models, methods and analysis; respect and protect individual privacy. (ai-017, ai-018, ai-019) Principles only;
  no rule text quoted in any item.

**de Montjoye et al. 2013, Unique in the Crowd, Scientific Reports 3:1376**
https://www.nature.com/articles/srep01376
- A "simply anonymized" dataset lacks names, addresses, phone numbers; with hourly, antenna-level data, four
  spatio-temporal points uniquely identify 95% of individuals; coarsening resolution helps only slowly: "even coarse
  datasets provide little anonymity". (ai-019)
