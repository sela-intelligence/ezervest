// Rules tests for the NowPay Transaction ID (nowPayJourneys update, nowPayTxnIds). Run with: npm test (Firebase emulators).
const fs = require('fs');
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { doc, setDoc, writeBatch, serverTimestamp } = require('firebase/firestore');

let env;
const ts = serverTimestamp;
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'ezervest-nowpay-test', firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') } });
  await env.withSecurityRulesDisabled(async ctx => {
    const d = ctx.firestore();
    for (const [uid, role] of [['mem1', 'member'], ['mem2', 'member'], ['cfo1', 'cfo']])
      await setDoc(doc(d, 'members', uid), { name: uid, email: uid + '@x.org', role, status: 'active', lockPeriod: '2 years', createdAt: new Date() });
    const j = uid => ({ uid, memberName: uid, memberEmail: uid + '@x.org', category: 'saving', amount: 5000, currency: 'UGX', status: 'awaiting_bank_payment', createdAt: new Date(), bankDetailsSnapshot: { bankName: 'B', accountName: 'A', accountNumber: '1234', branch: '', instructions: '' } });
    for (const id of ['j1', 'j2', 'j3', 'j4']) await setDoc(doc(d, 'nowPayJourneys', id), j(id === 'j2' ? 'mem2' : 'mem1'));
  });
});
after(() => env.cleanup());
const as = uid => env.authenticatedContext(uid, { email: uid + '@x.org', email_verified: true }).firestore();
const claim = (db, journeyId, uid, id, extra = {}) => {
  const b = writeBatch(db);
  const key = id.replace(/[._-]/g, '');
  b.set(doc(db, 'nowPayTxnIds', key), { uid, journeyId, transactionId: key, createdAt: ts(), ...extra });
  b.update(doc(db, 'nowPayJourneys', journeyId), { transactionId: id, transactionIdAt: ts() });
  return b.commit();
};

describe('NowPay transaction ID', () => {
  it('owner can attach an ID to their own journey', () => assertSucceeds(claim(as('mem1'), 'j1', 'mem1', 'MP260101.1234.A12345')));
  it('the same ID cannot be claimed twice', async () => {
    await assertSucceeds(claim(as('mem1'), 'j3', 'mem1', 'DUP123456'));
    await assertFails(claim(as('mem2'), 'j2', 'mem2', 'DUP123456'));
  });
  it('an ID cannot be changed once saved', async () => {
    await assertSucceeds(claim(as('mem1'), 'j4', 'mem1', 'FIRST12345'));
    await assertFails(claim(as('mem1'), 'j4', 'mem1', 'SECOND12345'));
  });
  it('a member cannot attach an ID to someone else\'s journey', () => assertFails(claim(as('mem2'), 'j1', 'mem2', 'STEAL123456')));
  it('lowercase or too-short IDs are refused', async () => {
    await assertFails(claim(as('mem2'), 'j2', 'mem2', 'abc123456'));
    await assertFails(claim(as('mem2'), 'j2', 'mem2', 'A1'));
  });
  it('the journey update must come with its claim document', () => assertFails(setDoc(doc(as('mem2'), 'nowPayJourneys', 'j2'), {}, { merge: true })));
  it('the CFO can read journeys but cannot edit or claim IDs', async () => {
    await assertFails(claim(as('cfo1'), 'j2', 'cfo1', 'CFOEDIT12345'));
  });
  it('no client can read nowPayTxnIds', () => assertFails(require('firebase/firestore').getDoc(doc(as('cfo1'), 'nowPayTxnIds', 'FIRST12345'))));
});

