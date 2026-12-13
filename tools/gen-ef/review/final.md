
# Final cleanup pass
- E-6-02: duplicate of E-3-01 -> replaced with new visual: reclassify a 4x4 elevation raster at class limits (answer 6 cells).
- E-2-04: duplicate GSD -> replaced with scanned-map ground pixel size calculation (1:5,000 at 254 dpi = 0.50 m).
- E-3-02: rebuilt as inland town (Marlow) label placement with highway and river; upper-right clear position is key.
- F-1-01: "S" label moved clear of cylinder outline and axis.
- F-10-04: rewritten as profession/GIS-task pairings (planners, emergency managers keyed; surveyor and epidemiologist distractors).
- E-10-04: absurd distractors replaced with plausible-but-wrong ones (transportation engineers, foresters).
- Length balance: edited F-1-07, F-1-08, F-1-09, F-1-13, F-1-14, F-1-16, F-2-12, F-2-13, F-2-20, F-2-21, F-2-22, F-2-23, F-3-01, F-3-13, F-3-14 and E-1-13, E-3-07 (shortened keys / lengthened distractors, meaning unchanged). E 28.89% longest, F 29.17% longest.

# De-duplication pass 2 (E and F concept sweep)
Requested replacements:
- E-2-08: WMS vs WMTS -> CSW (metadata search) vs WFS (features).
- E-8-07: WMTS vs WMS basemap -> HTTP GET vs POST for very large polygon filters (URL length limits).
- E-2-04: scanned-map pixel size -> hyperspectral band count and uncompressed storage (60 bands x 200,000 cells x 2 bytes = 24 MB).
- F-5-13: DMS to decimal degrees -> exporting float elevation GeoTIFF to 8-bit JPEG (quantization, lossy; keep source for analysis).
Sweep replacements (same slot/style/difficulty/multi):
- E-9-10 (dup of E-10-09 authoritative shared data) -> server-side processing beside the data.
- E-9-09 and E-4-14 (both overlapped E-2-20 spatial/temporal imagery trade-off) -> E-9-09 drone photogrammetry vs lidar under canopy; E-4-14 archived imagery for historical change.
- E-6-16 (text sorting, near-copy of bank 802 item and E-7-06) -> nearest-N selection (ORDER BY distance LIMIT) vs fixed radius.
- F-6-14 (z-factor, dup of F-3-04) -> reclassify to common scale before weighted overlay.
- F-9-05 (dup of F-7-04 password hashing) -> vulnerability scan vs penetration test.
- F-5-11 (GML, F-2-08/F-2-16 already cover GML) -> NetCDF for multidimensional grids.
- F-10-11 (licensing, dup of F-10-12) -> Restricted data request from consultant (agreement + owner approval), multi-select [0,2].
- F-8-02 (slope classes, dup of F-6-07) -> tracing a closed-ring vertex average (prints 2.4 2.4).
- F-1-11 (great circle, dup of F-1-07) -> WGS 84 polar flattening (~43 km).
Checked new items against all existingBankForAvoidance lines (keyword greps); length-balanced E-9-09, F-5-13, F-6-14, F-9-05. All catN validate OK; balance.mjs BALANCED.

## Spot review (18 items: E-2-08 E-8-07 E-2-04 F-5-13 E-9-10 E-9-09 E-4-14 E-6-16 F-6-14 F-9-05 F-5-11 F-10-11 F-8-02 F-1-11 E-6-02 E-3-02 F-10-04 E-10-04)
Solved independently, arithmetic recomputed (E-2-04 24 MB, F-8-02 2.4 2.4, F-1-11 ~43 km, E-6-02 6 cells), both figures rendered and viewed. Checked 18, changed 0.
