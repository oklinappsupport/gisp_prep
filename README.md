# GISPrep Lab

An open-source study studio for the **GISCI GISP® Geospatial Core Technical Knowledge Exam**, built around the
**2019 exam blueprint** (10 knowledge categories, 45 KSAs) that GISCI uses through the December 2026 exam.
It runs in any browser, works on phones, keeps progress in name-only profiles, and needs no build step,
dependencies or API keys.

![Overview](screenshots/overview.jpg)

> **Not affiliated with or endorsed by GISCI.** GISP® and the exam names are GISCI's marks. Every question in this
> repository is original practice material; none is an official, retired or recalled GISCI exam question.
> See [Content and provenance](#content-and-provenance).

## Features

- **964 original questions** across all 10 categories and all 45 KSAs, each with an explanation, KSA tag and a
  concept reference.
- **Mock exams** with a four-hour clock that keeps running across devices:
  - Fresh advanced (100 blueprint-weighted items, unseen first), Endurance (160 = 100 scored + 60 simulated pretest);
  - fixed 100-item Forms A–D;
  - **Practice Exams E and F**: two separate 160-question exams with scenario, calculation, SQL/pseudocode,
    diagram and multi-select questions, weighted by the 2019 blueprint.
- **Practice studio** with filters by category, KSA and difficulty; immediate explanations; confidence tracking.
- **Mistake review** by category or KSA, mixing missed bank questions with your own.
- **My questions**: paste a question from any source (choices and "Answer:" are split automatically),
  tag it with a KSA, including select-all-that-apply questions.
- **Import GISCI PDF**: reads *your own downloaded copy* of GISCI's free study guide or official practice exam in the
  browser and saves its questions to your profile only (nothing GISCI wrote is stored in this repository).
- **Flashcards** with spaced repetition (182 cards), plus an offline single-file flashcard page
  (`dist/flashcards-offline.html`).
- **Study resources**: ten worked domain notes, links to each KSA's official GISCI sample question, and a curated
  reference library.
- **Optional AI & GeoAI set** (20 questions) for GISCI's 2026 blueprint, which adds machine learning/GeoAI from
  June 2027; kept out of all 2019 mock exams.
- Profiles sync between devices and keep a previous copy on every save (the last 10 when hosted on Cloudflare);
  with HTTPS hosting the app also works offline.
  Dark and light themes; phone, foldable and desktop layouts.

| Mock exams | Diagram question | Phone |
| --- | --- | --- |
| ![Mock exams](screenshots/mock-exams.jpg) | ![Diagram question](screenshots/diagram-question.jpg) | ![Phone](screenshots/phone-practice.jpg) |

## Quick start (your own computer)

Requires **Node.js 20 or newer**. No `npm install` is needed.

```bash
git clone https://github.com/oklinappsupport/gisp_prep.git
cd gisp_prep
npm start            # serves http://localhost:4173
```

On Windows you can instead double-click **`Start GISPrep.cmd`**: it starts the server in the background, opens
your browser and prints the address for phones on the same Wi-Fi. See [docs/LAN-HOSTING.md](docs/LAN-HOSTING.md)
for home-network use and the Windows firewall helper. 中文說明：[docs/START-HERE.zh-TW.md](docs/START-HERE.zh-TW.md).

Open **Login / sync**, type any name and choose **Open profile**. The same name on another device opens the
same progress. Without a profile, progress stays in that browser. Set your own exam date under
**Backup & settings**.

> Profiles are **name-only, with no password**. Anyone who can reach your server and knows a name can open that
> profile. Use it on a network you trust, or for a small group, not as a public multi-user service.

## Host it online (Cloudflare, free tier)

The same app runs on Cloudflare Workers with a D1 database (`cloudflare/worker.mjs`, `cloudflare/schema.sql`),
which gives HTTPS, so phones can install the offline copy.

1. Create a free [Cloudflare](https://dash.cloudflare.com/sign-up) account.
2. Windows: double-click **`Deploy to Cloudflare.cmd`**. Other systems: `node deploy-cloudflare.mjs`.
3. The first run opens a browser to log in, creates a D1 database named `gisprep` in **your** account, writes its id
   into `wrangler.jsonc` (the committed id is a placeholder), creates the tables, copies any local profiles from
   `data/profiles/` that are not online yet, and publishes to `https://gisprep.<your-subdomain>.workers.dev`.
   Re-run it after changing questions or app files; online progress is never overwritten.

To take a deployment down: `npx wrangler delete` (the site) and `npx wrangler d1 delete gisprep` (the data);
export first with `npx wrangler d1 export gisprep --remote --output backup.sql` if you want to keep it.

## Your data

- **Local server:** `data/profiles/` (one JSON file per profile, named by a hash), with the previous version of each
  in `data/backups/`. `data/` is git-ignored. Back it up.
- **Cloudflare:** the `profiles`, `sessions` and `history` tables in your own D1 database.
- **Any time:** **Backup & settings → Download backup** saves a JSON file; **Upload backup** merges or replaces.
- No analytics, trackers, cookies beyond the login session, or third-party scripts or fonts; the bundled pdf.js
  (Apache-2.0) is served from the app itself.

## Content and provenance

- All questions were written for this project, most with AI assistance, then checked: every answer re-solved
  independently before reading the key, calculations recomputed, diagrams rendered and inspected, reference links
  opened, duplicates removed, and option lengths balanced so "pick the longest answer" does not work
  (`tests/guessability.test.mjs`). The briefs, validators and review logs are in `tools/gen-ef/` and `tools/gen-ai/`.
  Mistakes are still possible: please open an issue if you find one.
- Each question shows where it came from (original bank, AI-written form, your own, or imported from your GISCI copy).
- GISCI's study guide, sample questions and practice exams are **linked, never copied**. The import feature parses a
  PDF the user downloaded, inside their browser, into their own profile.
- Practice percentages are raw scores, not GISCI's scaled score, and do not predict a pass.
- Exam facts (dates, blueprint, format) were checked against gisci.org in late 2026 and can change; always confirm on
  [gisci.org](https://www.gisci.org/). Research notes: [docs/RESEARCH.md](docs/RESEARCH.md).

## Project structure

```
dist/                 the whole web app (static files, ES modules)
  app.js              UI and routing          core.js          study logic, scoring, state validation
  bank.js             core bank + imports      advanced-*.js    question forms (C/D, E/F, AI set)
  ksa.js              45 KSAs + GISCI links    guide-import.js  in-browser GISCI PDF reader
  profile-sync.js     profile login/sync       sw.js            offline service worker
server.mjs            local server (server-app.mjs), launch.mjs for the Windows launcher
cloudflare/           Worker, D1 schema, API checks
tools/                build scripts for forms, printable exams and offline flashcards; question briefs and reviews
tests/                node:test suites
docs/                 LAN hosting, Chinese quick start, research notes, test history
```

Question IDs are stable and progress refers to them: never reorder the rows in `dist/bank.js` or reuse an ID. Add new
questions with new IDs, and bump the cache name in `dist/sw.js` whenever app files change.

## Development

```bash
npm test             # all unit and integration tests (node --test)
npm run check        # syntax check of app and server files
npx wrangler dev     # run the Cloudflare version locally; then: node --test cloudflare/api.check.mjs
```

Contributions are welcome, especially corrections to questions (cite an authoritative source), accessibility
fixes and translations. Please keep questions original and do not paste text from GISCI or other copyrighted
material.

## License

[MIT](LICENSE). The bundled `dist/vendor/pdf*.mjs` is Mozilla pdf.js under the Apache License 2.0
([dist/vendor/PDFJS-LICENSE.txt](dist/vendor/PDFJS-LICENSE.txt)).
