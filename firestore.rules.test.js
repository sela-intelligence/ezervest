// Run with the Firebase Emulator (NOT executed in the authoring environment):
//   npm i -D @firebase/rules-unit-testing firebase mocha
//   firebase emulators:exec --only firestore "npx mocha tests/firestore.rules.test.js"
const fs = require('fs');
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { doc, setDoc, getDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp } = require('firebase/firestore');

let env;
const ts = serverTimestamp;
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'ezervest-rules-test', firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') } });
  await env.withSecurityRulesDisabled(async ctx => {
    const d = ctx.firestore();
    for (const [uid, role] of [['cfo1','cfo'],['sec1','secretary'],['mem1','member'],['aud1','auditor'],['cio1','cio']])
      await setDoc(doc(d, 'members', uid), { name: uid, email: uid + '@x.org', role, status: 'active', lockPeriod: '2 years', createdAt: new Date() });
    await setDoc(doc(d, 'entries', 'pend1'), { uid: 'mem1', type: 'saving', date: '2026-12-01', amount: 10000, status: 'pending', createdBy: 'cfo1', createdAt: new Date() });
  });
});
after(() => env.cleanup());
const db = uid => env.authenticatedContext(uid, { email: uid + '@x.org', email_verified: true }).firestore();
const entry = (extra = {}) => ({ uid: 'mem1', type: 'saving', date: '2026-12-01', amount: 10000, status: 'approved', createdBy: 'cfo1', createdAt: ts(), ...extra });
const audit = (d, id, rid, action = 'create', coll = 'entries') => ({ action, collection: coll, recordId: rid, actorUid: 'cfo1', actorRole: 'cfo', summary: 't', createdAt: ts() });

async function cfoRecord(d, rid, data) {
  const b = writeBatch(d);
  b.set(doc(d, 'entries', rid), data);
  b.set(doc(d, 'financialAudit', 'create_' + rid), audit(d, 'create_' + rid, rid));
  return b.commit();
}

describe('CFO', () => {
  it('records savings/subscription/share/fine/dividend with audit', async () => {
    const d = db('cfo1');
    for (const [i, t] of ['saving','subscription','fine','dividend'].entries()) await assertSucceeds(cfoRecord(d, 'ok' + i, entry({ type: t })));
    await assertSucceeds(cfoRecord(d, 'okS', { uid: 'mem1', type: 'share', date: '2026-12-01', shares: 2, status: 'approved', createdBy: 'cfo1', createdAt: ts() }));
  });
  it('cannot record without audit doc', async () => assertFails(setDoc(doc(db('cfo1'), 'entries', 'noaudit'), entry())));
  it('can approve a pending entry (own or others) with audit', async () => {
    const d = db('cfo1'), b = writeBatch(d);
    b.update(doc(d, 'entries', 'pend1'), { status: 'approved', reviewedBy: 'cfo1', reviewedAt: ts() });
    b.set(doc(d, 'financialAudit', 'approve_pend1'), audit(d, 'approve_pend1', 'pend1', 'approve'));
    await assertSucceeds(b.commit());
  });
  it('cannot delete', async () => assertFails(deleteDoc(doc(db('cfo1'), 'entries', 'pend1'))));
  it('CFO can delete a saving / share / subscription only together with a delete audit record', async () => {
    const d = db('cfo1');
    for (const [i, t] of ['saving', 'subscription'].entries()) await assertSucceeds(cfoRecord(d, 'del' + i, entry({ type: t })));
    await assertSucceeds(cfoRecord(d, 'delS', { uid: 'mem1', type: 'share', date: '2026-12-01', shares: 2, status: 'approved', createdBy: 'cfo1', createdAt: ts() }));
    await assertFails(deleteDoc(doc(d, 'entries', 'del0')));                       // no audit record
    for (const id of ['del0', 'del1', 'delS']) {
      const b = writeBatch(d);
      b.delete(doc(d, 'entries', id));
      b.set(doc(d, 'financialAudit', 'delete_' + id), audit(d, 'delete_' + id, id, 'delete'));
      await assertSucceeds(b.commit());
    }
  });
  it('CFO cannot delete fines or dividends; others cannot delete at all', async () => {
    const d = db('cfo1');
    await assertSucceeds(cfoRecord(d, 'delF', entry({ type: 'fine' })));
    await assertSucceeds(cfoRecord(d, 'delM', entry()));
    const b = writeBatch(d);
    b.delete(doc(d, 'entries', 'delF'));
    b.set(doc(d, 'financialAudit', 'delete_delF'), audit(d, 'delete_delF', 'delF', 'delete'));
    await assertFails(b.commit());
    for (const uid of ['mem1', 'sec1', 'aud1', 'cio1']) {
      const dx = db(uid);
      const x = writeBatch(dx);
      x.delete(doc(dx, 'entries', 'delM'));
      await assertFails(x.commit());
    }
  });
});

