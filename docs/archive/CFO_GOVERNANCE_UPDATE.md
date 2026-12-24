# Ezervest — CFO-Only Financial Governance Update (Package 9)

Validation level: STATIC / SOURCE ONLY. Nothing here was run against a live Firebase project or the Firebase Emulator.

## Financial writes that are CFO-only (UI and Firestore rules)
Savings, subscriptions, shares, fines, dividends (entries) and their reversals; approval/rejection of those entries;
cash positions; budget lines; dividend calculation runs and their approval; financial-period closing; share-transfer
records and completion/decline. The CFO may approve their own pending entries (single-CFO model); every action is audit-logged.

## Audit trail
New append-only collection `financialAudit` (doc id `<create|approve|reject>_<recordId>`; fields action, collection,
recordId, actorUid, actorRole, summary, createdAt). The rules REQUIRE the audit document in the same batch (`existsAfter`)
for every CFO financial create/approve/complete/decline, so a financial record cannot be written without a trace.
Readable by CFO, Auditor, Administrator. Update/delete denied. Entries are never edited or deleted; corrections are reversal entries.

## Questions
Any active user can ask ("Ask about this record" on My records and My money rows; "Ask a question" page). Questions carry
recordType/recordId/subjectUid. Only the CFO can answer (once, with audit); asker is notified. Askers can never alter records.
Members can now open the Ask a question page (previously blocked by the member route allow-list). CFO has a Financial questions inbox.

## Dashboards
Dashboards are generated in code from role + authorised records. No dashboard configuration collection exists; explicit
deny rules cover `dashboardConfig`, `dashboards`, `userDashboards`. Role/status changes on `members` remain administrator-only.

## Other fixes found during review
- Member reading submissions were denied by the old rule (now allowed: own, pending, no amounts).
- Attendance re-save used a disallowed update (now limited to detail/recordedBy/recordedAt).
- Dead transfer buttons (cancel / ask buyback / accept) removed; transfers are CFO-recorded only.
- cashPositions, budgets, dividendRuns, financialPeriods now readable only by CFO, Auditor, Administrator.
- `refresh()` now logs skipped reads to the console instead of hiding permission errors silently.
- firebase.json hosting ignore now excludes *.md, tests, and backup copies of portal.html.

## Reconciliation (added after the governance work)
CFO page "Reconciliation" (Members & Money). The CFO pastes statement lines (date, reference, amount; money out negative),
the portal auto-matches them to approved ledger entries (same amount and direction, within 7 days; shares valued at UGX 30,000;
dividends are money out), the CFO adjusts matches or explains lines (e.g. bank charge), reviews approved entries not on the statement,
and saves an immutable snapshot (`reconciliations`, CFO-only create, audit-logged). Each ledger entry can be reconciled once.
Reconciliation never edits ledger entries; corrections are made by recording a new entry or reversal. Auditor and admin can read saved reconciliations (no UI page for them yet).
Limits: entries carry no account/channel, so entries from other accounts show as "not on this statement"; expenses are not dated ledger entries, so they appear as statement lines to explain.

## Deliberately unchanged (decisions for you)
- Administrator still writes `members` (role/status), `certs` (incl. share certificates) and `investments` status.
- CIO still writes the investment register (proposals; not spending).
- Secretary/CFO/admin can still create `notices` (free text).
- Period closing is still an administrative marker, not a database lock.
- 
## Deploy
1. `firebase deploy --only firestore:rules` (publish rules BEFORE the new portal.html, or CFO saves will be denied by old/new mismatch in either order briefly).
2. Deploy hosting. 3. Run `tests/firestore.rules.test.js` in the emulator (see header).
