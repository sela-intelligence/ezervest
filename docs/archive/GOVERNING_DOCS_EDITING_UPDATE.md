# Governing documents: online reading and amendment editing — 4 December 2026

## What changed
- Members read each governing document online (Governance page -> **Read online**), print it to PDF, and see the amendment record.
- The verified administrative email edits any of the eight documents (menu: **Edit governing documents**).
- Formatting kept: Title/H1-H4 headings, gold lead line, bold, italic, underline, strikethrough, font family, font size, colour, alignment, lists, links, tables. Pasting from Word or Google Docs keeps these and drops scripts, images and unsafe styles.
- Each amendment moves the document to the next version (1.0 -> 1.1 -> 1.2 ...); the "VERSION" line at the top of the text is updated for you.
- Each amendment records its authority (a passed resolution, or a described vote) and a summary, and becomes revision 1, 2, 3... Revision text is kept permanently and cannot be altered or deleted.

## Files
`js/governance.js` (new), `governance-content.js` (original text), `portal.html` (script tags), `js/core.js` (load, menu, route), `js/member.js` (`docs()` buttons), `css/portal.css` (SECTION 28), `firestore.rules`, `firestore.rules.test.js`.

## Checked
- Sanitiser, editor commands, paste, save and reader tested in headless Chromium against a stubbed Firebase: all eight original documents pass through the sanitiser unchanged; scripts, event handlers, images and `javascript:` links are removed.
- JavaScript syntax checked. **Not run:** Firestore rules tests (need the emulator), a live Firebase save, or a signed-in test as the real administrator.

## Decision needed from leadership
Acknowledgements are still recorded per portal version (`DV` = 1.0), and the two acknowledgement trackers still say "Version 1.0". After an amendment, members are not asked to re-acknowledge. Options: (a) keep; (b) ask members to re-acknowledge an amended document (acknowledgement id would include the revision, and the two acknowledgement trackers would be updated). Also note the original PDFs are not regenerated; the online text is the current record.
