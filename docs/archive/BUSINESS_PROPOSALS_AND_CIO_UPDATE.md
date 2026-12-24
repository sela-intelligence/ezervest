# CIO workspace refinement and Business Proposals — 6 December 2026

## CIO workspace (investment work only)
- Polls: the Investment Officer can set up **investment polls only** (For / Against / Abstain, majority or two-thirds, optional link to a pipeline opportunity). Constitutional-amendment and leadership-election options are removed for this role in the screen and in `firestore.rules`.
- Menu entry renamed "Investment polls". The poll list shown to the CIO contains investment polls only.
- Meeting-minutes dashboard removed from the CIO workspace (menu and dashboard tile).
- Governance documents dashboard removed from the CIO dashboard. It stays under Services.
- Member proposals page (`inv` route for the CIO) is now the inbox for business proposals; the earlier investment-proposal voting list sits below it.

## Business Proposal (member, Community)
- New "Business Proposal" tile beside "Today" on the Community home.
- Four short steps based on a simplified Business Model Canvas: Your idea; Customers & value; How it works; Funding. A review screen precedes submission. Required: name, short description, customers, problem, offer, revenue.
- Members see their own proposals and review status. The Investment Officer can add a note and can move a proposal into the investment pipeline (creates an "Initial research" record).

## Files
`js/proposals.js` (new), `js/cio.js`, `js/community.js`, `js/polls.js`, `js/core.js`, `js/hub.js`, `js/state.js`, `js/voting.js`, `css/community.css`, `portal.html` (asset versions), `firestore.rules` (new `businessProposals` collection; `investment` poll type, CIO limited to it), `proposals.rules.test.js` (new), `polls.rules.test.js` (CIO case moved).

## Deploy
Publish `firestore.rules` as well as the site files; without the rules, submissions and reviews are refused. No new index is needed.

## Verification
Static only: every JS file passes `node --check`. Not run: Firebase emulator tests, live submission/review, on-device layout.

## My Twin moved to the portal Home (6 December 2026)
- "My Twin" tile removed from Community. The Twin journey (growth scene, time slider, milestones, story) is now its own page, route `twin`, opened from a "My Twin" card on the Overview and from a "My Twin" menu item beside Overview.
- Same data and behaviour as before; no change to saved data or `firestore.rules`.
- Files: `js/community.js` (`twinPage`), `js/member.js` (home card), `js/core.js` (route, menu), `portal.html` (asset versions). Static syntax checks only; not viewed on a device.

## Business Model Canvas on the Business Proposal page (6 December 2026)
- The proposal form is now five steps: Your idea; Who you serve (canvas part 1); Reaching & earning (part 2); Running the business (part 3); Funding. The Funding step, the "Review before sending" summary, the submit button and the "Proposal sent" screen are unchanged.
- All nine canvas blocks are covered, each with a plain-language meaning, an example and its own writing box (700 characters, with a counter): Customer Segments, Value Propositions, Channels, Customer Relationships, Revenue Streams, Key Resources, Key Activities, Key Partnerships, Cost Structure. "The problem they face" stays as a starting-point question.
- Required answers are unchanged: name, short description, customers, problem, offer, revenue. All other canvas blocks are optional.
- A small "Your canvas" progress map shows which of the nine blocks have been started.
- New saved fields: `relationships`, `activities`, `partnerships`. The Investment Officer's proposal detail shows them under the canvas names.
- Files: `js/proposals.js`, `js/cio.js`, `css/community.css`, `firestore.rules` (3 new optional fields), `proposals.rules.test.js` (2 new tests), `portal.html` (asset versions).
- Deploy: publish `firestore.rules` together with the site files, or submissions containing the new fields are refused.
- Verified: `node --check` on changed JS. Not run: Firebase emulator tests, live submission, on-device layout.
