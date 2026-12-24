# Community: dashboard home with a page for each dashboard

## What changed
- The Community home is now a clean dashboard of tiles, grouped **Today**, **Learn** (Book club, Reflections), **Connect** (Study circles, Messages, Member directory) and **Growth** (My Twin, My activity).
- Tapping a tile opens that dashboard as its own page, with a "< Community" back button (inside a circle or a chat the button says "< Study circles" / "< Messages"). The phone's back button also works.
- **Today** is now its own page: what needs you (surveys, votes, messages, book) and the next event. The Twin card, latest reflection, book vote and directory link that used to crowd the home page now live in their own tiles/pages.
- The share-a-reflection and suggest-a-book forms open on tap instead of always sitting at the top of the page.
- Brand colours throughout: navy #062B72 / #0D3990 and gold #E0A830 / #C89021 (headers, tiles, badges, rings). The green and purple accents were removed.

## Files changed
`js/community.js` (v11), `css/community.css` (v5), `portal.html` (cache versions), `SCREEN_TO_CODE_MAP.md`. No change to Firestore rules or saved data.

## Verified / not verified
- Verified: all pages render for member, auditor and admin at 360 px and 320 px with no JavaScript errors and no sideways scrolling; tile tap and back button tested.
- Not verified: live Firebase data and a real phone. Run `./tools/screen-check/check.sh baseline` on your old copy to compare other screens.