describe('Non-CFO roles cannot write financial data', () => {
  for (const uid of ['sec1', 'mem1', 'aud1', 'cio1']) {
    it(uid + ' cannot create money entries', async () => {
      const d = db(uid);
      for (const t of ['saving','subscription','fine','dividend'])
        await assertFails(setDoc(doc(d, 'entries', 'x_' + uid + t), entry({ type: t, createdBy: uid, uid: uid })));
      await assertFails(setDoc(doc(d, 'entries', 'xs_' + uid), { uid, type: 'share', date: '2026-12-01', shares: 1, status: 'approved', createdBy: uid, createdAt: ts() }));
    });
    it(uid + ' cannot approve/alter entries', async () => assertFails(updateDoc(doc(db(uid), 'entries', 'pend1'), { status: 'approved', reviewedBy: uid, reviewedAt: ts() })));
    it(uid + ' cannot write registers, transfers, audit', async () => {
      const d = db(uid);
      await assertFails(setDoc(doc(d, 'cashPositions', 'c1'), { accountType: 'Bank', accountName: 'x', balance: 1, asOf: '2026-12-01', reference: '', createdBy: uid, createdAt: ts() }));
      await assertFails(setDoc(doc(d, 'budgets', 'b1'), { period: '2026-12', category: 'x', budget: 1, actual: 0, createdBy: uid, createdAt: ts() }));
      await assertFails(setDoc(doc(d, 'transfers', 't1'), { sellerUid: 'a', sellerName: 'a', buyerUid: 'b', buyerName: 'b', shares: 1, status: 'completed', createdAt: ts() }));
      await assertFails(setDoc(doc(d, 'financialAudit', 'create_zz'), audit(d, 'create_zz', 'zz')));
    });
    it(uid + ' cannot read cash positions unless auditor', async () => {
      const { getDoc } = require('firebase/firestore');
      const p = getDoc(doc(db(uid), 'cashPositions', 'c1'));
      uid === 'aud1' ? await assertSucceeds(p) : await assertFails(p);
    });
  }
  it('member cannot spoof reading entry with amount', async () => assertFails(setDoc(doc(db('mem1'), 'entries', 'r1'), { uid: 'mem1', type: 'reading', date: '2026-12-01', amount: 5000, status: 'pending', createdBy: 'mem1', createdAt: ts() })));
  it('member CAN submit own reading (pending)', async () => assertSucceeds(setDoc(doc(db('mem1'), 'entries', 'r2'), { uid: 'mem1', type: 'reading', date: '2026-12-01', status: 'pending', createdBy: 'mem1', createdAt: ts() })));
  it('secretary CAN record attendance', async () => assertSucceeds(setDoc(doc(db('sec1'), 'entries', 'a1'), { uid: 'mem1', type: 'attendance', date: '2026-12-01', status: 'approved', createdBy: 'sec1', createdAt: ts() })));
  it('secretary CANNOT put amount on attendance', async () => assertFails(setDoc(doc(db('sec1'), 'entries', 'a2'), { uid: 'mem1', type: 'attendance', date: '2026-12-01', amount: 100, status: 'approved', createdBy: 'sec1', createdAt: ts() })));
});

describe('Questions & dashboards', () => {
  it('member can ask a question about a record', async () => assertSucceeds(setDoc(doc(db('mem1'), 'auditQuestions', 'q1'), { title: 'About: Savings', question: 'Please explain this', askedBy: 'mem1', askedByName: 'mem1', status: 'open', createdAt: ts(), recordType: 'entry', recordId: 'pend1', subjectUid: 'mem1' })));
  it('member cannot answer or edit a question', async () => assertFails(updateDoc(doc(db('mem1'), 'auditQuestions', 'q1'), { status: 'answered', response: 'self', respondedBy: 'mem1', respondedAt: ts() })));
  it('CFO can answer once (with audit)', async () => {
    const d = db('cfo1'), b = writeBatch(d);
    b.update(doc(d, 'auditQuestions', 'q1'), { status: 'answered', response: 'Because.', respondedBy: 'cfo1', respondedAt: ts() });
    b.set(doc(d, 'financialAudit', 'approve_q1'), audit(d, 'approve_q1', 'q1', 'answer_question', 'auditQuestions'));
    await assertSucceeds(b.commit());
  });
  it('no one can create dashboard configuration', async () => {
    for (const uid of ['cfo1', 'sec1', 'mem1']) await assertFails(setDoc(doc(db(uid), 'dashboardConfig', uid), { widgets: [] }));
  });
  it('member cannot change own role/status', async () => assertFails(updateDoc(doc(db('mem1'), 'members', 'mem1'), { role: 'cfo' })));
});

