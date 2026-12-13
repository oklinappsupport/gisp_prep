# Research and content provenance

## November 7, 2026 update

Reopened GISCI's candidate, exam, preparation and official-practice pages and the three-page 2019 blueprint. December 2026 still uses 2019; the replacement begins June 2027. The exam page now explicitly lists November 20, 2026 as the registration deadline.

The previously timed-out **2026 Official Study Guide v2** is now readable: 114 pages, cover updated April 8, 2026, aligned to 2019. The app now links [the current PDF directly](https://www.gisci.org/Portals/0/PDF%27s/GISP%20Study%20Guide%20V2.0.pdf). Its official sample questions are not copied. The candidate-manual link still returned 404, so that download remains unverified.

Added **200 original Challenge questions** across exact double blueprint quotas: 20/30/20/22/22/22/20/14/14/16. Together with the unchanged initial 164, the bank totals **364**, with **182** derived recall cards. Advanced forms A and B each use one blueprint-sized half per domain and have no shared item IDs. Fresh advanced prioritizes unattempted Challenge items. Endurance mixes 100 scored Challenge items with 60 other distinct items; pretest membership is hidden until submission. This mimics workload and score separation, not actual pretest content, form difficulty or official scaling.

Additional primary references were checked for geodetic heights, GeoJSON, confusion matrices, classification, GNSS quality, Landsat scaling/QA, GDAL warp/format behavior, PostGIS spatial predicates, SQL joins/isolation, HTTP retry/concurrency, and GISCI conduct. They are attached to specific new topics in `sourcesA`, `sourcesB`, `sourcesC` and merged into the app's reference library. Numerical scenarios state their own assumptions; representative arithmetic was checked independently. Ten new original domain notes provide included explanations and worked examples rather than requiring a search for each mistake.

The earlier access observations and initial-bank counts below are retained as a historical research record. The figures above supersede them for version 2.

Initially verified **October 29, 2026**; rechecked **November 7, 2026** against GISCI and primary technical documentation. Official dates and instructions can change; revisit the linked pages before booking or attending.

## Official exam scope

The [GISCI candidate-information page](https://www.gisci.org/Want-to-be-a-GISP/The-Exam/Exam-Candidate-Information) explicitly links the 2019 blueprint for December 2026. The [preparation directory](https://www.gisci.org/Want-to-be-a-GISP/The-Exam/Exam-Preparation-Info) states that the new blueprint begins in June 2027. Therefore this project intentionally uses 2019, despite the existence of a newer blueprint.

The [exam page](https://www.gisci.org/Want-to-be-a-GISP/The-Exam) lists **December 5–13, 2026**. This is the testing window, not a user's booked appointment. The app defaults its adjustable planning target to the first day.

According to the [candidate page](https://www.gisci.org/Want-to-be-a-GISP/The-Exam/Exam-Candidate-Information), the exam is software-agnostic, targets a four-year experience level, lasts four hours, has 100 scored items plus up to 60 unscored items that candidates cannot identify, and uses a scaled passing standard of 73. Delivery is through proctored Pearson VUE locations. The app reports raw practice accuracy and makes no scaled-score conversion. Version 2 supports both a 100-item format and a 160-item endurance format with 60 explicitly simulated pretest items.

## Blueprint alignment

The [July 2019 blueprint PDF](https://www.gisci.org/Portals/0/PDF%27s/REVISED%20BP%20-%20Official%20-%20July%202019.pdf) was opened and its three-page content inspected. Its ten weights sum to 100. Its KSA codes are included as mapping tags rather than copying the full descriptive document.

| Area | Weight / items in a 100-item mock | Original bank items | KSA codes represented |
| --- | ---: | ---: | --- |
| Conceptual Foundations | 10 | 16 | 101–104 |
| Geospatial Data Fundamentals | 15 | 24 | 201–208 |
| Cartography & Visualization | 10 | 16 | 301–304 |
| Data Acquisition | 11 | 18 | 401–405 |
| Data Manipulation | 11 | 18 | 501–504 |
| Analytical Methods | 11 | 18 | 601–605 |
| Database Design & Management | 10 | 16 | 701–704 |
| Application Development | 7 | 12 | 801–803 |
| Systems Design & Management | 7 | 12 | 901–903 |
| Professional Practice | 8 | 14 | 1001–1005 |
| Total | 100 | 164 | 45 KSAs |

The app samples each category without replacement within a mock, then mixes the selected items. Randomization varies forms but cannot eliminate overlap between mocks from a finite bank. Allocation is exact by category, not a claim that every individual mock covers every KSA.

## Official study resources

- [Official study-guide landing page](https://www.gisci.org/Want-to-be-a-GISP/The-Exam/Exam-Preparation-Info/Study-Guide): verified as organized around the 2019 blueprint. It describes the guide as a starting point for learning rather than complete GIS instruction.
- [Official practice exam](https://www.gisci.org/Want-to-be-a-GISP/The-Exam/Practice-Exam): verified as a separate 50-question set of retired scored items across the ten areas, with performance feedback. Linked externally only; no questions copied. Purchase/access terms were not assumed or hard-coded.
- [Preparation directory](https://www.gisci.org/Want-to-be-a-GISP/The-Exam/Exam-Preparation-Info): links official and community study materials, GeoTech self-assessment and concept modules. These external materials were not scraped into the original bank.
- [GISCI ethics](https://www.gisci.org/Ethics/Code-of-Ethics): professional conduct reference.

Access limitations: the candidate-manual PDF linked by GISCI returned a 404 during research. The study-guide PDF download timed out, while its landing page was readable. The app links stable official landing pages for replacement downloads and does not claim to have verified those unavailable PDFs. No registration, pricing or cancellation advice is inferred from an old manual.

## Concept reference checks

The bank includes topic-level references. The official guide is used as a general study gateway for many software-independent topics; it is not presented as item-by-item answer certification. More specific references were consulted for areas prone to confusion:

- [Esri spatial references](https://doc.arcgis.com/en/insights/2024.2/analyze/spatial-references.htm) and [datum selection](https://support.esri.com/en-us/knowledge-base/what-geographic-coordinate-system-or-datum-should-be-us-000007924): angular versus planar coordinates, appropriate projections and transformations.
- [Topology concepts](https://pro.arcgis.com/en/pro-app/3.5/help/data/topologies/an-overview-of-topology-in-arcgis.htm): adjacency, shared geometry and integrity checks.
- [USGS remote sensing](https://pubs.usgs.gov/publication/cir1525/full): spatial, spectral, temporal and radiometric resolution; [USGS lidar and DEMs](https://www.usgs.gov/faqs/what-difference-between-lidar-data-and-a-digital-elevation-model-dem): ground versus surface products.
- [USGS NDVI](https://www.usgs.gov/landsat-missions/landsat-normalized-difference-vegetation-index): formula and reflectance interpretation. The included numeric example is independently calculated as 0.4/0.8 = 0.5.
- [Raster resampling](https://doc.arcgis.com/en/arcgis-online/analyze/resample-function.htm) and [spatial resolution](https://learn.arcgis.com/en/projects/explore-imagery-spatial-resolution/): categorical values, continuous interpolation, and the inability of resampling to add new observations.
- [Global Moran's I](https://doc.esri.com/en/arcgis-pro/latest/tool-reference/spatial-statistics/spatial-autocorrelation.html): significance, spatial weights, global pattern versus local hotspots and causal interpretation.
- OGC [WMS](https://www.ogc.org/standards/wms/), [WFS](https://www.ogc.org/standards/wfs/) and [GeoPackage](https://www.ogc.org/standards/geopackage/): map portrayals versus features and portable spatial containers.
- PostgreSQL [constraints](https://www.postgresql.org/docs/18/ddl-constraints.html), [transactions](https://www.postgresql.org/docs/18/tutorial-transactions.html) and [indexes](https://www.postgresql.org/docs/18/sql-createindex.html): integrity, atomic changes and read/write tradeoffs. SQL examples are illustrative and database behavior can vary.
- [MDN HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview): request/response and transport concepts.

Visual labs are deliberately synthetic. Buffer classification uses `hypot(dx,dy) <= radius` in a metric plane; raster cell counts use a fixed square extent; Mercator's local spherical area scale is `sec²(latitude)`. The latter is not an ellipsoidal finite-polygon area calculator.

## Original-content boundary

All stems, distractors, rationales, numerical scenarios and recall cards were written for this project. No commercial/community question bank was copied, imported or used as an answer source. No claim is made that original practice predicts official test difficulty. Material has not undergone GISCI psychometric calibration or independent expert review. Cross-check concepts against primary sources and use mistakes to guide practical GIS study.
