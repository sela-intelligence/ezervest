# Community update: Twin journey, comments, reactions, study circles, private messages

## What members get
- **Journey tab (Digital Twin):** the Twin grows from approved savings, shares, reading and attendance (Seed, Sprout, Sapling, Young tree, Strong tree, Grove). A "Go back in time" slider replays any month, four tappable chapters show the next milestone, and "Your story so far" lists milestones (tap one to jump to that month). Pending entries are mentioned but do not grow the Twin until approved. A small Twin card sits at the top of Today.
- **Reflections:** reactions (Like, Inspiring, Helpful; one per member, tap again to remove), comments and one-level replies.
- **Circles tab:** any member starts a study circle for a book, others join or leave, and members of a circle chat in it.
- **Messages tab:** private one-to-one messages, unread badge on the tab and on Today, new messages appear within about 20 seconds while the tab is open.
- Auditor and Admin browse only (no reacting, commenting, circles or messages), matching the Voice and Directory behaviour.

## Files changed
`js/community.js`, `css/community.css` (new), `js/core.js` (loads the new collections; posts limit 200 to 500 so comments do not push reflections out), `portal.html` (cache versions + new stylesheet), `firestore.rules`, `community.rules.test.js` (new).

## Firestore rules: deploy required
New collections: `reactions`, `messages`, `circles`, `circleMembers`, `circlePosts`. Comments reuse the existing `posts` rules (no change).
**Publish the new `firestore.rules` before testing**; until then the new tabs load empty and saving shows a permission error. Nothing existing was changed in the rules.

## Verified vs not verified
- Verified (static): all files parse; every Community screen rendered with sample data in a Node harness (including empty Twin, slider at the first month, open comment threads, circle and message views); member text is HTML-escaped; rules braces balanced.
- **Not verified:** live Firebase behaviour, the rules tests (written, never executed; run `npm test`), and how it looks on a real phone.

## Known limits
- Messages cannot be edited or deleted. Unread state is remembered per device.
- People you can message: members who are in the directory, have posted, or joined a circle.
- Circle chats are visible to all active members to read; only circle members can post.
