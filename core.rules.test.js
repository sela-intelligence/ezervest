// Core-data rules tests: submissions, members, certificates & signatures, next of kin,
// formal reviews, voting/ballots, minutes. NOT executed in the authoring environment.
// Run: npm test   (starts the Firestore + Storage emulators)
const fs = require('fs');
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { doc, getDoc, getDocs, collection, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp } = require('firebase/firestore');

describe('Core data rules', () => {
  let env;
  const ts = serverTimestamp;
  const ADMIN = 'kehosea7@gmail.com';
  before(async () => {
    env = await initializeTestEnvironment({ projectId: 'ezervest-core-test', firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') } });
    await env.withSecurityRulesDisabled(async ctx => {
      const d = ctx.firestore();
      for (const [uid, role] of [['cfo1','cfo'],['sec1','secretary'],['mem1','member'],['mem2','member'],['aud1','auditor'],['cio1','cio']])
        await setDoc(doc(d, 'members', uid), { name: uid, email: uid + '@x.org', role, status: 'active', lockPeriod: '2 years', createdAt: new Date() });
      // The certificate rules read the Chairperson's name from the Chair office holder's member record.
      await setDoc(doc(d, 'members', 'chair1'), { name: 'MUGANYIZI HOSEA', email: 'chair1@x.org', role: 'member', status: 'active', lockPeriod: '2 years', createdAt: new Date() });
      await setDoc(doc(d, 'offices', 'chair'), { holders: ['chair1'], names: ['MUGANYIZI HOSEA'], updatedAt: new Date() });
      await setDoc(doc(d, 'sessions', 's1'), { title: 'S', date: '2026-12-01', status: 'open', createdBy: 'sec1', createdAt: new Date() });
      await setDoc(doc(d, 'motions', 'm1'), { session: 's1', title: 'M', description: '', threshold: 'majority', status: 'open', createdBy: 'sec1', createdAt: new Date() });
      await setDoc(doc(d, 'submissions', 'mem1'), { ownerUid: 'mem1', name: 'mem1 name', email: 'mem1@x.org' });
      await setDoc(doc(d, 'nextOfKin', 'mem1'), { name: 'k', relationship: 'r', phone: '1', updatedAt: new Date() });
      await setDoc(doc(d, 'certs', 'ABCDEF123456'), { uid: 'mem1', name: 'mem1', kind: 'shares', shares: 1, since: '2026-01-01', status: 'valid', issuedBy: 'adm1', issuedAt: new Date() });
      await setDoc(doc(d, 'certs', 'DELETEME0001'), { uid: 'mem1', name: 'mem1', kind: 'shares', shares: 1, since: '2026-01-01', status: 'valid', issuedBy: 'adm1', issuedAt: new Date() });
      await setDoc(doc(d, 'certificateSignatures', 'ABCDEF123456', 'signatures', 'chairperson'), { signatureData: 'data:image/png;base64,AAAA' });
      await setDoc(doc(d, 'reviews', 'rv1'), { uid: 'mem1', memberName: 'mem1', notice: 'Notice text', status: 'open', createdBy: 'sec1', createdAt: new Date() });
    });
  });
  after(() => env.cleanup());
  const db = uid => env.authenticatedContext(uid, { email: uid + '@x.org', email_verified: true }).firestore();
  const admin = () => env.authenticatedContext('adm1', { email: ADMIN, email_verified: true }).firestore();
  const adminUnverified = () => env.authenticatedContext('adm2', { email: ADMIN, email_verified: false }).firestore();
  const anon = () => env.unauthenticatedContext().firestore();

  const sub = (uid, extra = {}) => ({ ownerUid: uid, name: 'Test Person', nin: 'CM12345678901A', phone: '0700000000', email: uid + '@x.org',
    lockPeriod: '2 years', agreement: 'YES', signatureData: 'data:image/png;base64,AAAA', createdAt: ts(),
    clientSubmittedAt: '2026-12-01T10:00:00Z', timezone: 'Africa/Kampala', documentVersion: 'Ezervest Rules of Engagement Version 1.0', ...extra });

  describe('submissions (ROE)', () => {
    it('new user can submit own ROE once', async () => assertSucceeds(setDoc(doc(db('new1'), 'submissions', 'new1'), sub('new1'))));
    it('cannot submit under another uid', async () => assertFails(setDoc(doc(db('new2'), 'submissions', 'someoneelse'), sub('new2'))));
    it('rejects wrong document version', async () => assertFails(setDoc(doc(db('new3'), 'submissions', 'new3'), sub('new3', { documentVersion: 'v2' }))));
    it('rejects 13-character NIN', async () => assertFails(setDoc(doc(db('new4'), 'submissions', 'new4'), sub('new4', { nin: 'CM1234567890A' }))));
    it('rejects extra fields', async () => assertFails(setDoc(doc(db('new5'), 'submissions', 'new5'), sub('new5', { role: 'admin' }))));
    it('auditor cannot submit', async () => assertFails(setDoc(doc(db('aud1'), 'submissions', 'aud1'), sub('aud1'))));
    it('owner can read, other member and CFO cannot, admin can', async () => {
      await assertSucceeds(getDoc(doc(db('mem1'), 'submissions', 'mem1')));
      await assertFails(getDoc(doc(db('mem2'), 'submissions', 'mem1')));
      await assertFails(getDoc(doc(db('cfo1'), 'submissions', 'mem1')));
      await assertFails(getDoc(doc(db('sec1'), 'submissions', 'mem1')));
      await assertSucceeds(getDoc(doc(admin(), 'submissions', 'mem1')));
    });
    it('cannot be updated by owner or admin; only admin may delete', async () => {
      await assertFails(updateDoc(doc(db('mem1'), 'submissions', 'mem1'), { phone: '0711111111' }));
      await assertFails(updateDoc(doc(admin(), 'submissions', 'mem1'), { phone: '0711111111' }));
      await assertFails(deleteDoc(doc(db('mem1'), 'submissions', 'mem1')));
    });
    it('unverified admin email gets no admin access', async () => assertFails(getDoc(doc(adminUnverified(), 'submissions', 'mem1'))));
  });

  describe('members', () => {
    const m = (uid, extra = {}) => ({ name: 'Test', email: uid + '@x.org', lockPeriod: '2 years', role: 'member', status: 'pending', createdAt: ts(), ...extra });
    it('user can create own pending member record', async () => assertSucceeds(setDoc(doc(db('np1'), 'members', 'np1'), m('np1'))));
    it('cannot self-assign role or active status', async () => {
      await assertFails(setDoc(doc(db('np2'), 'members', 'np2'), m('np2', { role: 'cfo' })));
      await assertFails(setDoc(doc(db('np3'), 'members', 'np3'), m('np3', { status: 'active' })));
    });
    it('cannot create record for another uid', async () => assertFails(setDoc(doc(db('np4'), 'members', 'mem2x'), m('np4'))));
    it('member cannot change own role/status; admin can', async () => {
      await assertFails(updateDoc(doc(db('mem1'), 'members', 'mem1'), { role: 'cfo' }));
      await assertFails(updateDoc(doc(db('cfo1'), 'members', 'mem1'), { status: 'suspended' }));
      await assertSucceeds(updateDoc(doc(admin(), 'members', 'mem2'), { status: 'active' }));
    });
    it('member cannot read others; officers can; own record readable', async () => {
      await assertFails(getDoc(doc(db('mem1'), 'members', 'cfo1')));
      await assertSucceeds(getDoc(doc(db('mem1'), 'members', 'mem1')));
      await assertSucceeds(getDoc(doc(db('cfo1'), 'members', 'mem1')));
      await assertSucceeds(getDoc(doc(db('aud1'), 'members', 'mem1')));
    });
    it('nobody can delete a member except admin', async () => assertFails(deleteDoc(doc(db('cfo1'), 'members', 'mem2'))));
  });

  describe('member edits own account', () => {
    const ask = uid => setDoc(doc(db(uid), 'accountEditRequests', uid), { uid, name: uid, note: '', createdAt: ts() });
    const save = (uid, extra = {}, consume = true) => {
      const d = db(uid), b = writeBatch(d);
      b.update(doc(d, 'submissions', uid), { phone: '0722222222', ...extra });
      if (consume) b.delete(doc(d, 'accountEditRequests', uid));
      return b.commit();
    };
    before(async () => env.withSecurityRulesDisabled(async ctx => setDoc(doc(ctx.firestore(), 'submissions', 'mem2'),
      { ownerUid: 'mem2', name: 'mem2 name', nin: 'CM12345678901A', phone: '0700000000', email: 'mem2@x.org', lockPeriod: '2 years', signatureData: 'data:image/png;base64,AAAA' })));
    it('needs the Administrator\'s permission, works once, never changes the lock period', async () => {
      await assertSucceeds(ask('mem2'));
      await assertFails(save('mem2'));
      await assertFails(updateDoc(doc(db('mem2'), 'accountEditRequests', 'mem2'), { granted: true }));
      await assertSucceeds(updateDoc(doc(admin(), 'accountEditRequests', 'mem2'), { granted: true }));
      await assertFails(save('mem2', {}, false));
      await assertFails(save('mem2', { lockPeriod: '5 years' }));
      await assertSucceeds(save('mem2'));
      await assertFails(save('mem2', { phone: '0733333333' }));
    });
  });

  describe('account edit requests', () => {
    const change = { name: 'New Name', nin: 'CM12345678901A', phone: '0711111111', email: 'mem1@x.org', signatureData: 'data:image/png;base64,BBBB' };
    it('admin cannot edit a submission without a request; can once the member asks', async () => {
      await assertFails(updateDoc(doc(admin(), 'submissions', 'mem1'), change));
      await assertFails(setDoc(doc(db('mem2'), 'accountEditRequests', 'mem1'), { uid: 'mem1', name: 'mem1', note: '', createdAt: ts() }));
      await assertSucceeds(setDoc(doc(db('mem1'), 'accountEditRequests', 'mem1'), { uid: 'mem1', name: 'mem1', note: '', createdAt: ts() }));
      await assertSucceeds(updateDoc(doc(admin(), 'submissions', 'mem1'), change));
      await assertFails(updateDoc(doc(admin(), 'submissions', 'mem1'), { agreement: 'NO' }));
    });
    it('members cannot write their own badge record', async () =>
      assertFails(setDoc(doc(db('mem1'), 'badgeBoard', 'mem1'), { name: 'mem1', badges: 999, updatedAt: ts() })));
  });

  describe('certificates & signatures', () => {
    const cert = (extra = {}) => ({ uid: 'mem1', name: 'mem1', kind: 'shares', shares: 2, since: '2026-01-01', status: 'valid', issuedBy: 'adm1', issuedAt: ts(), ...extra });
    const sig = (who, name) => ({ signatureData: 'data:image/png;base64,AAAA', signatoryName: name, signatoryTitle: who.toUpperCase(), sourceDocumentVersion: 'Ezervest Rules of Engagement Version 1.0', extractedAt: ts() });
    it('anyone (even signed out) can verify a certificate by code', async () => assertSucceeds(getDoc(doc(anon(), 'certs', 'ABCDEF123456'))));
    it('signed-out user cannot list certificates', async () => assertFails(getDocs(collection(anon(), 'certs'))));
    it('non-admin cannot issue', async () => {
      for (const u of ['cfo1', 'sec1', 'mem1']) await assertFails(setDoc(doc(db(u), 'certs', 'AAAAAAAAAA' + u.length + '1'), cert({ issuedBy: u })));
    });
    it('unverified admin email cannot issue', async () => assertFails(setDoc(doc(adminUnverified(), 'certs', 'BBBBBBBBBBB1'), cert({ issuedBy: 'adm2' }))));
    const TITLE = { chairperson: ['CHAIRPERSON', 'MUGANYIZI HOSEA'], auditor: ['AUDITOR', 'Aud Name'], cfo: ['CHIEF FINANCIAL OFFICER', 'Cfo Name'], secretary: ['SECRETARY', 'Sec Name'] };
    const issue = (code, extra, slots) => { const d = admin(), b = writeBatch(d);
      b.set(doc(d, 'certs', code), cert({ chairName: 'MUGANYIZI HOSEA', auditorName: 'Aud Name', ...extra }));
      slots.forEach(x => b.set(doc(d, 'certificateSignatures', code, 'signatures', x), { ...sig(x, TITLE[x][1]), signatoryTitle: TITLE[x][0] }));
      return b.commit(); };
    it('admin can issue a shareholding certificate signed by CFO, Auditor and Chairperson', async () =>
      assertSucceeds(issue('CCCCCCCCCCC1', { cfoName: 'Cfo Name' }, ['cfo', 'auditor', 'chairperson'])));
    it('shareholding certificate without the Auditor signature is refused', async () =>
      assertFails(issue('CCCCCCCCCCC2', { cfoName: 'Cfo Name' }, ['cfo', 'chairperson'])));
    it('rejects a code that is not 12 characters', async () => assertFails(setDoc(doc(admin(), 'certs', 'SHORT'), cert())));
    it('membership certificate without both signatures is refused', async () =>
      assertFails(setDoc(doc(admin(), 'certs', 'DDDDDDDDDDD1'), cert({ kind: 'membership', shares: 0, membershipNumber: 'EZV-001', chairName: 'MUGANYIZI HOSEA', secretaryName: 'S' }))));
    it('membership certificate with Chairperson, Auditor and Secretary succeeds', async () =>
      assertSucceeds(issue('EEEEEEEEEEE2', { kind: 'membership', shares: 0, membershipNumber: 'EZV-002', secretaryName: 'Sec Name' }, ['chairperson', 'auditor', 'secretary'])));
    it.skip('superseded: two-signature membership certificate', async () => {
      const d = admin(), b = writeBatch(d), code = 'EEEEEEEEEEE1';
      b.set(doc(d, 'certs', code), cert({ kind: 'membership', shares: 0, membershipNumber: 'EZV-001', chairName: 'MUGANYIZI HOSEA', secretaryName: 'Sec Name' }));
      b.set(doc(d, 'certificateSignatures', code, 'signatures', 'chairperson'), sig('chairperson', 'MUGANYIZI HOSEA'));
      b.set(doc(d, 'certificateSignatures', code, 'signatures', 'secretary'), sig('secretary', 'Sec Name'));
      await assertSucceeds(b.commit());
    });
    it('membership number format and chair name are enforced', async () => {
      const d = admin(), b = writeBatch(d), code = 'FFFFFFFFFFF1';
      b.set(doc(d, 'certs', code), cert({ kind: 'membership', shares: 0, membershipNumber: 'XYZ-1', chairName: 'MUGANYIZI HOSEA', secretaryName: 'S' }));
      b.set(doc(d, 'certificateSignatures', code, 'signatures', 'chairperson'), sig('chairperson', 'MUGANYIZI HOSEA'));
      b.set(doc(d, 'certificateSignatures', code, 'signatures', 'secretary'), sig('secretary', 'S'));
      await assertFails(b.commit());
    });
    it('only admin can revoke or delete; revocation needs reason; no other edits', async () => {
      const rev = { status: 'revoked', revokedAt: ts(), revokedBy: 'adm1', revocationReason: 'test' };
      await assertFails(updateDoc(doc(db('cfo1'), 'certs', 'ABCDEF123456'), { ...rev, revokedBy: 'cfo1' }));
      await assertFails(updateDoc(doc(admin(), 'certs', 'ABCDEF123456'), { ...rev, shares: 99 }));
      await assertFails(deleteDoc(doc(db('cfo1'), 'certs', 'ABCDEF123456')));
      await assertFails(deleteDoc(doc(db('mem1'), 'certs', 'ABCDEF123456')));
      await assertSucceeds(deleteDoc(doc(admin(), 'certs', 'DELETEME0001'))); // only the administrator may delete
      await assertSucceeds(updateDoc(doc(admin(), 'certs', 'ABCDEF123456'), rev));
    });
    it('signature images: owner and admin can read; others and list cannot; signatures are not malformed', async () => {
      await assertSucceeds(getDoc(doc(db('mem1'), 'certificateSignatures', 'ABCDEF123456', 'signatures', 'chairperson')));
      await assertSucceeds(getDoc(doc(admin(), 'certificateSignatures', 'ABCDEF123456', 'signatures', 'chairperson')));
      await assertFails(getDoc(doc(db('mem2'), 'certificateSignatures', 'ABCDEF123456', 'signatures', 'chairperson')));
      await assertFails(getDoc(doc(anon(), 'certificateSignatures', 'ABCDEF123456', 'signatures', 'chairperson')));
      await assertFails(getDocs(collection(admin(), 'certificateSignatures', 'ABCDEF123456', 'signatures')));
      await assertFails(setDoc(doc(admin(), 'certificateSignatures', 'GGGGGGGGGGG1', 'signatures', 'chairperson'), { ...sig('chairperson', 'MUGANYIZI HOSEA'), signatureData: 'javascript:alert(1)' }));
    });
  });

  describe('next of kin (confidential)', () => {
    const kin = { name: 'K', relationship: 'Sibling', phone: '0700', updatedAt: ts() };
    it('owner can write and read own record', async () => {
      await assertSucceeds(setDoc(doc(db('mem2'), 'nextOfKin', 'mem2'), kin));
      await assertSucceeds(getDoc(doc(db('mem2'), 'nextOfKin', 'mem2')));
    });
    it('others (including CFO, secretary, auditor) cannot read; admin can', async () => {
      for (const u of ['mem2', 'cfo1', 'sec1', 'aud1']) if (u !== 'mem2') await assertFails(getDoc(doc(db(u), 'nextOfKin', 'mem1')));
      await assertSucceeds(getDoc(doc(admin(), 'nextOfKin', 'mem1')));
    });
    it('cannot write another member\'s record; no delete', async () => {
      await assertFails(setDoc(doc(db('cfo1'), 'nextOfKin', 'mem1'), kin));
      await assertFails(deleteDoc(doc(db('mem1'), 'nextOfKin', 'mem1')));
    });
  });

  describe('formal reviews', () => {
    it('secretary can open a review; members and CFO cannot', async () => {
      const r = { uid: 'mem2', memberName: 'mem2', notice: 'Formal notice text', status: 'open', createdBy: 'sec1', createdAt: ts() };
      await assertSucceeds(setDoc(doc(db('sec1'), 'reviews', 'rvN'), r));
      await assertFails(setDoc(doc(db('mem1'), 'reviews', 'rvM'), { ...r, createdBy: 'mem1' }));
      await assertFails(setDoc(doc(db('cfo1'), 'reviews', 'rvC'), { ...r, createdBy: 'cfo1' }));
    });
    it('subject can respond once; others cannot read the review', async () => {
      await assertFails(getDoc(doc(db('mem2'), 'reviews', 'rv1')));
      await assertFails(getDoc(doc(db('cio1'), 'reviews', 'rv1')));
      await assertSucceeds(updateDoc(doc(db('mem1'), 'reviews', 'rv1'), { response: 'My reply', respondedAt: ts() }));
      await assertFails(updateDoc(doc(db('mem1'), 'reviews', 'rv1'), { response: 'Changed', respondedAt: ts() }));
    });
    it('only secretary/admin can record a decision; appeal only after a decision', async () => {
      await assertFails(updateDoc(doc(db('mem1'), 'reviews', 'rv1'), { decision: 'self', decidedAt: ts(), status: 'closed' }));
      await assertFails(updateDoc(doc(db('mem1'), 'reviews', 'rv1'), { appeal: 'too early', appealedAt: ts() }));
      await assertSucceeds(updateDoc(doc(db('sec1'), 'reviews', 'rv1'), { decision: 'Warning issued', decidedAt: ts(), status: 'closed' }));
      await assertSucceeds(updateDoc(doc(db('mem1'), 'reviews', 'rv1'), { appeal: 'I appeal', appealedAt: ts() }));
    });
  });

  describe('voting, check-in and ballots', () => {
    it('member can cast one proposal vote; cannot vote as someone else or twice', async () => {
      const v = (u, c = 'for') => ({ kind: 'proposal', key: 'p1', target: 'p1', choice: c, uid: u, createdAt: ts() });
      await assertSucceeds(setDoc(doc(db('mem1'), 'votes', 'p1_mem1'), v('mem1')));
      await assertFails(setDoc(doc(db('mem2'), 'votes', 'p1_mem1'), v('mem1')));
      await assertFails(updateDoc(doc(db('mem1'), 'votes', 'p1_mem1'), { choice: 'against', createdAt: ts() }));
    });
    it('auditor cannot vote', async () => assertFails(setDoc(doc(db('aud1'), 'votes', 'p1_aud1'), { kind: 'proposal', key: 'p1', target: 'p1', choice: 'for', uid: 'aud1', createdAt: ts() })));
    it('ballot requires a check-in; one ballot per member per motion; auditor cannot', async () => {
      const b = u => ({ motion: 'm1', uid: u, choice: 'for', createdAt: ts() });
      await assertFails(setDoc(doc(db('mem2'), 'ballots', 'm1_mem2'), b('mem2')));
      await assertSucceeds(setDoc(doc(db('mem2'), 'checkins', 's1_mem2'), { session: 's1', uid: 'mem2', name: 'mem2', createdAt: ts() }));
      await assertSucceeds(setDoc(doc(db('mem2'), 'ballots', 'm1_mem2'), b('mem2')));
      await assertFails(setDoc(doc(db('mem2'), 'ballots', 'm1_mem2'), { ...b('mem2'), choice: 'against' }));
      await assertFails(setDoc(doc(db('aud1'), 'ballots', 'm1_aud1'), b('aud1')));
    });
    it('a member cannot read another member\'s ballot', async () => assertFails(getDoc(doc(db('mem1'), 'ballots', 'm1_mem2'))));
    it('only secretary/admin can open sessions and motions', async () => {
      await assertFails(setDoc(doc(db('mem1'), 'sessions', 's9'), { title: 'x', date: '2026-12-01', status: 'open', createdBy: 'mem1', createdAt: ts() }));
      await assertSucceeds(setDoc(doc(db('sec1'), 'sessions', 's9'), { title: 'x', date: '2026-12-01', status: 'open', createdBy: 'sec1', createdAt: ts() }));
    });
  });

  describe('minutes records', () => {
    const mn = (u, path) => ({ title: 'Minutes', meetingDate: '2026-11-27', storagePath: path, originalName: 'm.pdf', size: 1000, createdBy: u, createdAt: ts() });
    it('secretary can record minutes in own folder', async () => assertSucceeds(setDoc(doc(db('sec1'), 'minutes', 'mn1'), mn('sec1', 'meeting-minutes/sec1/1_m.pdf'))));
    it('rejects another user\'s folder and non-officers', async () => {
      await assertFails(setDoc(doc(db('sec1'), 'minutes', 'mn2'), mn('sec1', 'meeting-minutes/mem1/1_m.pdf')));
      await assertFails(setDoc(doc(db('mem1'), 'minutes', 'mn3'), mn('mem1', 'meeting-minutes/mem1/1_m.pdf')));
      await assertFails(setDoc(doc(db('cfo1'), 'minutes', 'mn4'), mn('cfo1', 'meeting-minutes/cfo1/1_m.pdf')));
    });
    it('active members can read; records are immutable', async () => {
      await assertSucceeds(getDoc(doc(db('mem1'), 'minutes', 'mn1')));
      await assertFails(updateDoc(doc(db('sec1'), 'minutes', 'mn1'), { title: 'Edited' }));
      await assertFails(deleteDoc(doc(db('sec1'), 'minutes', 'mn1')));
    });
  });

  describe('default deny', () => {
    it('unknown collections and dashboard configs are closed', async () => {
      await assertFails(setDoc(doc(db('cfo1'), 'randomStuff', 'x'), { a: 1 }));
      await assertFails(setDoc(doc(admin(), 'dashboardConfig', 'x'), { a: 1 }));
      await assertFails(getDoc(doc(admin(), 'randomStuff', 'x')));
    });
  });
});
