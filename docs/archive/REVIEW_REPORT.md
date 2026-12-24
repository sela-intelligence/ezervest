# Review report (2026-12-06)

## Done (no feature removed; nothing deleted)
1. **Stale copies archived** to `_archive/` (ignored by Hosting). `portal.html` loads only `js/*` and root `brand.css`, so the root `core.js, member.js, nowpay.js, shared.js, state.js, admin.js` and `css/brand.css` were never used and were older than the `js/` versions (e.g. root core.js lacks live notices, messages, business proposals). Editing them would have had no effect.
2. **Newer test now runs.** `js/prodev.rules.test.js` (adds referee <=5 and career stage <=20 tests, matching the rules at firestore.rules lines 1149/1157) was in a folder `npm test` never scans. It replaces the older root copy (kept as `_archive/stale-root-copies/prodev.rules.test.OLD.js`).
3. **`tools/bump-version.sh` fixed.** It read only the first `?v=` number and so bumped only files sharing that number; most assets kept cached versions. It now raises every `?v=N` by one.
4. **`firebase.json`:** added HSTS, and a `Content-Security-Policy-Report-Only` header (cannot break anything; browser console only). Added `_archive/**` and this report to the Hosting ignore list.
5. **Checks run:** `node --check` on all 24 JS files passes; `firebase.json` valid; every file referenced by `portal.html` exists.

## NOT done / needs you (cannot be done offline, or are decisions)
- **`npm test` not run** (no network, emulators not installed). Run it before deploying rules, then `firebase deploy --only firestore:rules,storage` before hosting.
- After the CSP report-only header has run a while with no console violations, switch it to enforcing. Add SRI hashes to the Firebase and ExcelJS script tags (command in DECISIONS_REQUIRED.md #5).
- Administrator is one hardcoded Gmail (rules + portal). Protect it with a hardware key; consider two admins via custom claims.
- Maker-checker on CFO entries, officers able to read individual poll ballots, public `certs` exposing holder uid: see DECISIONS_REQUIRED.md.
- Get legal/privacy review before collecting real NINs.
- Duplicate governing PDFs sit in the repo root and `documents/` (only `documents/` is linked). Left as is in case old links exist.
- Missing from this archive though the README mentions them: `tests/` folder and `.github/workflows`. Restore from your repo if they exist.
- Six `portal.html.before-*` backups and a nested 6.5 MB zip are already excluded from Hosting; consider keeping them in Git history only.
- Not audited line by line: XSS in the ~40 `innerHTML`/`document.write` sites (the `esc()` helper is used in the ones sampled), and all 1,300 lines of rules.

## Secretariat -> all portals (follow-up)
Fixed: live meetings/announcements/minutes/agendas/resolutions/actions everywhere; member and officer *Resolutions & actions* page; agenda on the Calendar; Calendar added to Admin/CFO/CIO/Auditor menus. Details in CHANGELOG v20. Still to verify live: Firebase behaviour and `npm test`/screen-check (not runnable offline). Open: rules let members read draft agendas and others' actions by direct query (hidden in the UI only).

## Message ticks (follow-up)
Grey/gold/blue ticks added to private messages (CHANGELOG v21). Deploy `firestore.rules` BEFORE the website, and run `npm test` (new receipt tests in `community.rules.test.js`).

## Gold tick with portal closed (follow-up)
Web push added (CHANGELOG v22, `PUSH_SETUP.md`). Needs the Blaze plan, a VAPID key and `firebase deploy --only functions`; dormant until then. Untested on real devices.
