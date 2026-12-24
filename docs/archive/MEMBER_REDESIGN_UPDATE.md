# Member pages redesign (design system v1)

Scope: Home, Money, Progress, Services (member pages). Officer dashboards are next.

- `memberOverview()` in `portal.html` rewritten with new markup; all data logic unchanged.
- New isolated stylesheet `ezervest-design-system-v1` (classes prefixed `mv-`), placed just before `</head><body>`. Legacy overview styles no longer apply to these pages.
- One sans-serif system stack; fixed type scale (12 / 15 / 17 / 28-38); navy, gold, soft grey; green/red for status only; light and dark mode.
- Line icons replace emoji; amounts show compact form ("UGX 1.47M") on narrow screens, tap for full figure.
- Money page no longer duplicates figures. Redundant banner and status strip removed.
- Backup of previous file: `portal.html.before-redesign`.
- Not yet tested against live Firebase data; verified with mock data at 390px and 1100px, full and empty accounts.

## Phase 2: shell, officer workspaces and secondary pages (design system v2)

- New stylesheet `ezervest-design-system-v2-workspaces` (loaded last, after v1) restyles the shared shell and every legacy workspace class to the same tokens: top bar, bottom navigation, menu page, page headers, KPI tiles, action tiles, cards, lists, tables, badges, forms and buttons.
- Officer dashboards covered: CFO, Secretary, Auditor, CIO and Administrator, plus the workspace overview pages and all secondary member pages (transactions, statements, forms).
- `decorateIcons()` (called at the end of `render()`) swaps the old text-glyph icons for one line-icon set. It only changes icon elements; no data or logic is touched.
- Both stylesheets sit at the very end of the document so they take precedence over the legacy rules.
- Verified with mock data in a headless browser for all five officer roles and member pages at 390px and ~1180px: no script errors, no horizontal scroll. Not yet tested against live Firebase data.
- Rollback: `portal.html.before-redesign`.
