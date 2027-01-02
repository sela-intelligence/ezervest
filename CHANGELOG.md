# Changelog

## EzerPage (2027-01-02)
- Dark theme by default across website, portal and EzerPage, with a light switch.
- Redesigned list layout and icon, full text controls, PDF download.
- Rich text formatting in notes.
- Notes app for all members (offline), password-locked private notes, Officer Record, and an opening choice. Deploy firestore.rules.

## v29.60 (2027-01-02) - Subscription carry-over
- Members on the portal by 2 January 2027 are next asked for a subscription in 2028. The 2026 subscription (UGX 5,000) covers 2027; anyone who has not paid it still owes it.
- People joining from 3 January 2027 pay the 2027 rate as before. No rules change.
- Fixed: the New Year flier did not show because its file loaded before sign-in was set up.
- The reminders box now waits until the New Year flier is closed.
- New design for the slow-loading screen; it retries by itself when the connection returns.
- Each member gets a 2026 statement (membership, savings, subscription) as a PDF, from a "Download My Statement" button under the New Year flier. It keeps showing until downloaded. No rules change.

## v29.59 (2026-12-28) - Role Description
- Shown only to officers and office holders. No rules change.

## v29.58 (2026-12-28) - Menu
- Role Description, Call centre, Office applications and Forms and consent are ordinary menu rows under "More".
- Call centre shows only to callers, the Welcome House, the Chair, Vice and Auditor; Office applications is hidden from the Administrator.
- The call list phone update moved to Offices and appointments. No rules change.

## v29.57 (2026-12-28) - Sign-in layout
- The password box is normal size again (the Office applications panel used the same ID).
- The Forms and consent panel no longer shares an ID with the reading activity menu. No rules change.

## v29.56 (2026-12-28) - Forms, consent and approvals
- Officers see messages sent to merged offices.
- Certificates take the Chairperson from Offices and appointments.
- Forms and consent: monthly report, conflict declaration, handover, member data consent.
- The Chairperson or Vice Chairperson can give the second payment approval.
- An investment is marked approved only with a closed poll that passed.
- **Publish `firestore.rules`** (required).

## v29.55 (2026-12-28) - Office alignment
- Separate Chairperson and Vice Chairperson, one holder each. **Re-appoint the Vice Chairperson.**
- InvestaRoom is led by the CIO only. The Auditor holds no other office.
- The CIO cannot review their own proposal; the HR Manager cannot assign calls to themselves.
- The Administrator can appoint from an application when no one can interview it.
- Messages to merged offices show again for members.
- HR no longer proposes appointments (unused code removed).
- **Publish `firestore.rules`** (required).

## v29.54 (2026-12-28) - New offices
- Chairperson, Vice Chairperson, Investment Committee (Research and Due Diligence, Real Estate and Assets, Business Ventures, Portfolio Monitoring and Risk, Ezer Innovation Hub), Human Resource Manager, Receptionist and Relationship Officer.
- The Administrator appoints people under Menu > Offices and appointments. A person's existing role does not change.
- Each office has a page and member messages. Chair and Vice approve resolutions and minutes; investment offices recommend proposals; HR proposes appointments and the Relationship Officer recommends new members, both confirmed by the Administrator.
- **Publish `firestore.rules`** (required).

## v29.53 (2026-12-28) - Menu footer wording
- The menu footer shows "Authorised access" with the role and "Ezervest Digital Twin" again, in the website footer design. No rules change.

## v29.52 (2026-12-28) - Menu end and footer
- Sign Out and the footer now appear after the last menu button, not fixed over the list.
- A tapped or current menu button turns gold with no box around it.
- The menu footer follows the website footer. No rules change.

## v29.51 (2026-12-28) - Menu, scrolling and sign-in
- The menu stays open when the page refreshes itself, and no longer leaves the page unable to scroll.
- One Sign Out for every member and officer, directly above the menu footer.
- Sign-in page: name shown once, Website link moved to the header, form visible on the first screen. No rules change.

## v29.50 (2026-12-28) - Cleaner opening
- One splash in place of two looks: the logo stays where the phone's own opening icon showed it, with the name at the bottom.
- The splash now waits for member records, so UGX 0 and "due" no longer flash before the real figures. No rules change.

## v29.49 (2026-12-27) - Payment safeguards
- CFO records above UGX 500,000 (or more than 16 shares) need the Administrator's approval as well.
- NowPay approval asks for the statement amount and a bank reference that can be used once.
- Transaction IDs that differ only by dots, dashes or underscores now count as the same; an ID cannot be claimed without a payment. The Administrator can release a mistyped one.
- Bank account changes are recorded, shown on NowPay and notified to officers.
- Edits to amounts need a new audit record.
- Large reversals, deletions and reductions also need the Administrator.
- Smaller records for one member and one date that add up to more than UGX 500,000 are held for approval in the app and listed for the Administrator.
- **Publish `firestore.rules`** together with the website (required).

## v29.48 (2026-12-26) - Free file sending
- Chat attachments (up to 5 MB) are saved in the database instead of Storage. **Publish `firestore.rules`** (required).

## v29.47 (2026-12-26) - Share books
- Share button sends a summary, a link to the book and the Ezervest hashtags. The Administrator can edit summaries. No rules change.

## v29.46 (2026-12-26) - Support removed from Services
- Members use Ask an office instead. The CFO and Auditor question screens are unchanged.

## v29.45 (2026-12-26) - Services screen
- Removed the "Your account" banner.

## v29.44 (2026-12-26) - Knowledge library redesigned
- Book shelf with covers, Books and Member notes tabs, one search for both, brand colours only. No rules change.

## v29.43 (2026-12-26) - Badges page redesigned
- Overview, Collection and My notes tabs; medal gallery; each experience on its own page. Badge rules unchanged.

## v29.42 (2026-12-26) - Knowledge library back in the menu
- The menu filter hid it from every role.

## v29.41 (2026-12-26) - CFO moves misallocated money
- The CFO can move approved payments between Savings, Subscription and Fines (Member accounts, Move button). Audited, member notified. No rules change.
- Added the MTN and Airtel icon files.

## v29.40 (2026-12-26) - Administrator reminders
- The Administrator can send a phone reminder to all members or one member (Announcements page).
- **Publish `firestore.rules`** and update `share-reminders.yml`.

## v29.39 (2026-12-26) - Membership experiences
- Each badge opens a new experience: story, lesson, weekly action and a private note.
- The badges page shows when each badge was earned; the next-experience button opens NowPay Save.
- The Administrator can add experiences. **Publish `firestore.rules`** (required).

## v29.38 (2026-12-26) - Menu tidy-up
- Sign out moved from the top bar to the bottom of the menu. The menu heading (logo and close button) is removed.

## v29.37 (2026-12-26) - Members-only library
- The library opens only for signed-in approved members. Titles, links and PDFs are held in Firestore; the Administrator adds them in the Knowledge library.
- The public Library page now leads to sign-in, and `library/` is no longer published.
- **Publish `firestore.rules`** (required).

## v29.36 (2026-12-26) - Second member book
- The Psychology of Money (Morgan Housel) added to the Knowledge library. The Administrator uploads the PDF once.

## v29.35 (2026-12-26) - Member books
- The Final Quest (Rick Joyner) can be read and downloaded in the Knowledge library by signed-in members. The Administrator uploads the PDF once.
- Stored in Firestore (free plan), not Firebase Storage. **Publish `firestore.rules`** (required).

