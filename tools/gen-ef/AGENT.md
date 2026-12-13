# Brief: write original GISP practice-exam questions (two new exams, E and F, dated Dec 8, 2026)

You are writing questions for GISPrep Lab, a private study site for a candidate sitting the GISCI GISP
Geospatial Core Technical Knowledge Exam in December 2026 (2019 Exam Blueprint).

Inputs (read them fully first):
- /home/claude/b2/gen/spec.txt — the candidate's specification. Follow sections 6, 7, 8, 9, 10 and 12 closely
  (exam style, subject coverage, visual items, SQL/pseudocode items, quality rules). Ignore its output-format
  sections 11 (we assemble the exam ourselves) — use the JSON format below instead.
- /home/claude/b2/gen/in/catN.json — your category: its official 2019 KSAs (code + official name), the exact
  list of slots to fill, and `existingBankForAvoidance` (questions already in the site).

Write ONE question per slot, into /home/claude/b2/gen/out/catN.json (a JSON array). Each item:
{
 "slot": "E-3-07", "exam": "E", "ksa": "303", "style": "...", "difficulty": "...", "multi": false,   // copy from the slot exactly
 "topic": "Short topic label (≤8 words)",
 "prompt": "Question text. For sql-pseudocode-workflow items include the SQL / pseudocode / numbered workflow in the prompt (use \n line breaks). Multi-select prompts MUST end with: Select all that apply.",
 "options": ["four", "plain", "answer", "choices"],          // no "A." prefixes, no all/none of the above
 "answer": 2,                                                // single-answer items: index 0-3
 "answers": [0, 2],                                          // multi items INSTEAD of answer: 2-3 sorted indexes
 "explanation": "1-2 sentences: why the key is right, and briefly why the most tempting distractor is wrong. For calculations show the arithmetic.",
 "figure": "<svg ...>...</svg>",                             // ONLY for style "visual"
 "reference": "https://..."                                  // optional: a real, stable authoritative page for the concept (OGC, ISO, USGS, NOAA/NGS, GPS.gov, UCGIS BoK, GISCI ethics). Omit if unsure. Never invent URLs.
}

Rules that matter most:
1. ORIGINAL and TECHNICALLY CORRECT. Exactly one defensible best answer (or the exact set for multi-select).
   Do not copy or paraphrase GISCI's official sample/practice questions. Do not invent standards, KSA codes,
   citations, or GISCI rules. GISCI ethics items must reflect the actual GISCI Code of Ethics / Rules of Conduct;
   if unsure of exact wording, test the principle, not a quote.
2. Match the slot: KSA (keep the question squarely inside that KSA's official name), style, difficulty
   (Easy = one concept; Intermediate = apply a concept to a situation; Advanced = combine concepts, spot a
   limitation, or choose among several plausible solutions), multi.
3. Exam E and exam F are two SEPARATE exams. Within your category no two items (E or F) may test the same
   underlying fact or scenario, and none may duplicate an item in existingBankForAvoidance.
4. Professional exam wording ("Which is the BEST approach?", "Which statement is TRUE?", "MOST likely…").
   Realistic GIS situations. No software-menu trivia, no version-specific behaviour.
5. Distractors: plausible and same grammatical form/length as the key. The key must NOT habitually be the
   longest or most qualified option; vary which index is correct (roughly even across A-D).
6. Visual items: the figure must contain everything needed to answer, every needed label, and the prompt must
   say "the diagram". SVG rules: viewBox set, width="100%" with max about 520x340 units, first child a white
   background <rect>, dark strokes (#222/#333), light fills, <text> with font-family="sans-serif" and
   font-size 12-15, only basic shapes/paths/text/lines/polygons/g/defs/marker. No <style>, scripts, images,
   links, url(), or event attributes. Under 9000 characters. Draw it carefully: check that the geometry
   (e.g. overlaps for INTERSECT/UNION) really shows what your key says.
7. Calculations: use clean numbers; re-compute your arithmetic; put the working in the explanation.
8. SQL/pseudocode: short, standard SQL / plain pseudocode or Python-like snippets; ask what it returns/does.

When done, run:  node /home/claude/b2/gen/validate.mjs /home/claude/b2/gen/out/catN.json /home/claude/b2/gen/in/catN.json
and fix everything it reports until it prints OK. Then re-read every item once more as a strict exam reviewer
(is the key truly correct? any second defensible answer? does the diagram match?) and fix problems.
Reply with only: the OK line, and a list of any items you were unsure about (slot + why). Do not paste the questions.
