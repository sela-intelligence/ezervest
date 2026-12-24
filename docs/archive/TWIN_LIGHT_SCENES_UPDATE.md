# My Twin: light hero, original tree picture

**What changed**
- The Twin hero card is light (white card, navy and gold, serif stage name) instead of the dark navy block.
- The tree picture and its six growth stages are the ORIGINAL ones from your uploaded ZIP (`cmTree()` restored exactly). The picture sits in a soft light frame.
- Font sizes, weights and spacing are the ORIGINAL ones (32px stage name, three stat tiles in a row, 10px progress bar, original padding). Only colours changed to light. Stage stepper: done = solid gold, current = gold with halo, upcoming = hollow.
- Stage rules and growth points are unchanged.

**Files**
- `js/community.js` (v25): `cmTree()` identical to the original.
- `css/community.css` (v18): `tz-*` hero rules made light.
- `portal.html`: asset versions raised.

**Checked:** syntax of `community.js`; the Twin screen rendered at phone width with sample data, no console errors. **Not checked:** a real phone, other roles' screens.

## Homescreen My Twin card (added)
- The Home "My Twin" section is now ONE clean card (before: a card holding another card with a heading). Left: the Twin picture in a rounded frame. Right: "MY TWIN" label, stage name, a slim gold progress bar and one line of guidance ("5 more points to become a sapling"), with a round arrow to open the journey.
- Empty state: "Your journey starts here" and a single line explaining what starts the Twin.
- Files: `js/member.js` (v35: outer card and heading removed), `js/community.js` (v26: `cmTwinCard()` redrawn), `css/community.css` (v19: new `tm-*` rules), `portal.html` (versions).
- Checked: syntax; Home rendered at phone width with sample data, no console errors. Not checked: a real phone.
