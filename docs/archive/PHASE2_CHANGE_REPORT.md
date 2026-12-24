# Ezervest Digital ROE — Phase 2 Change Report

## Scope
Enhanced the existing `portal.html` financial experience. This is an incremental modification of the Phase 1 project, not a replacement application.

## Implemented
- Expanded the existing **My finances** view into a personal financial overview and statement.
- Added summary cards for approved savings, subscriptions, net share count, dividends, fines and pending records.
- Added a six-month savings chart calculated from the signed-in member's approved `entries` records.
- Added an approved financial breakdown for savings, subscriptions, share contributions, dividends and fines.
- Added a transaction history containing the member's own approved, pending and rejected records.
- Added category, status, date-range and text filters.
- Added CSV export for the currently filtered personal records.
- Retained browser print / Save as PDF statement support.
- Added explicit wording that no market share valuation is inferred or displayed in this statement.
- Added responsive styles for the financial cards, filters, breakdowns and tables.

## Data and compatibility safeguards
- Reused existing Firestore `entries` and `transfers` collections and existing fields.
- Did not add, rename or migrate any Firestore collection or document field.
- Personal financial data continues to be loaded using the existing `entries.where('uid', '==', U.uid)` query.
- Financial totals and chart values use approved records only; pending and rejected records remain visible in the transaction history with their statuses.
- Completed share transfers are included in the net share count using the existing `trAdj()` calculation.
- No Firebase credentials, authentication flow, Firestore rules or deployment configuration were changed.
- Original Phase 1 backup remains at `backup/portal.html.before-phase1`; Phase 1 report and original portal backup are retained in the archive.

## Validation performed
- HTML parser validation: passed.
- JavaScript syntax validation with `node --check`: passed.
- Confirmed the existing Firebase initialization and project ID remain unchanged.
- Confirmed `firestore.rules` is byte-for-byte unchanged from the Phase 1 package.
- Confirmed the Phase 1 portal backup remains present.

## Not yet verified
- Live Firebase sign-in and Firestore reads/writes (requires access to the live project and test accounts).
- Runtime calculation comparison against real member ledger records.
- Browser-based desktop, tablet and mobile interaction tests.
- Firestore Emulator / deployed security-rule tests.

## Existing deployment issue carried forward
`firebase.json` still points Hosting at `public`, while the supplied application files are at the repository root. This Phase 2 work deliberately leaves deployment configuration unchanged; resolve the hosting layout separately before deployment.
