# Ezervest Digital ROE — Phase 1 Change Report

Date: 1 December 2026

## Source project inspected

`Ezervest-Digital-ROE-main.zip` was extracted and inspected. The project contains `portal.html`, `index.html`, `verify.html`, Firebase configuration and Firestore rules, the Ezervest logo, manifest, README, and the eight governance PDF files (the same eight documents are also duplicated under `documents/`).

## Existing portal architecture

- Single-page, dynamically rendered `portal.html`; its `#app` root is populated by inline JavaScript.
- Firebase JavaScript SDK 10.12.2 using the compat API.
- Firebase Authentication for email/password sign-in and sign-out.
- Cloud Firestore for membership, ledger, governance, community, voting, notices, certificates and profile records.
- Existing Firebase project configuration retained: `ezervest-digital-roe-be93f`.
- Existing collection names and data fields retained; no schema migration was made.

## Existing features identified and preserved

- Member authentication, password reset, membership activation gate and sign-out.
- Member overview using approved member-specific entries and existing financial calculations.
- Personal records and statement/print-to-PDF view.
- Officer dashboard, financial ledger, approvals and member administration.
- Savings, subscriptions, shares, fines, dividends, attendance and reading records.
- Investment and share views, share transfers and certificates.
- Announcements, inbox/notices, calendar/events and apologies.
- Community posts, comments, suggestions, surveys, responses, motions, voting and ballots.
- Governance/document acknowledgement workflows and document library.
- Member directory, profile, introductions, next-of-kin and member services.
- Existing Firebase SDK versions, Firebase configuration, Firestore collection names and rules are unchanged.

## Existing roles and permission model found

Firestore rules define the administrator through a verified account email; member records use `member`, `cfo`, `secretary`, `auditor` and `committee` roles with an `active`/`pending`/`suspended` status model. The portal also gates the administrator view and officer functions based on the loaded member role. Firestore rules remain the actual server-side enforcement layer.

## Phase 1 changes made

- Replaced the crowded horizontal tab strip with a persistent desktop sidebar and grouped navigation.
- Added clear member, institutional, services, officer-workspace and administration navigation groups.
- Added a compact institutional top bar, current-section heading, member identity and sign-out action.
- Added a touch-friendly horizontally scrollable mobile navigation bar.
- Refined typography, spacing, borders, cards, summary tiles, focus states and responsive breakpoints.
- Kept the existing page-rendering functions and tab identifiers; the navigation routes to the same existing functions.
- Added print rules to hide navigation chrome when producing a statement or other print view.
- Saved the pre-Phase-1 portal as `backup/portal.html.before-phase1`.

## Validation performed

- ZIP extraction and project file inventory completed.
- HTML parsed successfully with BeautifulSoup.
- Inline JavaScript passed `node --check` syntax validation.
- Confirmed the portal root, Firebase SDK script references and Phase 1 navigation components are present.
- Confirmed Firebase config, `firestore.rules`, `firebase.json`, governance PDFs and application data collection names were not changed.

## Risks and limitations requiring attention in later phases

1. No browser-based end-to-end test was run; Firebase sign-in, live reads/writes and role-by-role behavior still require testing against the actual Firebase project.
2. No Firestore emulator or authenticated test accounts were available, so security rules have not been dynamically tested.
3. `firebase.json` specifies `public` as the Hosting directory, but the uploaded archive places `portal.html`, `index.html` and `verify.html` at the repository root and contains no `public/` directory. Deployment layout needs to be reconciled before publishing; this change intentionally did not alter hosting configuration.
4. README describes an earlier `public/index.html`-only structure and does not accurately describe the current archive layout.
5. The current Firestore rules contain the role/permission policy and should be separately reviewed and tested before adding any new data access. No rules were weakened or modified in Phase 1.
6. Financial indicators currently rely on existing entry records and existing application calculations. No balances, performance figures or financial records were invented.
7. The current frontend includes the Firebase web API configuration. A Firebase web API key is not a service-account secret, but its authorized domains/API restrictions should be checked in Firebase Console as the README recommends.

## Scope boundary

This release completes Phase 1's interface/navigation transformation only. Financial, governance, community and administrative workflows were retained rather than rewritten. Phases 2–5 and live integration/security testing remain outstanding.
