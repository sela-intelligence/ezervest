# Decisions required from Ezervest leadership

These items change governance, legal or security posture, so they were deliberately **not** changed in code. Each lists the options.

## 1. Maker-checker on financial entries
The Financial Management Manual says payment initiation, approval, recording and reconciliation should be separated where practicable.
The current "single-CFO model" lets the CFO create *and* approve their own entries (audit-logged).
Decided 27 December 2026: (b), UGX 500,000, approved by the Administrator.
Options considered: (a) keep, and rely on the Auditor reviewing `financialAudit`; (b) require approval by a second officer (Treasurer/Auditor/Chair) for entries above a UGX threshold;
(c) require a second approver for every entry. (b) or (c) needs a rules change plus tests.

## 2. Single hardcoded administrator
One Gmail address (in `firestore.rules`, `storage.rules`, and the portal) controls roles, status, certificates and membership numbers.
Options: protect that mailbox with hardware-key 2-step verification and document recovery; and/or move to Firebase custom claims with two named administrators (needs a small admin script run with a service account, kept off-repo).

## 3. Reuse of ROE signature images on certificates
Membership certificates reproduce the Chairperson's and Secretary's signature images captured on their ROE forms.
Get the signatories' written consent, and have counsel confirm this is acceptable as an authorised signature. Alternative: a dedicated, separately consented signature upload.

## 4. Public certificate lookup exposes holder uid
`certs/{code}` must be publicly `get`-able for `verify.html`, so the record's `uid` and `issuedBy` are visible to anyone with the code. Low risk (12-hex code, no personal data beyond name).
To remove it, split a minimal public record (name, kind, status, number) from the private one; this requires changing issuance and verify code together.

## 5. Script integrity (SRI) and Content-Security-Policy
`portal.html` and `verify.html` load Firebase, ExcelJS and QRCode from CDNs without `integrity` hashes, and no CSP is set (the portal uses inline scripts/handlers).
Generate hashes on a connected machine (`curl -s <url> | openssl dgst -sha384 -binary | openssl base64 -A`), add `integrity="sha384-..." crossorigin="anonymous"` to each tag, then introduce a CSP in report-only mode first.
Security headers (nosniff, referrer policy, frame denial, permissions policy) are already set in `firebase.json`.

## 6. Other open items from the change notes
Members cannot yet see the resolution register or their own actions; conflict-of-interest and complaints registers and a governing-document version register are not built;
period closing is an administrative marker, not a database lock; auditor/admin have no UI page for saved reconciliations.

## Member polls (amendments and leadership)
- Confirm under the Constitution which majority each kind of amendment needs (more than half or two-thirds) and whether the pilot quorum (more than half of registered members voted) applies to online polls.
- Confirm the rule for leadership elections: the portal elects the candidate with the most votes (plurality) once quorum is met, and declares no winner on a tie.
- Decide whether leadership ballots must be secret from the officers who count them. Today members cannot see each other's votes, but poll officers and the Auditor can read individual ballots in the database.
