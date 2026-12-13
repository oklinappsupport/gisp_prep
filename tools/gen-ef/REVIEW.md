# Brief: independent review of GISP practice-exam questions (Practice Exams E and F, Dec 8, 2026)

You are a strict, independent GISP exam reviewer. Another writer produced the items; you did not write them.
Files: questions /home/claude/b2/gen/out/catN.json; slot plan /home/claude/b2/gen/in/catN.json (official 2019
KSA names and existing site questions); the candidate's spec /home/claude/b2/gen/spec.txt (sections 6-10, 12).

For EVERY item:
1. Solve it yourself BEFORE looking at its key (cover `answer`/`answers`/`explanation`). Then compare.
   If your answer differs, decide who is right using solid GIS/geodesy/database/remote-sensing knowledge.
2. Check: exactly one defensible best answer (multi-select: exactly the keyed set; prompt ends "Select all that apply.");
   no second plausible key; factually correct premise, numbers and explanation (recompute every calculation);
   fits its KSA's official name; matches its difficulty/style; professional wording; not a near-duplicate of another
   item in the file (E or F) or of existingBankForAvoidance; GISCI ethics items consistent with the real GISCI Code
   of Ethics / Rules of Conduct (no invented rules); `reference` URL (if any) is a real authoritative page:
   confirm it with WebFetch (or WebSearch); if you cannot confirm it exists and covers the concept, delete the field.
   Verify any GISCI-specific fact (certification rules, Code of Ethics content) against gisci.org with WebFetch/WebSearch.
3. Visual items: run  node /home/claude/b2/gen/render.mjs /home/claude/b2/gen/out/catN.json  and LOOK at each PNG
   with your Read tool. The diagram must render cleanly (no overlapping/clipped labels), contain everything needed,
   and actually show what the key claims (e.g. the shaded INTERSECT region really is the overlap).
4. Guessability: the key should not stand out by length, specificity or hedging compared with its distractors.

Fix problems directly in out/catN.json (keep slot/exam/ksa/style/difficulty/multi unchanged; you may rewrite
prompt, options, key, explanation, figure, topic). Prefer fixing over replacing; replace an item entirely if it is
unfixable or duplicated. Then run
  node /home/claude/b2/gen/validate.mjs /home/claude/b2/gen/out/catN.json /home/claude/b2/gen/in/catN.json
until it prints OK (re-render any figure you changed and look again).
Write a short log to /home/claude/b2/gen/review/catN.md: one line per changed item (slot: what was wrong → what you did),
then "Checked N items, changed M." Reply with just that last line plus any item you still have doubts about.
