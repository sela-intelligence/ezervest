EZERVEST — CFO: DELETE MEMBER RECORDS — 7 December 2026

What changed
- The CFO can now delete a member's savings, share and subscription records from the Master financial ledger
  (Delete button on every approved/pending row) and from Member statements (new action column, hidden when printing).
- Flow: confirmation (with consequences) -> reason (min. 5 characters) -> batch delete.
- Linked reversal rows that point at the deleted record are deleted with it.
- Audit: every delete writes financialAudit/delete_<recordId> (who, what, member, status, reason) in the same batch. Audit records are append-only.
- The member receives a notice ("Financial record deleted") with the reason.
- Savings-to-share conversion: when an approved saving, or an auto-converted share, is deleted, the member's
  shareConversionBalances document is recalculated from the remaining approved records. Shares already issued by automatic
  conversion are NOT removed when a saving is deleted; delete them separately if required.
- NowPay: a deleted NowPay ledger record is not re-created by the CFO's NowPay sync (it checks for the delete audit record).

Pages updated automatically
- The existing live entries listener (core.js watchEntryUpdates) receives the removal and re-renders: member Overview/Money
  totals, My money statement and history, My journey, Shares page, NowPay history, CFO dashboard, ledger, statements,
  reporting, dividend calculation, approvals queue. The CFO statement page now keeps its selected member/period across re-renders.

Security (firestore.rules - MUST be published)
- entries: delete allowed only for the CFO, only for saving/share/subscription, and only with the delete audit record in the same batch.
  Fines, dividends and all other roles remain non-deletable.
- financialAudit: new action 'delete' and document id prefix 'delete_'.
- Tests added to firestore.rules.test.js (emulator not available here; not executed).

Files: firestore.rules, firestore.rules.test.js, js/cfo.js (v19), js/nowpay.js (v21), css/portal.css (v28), portal.html