describe('Reconciliation (CFO only)', () => {
  const rec = (uid) => ({ account: 'Main Bank', accountType: 'Bank', statementFrom: '2026-11-01', statementTo: '2026-11-30', statementTotal: 20000, matchedTotal: 20000, explainedTotal: 0, unexplainedTotal: 0, matchedCount: 1, explainedCount: 0, unexplainedCount: 0, lines: [{ d: '2026-11-05', r: 'x', a: 20000, m: 'pend1', s: 'matched', n: '' }], note: '', status: 'balanced', createdBy: uid, createdAt: ts() });
  it('CFO can save a reconciliation with audit', async () => {
    const d = db('cfo1'), b = writeBatch(d);
    b.set(doc(d, 'reconciliations', 'rc1'), rec('cfo1'));
    b.set(doc(d, 'financialAudit', 'create_rc1'), audit(d, 'create_rc1', 'rc1', 'reconcile', 'reconciliations'));
    await assertSucceeds(b.commit());
  });
  it('CFO cannot save without audit', async () => assertFails(setDoc(doc(db('cfo1'), 'reconciliations', 'rc2'), rec('cfo1'))));
  it('inconsistent status/counts rejected', async () => {
    const d = db('cfo1'), b = writeBatch(d);
    b.set(doc(d, 'reconciliations', 'rc3'), { ...rec('cfo1'), status: 'differences' });
    b.set(doc(d, 'financialAudit', 'create_rc3'), audit(d, 'create_rc3', 'rc3', 'reconcile', 'reconciliations'));
    await assertFails(b.commit());
  });
  for (const uid of ['sec1', 'mem1', 'aud1', 'cio1'])
    it(uid + ' cannot create or alter reconciliations', async () => {
      await assertFails(setDoc(doc(db(uid), 'reconciliations', 'bad_' + uid), rec(uid)));
      await assertFails(updateDoc(doc(db('cfo1'), 'reconciliations', 'rc1'), { note: 'tamper' }));
    });
  it('member cannot read reconciliations', async () => {
    const { getDoc } = require('firebase/firestore');
    await assertFails(getDoc(doc(db('mem1'), 'reconciliations', 'rc1')));
  });
});

