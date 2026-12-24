# Ezervest Digital ROE — Phase 3 Change Report

## Scope
Phase 3 enhances the institutional, governance, community and member-services experience in the existing `portal.html`. It is an incremental update to the Phase 2 source package.

## Implemented
- Reorganised the Governance view into four document groups: foundational governance; membership and ownership; finance and investment; leadership and administration.
- Presented all eight existing official governance PDFs as consistent document cards with open/download actions.
- Preserved the existing acknowledgement workflow, document keys, version `1.0`, Firestore `acks` collection and document ID convention (`uid_key_version`).
- Added a member-engagement introduction to Community with shortcuts to suggestions/surveys, voting/motions, events and the member directory.
- Improved the member-voice page with a clear introduction and summary counts while preserving anonymous suggestions, officer replies, surveys and response workflows.
- Improved the voting and motions page introduction while retaining the existing pilot voting, check-in, quorum and result logic.
- Improved the shared-learning library and member-services/certificates page presentation.
- Added responsive styles for document cards, governance groupings, community shortcuts and institutional headers.

## Data and compatibility safeguards
- No Firestore collections, document IDs, field names or role names were changed.
- No new Firestore collection or schema was introduced.
- Existing document acknowledgement writes continue to use `acks`.
- Existing member posts, votes, suggestions, surveys, responses, sessions, motions, ballots, events, profiles, introductions, next-of-kin and certificate workflows were retained.
- Firebase initialization, credentials, authentication flow, `firestore.rules` and `firebase.json` were not modified.
- Original source portal and earlier phase backups remain included; `backup/portal.html.before-phase3` is the Phase 2 portal snapshot.

## Validation performed
- JavaScript syntax check with Node.js: passed.
- HTML parser validation: passed.
- Confirmed all eight governance PDF links resolve to files included in `documents/`.
- Confirmed `firestore.rules` is byte-for-byte unchanged from Phase 2.
- Confirmed `firebase.json` is byte-for-byte unchanged from Phase 2.
- Confirmed Firebase initialization and Firestore collection references remain in the existing portal.

## Not yet verified
- Live Firebase reads/writes and acknowledgement permissions (requires live test accounts and project access).
- Role-by-role behaviour against the deployed Firestore rules.
- Voting and quorum outcomes against real membership data and the Constitution.
- Browser automation across desktop, tablet and mobile devices.
- Screen-reader and full accessibility audit.

## Important governance note
The existing portal describes meeting voting as a pilot and itself advises legal confirmation before treating digital votes as binding. Phase 3 preserves that warning and does not represent the pilot as legally validated.

## Deployment note carried forward
The existing `firebase.json` Hosting public-directory setting and repository-root application layout have not been changed. Resolve that deployment layout separately before publishing.