## v29.34 (2026-12-26) - Daily reminders, repeating prompt
- Members without phone reminders are asked to turn them on at each visit, and again 10 minutes after choosing Later.
- Share reminders appear only in the phone notification bar: the reminder card, daily pop-up and Notifications entry are removed.
- Share reminders now go out every day at about 8:00 am Uganda time.

## v29.33 (2026-12-26) - Phone reminders, badges follow shares
- A sold or transferred share now takes its badge with it.
- Members can turn phone reminders on or off from the share reminder card. A free GitHub Actions job (`share-reminders.yml`) sends them and lists them under Notifications. Setup: `REMINDERS_SETUP.md`.

## v29.32 (2026-12-26) - Account edits on request, more signatures, share badges
- A member can ask the Administrator to edit their account (My account). While the request is open the Administrator can change personal details, signature and next of kin; each save is logged and closes the request.
- Membership certificates: Chairperson, Auditor, Secretary. Shareholding certificates: CFO, Auditor, Chairperson. Older certificates still open; issue them again to add the new signatures.
- One badge per share bought, shown in the top bar, with Membership experiences, a reminder of the amount remaining for the next share, and a "Badge leaders" list for officers.
- A quick second tap on the menu no longer reloads the portal.
- **Publish `firestore.rules`** (required).

## v29.31 (2026-12-26) - Smaller network icons with names
- "Pay from" heading and names added. Optional icons/net-mtn.png and icons/net-airtel.png replace the current artwork when present.

## v29.30 (2026-12-26) - Network icons without cards
- MTN and Airtel icons stand alone, larger, with shadow and press effect.

## v29.29 (2026-12-26) - NowPay network screen redesigned
- Compact header, two full-width network cards, slimmer pending payment notice. Payment steps unchanged.

## v29.28 (2026-12-26) - Offshoot trees follow dividends
- Side trees appear only with dividends and grow with the total. They replace the dividend fruit.

## v29.27 (2026-12-26) - No square grids
- Removed the grid behind the Twin tree, the officer header card and the discussion chat area.

## v29.26 (2026-12-26) - NowPay moved up
- NowPay now sits directly after the next step card on Home.

## v29.25 (2026-12-26) - Next step card redesigned
- Logo removed; member name and subscription sit in their own panel above the next step.

## v29.24 (2026-12-26) - No one-sided colour on cards
- Removed side and top accent strips from dashboards and cards across the portal (override at the end of css/even-panels.css).

## v29.23 (2026-12-26) - Tree card split in two
- Tree picture and stage progress now have separate cards.

## v29.22 (2026-12-26) - My Twin split into compact dashboards
- Tree, figures, stages and replay each have their own card. Layout only.

## v29.21 (2026-12-26) - My Twin page reorganised
- Navy tree card on top, Overview, Growth and Story tabs, month strip, goal progress bar. Layout only.

## v29.20 (2026-12-26) - Twin financial growth
- Consistency circuit, growth rings, play, dividend fruit, then and now, goal outline (this device only), 12-month estimate. No data or rules changes.

## v29.19 (2026-12-26) - My Twin redesigned as a machine tree with a crown, limbs and roots
- Trunk cells, share nodes, reading panels, attendance beacons and monthly lamps. Stage names updated; growth points unchanged.

## v29.17 (2026-12-26) - Office hours notice
- A member who messages an office outside Monday to Friday, 9:00 am to 5:00 pm (Uganda time) is told it will be answered when the Offices open. No data or rules changes.

## v29.16 (2026-12-26) - Notification types
- Notices grouped by source (Finance, Meetings, Governance, General) with filters, and tagged Action needed, Decision or Information. Read from the title. No data or rules changes.

## v29.15 (2026-12-26) - Notification centre
- New card below My Twin on Home; the unread-message task it repeats is removed. Page restyled to match Money and Progress. No data or rules changes.

## v29.14 (2026-12-26) - Membership card merged into the next step card
- Name, member number, join date and Subscription moved; the separate card is removed. Styling and layout only.

## v29.13 (2026-12-26) - Membership card no longer repeats the first card
- Removed the status badge, Meetings, Reading and Dues rings, and Monthly savings. Kept name, number, join date and Subscription. No data or rules changes.

## v29.12 (2026-12-25) - Office chat redesign
- Chat list with search, Unread filter, times and counts. Full-screen conversation with date labels, bubbles, sent/read ticks and a growing message box. **Publish `firestore.rules`** (adds read receipts).

## v29.11 (2026-12-25) - Ask an office
- Home "Ask" opens a choice of five offices, each with a private chat. Officers reply from "Member messages" in their menu. New `js/office-chat.js`, `css/office-chat.css`, collection `officeMessages`. **Publish `firestore.rules` first.**

## v29.10 (2026-12-25) - Savings card in brand navy, gold sphere, four actions around it

## v29.9 (2026-12-25) - Narrower Member Home cards with open spacing
- Wider side margins; quick actions in a row under the sphere; Membership labels above values. Styling only.

## v29.8 (2026-12-25) - Member status aligned to the far right

## v29.7 (2026-12-25) - Member status sits beside the date

## v29.6 (2026-12-25) - Shorter Member Home
- Smaller greeting and sphere; more compact cards. No data or rules changes.

## v29.5 (2026-12-25) - Member Home usability
- Sphere shows this month's savings status and opens the statement. Membership rows open their pages. Meeting countdown. "Needs your attention" hides when empty. More compact greeting. No data or rules changes.

## v29.4 (2026-12-25) - Member Home cards
- Member Home now uses a navy greeting card holding the floating savings sphere, a navy "Your next step" card and white cards. Membership moved up and shows the member number. New `css/member-home.css`. No data or rules changes.

## v29.3 (2026-12-25) - Member pages use the Office design
- New `css/member-office.css`: member pages now have the same navy header, white cards, navy tiles and number cards as the officer workspaces. Styling only; no screen, data or rules changes.

## v29.2 (2026-12-25) - CFO workspace matches the other workspaces
- The CFO home now uses the same Office home as the other officers (navy header, search, Today / Workspaces, Needs attention, At a glance, Organisation Twin), with the same finance figures and six pages.
- CFO inner pages use the same navy header, tiles and Action centre layout. Forms, tables and calculations are unchanged.
- Fixed: number cards on officer pages (approvals, cash position, statements, reports) showed figures with no visible labels. No rules or data changes.

## v29.1 (2026-12-24) - Calendar dates and subscription prompt
- Dates were built with `toISOString()`, which gives the UTC date. In Uganda this moved the subscription year boundaries back one day, and showed yesterday as "today" between midnight and 3 a.m. Now uses `ymd()` (`js/state.js`).
- Overview no longer suggests an annual subscription when nothing is owed.
- New check: `tools/date-check.js`. No rules, schema or design changes.

## v29 (2026-12-24) - Investment Portfolio; digital twin content removed from the public website
- "Products and services" is now "Investment Portfolio" (`portfolio.html`): allocation pie chart above Prospective Investments, which holds the Investment Portfolio Framework.
- New CIO page "Investment portfolio" (`js/cio-portfolio.js`) publishes `portfolio/public`. **Publish `firestore.rules` first.**
- Public website: removed the digital twin page and mentions; they stay in the SelaBI Ltd member business listing. The Ezervest Digital Twin portal keeps its name and features.

## v28 (2026-12-24) - Cleanup
- Removed the unused audio meetings code (screen, styles, rules, tests, secretary tick box). Publish `firestore.rules`.
- Removed the "Rules of Engagement" link on the Page not found page.
- Removed an old zip, stale script copies, duplicate PDFs and page backups. Older update notes moved to `docs/archive/`.