describe('Secretariat records (agendas, resolutions, action log)', () => {
  before(async () => {
    await env.withSecurityRulesDisabled(async ctx => {
      await setDoc(doc(ctx.firestore(), 'events', 'ev1'), { title: 'Monthly meeting', start: new Date(), remind: [], createdBy: 'sec1', createdAt: new Date() });
    });
  });
  const ag = (extra = {}) => ({ eventId: 'ev1', eventTitle: 'Monthly meeting', items: [{ t: 'Opening', o: 'Chair', m: 5 }], status: 'draft', createdBy: 'sec1', createdAt: ts(), updatedAt: ts(), ...extra });
  const res = (extra = {}) => ({ title: 'Approve calendar', text: 'The 2027 calendar is approved.', outcome: 'passed', date: '2026-12-01', createdBy: 'sec1', createdAt: ts(), ...extra });
  const act = (extra = {}) => ({ task: 'Get quotes', ownerUid: 'mem1', ownerName: 'mem1', due: '2026-12-20', status: 'open', createdBy: 'sec1', createdAt: ts(), ...extra });

  it('secretary can create, then publish, an agenda for an existing meeting', async () => {
    const d = db('sec1');
    await assertSucceeds(setDoc(doc(d, 'agendas', 'ev1'), ag()));
    await assertSucceeds(updateDoc(doc(d, 'agendas', 'ev1'), { status: 'published', updatedAt: ts() }));
  });
  it('a published agenda cannot go back to draft', async () => assertFails(updateDoc(doc(db('sec1'), 'agendas', 'ev1'), { status: 'draft', updatedAt: ts() })));
  it('agenda for a meeting that does not exist is refused', async () => assertFails(setDoc(doc(db('sec1'), 'agendas', 'nope'), ag({ eventId: 'nope' }))));
  it('agenda with more than 20 items is refused', async () => assertFails(setDoc(doc(db('sec1'), 'agendas', 'ev1x'), ag({ items: Array.from({ length: 21 }, () => ({ t: 'x', o: '', m: 1 })) }))));
  it('member and CFO cannot write agendas; members can read them', async () => {
    for (const uid of ['mem1', 'cfo1', 'aud1', 'cio1']) await assertFails(updateDoc(doc(db(uid), 'agendas', 'ev1'), { items: [{ t: 'x', o: '', m: 1 }], updatedAt: ts() }));
    const { getDoc } = require('firebase/firestore');
    await assertSucceeds(getDoc(doc(db('mem1'), 'agendas', 'ev1')));
  });

  it('secretary can record a resolution; it is immutable and its number cannot be reused', async () => {
    const d = db('sec1');
    await assertSucceeds(setDoc(doc(d, 'resolutions', 'R-2026-001'), res()));
    await assertFails(setDoc(doc(d, 'resolutions', 'R-2026-001'), res({ title: 'Overwrite' })));
    await assertFails(updateDoc(doc(d, 'resolutions', 'R-2026-001'), { text: 'changed' }));
    await assertFails(deleteDoc(doc(d, 'resolutions', 'R-2026-001')));
  });
  it('resolution needs a valid number and outcome', async () => {
    const d = db('sec1');
    await assertFails(setDoc(doc(d, 'resolutions', 'free-text-id'), res()));
    await assertFails(setDoc(doc(d, 'resolutions', 'R-2026-002'), res({ outcome: 'maybe' })));
  });
  it('non-secretary roles cannot record resolutions', async () => {
    for (const uid of ['mem1', 'cfo1', 'aud1', 'cio1']) await assertFails(setDoc(doc(db(uid), 'resolutions', 'R-2026-009'), res({ createdBy: uid })));
  });

  it('secretary can assign an action and mark it done once', async () => {
    const d = db('sec1');
    await assertSucceeds(setDoc(doc(d, 'actionLog', 'a1'), act()));
    await assertSucceeds(updateDoc(doc(d, 'actionLog', 'a1'), { status: 'done', doneAt: ts() }));
    await assertFails(updateDoc(doc(d, 'actionLog', 'a1'), { status: 'open' }));
    await assertFails(deleteDoc(doc(d, 'actionLog', 'a1')));
  });
  it('only the secretary can assign or complete actions', async () => {
    await assertFails(setDoc(doc(db('cfo1'), 'actionLog', 'bad1'), act({ createdBy: 'cfo1' })));
    await assertFails(setDoc(doc(db('mem1'), 'actionLog', 'bad2'), act({ createdBy: 'mem1' })));
  });
  it('secretary can open a formal review and notify the member', async () => {
    const d = db('sec1'), b = writeBatch(d);
    b.set(doc(d, 'reviews', 'rv1'), { uid: 'mem1', memberName: 'mem1', notice: 'Two months of absence.', status: 'open', createdBy: 'sec1', createdAt: ts() });
    b.set(doc(d, 'notices', 'n1'), { uid: 'mem1', title: 'Formal review notice', body: 'See Overview.', read: false, createdAt: ts() });
    await assertSucceeds(b.commit());
  });
});

