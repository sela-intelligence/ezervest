// Ezervest does not host audio meetings. These tests confirm the database keeps them closed.
// Run: npm test   (starts the Firestore + Storage emulators)
const fs = require('fs');
const { initializeTestEnvironment, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc } = require('firebase/firestore');

describe('Audio meetings are not offered', () => {
  let env;
  before(async () => {
    env = await initializeTestEnvironment({ projectId: 'ezv-meetings-test', firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') } });
    await env.withSecurityRulesDisabled(async ctx => {
      const d = ctx.firestore();
      for (const [uid, role] of [['sec1', 'secretary'], ['mem1', 'member']])
        await setDoc(doc(d, 'members', uid), { name: uid, email: uid + '@x.org', role, status: 'active', createdAt: new Date() });
      await setDoc(doc(d, 'audioMeetings', 'm1'), { title: 'Old meeting', status: 'scheduled' });
    });
  });
  after(() => env.cleanup());
  const db = uid => env.authenticatedContext(uid, { email: uid + '@x.org', email_verified: true }).firestore();

  it('a member cannot read an audio meeting', async () => { await assertFails(getDoc(doc(db('mem1'), 'audioMeetings', 'm1'))); });
  it('an officer cannot create an audio meeting', async () => { await assertFails(setDoc(doc(db('sec1'), 'audioMeetings', 'new1'), { title: 'New meeting', status: 'scheduled' })); });
});