describe('Second approval, look-alike IDs, audit and bank history', () => {
  const entry = (uid, type, amount, status, extra = {}) => ({ uid, type, amount, status, date: '2026-12-27', createdBy: 'cfo1', createdAt: ts(), ...extra });
  const audit = (action, rid) => ({ action, collection: 'entries', recordId: rid, actorUid: 'cfo1', actorRole: 'cfo', summary: 'test', createdAt: ts() });
  const create = (id, data) => { const d = as('cfo1'), b = writeBatch(d); b.set(doc(d, 'entries', id), data); b.set(doc(d, 'financialAudit', 'create_' + id), audit('create', id)); return b.commit(); };
  const approve = (id, ref) => { const d = as('cfo1'), b = writeBatch(d);
    b.update(doc(d, 'entries', id), { status: 'approved', reviewedBy: 'cfo1', reviewedAt: ts(), ...(ref ? { bankRef: ref } : {}) });
    b.set(doc(d, 'financialAudit', 'approve_' + id), audit('approve', id));
    if (ref) b.set(doc(d, 'bankRefs', ref), { entryId: id, createdBy: 'cfo1', createdAt: ts() });
    return b.commit(); };

  it('a look-alike of a used ID is refused', async () => {
    await env.withSecurityRulesDisabled(async ctx => { const d = ctx.firestore(); for (const id of ['k1', 'k2']) await setDoc(doc(d, 'nowPayJourneys', id), { uid: 'mem1', amount: 5000 }); });
    await assertSucceeds(claim(as('mem1'), 'k1', 'mem1', '12345678901'));
    await assertFails(claim(as('mem1'), 'k2', 'mem1', '123456-78901'));
  });
  it('an ID cannot be claimed without attaching it', async () => {
    await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'nowPayJourneys', 'k3'), { uid: 'mem1', amount: 5000 }));
    await assertFails(setDoc(doc(as('mem1'), 'nowPayTxnIds', 'SQUAT123456'), { uid: 'mem1', journeyId: 'k3', transactionId: 'SQUAT123456', createdAt: ts() }));
  });
  it('a NowPay record cannot be created already approved', () => assertFails(create('npk3', entry('mem1', 'saving', 1000, 'approved'))));
  it('a pending record cannot be used to move money past the limit', async () => {
    await assertSucceeds(create('src1', entry('mem1', 'subscription', 900000, 'pending')));
    const d = as('cfo1'), b = writeBatch(d), aid = 'edit_src1_abc';
    b.update(doc(d, 'entries', 'src1'), { amount: 0, lastEditedBy: 'cfo1', lastEditedAt: ts(), lastEditedDevice: 'test', lastEditAuditId: aid });
    b.set(doc(d, 'financialAudit', aid), { ...audit('edit', 'src1'), memberUid: 'mem1', beforeValue: 'a', afterValue: 'b', deviceLabel: 'x', deviceModel: '', browser: 'x', platform: 'x', userAgent: 'x', isMobile: false });
    b.set(doc(d, 'entries', 'mvabc'), entry('mem1', 'saving', 900000, 'approved', { movedFromEntry: 'src1' }));
    b.set(doc(d, 'financialAudit', 'create_mvabc'), audit('create', 'mvabc'));
    await assertFails(b.commit());
  });
  it('a small record can be approved directly, a large one cannot', async () => {
    await assertSucceeds(create('small1', entry('mem1', 'subscription', 500000, 'approved')));
    await assertFails(create('large1', entry('mem1', 'subscription', 500001, 'approved')));
  });
  it('a large record needs the Administrator', async () => {
    await assertSucceeds(create('large2', entry('mem1', 'subscription', 900000, 'pending')));
    await assertFails(approve('large2'));
    await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'secondApprovals', 'large2'), { uid: 'mem1', type: 'subscription', value: 900000, status: 'approved', requestedBy: 'cfo1', approvedBy: 'admin1' }));
    await assertSucceeds(approve('large2'));
  });
  it('the CFO cannot approve their own request', () => assertFails(setDoc(doc(as('cfo1'), 'secondApprovals', 'x1'), { uid: 'mem1', type: 'subscription', value: 900000, status: 'approved', requestedBy: 'cfo1', requestedAt: ts() })));
  it('a NowPay approval needs an unused bank reference', async () => {
    await assertSucceeds(create('npA', entry('mem1', 'fine', 1000, 'pending')));
    await assertSucceeds(create('npB', entry('mem1', 'fine', 1000, 'pending')));
    await assertFails(approve('npA'));
    await assertSucceeds(approve('npA', 'BANK0001'));
    await assertFails(approve('npB', 'BANK0001'));
  });
  it('an edit needs a new audit record', async () => {
    await assertSucceeds(create('edit1', entry('mem1', 'subscription', 1000, 'approved')));
    const d = as('cfo1'), aid = 'edit_edit1_abc';
    const edit = (amount, withAudit) => { const b = writeBatch(d);
      b.update(doc(d, 'entries', 'edit1'), { amount, lastEditedBy: 'cfo1', lastEditedAt: ts(), lastEditedDevice: 'test', lastEditAuditId: aid });
      if (withAudit) b.set(doc(d, 'financialAudit', aid), { ...audit('edit', 'edit1'), memberUid: 'mem1', beforeValue: 'a', afterValue: 'b', deviceLabel: 'x', deviceModel: '', browser: 'x', platform: 'x', userAgent: 'x', isMobile: false });
      return b.commit(); };
    await assertSucceeds(edit(900, true));
    await assertFails(edit(800, false));
  });
  it('the bank account cannot change without history', () => assertFails(setDoc(doc(as('cfo1'), 'nowPaySettings', 'bankAccount'), { bankName: 'Bank', accountName: 'Name', accountNumber: '9999', branch: '', instructions: '', updatedBy: 'cfo1', updatedAt: ts(), changeId: 'none' })));
  it('the bank account can change with history', async () => {
    const d = as('cfo1'), b = writeBatch(d);
    b.set(doc(d, 'bankAccountHistory', 'h1'), { bankName: 'Bank', accountName: 'Name', accountNumber: '9999', previousBankName: '', previousAccountName: '', previousAccountNumber: '', changedBy: 'cfo1', changedAt: ts() });
    b.set(doc(d, 'nowPaySettings', 'bankAccount'), { bankName: 'Bank', accountName: 'Name', accountNumber: '9999', branch: '', instructions: '', updatedBy: 'cfo1', updatedAt: ts(), changeId: 'h1' });
    await assertSucceeds(b.commit());
  });
  it('a large reversal, cut or delete needs the Administrator', async () => {
    await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'entries', 'big1'), { uid: 'mem1', type: 'subscription', amount: 900000, status: 'approved', date: '2026-12-01', createdBy: 'cfo1', createdAt: new Date() }));
    await assertFails(create('rvxbig1', entry('mem1', 'subscription', -900000, 'approved', { reverses: 'big1' })));
    const d = as('cfo1'), b = writeBatch(d);
    b.delete(doc(d, 'entries', 'big1'));
    b.set(doc(d, 'financialAudit', 'delete_big1'), audit('delete', 'big1'));
    await assertFails(b.commit());
    await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'secondApprovals', 'rvxbig1'), { uid: 'mem1', type: 'subscription', value: 900000, status: 'approved', requestedBy: 'cfo1', approvedBy: 'admin1' }));
    await assertSucceeds(create('rvxbig1', entry('mem1', 'subscription', -900000, 'approved', { reverses: 'big1' })));
  });
});