## v27.1 (2026-12-12) - Fix: NowPay recorded unfinished payments
- **Cause:** tapping Pay saves a payment journey before any money has moved, and the CFO's live listener (`js/core.js`) copied every such journey into the approval queue as a pending ledger entry, so abandoned or not-yet-paid attempts showed as "payments awaiting approval" (also on the member's pending strip).
- **Fix (`js/nowpay.js`):** a journey is mirrored into the CFO ledger only after the member submits the Transaction ID from their payment message. Members still see "Not finished · add your Transaction ID" and the banner for unfinished payments.
- **Entries already recorded** are not removed automatically. The CFO's NowPay card now says how many pending entries have no Transaction ID; confirm them in the bank or reject them (the member gets a notice).
- Not run here: a live NowPay payment. Only syntax-checked.

## v27 (2026-12-12) - Notice board on every member's home page, and admin announcements
- **New banner at the top of the member Overview** (`js/noticeboard.js`, `css/noticeboard.css`): compact, one notice at a time, with Previous / Next, dots and a gentle 9-second auto-advance (paused on hover, touch or "Read more"; off for people who prefer reduced motion). Order: important announcements, other announcements from the last 14 days, then the member's own reminders.
- **Reminders (calculated from records the member can already read):** monthly saving still due, annual subscription still due, an unexcused absence with no fine record yet (fines), and a meeting in the next 7 days. Reminders and ordinary announcements can be dismissed (saved on that device; reminders return the next day or month). Important notices cannot be dismissed.
- **Admin: new Announcements page** (Officer tools; also a tile on the admin dashboard). Post a notice with a type (Important, News, Book of the month, Meeting), title, message and how long it stays visible, with a live preview. The administrator can remove notices. The Secretary can still post meeting notices from the agenda screens.
- **`firestore.rules`:** `announcements` now accepts kind `important` and an optional `expiresAt` (must be a timestamp in the future). Nothing else about announcements changed. **Deploy the rules before posting an important notice.**
- Latest-announcements query raised from 5 to 10 so an important notice is not pushed out by routine ones (`js/core.js`, `js/secview.js`).
- New tests: `announcements.rules.test.js`. **Not run here:** `npm test` (needs the emulators) and a live Firebase session. The banner logic was run in a stubbed environment only.

## v26.1 (2026-12-11) - Fix: polls rules test crashed before any test could run
- `polls.rules.test.js`: the "poll content is validated" group called `db('sec1')` while mocha was still collecting tests, before the emulator environment existed, so `npm test` stopped with "Cannot read properties of undefined (reading 'authenticatedContext')". The connection is now created in a `before()` hook. No rules or website code changed.
- Because that error stopped every test file from running, other problems in the rules tests may show up on the next CI run; they were hidden until now.

## v26 (2026-12-11) - Automatic checks on every push, and a safe repository cleanup
- **CI:** new `.github/workflows/test.yml` runs `npm run check` (meetings, push, message ticks, secretariat view) and `npm test` (Firestore and Storage rules in the emulators) on every push and pull request, so a broken rule or screen is caught before release. New `npm run check` script in `package.json`.
- **Optional manual deploy:** `.github/workflows/firebase-deploy.yml` (Actions tab > Run workflow) publishes rules and storage rules first, then the website. Needs a `FIREBASE_SERVICE_ACCOUNT` repository secret; never commit that key. Cloud Functions are still deployed by hand.
- **CODEOWNERS** now lives at `.github/CODEOWNERS` (the old root file name was ignored by GitHub). It is a commented template: add the real GitHub handles and uncomment.
- **`tools/cleanup.sh`** (dry run by default; `--apply` does it, undoable with git before you commit): removes the stale root copies of `admin.js`, `core.js`, `member.js`, `nowpay.js`, `shared.js`, `state.js` (the site loads only `js/*.js`), `css/brand.css` (unused; the site loads the root `brand.css`), the duplicate `js/prodev.rules.test.js`, the 8 duplicate root PDFs (the site reads `documents/`), `portal.html.*` backups, the nested zip, `readme.txt`, `UPLOAD-INSTRUCTIONS.txt` and `editor-preview.png`; and moves the 33 per-update notes into `docs/archive/`. Kept at the root: README, CHANGELOG, SECURITY, PRIVACY_NOTICE, DEPLOYMENT_GUIDE, EDITING_GUIDE, CONTRIBUTING, MAIL_SETUP, PUSH_SETUP, DECISIONS_REQUIRED, SCREEN_TO_CODE_MAP, LICENSE. `firebase.json` now ignores `docs/**` so the archive is not published.
- **Tried on a copy of your project:** after the cleanup the repository went from about 18 MB to 5.9 MB, every file `portal.html`, `index.html` and `verify.html` load still exists, all four node checks pass and all JS files pass a syntax check. **Not run:** the workflows on GitHub, `npm test`.

## v25 (2026-12-11) - Editing a meeting moves its audio room
- **Secretary > Schedule & send meetings > Edit:** changing the title, date or time of a meeting now changes its audio room too (if it has one and it has not started). The page says "Audio room updated", or says what to do if it could not be.
- **`firestore.rules` changed (publish it before the website):** an officer (Administrator, CFO, Secretary, CIO) may change only the `title` and `start` of a *scheduled* audio meeting. Host, status, length and agenda still cannot be changed this way, and a live or ended meeting cannot be edited. Tests added to `meetings.rules.test.js` (6 cases).
- Files: `firestore.rules`, `js/meeting.js` (v3), `js/secretary.js` (v10), `portal.html`, `meetings.rules.test.js`, `tools/meeting-check.js` (40 checks).
- **Not run:** `npm test` (the new rules cases), an edit in the browser.

## v24 (2026-12-11) - One form schedules the meeting and its audio room
- **Secretary > Schedule & send meetings:** a new box "Also open an audio room for this meeting" (with a length: 1, 1½, 2 or 3 hours) creates the calendar meeting and its audio room together. The portal notice, inbox message and WhatsApp text then also say where to join (Services > Audio meetings). Only shown to officers who may open a room, and only when scheduling a new meeting, not when editing.
- **Cancelling** a meeting on that page also cancels its audio room (matched by title and start time). If no room exists, nothing else happens.
- **If the room cannot be opened** (for example the new rules are not published yet), the meeting itself is still saved and the page says so.
- **No rules or schema change:** the calendar `events` records are untouched; the room is a normal `audioMeetings` record created under the v23 rules. Changed files: `js/secretary.js` (v9), `js/meeting.js` (v2), `portal.html`, `tools/meeting-check.js` (now 39 checks).
- **Not run:** a real schedule-and-cancel in the browser, `npm test`.

