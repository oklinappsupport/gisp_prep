# Verification record

Launcher update: three additional test groups pass for physical/Wi-Fi address selection, actual detached server startup and readiness on an isolated free port, duplicate-start reuse, and refusal of an unrelated occupied port. Automated tests use `openBrowser:false`; they do not invoke the default browser-opening command. Syntax checks cover 12 application/server/launcher files.

## November 7 version 2 verification

- **20 automated groups pass**: retained study-logic checks plus disjoint advanced forms, unseen-item selection, 160-item/100-scored separation, idempotent legacy merge, server profile isolation, filesystem persistence across restart, previous-version backup, malformed-state rejection, concurrent revision conflict, name normalization, and client save/pull race handling. A same-browser cross-profile cookie test rejects a request bearing the wrong expected profile name.
- Bank: 364 unique original questions, 200 Challenge items at exact double blueprint quotas, 182 recall cards, all 45 KSAs, valid source keys and four distinct choices. Existing initial IDs and historical answer indices remain unchanged.
- Browser: created an isolated QA profile, answered an advanced grid-to-ground calculation with randomized option positions, checked its correct explanation, confirmed Saved on server, signed out, opened a distinct empty profile, reopened the original profile and retrieved its completed 1/1 practice result.
- Browser: started a 160-item endurance mock, selected an answer and flag, saved and reloaded. The answer/flag/order persisted and the four-hour timer continued. Submitted the synthetic incomplete test; result showed 160 presented, 100 scored and 60 excluded simulated pretest items. Review and domain scoring used the scored subset.
- Cross-origin browser check: a separate localhost tab with independent cookies and local storage signed into the same QA name used on the LAN-IP tab. It loaded 161 attempts and two completed sessions from the server. This exercises genuinely separate client storage/session contexts; no physical second device was operated.
- Initial QA profiles were signed out after tests. Test-only server files are excluded from distributable archives, as are all personal data files.
- Updated UI: ten included review notes rendered, a worked projection example expanded correctly, and advanced mock pages had no horizontal document overflow at 344 px and 853 px viewport sizes. Browser console reported no warnings/errors in the exercised flows. Final mock-studio screenshot is `screenshots/mock-v2.jpg`.

The older entries below describe earlier versions. Current setup and storage behavior are documented in README.md and START-HERE.md.

Environment: Windows, Node.js 22.23.1, October 29, 2026. No third-party runtime dependencies.

## Automated

`npm test`: ten passing test groups:

1. 164 unique original items, four unique options each, valid answers/references, all ten domains, all 45 KSAs, 82 recall cards and sufficient per-domain mock capacity.
2. 100 independently generated mock forms, each with 100 unique items and exact domain allocation.
3. Practice recording once per checked item, correct scoring and unanswered-item handling at finalization.
4. Mock answer history isolated until final submission; active-session import validity and four-hour deadline.
5. Latest-answer mistake resolution while preserving historical analytics.
6. Four spaced-review ratings and due-date transitions.
7. Invalid versions, dates, IDs, malformed schedules, inconsistent correctness and invalid sessions rejected on import.
8. Full JSON roundtrip of notes, bookmarks, flags, active answers and review schedules.
9. Known buffer-distance boundary cases and spherical Mercator factors.

A tenth scheduling check confirms overdue reviews take priority over new cards.

`npm run check`: syntax checks for application, core logic and question bank.

Local HTTP response: 200 at `http://localhost:4173`. An initial path-normalization bug discovered in this check was corrected before browser QA.

## Browser exercised

- Dashboard zero-data states and visual layout inspected.
- Bank disclosure opened; original question and explanation rendered.
- Single-question practice started; incorrect option selected and checked; expected explanation shown; mistake count became 1; choices locked after checking.
- Practice submitted; result showed 0/1, correct domain breakdown and expandable review.
- Flashcard revealed and rated Good; available count changed 82 → 81; reload retained the schedule.
- Buffer answer of 1 at 100 m accepted; raster changed 30 m → 60 m and reported 10×10 → 5×5 cells; projection lab reported 2.00× local area scale at 45°.
- 100-item mock started with 04:00:00 timer; explanation absent; answer and flag retained after reload; timer continued rather than resetting.
- Backup download completed; downloaded JSON validated with project validation code, retaining the practice history, flashcard schedule and active mock.
- Invalid-version JSON rejected with restore disabled.
- Synthetic expired-mock fixture validated and imported; it auto-submitted immediately and showed 0/100 with all unanswered items recorded and exact category counts.
- Phone-sized viewport inspected; no horizontal document overflow (375 px content and scroll width). Normal viewport restored afterward.
- Browser console reported no warning or error entries during the exercised flows. Generated test progress was reset before handoff; the original exported browser-test backup remains in Downloads.
- After stopping the owned local server, reloading the dashboard succeeded from the service-worker asset cache in the tested browser.

Synthetic fixtures in `tests/fixtures` contain only generated test state. Never import them into a workspace whose progress you want to retain. An import replaces progress.

## Limits

Tests check implementation behavior and structural content integrity, not psychometric equivalence to the official exam. Question accuracy has not been independently certified by a qualified instructor. Different browser storage policies, service-worker caching and accessibility technologies may behave differently. Only the browser checks explicitly listed above should be treated as observed verification.
`nOctober 29 update: dark default and theme persistence verified in browser. Network IP returned HTTP 200 locally. Folded-phone (344 px) and unfolded (853 px) viewports had no horizontal document overflow. Remote-device access is unverified: firewall rule creation requires administrator access and was denied in this session.
October 31: confirmed appointment target December 11, 2026. Countdown uses calendar-date arithmetic to avoid the fall daylight-saving extra-hour rounding error. Regression verifies October 31 to December 11 = 41 days; all 11 test groups pass. Existing opening-day defaults migrate without changing study history.

Backup-upload update: dedicated profile-bar Upload backup link and page verified in browser. A synthetic downloaded JSON with one completed correct practice session validated and imported using Merge into an isolated QA server profile. Saved on server appeared; analytics showed exactly one attempt and one completed session. QA profile signed out afterward.