describe('Secretary scheduler (events + member notices)', () => {
  before(async () => {
    await env.withSecurityRulesDisabled(async ctx => {
      await setDoc(doc(ctx.firestore(), 'events', 'evX'), { title: 'Set by someone else', start: new Date(Date.now() + 864e5), remind: [60], createdBy: 'adm', createdAt: new Date() });
    });
  });
  const ev = (extra = {}) => ({ title: 'Monthly meeting', start: new Date(Date.now() + 864e5), remind: [1440, 60], createdBy: 'sec1', createdAt: ts(), ...extra });
  it('secretary can schedule a meeting', async () => assertSucceeds(setDoc(doc(db('sec1'), 'events', 'new1'), ev())));
  it('secretary can edit a meeting someone else created, including its alerts', async () =>
    assertSucceeds(updateDoc(doc(db('sec1'), 'events', 'evX'), { title: 'Renamed', location: 'Hall', note: '', remind: [1440], start: new Date(Date.now() + 2 * 864e5) })));
  it('secretary cannot change who created a meeting or add more than 5 alerts', async () => {
    await assertFails(updateDoc(doc(db('sec1'), 'events', 'evX'), { createdBy: 'sec1' }));
    await assertFails(updateDoc(doc(db('sec1'), 'events', 'evX'), { remind: [1, 2, 3, 4, 5, 6] }));
  });
  it('member, CFO, auditor and CIO cannot schedule, edit or delete meetings', async () => {
    for (const uid of ['mem1', 'cfo1', 'aud1', 'cio1']) {
      await assertFails(setDoc(doc(db(uid), 'events', 'bad_' + uid), ev({ createdBy: uid })));
      await assertFails(updateDoc(doc(db(uid), 'events', 'evX'), { title: 'x' }));
      await assertFails(deleteDoc(doc(db(uid), 'events', 'evX')));
    }
  });
  it('secretary can send a notice to every member in one batch', async () => {
    const d = db('sec1'), b = writeBatch(d);
    for (const uid of ['mem1', 'cfo1', 'aud1', 'cio1', 'sec1'])
      b.set(doc(d, 'notices', 'sch_' + uid), { uid, title: 'Meeting scheduled', body: 'See Calendar.', read: false, createdAt: ts() });
    b.set(doc(d, 'announcements', 'sch_ann'), { title: 'Meeting: Monthly', body: 'Details', kind: 'meeting', createdBy: 'sec1', createdAt: ts() });
    await assertSucceeds(b.commit());
  });
  it('secretary can cancel (delete) a meeting', async () => assertSucceeds(deleteDoc(doc(db('sec1'), 'events', 'new1'))));
});

describe('Governing documents (administrator-editable text)', () => {
  const admin = () => env.authenticatedContext('adm1', { email: 'kehosea7@gmail.com', email_verified: true }).firestore();
  const adminUnverified = () => env.authenticatedContext('adm2', { email: 'kehosea7@gmail.com', email_verified: false }).firestore();
  const body = (rev, uid = 'adm1', extra = {}) => ({ title: 'Constitution', html: '<h1>Constitution</h1><p>Amended text of the Constitution.</p>', revision: rev, version: '1.' + rev, authority: 'Resolution R-2026-004 — Quorum', summary: 'Section 6: quorum changed.', updatedBy: uid, updatedAt: ts(), ...extra });
  async function amend(d, key, rev, extra = {}, uid = 'adm1') {
    const b = writeBatch(d), data = body(rev, uid, extra);
    b.set(doc(d, 'governingDocs', key), data);
    b.set(doc(d, 'governingDocs', key, 'history', String(rev)), { ...data, previousRevision: rev - 1 });
    return b.commit();
  }
  it('administrator can publish revision 1, then 2, each with a history record', async () => {
    await assertSucceeds(amend(admin(), 'constitution', 1));
    await assertSucceeds(amend(admin(), 'constitution', 2));
  });
  it('any active member (and the auditor) can read the text and the amendment record', async () => {
    for (const uid of ['mem1', 'aud1', 'sec1']) {
      await assertSucceeds(getDoc(doc(db(uid), 'governingDocs', 'constitution')));
      await assertSucceeds(getDoc(doc(db(uid), 'governingDocs', 'constitution', 'history', '1')));
    }
  });
  it('members, CFO, secretary, auditor and CIO cannot write or delete', async () => {
    for (const uid of ['mem1', 'cfo1', 'sec1', 'aud1', 'cio1']) {
      await assertFails(setDoc(doc(db(uid), 'governingDocs', 'roe'), body(1, uid)));
      await assertFails(updateDoc(doc(db(uid), 'governingDocs', 'constitution'), { html: '<p>tampered text of the constitution</p>' }));
      await assertFails(deleteDoc(doc(db(uid), 'governingDocs', 'constitution')));
    }
  });
  it('the administrative email must be verified', async () => assertFails(amend(adminUnverified(), 'roe', 1, {}, 'adm2')));
  it('cannot skip a revision number, reuse one, or go backwards', async () => {
    await assertFails(amend(admin(), 'constitution', 4));
    await assertFails(amend(admin(), 'constitution', 2));
    await assertFails(amend(admin(), 'constitution', 1));
  });
  it('the version label must be the next version (1.<revision>)', async () => {
    await assertFails(amend(admin(), 'leadership', 1, { version: '2.0' }));
    await assertFails(amend(admin(), 'leadership', 1, { version: '1.0' }));
    await assertSucceeds(amend(admin(), 'leadership', 1));
  });
  it('a new document must start at revision 1', async () => assertFails(amend(admin(), 'shareholding', 2)));
  it('only the eight known documents can be created', async () => assertFails(amend(admin(), 'bylaws', 1)));
  it('authority and summary are mandatory; oversize text is refused', async () => {
    await assertFails(amend(admin(), 'dividend', 1, { authority: '' }));
    await assertFails(amend(admin(), 'dividend', 1, { summary: 'short' }));
    await assertFails(amend(admin(), 'dividend', 1, { html: 'x'.repeat(250001) }));
  });
  it('the editor cannot be recorded as someone else, and no extra fields are accepted', async () => {
    await assertFails(amend(admin(), 'investment', 1, {}, 'someoneElse'));
    await assertFails(amend(admin(), 'investment', 1, { sneaky: true }));
  });
  it('history records are immutable and cannot be written without the matching document revision', async () => {
    await assertFails(updateDoc(doc(admin(), 'governingDocs', 'constitution', 'history', '1'), { summary: 'Rewritten history entry' }));
    await assertFails(deleteDoc(doc(admin(), 'governingDocs', 'constitution', 'history', '2')));
    await assertFails(setDoc(doc(admin(), 'governingDocs', 'constitution', 'history', '9'), { ...body(9), previousRevision: 8 }));
  });
});