## v23 (2026-12-11) - Audio meetings (Services > Audio meetings), ported from the Junior Investors portal
- **What members get:** officers schedule an audio meeting; every active member sees it, gets a countdown, can add it to Google Calendar or an .ics file, and joins by audio from the browser (no app). Lobby with microphone check, then a room with speaker stage, audience, raise hand, emoji reactions, in-meeting chat, agenda, minutes, meeting timer and connection quality. The host can make a speaker, mute, lower hands and end the meeting for all. Attendance is recorded when someone joins.
- **Who does what:** Administrator, CFO, Secretary and CIO can schedule, host and speak. The **Auditor joins as a listener only** and can read the attendance records (independent oversight). Ordinary members listen and can raise a hand; only the host promotes. The host or the Secretary writes the minutes.
- **How the audio travels:** WebRTC straight between browsers; Firestore carries only the small set-up messages. Practical size: about 8 speakers and 30 people. About 1 member in 10 on a strict network may need a TURN server (`MT_ICE` at the top of `js/meeting.js`). Audio only: video and screen sharing need a media server.
- **Files:** new `js/meeting.js`, `css/meeting.css` (Ezervest navy palette), `meetings.rules.test.js`, `tools/meeting-check.js`. Changed: `js/core.js` (menu, routes, role lists, live listener), `js/state.js` (member tab list), `portal.html` (script and style tags; core v33, state v25), `firestore.rules` (new `audioMeetings` block with `participants`, `attendance`, `signals`, `chat`, `reactions`), `firebase.json`.
- **`firebase.json` changed:** the `Permissions-Policy` header said `microphone=()`, which blocks the microphone for the whole site. It is now `microphone=(self)`. Without this change nobody can speak.
- **Deploy (rules first):** `npm test`, then `firebase deploy --only firestore:rules`, then `firebase deploy --only hosting`. Without the new rules the page shows an instruction to publish them.
- **Checked:** syntax of every JS file, rules braces balanced, `node tools/meeting-check.js` (32 simulated checks: who may schedule, meeting states, page output and escaping, speaker picker lists officers only, Firestore listener, and that the menu, route, role lists, page tags and microphone header are in place). **Not run:** `npm test` (emulators), a real call between two phones, TURN on strict networks, the Ezervest look on a real screen.

## v22 (2026-12-06) - Gold double tick even when the portal is closed (web push)
- **Why a push is needed:** a closed web page runs no code, so it cannot say "I am online". The only thing that wakes a closed page's device is a web push. A push is delivered only to a device that is online, so receiving it is the proof of delivery.
- **Flow:** message created -> Cloud Function `pushNewMessage` (`functions/index.js`) sends a data-only push to the recipient's devices -> `firebase-messaging-sw.js` wakes, shows "New message from NAME" (never the text) and writes `deliveredAt` -> the sender's tick turns gold. Opening the chat still sets blue as before. The open-portal path from v21 is unchanged and still works without push.
- **Client (`js/push.js`):** "Message alerts" card at the top of Community > Messages; stores one token per device in `pushTokens`; refreshes the token on sign-in; on sign-out removes this device's token so a shared phone stops alerting the previous person. Hidden and inactive until `EZ_VAPID_KEY` is set.
- **`firestore.rules` changed (deploy it):** new `pushTokens/{token}` (owner-only read/delete; create/update only with own uid and server time; the next person on a device takes the token over). Tests added to `community.rules.test.js`.
- `firebase.json`: `functions` block added and `functions/**` kept off the public website. Setup steps: `PUSH_SETUP.md`.
- Also fixed: if the open portal and the background worker mark delivery at the same moment, the read mark is retried once instead of being lost.
- Asset versions: core 29, community 21, push 1. Checked: syntax of all files, rules brackets balanced, `tools/push-check.js` (16 simulated checks: function sends data-only push and prunes dead tokens, worker shows notification and writes only deliveredAt, signed-out and refused writes safe, token stored and removed on sign-out, dormant without a key). **Not run:** Cloud Function deploy, a real push on Android/iPhone/desktop, `npm test`, live Firebase.

## v21 (2026-12-06) - Private message ticks: grey, gold, blue
- **Sender sees, on each of their own messages (conversation and conversation list):** one **grey** tick = sent, recipient not online; two **gold** ticks = delivered, the recipient's open portal received it; two **blue** ticks = the recipient opened the conversation and read it.
- **How "online" is decided without tracking anyone:** the delivered receipt is written by the *recipient's own portal* the moment it receives the message, so gold can only appear if the recipient is online. If they are offline the message stays at one grey tick and turns gold as soon as they next open the portal. Read is written only when they open that conversation while the page is visible. No presence or last-seen data is stored.
- **Live:** `js/community.js` `cmWatchMessages()` listens to messages sent and received (started from `core.js`), so ticks change on the sender's screen as they happen; the typing box is never redrawn. Existing 20 s / 45 s polling is kept.
- **`firestore.rules` changed (deploy it first):** a message may now be updated by its recipient only, to add `deliveredAt` and/or `readAt` once each, both equal to the server time. The sender cannot set them, and no other field can change. Tests added to `community.rules.test.js`.
- Scope: private member-to-member messages (Community > Messages). Secretariat portal notices to many members are not ticked. Admin and Auditor have no private messages (unchanged).
- Asset versions: core 28, community 20, community.css 12. Checked: syntax of all files; `tools/ticks-check.js` (11 simulated checks); rules brackets balanced. **Not run:** the rules tests (`npm test`), live Firebase, a real phone. If rules are not published yet the portal still works; ticks stay at one grey tick.

## v20 (2026-12-06) - Secretariat activity now reaches every portal live
- **Live updates (new `js/secview.js`, started from `js/core.js` `watchEntryUpdates`):** meetings (events), announcements, minutes, agendas, resolutions and the action log now update on every open screen without a reload, like entries and notices already did. A redraw is skipped for the author's own save (their page already redraws) and while someone is typing in a form (redrawn shortly after they leave the field). Meeting reminders (`checkAlerts`) therefore also see meetings scheduled after sign-in.
- **Members:** new page *Resolutions & actions* (tab `resView`, read-only): their own open/overdue/done actions, upcoming agendas, and the resolutions register. The Calendar now shows each meeting's published agenda. Draft agendas are never shown to members (client query filters `status == published`).
- **Admin, CFO, CIO, Auditor:** same read-only *Resolutions & actions* page (all actions) added to their menus. Calendar & events was missing from the Admin, CFO, CIO and Auditor menus; it is added (view only; edit buttons stay Admin/Secretary only).
- `js/core.js` `refresh()`: agendas, resolutions and actions are loaded for every role (not only officers) through `secQuery()`, the same queries the live listeners use.
- No `firestore.rules` change (active members could already read these collections). Asset versions: core 27, state 18, member 34, secview 1. Checked: syntax of all files; `tools/secview-check.js` (13 simulated checks: listener setup, no redraw on first/identical/own-write snapshots, typing guard, member vs officer action visibility, draft agenda hidden, HTML escaping). **Not run:** live Firebase, `npm test`, screen-check, real phone.
- **Note for leadership:** the current rules let any active member read draft agendas and every member's actions by direct query; the portal hides them but the database does not. Tightening that needs a rules change plus tests.

## v19c (2026-12-06) - First-year subscription counted even if paid before the join date
- Progress (Subscription ring) and My journey counted a subscription only if its date fell inside the membership year starting on the join date. A member activated on 2 Dec who paid on an earlier date showed Subscription 0% / "Payment remains" while the Money screen showed UGX 5,000 approved. In the first membership year the lower date limit is now removed (later years unchanged). `js/member.js`, two places. Asset version member 29. Checked: syntax. **Not run:** live data.

## v19b (2026-12-06) - Members can see payments that are waiting for CFO approval
- Progress and Money count only APPROVED records (savings months, ring percentages, totals). A saving that is still pending therefore showed as 0, with no sign it had been received. Both screens now show a yellow strip: "N payment(s) awaiting CFO approval · UGX x". Approved figures are unchanged; nothing pending is counted. `js/member.js` `pendingStrip()`, css/portal.css SECTION 41. Asset versions: member 28, portal.css 25. Checked: syntax. **Not run:** live Firebase.

