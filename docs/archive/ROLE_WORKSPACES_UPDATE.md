# Ezervest role workspaces update — 2 December 2026

## Auditor
- Dedicated audit dashboard with read-only views of membership, financial entries, investment pipeline, meeting records/minutes, governance activity, transfers, reviews and acknowledgements.
- Audit Questions page allows the auditor to submit a question. Submitted questions are immutable.
- Auditor navigation removes member-editing and operational action screens; governance documents display as read-only.
- Firestore rules explicitly deny auditor writes across operational collections. Confidential NIN/signature submissions and next-of-kin details remain protected rather than being exposed through broad audit reads.

## Secretary
- Secretary dashboard and navigation for meetings, minutes and member communications.
- Can schedule, edit and delete meetings they created; can publish portal notices to one or all active members.
- Can upload PDF minutes (up to 15 MB) to Firebase Storage. Minutes are accessed through authenticated Storage reads; no public download token is saved in Firestore.
- WhatsApp action opens WhatsApp with pre-filled text. The Secretary must select the recipient/group and press Send; automated WhatsApp delivery is not implemented.

## Chief Investment Officer (CIO)
- Added `cio` as an assignable member role.
- Dedicated investment dashboard and opportunity register.
- CIO can create opportunities and update risk, due diligence, recommendations and pipeline status.
- CIO cannot set formal approval or commit/disburse funds through this workspace. Approval remains with the constitutionally authorised body.

## Security / deployment
- Updated `firestore.rules` for role-based access, audit questions, meeting minutes, events and investment records.
- Added `storage.rules` for private PDF minutes, restricted to Secretary/Admin uploads and active-member reads.
- Updated `firebase.json` to deploy Storage rules and exclude the rules file from public Hosting.
- Assign roles to active member accounts through Member Management after deployment.
- Static JavaScript syntax and JSON checks passed. Firebase Emulator Suite, live Storage upload, and production account permission tests have not been run.
