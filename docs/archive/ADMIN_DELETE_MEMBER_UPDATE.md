EZERVEST — ADMINISTRATOR: DELETE MEMBER AND ALL RECORDS — 7 December 2026

Where: Administrator > Membership > Member register > "Delete member…" on each member card (not shown for the Administrator account).

Flow: the portal reads every record belonging to the member (aborts without deleting anything if any read fails) -> shows a count per
record type -> reason (min. 5 characters) -> type DELETE -> writes memberDeletions/<uid> -> deletes records in batches -> deletes
members/<uid> LAST. If interrupted, the member still exists and the action can be repeated.

Deleted: financial entries (all types), NowPay journeys and transaction IDs, notices, apologies, acknowledgements/ROE records,
reviews, certificates and their signature copies, suggestions, survey responses, check-ins, meeting and poll ballots, votes,
business proposals, community and circle posts, circle memberships, reactions, push tokens, financial questions asked, private
messages, introductions, share transfers (as seller or buyer), signed ROE submission, next-of-kin, directory profile,
professional development, share-conversion balance, roster entry, access request, attendance-poll answers, and the member record.

Kept deliberately
- financialAudit (CFO's append-only audit trail), cash/reconciliation/budget/dividend/period records, meeting minutes, resolutions,
  polls and events created by officers, and records the member created for others.
- memberDeletions/<uid>: name, email, role, record counts, approved financial totals, reason, who/when. Accountability log; append-only.
- The person's Firebase sign-in account (needs the Firebase console or a Cloud Function). Without a member record and ROE submission they
  can no longer enter the portal and must sign the Rules of Engagement again to re-apply.

Live effects
- Every list rebuilt from Firestore (member register, CFO ledger/statements/dashboard, directory, community, transfers) drops the member.
- If the deleted member is online, their session signs out with a message (js/state.js).

Rules (firestore.rules - MUST be published): Administrator (verified admin email) may read and delete member-owned records in the
collections above; new append-only memberDeletions collection. Tests added to firestore.rules.test.js (emulator not run here).
Files: firestore.rules, firestore.rules.test.js, js/admin.js (v11), js/state.js (v23), portal.html