describe('Administrator member removal', () => {
  const admin = () => env.authenticatedContext('adm1', { email: 'kehosea7@gmail.com', email_verified: true }).firestore();
  before(async () => {
    await env.withSecurityRulesDisabled(async ctx => {
      const d = ctx.firestore();
      await setDoc(doc(d, 'entries', 'rm1'), { uid: 'mem1', type: 'fine', date: '2026-12-01', amount: 5000, status: 'approved', createdBy: 'cfo1', createdAt: new Date() });
      await setDoc(doc(d, 'notices', 'rmN'), { uid: 'mem1', title: 't', body: 'b', read: false, createdAt: new Date() });
      await setDoc(doc(d, 'messages', 'rmM'), { from: 'mem1', to: 'cfo1', body: 'x', createdAt: new Date() });
      await setDoc(doc(d, 'profiles', 'mem1'), { listed: false });
    });
  });
  it('verified administrator can delete a member\'s financial and other records and the member', async () => {
    const d = admin();
    for (const [c, id] of [['entries', 'rm1'], ['notices', 'rmN'], ['messages', 'rmM'], ['profiles', 'mem1']]) await assertSucceeds(deleteDoc(doc(d, c, id)));
    await assertSucceeds(setDoc(doc(d, 'memberDeletions', 'mem1'), { uid: 'mem1', name: 'mem1', counts: {}, reason: 'duplicate account', deletedBy: 'adm1', deletedAt: ts() }));
    await assertFails(deleteDoc(doc(d, 'memberDeletions', 'mem1')));              // log is append-only
    await assertSucceeds(deleteDoc(doc(d, 'members', 'mem1')));
  });
  it('no other role can delete members\' notices or messages', async () => {
    await env.withSecurityRulesDisabled(async ctx => { await setDoc(doc(ctx.firestore(), 'notices', 'rmN2'), { uid: 'sec1', title: 't', body: 'b', read: false, createdAt: new Date() }); });
    for (const uid of ['mem1', 'cfo1', 'sec1', 'aud1', 'cio1']) await assertFails(deleteDoc(doc(db(uid), 'notices', 'rmN2')));
  });
});

describe('Office least privilege', () => {
  const { getDocs, collection, query, where } = require('firebase/firestore');
  const entries = uid => collection(db(uid), 'entries');
  it('Secretary can list attendance, reading and fines, not all money records', async () => {
    await assertSucceeds(getDocs(query(entries('sec1'), where('type', 'in', ['attendance', 'reading', 'fine']), where('status', '==', 'approved'))));
    await assertFails(getDocs(query(entries('sec1'), where('status', '==', 'approved'))));
  });
  it('CIO cannot list member records; CFO and Auditor can', async () => {
    await assertFails(getDocs(query(entries('cio1'), where('status', '==', 'approved'))));
    for (const uid of ['cfo1', 'aud1']) await assertSucceeds(getDocs(query(entries(uid), where('status', '==', 'approved'))));
  });
});
