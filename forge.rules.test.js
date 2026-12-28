const fs = require('fs');
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, serverTimestamp: ts } = require('firebase/firestore');

describe('Ezer Forge case studies', () => {
  let env;
  const db = uid => env.authenticatedContext(uid, { email: uid + '@x.org', email_verified: true }).firestore();
  const study = (kind, by) => ({ kind, title: 'T', company: '', problem: 'P', value: '', status: 'open', by, byName: by, createdAt: ts() });
  const idea = uid => ({ studyId: 'c1', uid, name: uid, text: 'My idea', updatedAt: ts() });
  before(async () => {
    env = await initializeTestEnvironment({ projectId: 'ezervest-forge-test', firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') } });
    await env.withSecurityRulesDisabled(async ctx => {
      const d = ctx.firestore();
      for (const u of ['head', 'mem1', 'mem2'])
        await setDoc(doc(d, 'members', u), { name: u, email: u + '@x.org', role: 'member', status: 'active', createdAt: new Date() });
      await setDoc(doc(d, 'offices', 'ventures'), { holders: ['head'], names: ['head'], updatedAt: new Date() });
      await setDoc(doc(d, 'forgeStudies', 'c1'), { kind: 'challenge', status: 'open' });
    });
  });
  after(() => env.cleanup());
  const score = { studyId: 'c1', uid: 'mem1', solves: 5, feasible: 4, viable: 4, note: 'Clear', by: 'head', byName: 'head', at: ts() };
  const win = { uid: 'mem1', name: 'mem1', title: 'T', idea: 'My idea', reason: 'Clear', by: 'head', createdAt: ts() };
  it('ideas are assessed after closing, and only an assessed idea can win', async () => {
    // Uses its own challenge (c2) so that c1 stays open for the suggestion test below.
    await env.withSecurityRulesDisabled(async ctx => {
      const d = ctx.firestore(); // call once per context: a second call throws
      await setDoc(doc(d, 'forgeStudies', 'c2'), { kind: 'challenge', status: 'closed', title: 'T' });
      await setDoc(doc(d, 'forgeIdeas', 'c2_mem1'), { studyId: 'c2', uid: 'mem1', name: 'mem1', text: 'My idea' });
    });
    await assertFails(setDoc(doc(db('head'), 'forgeWinners', 'c2'), win));
    await assertFails(setDoc(doc(db('mem2'), 'forgeAssess', 'c2_mem1'), { ...score, studyId: 'c2' }));
    await assertSucceeds(setDoc(doc(db('head'), 'forgeAssess', 'c2_mem1'), { ...score, studyId: 'c2' }));
    await assertSucceeds(setDoc(doc(db('head'), 'forgeWinners', 'c2'), win));
    await assertSucceeds(getDoc(doc(db('mem2'), 'forgeWinners', 'c2')));
  });
  it('only the Forge publishes', async () => {
    await assertSucceeds(setDoc(doc(db('head'), 'forgeStudies', 'n1'), study('challenge', 'head')));
    await assertFails(setDoc(doc(db('mem1'), 'forgeStudies', 'n2'), study('challenge', 'mem1')));
  });
  it('a suggestion is private to its author and the Forge', async () => {
    await assertSucceeds(setDoc(doc(db('mem1'), 'forgeIdeas', 'c1_mem1'), idea('mem1')));
    await assertSucceeds(getDoc(doc(db('head'), 'forgeIdeas', 'c1_mem1')));
    await assertFails(getDoc(doc(db('mem2'), 'forgeIdeas', 'c1_mem1')));
  });
});