## v19 (2026-12-06) - About Ezervest redesigned
- **js/member.js (Money page):** the About Ezervest block is rebuilt as a modern layout: gold-and-navy hero with the house-of-brands statement and the "Building Generational Wealth" tag; a numbered card "What we give our members" with Knowledge, Skillset, Connections, Assets and Liabilities as icon chips (and "Terms and Conditions apply"); a "Our vision" card; a "Ready to start a business?" bar with an Email us button (same mailto); and the closing line. Wording is unchanged, only reorganised; nothing new was claimed.
- **css/portal.css:** new SECTION 40 (scoped to `.ab`); the old SECTION 39 is left in place, unused. Two columns from 760px wide, one column on phones. Asset versions: portal.css 24, member 27. Checked: syntax, screenshots at 390px and 1100px. **Not run:** the real Money page on a phone, dark mode.

## v18f (2026-12-06) - Approvals reach every open screen at once, including messages
- **Checked:** every money screen (member Overview, My money, Shares, Transactions, My journey, NowPay journey; CFO, Secretary, Auditor, Administrator, CIO pages) is drawn from the live `entries` listener, so an approved, rejected or newly converted share record already redraws them without a refresh. Approving savings also creates the approved share entry, which arrives the same way.
- **Gap fixed (js/core.js `watchNoticeUpdates`):** notices (the approval/rejection messages) were read only at sign-in, so the inbox, unread count and Overview tasks stayed stale until a reload. They are now live, and a new message shows the pop-up immediately. No rules change. Asset version core 18. Checked: syntax. **Not run:** live Firebase.
- **Not live (still refreshed at sign-in or on the screen's own actions):** certificates, member list, governing documents.

## v18e (2026-12-06) - New pages open at the top instead of sliding up
- **Cause:** the stylesheet sets `scroll-behavior:smooth`, so `scrollTo(0,0)` after opening a page animated upwards from the old scroll position.
- **Fix:** new `jumpTop()` in `js/core.js` jumps to the top instantly (it briefly switches smooth scrolling off and restores it). All 15 `scrollTo(0,0)` calls (page changes, back button, NowPay steps, voting, polls and others) now use it. Nothing else changed; smooth scrolling elsewhere is untouched. Asset versions raised for the 9 files. Checked: syntax. **Not run:** real phone.

## v18d (2026-12-06) - "Confirmed payments" heading is gold
- `js/nowpay.js`: the Payment Journey heading was being darkened by the portal's global heading colour; it now forces gold (#EDBB4A). Asset version nowpay 19.

## v18c (2026-12-06) - Audit log records the rejection reason
- `js/shared.js` `rv()`: the `financialAudit` line for a rejection now includes the CFO's reason (and the amount for NowPay). The reason is still kept off the ledger entry (`reviewNote`) so it does not show in leadership workspaces; it is in the audit log (readable by the CFO, Auditor and Administrator) and in the member's own notice. No rules change. Asset version shared 16. Checked: syntax. **Not run:** a real rejection.

## v18b (2026-12-06) - Rejected NowPay payments vanish from leadership; only the member learns why
- **Reason is private to the member (js/shared.js `rv()`):** when a NowPay payment is rejected, the reason goes only into the member's own notice. The ledger entry's `reviewNote` and the `financialAudit` line no longer carry it (they say only that the entry was rejected), so no other officer can read why.
- **CFO "Find who made a payment" (js/nowpay.js):** rejected payments are not returned any more (exact or similar Transaction ID matches). Searching one gives "No payment found". The old "earlier marked as not confirmed" card is removed.
- Rejected entries were already excluded from every leadership list (pending queue, approved ledger, statements, reports); the member's NowPay page now shows the rejection message from the member's own inbox notice for 14 days (not from the ledger entry).
- Not changed: the records still exist in the database (rules do not allow deleting ledger entries or journeys), and rejections made before this version keep their old `reviewNote`.
- No `firestore.rules` change. Asset versions: nowpay 18, shared 15. Checked: syntax; sample-data run. **Not run:** live Firebase, a real rejection.

## v18 (2026-12-06) - Payment Journey shows approved payments only; rejections explained to the member
- **Payment Journey (js/nowpay.js):** now lists only payments the CFO has approved. Pending payments appear as one summary strip (count and total); rejected payments are never listed in the journey.
- **Rejection message (js/shared.js `rv()`):** rejecting a NowPay payment now requires a reason (5+ characters). The member's inbox notice reads "NowPay payment not confirmed" with the amount, the CFO's reason, and what to do next. For 14 days the member also sees the reason in a red "not confirmed" box on the NowPay page (not part of the journey).
- **New journey dashboard:** total confirmed, this-year total, split by Subscriptions / Savings / Fines with share bars, and a month-by-month timeline with each payment's confirmed date and Transaction ID. Phone-first layout; styles self-injected (`np-journey-style`), no existing CSS changed.
- No `firestore.rules` change. Asset versions: nowpay 17, shared 14. Checked: syntax; rendering with sample data (approved listed, pending in strip, rejected only in notice box, notice body under 400 characters); phone-width screenshot. **Not run:** live Firebase, a real rejection, `npm test`, dark mode.

## v17 (2026-12-06) - NowPay Transaction ID: members submit it, the CFO searches it and records the payment
- **Member (js/nowpay.js):** a reminder dialog appears when Pay is tapped ("come back, copy the Transaction ID from your phone message and paste it below the Pay button"). A new step 4 under the Pay button has a Transaction ID box, a Paste button and Submit. Returning from the dialer scrolls to the box. A banner and an "Add ID" button in the payment history cover members who left before pasting. The ID can be saved once and not edited (the member confirms it before saving).
- **CFO (js/nowpay.js):** a "Find who made a payment" card at the top of the NowPay page and in Review approvals. Paste the ID, Search, and it shows the member, payment type, amount, date and status. **Record this payment** approves that member's pending NowPay entry through the normal approval path (same audit trail, member notice, savings-to-shares conversion). The recording note stores the ID. No exact match shows similar IDs, so a typo can be traced.
- **`firestore.rules` changed (deploy it):** `nowPayJourneys` may now be updated once by its owner, only to add `transactionId`/`transactionIdAt`. New `nowPayTxnIds` collection (create-only, document id = the ID) makes each ID unique, so the same ID cannot be claimed twice.
- `js/shared.js` `rv()`: two small hooks (`__npSkipConfirm`, `__npApproveNote`) so Record does not ask twice and stores the ID in the approval note. Asset versions: nowpay 16, shared 13. Checked: syntax only. **Not run:** live Firebase, a real phone, the rules tests.

## v16 (2026-12-06) - Wider hamburger menu, larger text on phones
- Menu drawer width: **75% of the screen on phones** (up to 640px wide), **50% on desktop** (the old 560px cap is removed). Was 50% on phones.
- Phone text enlarged: menu items 10px to 15px, section labels 8px to 11px, name 11px to 15px, role 9px to 12px, brand 11px to 14px, icons 22px to 30px, close button 32px to 38px, footer 8px to 11px; more padding so items stay easy to tap.
- Both copies of the stylesheet changed (`brand.css` is the one `portal.html` loads; `css/brand.css` kept identical). Asset version brand.css 24. Checked: measured drawer at 390px (75%) and 1280px (50%) wide, screenshot of the phone menu. **Not run:** real phone, dark mode.

## v15d (2026-12-05) - Fix error when the CFO approves a member's savings ("Expected type 'Ju', but it was: a custom Yu object")
- **Cause:** `approveSavingAndConvert` (js/shared.js) ran a *query* (`tx.get(db.collection('entries').where(...))`) inside a Firestore transaction. Transactions only accept single documents, so approving a member's savings the first time (no share-conversion balance yet) failed. Older than v14; NowPay savings made it visible.
- **Fix:** the member's approved-entries query is read before the transaction starts and the transaction uses that result. Logic and numbers are unchanged. Searched the code: no other query inside a transaction. Asset version shared 12. Checked: syntax only. **Not run:** a real approval; please approve the pending UGX 5,000 NowPay saving once to confirm.

## v15c (2026-12-05) - NowPay open to everyone, including the Auditor
- Owner decision: every member and every officer (Secretary, CIO, CFO, Administrator, **Auditor**) can use NowPay for their own payments. Reverses the Auditor exclusion in v15b.
- **`firestore.rules` changed (deploy it):** `nowPayJourneys` create is now `active()` instead of `activeNonAuditor()`. It still requires uid == the signed-in user and the same exact fields, and the journey stays pending until the CFO confirms it in the bank. The Auditor still reads only their own journeys.
- `js/core.js` and `js/member.js`: NowPay card and page no longer hidden/blocked for the Auditor. Asset versions: core 16, member 25.

## v15b (2026-12-05) - Fix "This feature is not available to your account" for officers using NowPay
- **Cause (older than v14):** members who also hold an office (Secretary, CIO, Auditor) see the member Home with the NowPay card, but `canAccessTab` and the page check only allowed NowPay for ordinary members, CFO and Administrator, so tapping Save / Subscribe / Pay Fine (and Audit questions) showed that alert.
- **Fix (`js/core.js`):** NowPay now opens for every role except the Auditor, who cannot record payments by design (`firestore.rules` `activeNonAuditor`). "Audit questions" (`aud`) opens for everyone, as any active person may ask. `js/member.js` hides the NowPay card from the Auditor so there is no dead button.
- No rules change. Asset versions: core 15, member 24. Checked: every link on Home / Money / Progress / Services for all six roles opens with no alert; NowPay opens for Secretary and CIO. **Not run:** real phone, live Firebase.

## v15 (2026-12-05) - Members can read meeting minutes; members notified on upload
- **Meeting minutes** is now in the menu for every role (member, CFO, CIO, Auditor; it was already there for Administrator and Secretary), in the Services group, and the page is allowed in `js/state.js` (`MEMBER_ONLY_TABS`) and `js/core.js`. Members and other non-uploaders see the list of minutes and an Open PDF button, without the upload form. The page heading says which one applies.
- **Notification on upload:** after a successful upload, every active member gets an inbox notice and an announcement on their Overview ("Meeting minutes available: ..."). If sending fails, the upload still stands and the Secretary is told members could not be notified automatically.
- No change to `firestore.rules` or `storage.rules` (active members could already read minutes). Asset versions: core 14, shared 11, state 12.
- Checked: syntax; each role (page opens, upload form only for Secretary and Administrator, 0 JS errors); upload run with stubbed storage (notification called, success message). **Not run:** live Firebase upload and PDF opening, real phone.

## v14c (2026-12-05) - Membership search now filters the list
- **Bug:** typing in "Search members" (and changing the status filter) called `memList()`, which only builds the list and was never put back on the page, so nothing changed. New `memRefresh()` redraws the list on every keystroke.
- Search is also better: every word typed must match somewhere in name, greeting name, email or membership number, in any order and any letter case ("mugisha david" finds David Mugisha).
- Only `js/admin.js` and the asset versions in `portal.html` changed; no rules change. Checked: sample-data run as Administrator (surname in capitals, reversed names, no match, 0 JS errors). **Not run:** real phone.

## v14b (2026-12-05) - NowPay: members see only their own payment journeys
- The "Your payment journey" list on the NowPay page now shows only the signed-in person's own records, including for the CFO and Administrator (before, they saw every member's journeys there, with names and emails). The CFO still reviews everyone's payments in Review & approvals; the background sync that creates those pending entries is unchanged. No `firestore.rules` change (ordinary members could already only read their own). Asset version 22. Checked: syntax, sample-data run as CFO. **Not run:** `npm test`, live Firebase.

