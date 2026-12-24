# Ezervest Native Navigation Update

The portal now behaves like a normal website and like an installed app, on every page.

## What changed
- **Deep links and reload.** A page address such as `portal.html#nowpay` opens that page after sign-in. Reload keeps you on the same page. Unknown pages, or pages not permitted for the role, open Home and the address is cleaned. App shortcuts (long-press the installed icon): NowPay, Notifications, My money, Voting.
- **Back / Forward / swipe-back / Alt+Left** move between pages, and between inner screens (NowPay steps, Community, Directory, Voice, Voting, Proposal steps).
- **Menu drawer and pop-up readers** (governing documents, vote confirmation) own a history entry: Back closes them first and leaves the page as it is. Choosing a page from the drawer replaces the drawer's entry, so Back returns to the page you came from.
- **Real links.** Bottom bar, drawer and Menu page items are `<a href="#page">`: copy link, open in new tab (Ctrl/Cmd/middle-click). A normal tap still navigates in place.
- **Scroll position** is remembered per history entry; Back returns to where you were. A new page opens at the top.
- **Page title** follows the page (`Ezervest | Money`), a screen-reader announcement is made, and keyboard focus moves to the new page.
- **Installed app** (no browser buttons): a Back arrow in the top bar (replaces the logo on narrow phones) and a swipe from the left edge. Not shown in a normal browser.
- **Signed out:** Back/Forward never run signed-in code (this used to be able to throw an error); signing out clears the page address.
- **verify.html**: each checked code is a history entry (`?c=CODE`); Back/Forward move between them; links to Member Portal and Rules of Engagement.
- **404.html**: "Go back" button when there is history.
- **index.html (ROE form)**: page title shows the step, focus moves to the step heading; the existing Back/Forward step handling is unchanged.
- `portal.html`: installed-app meta tags; `manifest.webmanifest`: `id` and `shortcuts`.

## Files
`js/history.js` (rewritten, superset of the old file), `js/core.js` (`goTab`, `ezStartTab`, `ezPlain`, link markup), `js/state.js` (one line: start page from address), `brand.css` (appended block), `portal.html` (meta + version bumps), `manifest.webmanifest`, `verify.html`, `404.html`, `index.html`.

## Verification (run with the project's screen-check harness and Playwright)
- 276 navigation checks across all six roles (member, admin, CFO, secretary, auditor, CIO): deep links, every reachable page (address, title, no errors), back/forward, drawer, menu, overlay, typed address, signed-out safety, scroll restore, installed-app back button and swipe, inner screens.
- Existing click-through smoke test identical to before; secview, ticks and push checks pass; no JavaScript errors on 198 screens.
- Screens differ from before only by 1-pixel text anti-aliasing in the bottom bar and Menu rows.
- Not tested: a real phone, real Firebase sign-in, or the live GitHub Pages / Firebase Hosting site.
