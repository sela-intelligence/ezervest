# Ezervest — Secretary Workspace Update (v2: scheduler added)

Validation level: STATIC / SOURCE ONLY. The portal script and test file pass a JavaScript syntax check and the absence-report logic was
smoke-tested with sample data. Nothing was run against live Firebase or the Firebase Emulator; the new rules have not been compiled by Firebase.

## New Secretary pages (menu: Secretary workspace)
1. **Meeting agendas** — pick a scheduled meeting, edit a standard agenda (add, remove, reorder, owner, minutes), save a draft, or
   **Publish & notify**, which also posts a "meeting" announcement on every member's Overview. "Copy for WhatsApp" copies plain text.
2. **Resolutions & actions** — permanent, auto-numbered resolution register (R-YYYY-NNN, can be filled from a closed motion) and an action
   log (task, responsible member, due date, optional linked resolution). Assigning an action notifies the member; actions are marked done by
   the Secretary. CSV export for both.
3. **Absence & compliance** — monthly report from the attendance register. An absence with an accepted apology counts as excused.
   Flags members absent without excuse in two consecutive months, can **notify the CFO** to consider a fine, and can open a formal review.
   It reports attendance only; savings default must be confirmed with the CFO. CSV export.
4. **Formal reviews** — now in the Secretary menu, with a new "Open a formal review" selector (previously only reachable from member management).

## Database changes (firestore.rules)
New collections: `agendas/{eventId}`, `resolutions/{R-YYYY-NNN}`, `actionLog/{id}`.
- Written only by the Secretary or the verified administrator; readable by active members.
- Resolutions are immutable and the document id is the number, so numbers cannot be reused (two officers saving at once: the second save is refused).
- Agendas must belong to an existing meeting, hold 1–20 items, and a published agenda can be amended but never reverted to draft.
- Action log entries can only move from open to done, once.
- Tests added at the end of `tests/firestore.rules.test.js`.

## Deploy
1. `firebase deploy --only firestore:rules` (publish rules BEFORE the new portal.html).
2. `firebase deploy --only hosting`.
3. Run `tests/firestore.rules.test.js` in the emulator.

## Not included (decisions for you)
- Members cannot yet see the resolution register or their own actions in the portal (rules already allow reading); they are told by notice.
- Conflict-of-interest and complaints registers, and a governing-document version register, are not built.

## v2 — Schedule & send meetings (new Secretary page "Schedule & send")
- **Schedule / edit / cancel** meetings with a proper form (title, date, time EAT, venue, note, alerts). The Secretary can now change or cancel
  *any* meeting, not only ones she created (rules updated). The old pop-up editor is replaced for the Secretary; the Calendar page links to the scheduler.
- **Send to every member's portal:** one inbox notice per active member plus an announcement on every Overview. Sent automatically on save
  (tick box), or later with "Send to all member portals". Edits send "Meeting updated"; cancelling offers a cancellation notice.
- **WhatsApp:** "Send on WhatsApp" opens WhatsApp with a ready message (date, venue, note, and the agenda if it has been published). She picks the
  Ezervest group or contacts and taps send. A web page cannot send WhatsApp messages by itself (that needs the paid WhatsApp Business API), and
  members' phone numbers are visible only to the administrator, so one-tap messages to each member are not built.
- **Schedule digest:** choose 30/60/90 days, 6 months or all upcoming; preview the list; send to all portals, WhatsApp, or copy.
- **Plan the monthly meetings:** creates the last Friday or Saturday at 20:00 for 1–12 months, skipping dates that already have a meeting.
  It does not know public holidays (e.g. last Friday of December 2026 is 25 December); edit those dates afterwards.
- Rules: `events` update now also allows the `remind` field (max 5) and no longer requires the Secretary to be the creator; delete likewise.
  Tests added to `tests/firestore.rules.test.js`. Deploy order unchanged: rules first, then hosting.