## v14 (2026-12-05) - NowPay: amount first, Pay records, no "I have paid" page
- **Removed** the "I have paid · Continue" button and the Step 3 "Confirm your payment" page (`nowPayContinue`, `nowPayStart`, `nowPaySubmit`, amount screen). The flow is now 2 steps: choose network, then one screen.
- **New section 1 on the instructions screen, above the red "Copy the bank account number first" warning:** choose Subscribe / Save / Pay Fine and enter the amount in UGX. Copy account is now 2, Pay is 3. A category chosen on the hub stays selected.
- **Tapping Pay** checks category and amount, saves the journey (status `awaiting_bank_payment`, same fields as before, so no `firestore.rules` change), then opens the phone dialer. Tapping Pay again with the same category and amount only re-dials (no duplicate record). Errors show inline.
- **Never shown as confirmed by tapping Pay:** the member sees "Recorded · awaiting CFO bank confirmation" until the CFO approves it in Review & approvals; only then "Confirmed in bank" and it enters the statement. Rejected shows "Not confirmed".
- Asset version 21. Checked: syntax; phone-width screenshot; Pay with no amount blocked with message; Pay with amount saved one record. **Not run:** `npm test`, live Firebase, real phone dialer, dark mode.

## v13c (2026-12-05) - Menu logo
- The logo in the hamburger menu panel was darkened and squeezed small (a multiply blend meant for white backgrounds, on the navy panel). It now shows the standard full-colour brand logo, full size, on a white tile. One rule added at the end of `brand.css` (asset version 13); nothing else changed. Checked: before and after screenshots of the panel. **Not run:** real phone, dark mode.

## v13b (2026-12-05) - Header stays one colour when scrolling
- The portal top bar (logo, Sign Out, menu button) was 84% see-through with a blur, so colours of cards and banners scrolling beneath tinted it. It is now solid white. One rule added at the end of `brand.css` (asset version 12 in `portal.html`); no other style changed. Checked: computed style is solid white with no blur for member and admin; screenshot after scrolling. **Not run:** real phone, dark mode.

## v13 (2026-12-05) - Send email to all members (Administrator and Secretary)
- **New `js/mailer.js`** (script tag in `portal.html`) and menu item **Send email to all** (tab id `mail`) for the Administrator and Secretary only. Small additions in `js/core.js`: the two menu entries, the two allowed-tab lists, the route. CSS: SECTION 37.
- **Choose who gets it:** all active members, no savings recorded this month, no savings ever recorded, no annual subscription in the last 12 months, no annual subscription ever recorded, missed the last recorded meeting (not Present or Excused, apology accepted counts as excused; members not marked are included), or one member picked from a list. Groups use APPROVED ledger entries only (month and 12 months counted in East Africa Time). The group name is saved with each send (`audience`) and shown under Recent emails and in the confirmation. Rules: `audience` is a required field (1 to 60 characters).
- **Compose** a subject and message; recipients are all active members with a valid email (list can be shown; members without a valid address are counted and skipped). Preview, confirmation before sending, draft kept across screens. Name, role and an Ezervest footer are added automatically. **All portal emails come from one shared mailbox, `ezervest@gmail.com`** (From, To and Reply-To), whoever sends them; it must match the extension's default FROM and SMTP account.
- **Send from the portal:** writes `mail` documents (50 members in BCC each) for the Firebase Trigger Email extension; status is shown under Recent emails. Blocked until the Administrator ticks "Real sending is set up" (`settings/mailConfig`) after the setup in `MAIL_SETUP.md`.
- **Send a test to me:** sends the same email, with `[TEST]` in the subject, to the sender only (one `mail` document, audience "Test to myself"), so it can be checked in a real inbox before sending to members. Needs real sending switched on; no rules change.
- **Open in my email app:** works with no setup. Opens the sender's email app with members in BCC, split into links that fit; also Copy all addresses / Copy message.
- `firestore.rules`: new `mail/{id}` (Administrator or active Secretary create; only while sending is switched on; To and Reply-To must be `ezervest@gmail.com`; max 50 BCC; fixed fields; no edit or delete) and `settings/mailConfig` (Administrator writes `enabled`). New `mail.rules.test.js`.
- **Deploy order:** rules first, then hosting. Real sending also needs the Blaze plan and the extension.
- Checked: syntax; sample-data run as Administrator, Secretary, Member and CFO (menu, access, grouping, draft kept, block when not enabled, confirmation, 3 documents written with 50/50/36 BCC, HTML escaped, 0 JS errors). **Not run:** `npm test` (needs emulators), live Firebase, the extension, a real email, real phone.

## v12 (2026-12-04) - Community hub ("Member engagement") rebuilt as four dashboards
- **New `js/community.js`** (script tag in `portal.html`); old `com()`, `sugg()`, `refl()` and `vb()` removed from `js/member.js` (`post()`, `badges()` and `streak()` stay). CSS: SECTION 36 on top of the Voice `.vc` styles.
- **Today:** coloured action tiles that open the right page: surveys waiting (green), votes and polls open (purple), next month's book (gold), next event (navy), plus the latest reflection. The hero says how many things are waiting; the tab shows the count.
- **Book club:** gold dashboard header with the month, books ranked by votes with a bar each, a Leading chip, your vote highlighted, change-your-vote kept, and a suggest-a-book form.
- **Reflections:** blue header with the total, composer with counter, All / Mine filter, feed with the book as a chip.
- **My activity:** green header with badge count, four progress rings (reading streak, reflections shared, surveys answered, votes cast) and a badge grid.
- Drafts (book suggestion, reflection) survive tab changes. Errors show inline, no pop-up alerts. Auditor and Administrator browse only (they cannot vote; the Auditor cannot post).
- No change to `firestore.rules`, collections or saved fields. No deploy-order constraint. Asset version 6.
- Checked: syntax; smoke run all roles including the hub; sample-data test for member, Auditor, Administrator, Secretary (all four tabs, draft kept, 0 errors); phone-width screenshots of Today and My activity. **Not run:** `npm test`, live Firebase, real phone, dark mode, Book club and Reflections screenshots.

## v11 (2026-12-04) - Member directory rebuilt
- **New `js/directory.js`** (script tag in `portal.html`); old `ppl()`, `dirList()`, `saveProf()` and `askIntro()` removed from `js/member.js`. CSS: SECTION 35 (reuses the Voice `.vc` styles).
- **Tabs:** Directory, My profile, Introductions (badge = requests received). Hero shows members listed, mentors, requests for you.
- **Directory:** live search (name, bio, skills, interests), filters (All, Can mentor, Seeking a mentor, Teach what I want to learn), suggested mentors for members who asked for one, skill chips, a hint if you are not listed yet, and **Request introduction** written inline (no pop-up prompts) with a note on who sees the message and contact. A sent request shows "Request sent".
- **My profile:** completeness bar, character counter, plain explanation of what listing shares. Skills lists are capped at 8 (the rules limit). Drafts survive tab changes.
- **Introductions:** received (with the contact shared) and sent, newest first.
- **Admin and Auditor** browse only: they no longer see a profile form (the rules only let members write one, so saving failed for Auditor before).
- No change to `firestore.rules`, collections or saved fields. No deploy-order constraint. Asset version 5.
- Checked: syntax; smoke run all roles incl. directory; sample-data test for member, Auditor, Administrator (search, filters, intro form, drafts kept, 0 errors); phone-width screenshot. **Not run:** `npm test`, live Firebase, real phone, dark mode of this page.

## v10 (2026-12-04) - Voice: fixes after review of v9
- **Drafts are kept.** A suggestion being typed, its "Send anonymously" tick, reply text and half-answered surveys now survive tab changes, filter taps, Reply and any other re-render (`vcD` in `js/voice.js`). They are cleared after a successful send and reset if a different account signs in without a reload.
- **Response rate** now divides by members who can actually answer (active, excluding Secretary, Administrator and Auditor, who are not shown survey forms).
- **Closing a survey:** a failure now shows inline under the confirmation instead of a pop-up alert.
- **Dark mode:** the portal keeps light surfaces on this page, so the dark-only accent colours in SECTION 34 (pale step numbers, gold chip text) were unreadable and were removed. Checked in dark and light at phone width.
- **Layout:** the "Send anonymously" checkbox sits beside its text again (an app-wide rule was stacking them).
- **Smoke check** (`tools/screen-check/smoke.py`) now opens Voice for every role and checks that a typed draft survives a filter tap. Voice is not in the hamburger menu (reached from Community), so the old run never covered it.
- No change to `firestore.rules`, saved data or the survey format. No deploy-order constraint. Asset version 4.
- Checked: syntax; smoke run, every role, 0 errors; draft and survey-answer persistence; dark and light screenshots. **Not run:** `npm test` (needs emulators), live Firebase, real phone.

## v9 (2026-12-04) — Voice: "Suggestions & surveys" reorganised
- **New file `js/voice.js`** (script tag added to `portal.html`); the old Voice code was removed from `js/member.js`. CSS: new SECTION 34 at the end of `css/portal.css`.
- **Structure:** hero with the numbers that matter (members: surveys waiting, suggestions sent, replies received; officers: awaiting reply, open surveys, responses), then two tabs: **Surveys** and **Suggestion box**. Tab badges show what needs action (surveys waiting for a member; suggestions needing a reply for the Secretary/Administrator). A member with a survey waiting sees a one-tap shortcut in the hero.
- **Members, Surveys:** grouped as *Waiting for you* / *Submitted* / *Closed*. Each waiting survey shows question count, time estimate, a progress bar, tap-to-choose answer buttons, and a plain note that answers are final and visible to officers. Missing answers are highlighted inline instead of an alert.
- **Members, Suggestion box:** composer with character counter and a clear explanation of anonymous sending; list with filters (All / Awaiting reply / Answered), status chips and the reply shown under the suggestion.
- **Officers:** replies are written inline (no more pop-up prompt). **New survey** is now a builder (title, up to 10 questions, short answer or multiple choice, options separated by commas) that saves in the same stored format as before. Results show response count and rate against active members, a bar per option for multiple choice, and answers for short-answer questions. Closing a survey asks for confirmation first. Auditor: read-only.
- No change to `firestore.rules`, saved data, collection names or the stored survey format. No deploy-order constraint.
- Checked: JavaScript syntax; member, Secretary and Auditor views rendered at phone width with sample data (answering, validation, reply form, builder, results); all menu screens in the smoke check run with 0 JavaScript errors. **Not run:** live Firebase, real-device tests, dark-mode review of the new page, `npm test` (needs the emulators). `tools/bump-version.sh` was run (asset version 3).

## v8 (2026-12-04) — Professional Development dashboards redesigned
- **Hub (`proDev()` in `js/member.js`):** new hero with an overall progress ring and a "suggested next step" pill; four dashboard cards (Resume, Career Pathway, Skills, Divine Purpose), each with an accent colour, status chip (Not started / In progress / Complete), one live detail line and a progress bar. Cards are `role="button"` divs with keyboard support.
- **Inner pages:** shared header bar (`pdBackBar`: Back left, action right, eyebrow + title + subtitle). **Skills:** KPI strip, level word under each skill, count badges, round remove control, add-form moved below the list. **Career Pathway:** route card with days-left chip, goals header with count and percentage, overdue goals flagged. **Resume:** contact chips, section headings, ring-marker timeline, certification pills. **Divine Purpose:** the first answer as a banner, remaining answers as one numbered list; calmer edit form.
- **Print / PDF resume (`pdPrintResume()`):** restyled to match (A4, header rule, right-aligned periods, no page-splitting entries). "Summary" is headed "Profile" on the printed page.
- **CSS:** new SECTIONS 31, 32 and 33 at the end of `css/portal.css` (hub `pdh-*`; inner pages scoped under `#app .pd`). No older section was edited.
- No change to `firestore.rules`, saved data, function names, element ids or tab ids. No deploy-order constraint.
- Checked: JavaScript syntax; all 161 screens for the six roles render with 0 JavaScript errors (stubbed Firebase); hub and inner pages viewed at desktop and phone width, in dark mode and in edit mode; print resume rendered to a one-page A4 PDF. **Not run:** before/after screen comparison, live Firebase, real-device tests. Run `tools/bump-version.sh` before release.

## v7 (2026-12-04) — member polls: constitutional amendments and leadership elections
- New `js/polls.js`; new Section 30 in `css/portal.css`; script tag in `portal.html`; small hooks in `js/voting.js` and `js/core.js`.
- **Who sets up polls:** Administrator, CFO, Secretary and Investment Officer. They get a **Set up polls** tab in Voting & motions and a **Polls & elections** menu item.
- **Builder:** choose *Constitutional amendment* (pick the governing document, majority needed, proposed wording) or *Leadership election* (office and 2 to 12 candidates), optional closing time (East Africa Time). Preview as members see it, save as a draft, edit, delete, or **release to members**.
- **Members:** a **Polls** tab in Voting & motions (with a count badge and a banner on the hub when a poll is waiting). Amendments: For / Against / Abstain. Leadership: one candidate or Abstain. Every vote needs a confirmation and is final: one vote per member per poll.
- **Closing:** the creating officer (or the Administrator) closes the poll; the result (counts, turnout, quorum, outcome) is recorded and shown to all members. Officers can download the result as CSV. Live counts stay hidden until closing (officers see turnout only).
- **Counting rules** (same pilot rules as motions): quorum means more than half of registered members voted. Amendments pass with more than half (or two-thirds, as chosen) of For + Against. Leadership: most votes wins; a tie declares no winner.
- Auditor and Administrator observe (read-only), as for motions.
- `firestore.rules`: new `polls/{id}` (makers create drafts or release; creator or Administrator edits drafts, closes, deletes drafts; members read only released polls) and `pollBallots/{poll_uid}` (active non-auditor members, one ballot, no change, only while the poll is open and before its closing time, choice must be one of the poll's options). New `polls.rules.test.js`.
- **Deploy order:** rules first (`firebase deploy --only firestore:rules`), then hosting.

## v6 (2026-12-04) — Voting & motions hub redesigned
- New `js/voting.js` replaces the old `vting()` page (removed from `js/member.js`); `css/portal.css` SECTION 29; script tag added to `portal.html`.
- Tabs: **Open now** (action banner, check-in stepper, large For / Against / Abstain buttons with a confirmation sheet, locked state until checked in), **Results** (final tallies with bars, turnout, quorum, filters, your vote; officers can download CSV), **My record** (attendance and participation rings, own votes with outcomes), **Insights** (officers: attendance vs quorum, turnout by motion, pass rate), **Manage** (Secretary/Administrator: open session, add motion with rule, close session) and **How it works**.
- No change to `firestore.rules`: members still see only their own ballots and check-ins; live counts stay officer-only and results are the figures stored when voting is closed.
- Auditor and Administrator roles now see read-only views (the rules already prevented them voting).

## v5 (2026-12-04) — governing documents can be amended online
- New `js/governance.js` and `governance-content.js` (the original approved text of all eight documents).
- Members: Governance page now has **Read online** for every document (print / save as PDF from there) and an amendment record. Once a document is amended, its PDF is shown as "Original PDF (superseded)".
- Administrator (verified `kehosea7@gmail.com` only): new menu item **Edit governing documents**. Rich-text editor that keeps headings (Title / H1-H4), the gold lead line, bold, italic, underline, strikethrough, font family and size, alignment, lists, links and tables; pasting from Word / Google Docs keeps formatting and strips anything unsafe.
- **Version label moves on with each amendment:** 1.0 (original) -> 1.1 -> 1.2 ... The "VERSION" in the lead line at the top of the document is updated automatically, and the new version shows on the Governance page, in the reader, in print and in the history. The rules require `version` to equal `1.<revision>`.
- Every amendment needs an authority (a passed resolution from the register, or a described vote) and a summary; it is saved as a numbered revision with an immutable history record. Older text can be loaded back into the editor and saved as a new revision.
- `firestore.rules`: new `governingDocs/{key}` and `governingDocs/{key}/history/{rev}` (admin-only write, revision must increase by exactly 1, history cannot be edited or deleted, members read). Tests added to `firestore.rules.test.js`.
- `js/core.js`: loads `governingDocs` in `refresh()`, adds the admin menu item and route. `js/member.js`: `docs()` buttons. `css/portal.css`: SECTION 28.
- **Deploy order:** rules first (`firebase deploy --only firestore:rules`), then hosting.

## v4 (2026-12-03) — restructure for safe editing (no feature changes)
- Split the single `portal.html` into `css/portal.css` and `js/*.js` (core, shared, member, admin, cfo, secretary, auditor, cio, state, history). Code was moved, not rewritten.
- Verified: all 312 screen images (6 roles) and 131 menu/bottom-bar/back-button clicks are identical before and after.
- Added `tools/screen-check/` (before/after screen + click check), `tools/bump-version.sh`, `EDITING_GUIDE.md`, `SCREEN_TO_CODE_MAP.md`.
- `firebase.json`: `tools/**` is no longer published.

## v3 (2026-12-02) — repository hardening
- Added `storage.rules` (minutes PDFs: Secretary/admin upload, active-member read, no overwrite/delete).
- Added tests: ROE submissions, members, certificates and signatures, next of kin, formal reviews, voting and ballots, minutes, default deny, Storage.
- Added `.firebaserc`, `package.json`, `firestore.indexes.json`, security headers in `firebase.json`.
- Added GitHub files: CI test workflow, manual approval-gated deploy workflow, Dependabot, issue and PR templates, `CODEOWNERS` template, `SECURITY.md`, `CONTRIBUTING.md`, `LICENSE`, `.gitignore`, `.gitattributes`, `.editorconfig`, `.nvmrc`.
- Added `robots.txt`, `404.html`, `PRIVACY_NOTICE.md` (repository copy of the form's notice, for lawyer review), `DECISIONS_REQUIRED.md`.
- Application files (`index.html`, `portal.html`, `verify.html`) and `firestore.rules` unchanged.

## v2 — Secretary workspace (scheduler, agendas, resolutions, action log, absence report)
See `SECRETARY_WORKSPACE_UPDATE.md`.

## v1 — CFO financial governance (audit trail, reconciliation, questions)
See `CFO_GOVERNANCE_UPDATE.md`.


## 5 December 2026 — CFO workspace and live financial approvals
- Reorganised CFO home into a priority action centre and four finance workstreams.
- Added live, role-scoped financial-entry updates so CFO decisions flow to open member portal pages.
- Added approved fines to member Money overview and approved shareholding summary to Shares.
- See `CFO_WORKSPACE_UPDATE.md` for scope and validation.
