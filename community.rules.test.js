// Community rules tests (reactions, messages, study circles). NOT executed in the authoring environment.
// Run: npm test   (starts the Firestore + Storage emulators)
const fs = require('fs');
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc, collection, serverTimestamp } = require('firebase/firestore');

describe('Community rules', () => {
  let env;
  before(async () => {
    env = await initializeTestEnvironment({ projectId: 'ezervest-community-test', firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') } });
    await env.withSecurityRulesDisabled(async ctx => {
      const d = ctx.firestore();
      for (const [uid, role, status] of [['ann', 'member', 'active'], ['bob', 'member', 'active'], ['eve', 'member', 'active'], ['pen', 'member', 'pending'], ['aud', 'auditor', 'active']])
        await setDoc(doc(d, 'members', uid), { name: uid.toUpperCase(), email: uid + '@x.org', role, status, lockPeriod: '2 years', createdAt: new Date() });
      await setDoc(doc(d, 'posts', 'refl1'), { kind: 'reflection', title: 'Book', body: 'x', uid: 'bob', name: 'BOB', createdAt: new Date() });
      await setDoc(doc(d, 'posts', 'sugg1'), { kind: 'suggestion', title: 'Book', body: '', uid: 'bob', name: 'BOB', createdAt: new Date() });
      await setDoc(doc(d, 'circles', 'c1'), { book: 'Book', about: '', month: '2026-12', uid: 'bob', name: 'BOB', createdAt: new Date() });
      await setDoc(doc(d, 'circleMembers', 'c1_bob'), { circle: 'c1', uid: 'bob', name: 'BOB', createdAt: new Date() });
      await setDoc(doc(d, 'messages', 'm1'), { from: 'bob', fromName: 'BOB', to: 'ann', toName: 'ANN', body: 'hi', createdAt: new Date() });
    });
  });
  after(() => env.cleanup());
  const db = uid => env.authenticatedContext(uid, { email: uid + '@x.org', email_verified: true }).firestore();
  const R = (uid, post, kind) => ({ post, uid, kind, createdAt: serverTimestamp() });

  it('member can react to a reflection, change the reaction, and remove it', async () => {
    await assertSucceeds(setDoc(doc(db('ann'), 'reactions', 'refl1_ann'), R('ann', 'refl1', 'like')));
    await assertSucceeds(updateDoc(doc(db('ann'), 'reactions', 'refl1_ann'), { kind: 'helpful', createdAt: serverTimestamp() }));
    await assertSucceeds(deleteDoc(doc(db('ann'), 'reactions', 'refl1_ann')));
  });
  it('rejects reactions on non-reflections, unknown kinds, other members, auditors and pending members', async () => {
    await assertFails(setDoc(doc(db('ann'), 'reactions', 'sugg1_ann'), R('ann', 'sugg1', 'like')));
    await assertFails(setDoc(doc(db('ann'), 'reactions', 'refl1_ann'), R('ann', 'refl1', 'love')));
    await assertFails(setDoc(doc(db('ann'), 'reactions', 'refl1_bob'), R('bob', 'refl1', 'like')));
    await assertFails(setDoc(doc(db('aud'), 'reactions', 'refl1_aud'), R('aud', 'refl1', 'like')));
    await assertFails(setDoc(doc(db('pen'), 'reactions', 'refl1_pen'), R('pen', 'refl1', 'like')));
  });
  it('a member cannot change or delete another member reaction', async () => {
    await assertSucceeds(setDoc(doc(db('eve'), 'reactions', 'refl1_eve'), R('eve', 'refl1', 'like')));
    await assertFails(updateDoc(doc(db('ann'), 'reactions', 'refl1_eve'), { kind: 'helpful', createdAt: serverTimestamp() }));
    await assertFails(deleteDoc(doc(db('ann'), 'reactions', 'refl1_eve')));
  });

  const M = (from, to, body, extra) => ({ from, fromName: from.toUpperCase(), to, toName: to.toUpperCase(), body, createdAt: serverTimestamp(), ...extra });
  it('member can send a private message to an active member', async () => assertSucceeds(addDoc(collection(db('ann'), 'messages'), M('ann', 'bob', 'hello'))));
  // Voice notes and attachments (kind + file fields; the file itself is kept in the database under msgFiles/{id})
  const F = (kind, extra) => ({ kind, fileUrl: 'db:abc123', filePath: 'msgFiles/abc123', fileName: 'Voice message.webm', fileType: 'audio/webm', fileSize: 5000, ...extra });
  it('member can send a voice note (empty text allowed) and a file with a caption', async () => {
    await assertSucceeds(addDoc(collection(db('ann'), 'messages'), M('ann', 'bob', '', { ...F('audio'), duration: 12 })));
    await assertSucceeds(addDoc(collection(db('ann'), 'messages'), M('ann', 'bob', 'see attached', F('file', { fileName: 'a.pdf', fileType: 'application/pdf', fileUrl: 'db:def456', filePath: 'msgFiles/def456' }))));
  });
  it('member can send when the app holds an older spelling of the recipient name', async () => assertSucceeds(addDoc(collection(db('ann'), 'messages'), { ...M('ann', 'bob', 'hello'), toName: 'Bob (old name)' })));
  it('member and Auditor can message each other', async () => {
    await assertSucceeds(addDoc(collection(db('ann'), 'messages'), M('ann', 'aud', 'hello', F('file', { fileName: 'a.pdf', fileType: 'application/pdf' }))));
    await assertSucceeds(addDoc(collection(db('aud'), 'messages'), M('aud', 'ann', 'received')));
  });
  it('rejects bad attachment messages', async () => {
    const add = x => addDoc(collection(db('ann'), 'messages'), x);
    await assertFails(add(M('ann', 'bob', '', {})));                                                              // empty and no attachment
    await assertFails(add(M('ann', 'bob', 'x', { kind: 'file' })));                                               // kind without file fields
    await assertFails(add(M('ann', 'bob', '', F('video'))));                                                      // unknown kind
    await assertFails(add(M('ann', 'bob', '', F('audio', { fileUrl: 'https://evil.example/a.webm' }))));          // link outside the database
    await assertFails(add(M('ann', 'bob', '', F('audio', { filePath: 'msgFiles/other999' }))));            // path does not match the link
    await assertFails(add(M('ann', 'bob', '', F('audio', { fileSize: 10485761 }))));                              // over 10 MB
    await assertFails(add(M('ann', 'bob', '', F('file', { duration: 5 }))));                                      // duration only on audio
    await assertFails(add(M('ann', 'bob', '', F('audio', { duration: 601 }))));                                   // longer than 10 minutes
    await assertFails(add(M('ann', 'bob', '', { fileUrl: 'db:abc123' })));                                               // file fields without kind
    await assertFails(add(M('ann', 'bob', '', F('audio', { extra: 'x' }))));                                      // unknown key
  });
  it('rejects messages to self, to pending members, as someone else, empty or too long', async () => {
    await assertFails(addDoc(collection(db('ann'), 'messages'), M('ann', 'ann', 'hello')));
    await assertFails(addDoc(collection(db('ann'), 'messages'), M('ann', 'pen', 'hello')));
    await assertFails(addDoc(collection(db('ann'), 'messages'), M('bob', 'ann', 'hello')));
    await assertFails(addDoc(collection(db('ann'), 'messages'), M('ann', 'bob', '')));
    await assertFails(addDoc(collection(db('ann'), 'messages'), M('ann', 'bob', 'x'.repeat(501))));
  });
  it('only the sender and recipient can read a message; nobody can edit or delete', async () => {
    await assertSucceeds(getDoc(doc(db('ann'), 'messages', 'm1')));
    await assertSucceeds(getDoc(doc(db('bob'), 'messages', 'm1')));
    await assertFails(getDoc(doc(db('eve'), 'messages', 'm1')));
    await assertFails(updateDoc(doc(db('bob'), 'messages', 'm1'), { body: 'edited' }));
    await assertFails(deleteDoc(doc(db('bob'), 'messages', 'm1')));
  });

  it('only the recipient can add delivered and read receipts, once each, and nothing else can change', async () => {
    await env.withSecurityRulesDisabled(async ctx => {
      const d = ctx.firestore();
      for (const id of ['r1', 'r2', 'r3'])
        await setDoc(doc(d, 'messages', id), { from: 'bob', fromName: 'BOB', to: 'ann', toName: 'ANN', body: 'hi', createdAt: new Date() });
    });
    // recipient: delivered, then read
    await assertSucceeds(updateDoc(doc(db('ann'), 'messages', 'r1'), { deliveredAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(db('ann'), 'messages', 'r1'), { readAt: serverTimestamp() }));
    // receipts are write-once
    await assertFails(updateDoc(doc(db('ann'), 'messages', 'r1'), { deliveredAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db('ann'), 'messages', 'r1'), { readAt: serverTimestamp() }));
    // opening a message that was never marked delivered may set both at once
    await assertSucceeds(updateDoc(doc(db('ann'), 'messages', 'r2'), { deliveredAt: serverTimestamp(), readAt: serverTimestamp() }));
    // the sender cannot set receipts; a third member cannot either
    await assertFails(updateDoc(doc(db('bob'), 'messages', 'r3'), { deliveredAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db('bob'), 'messages', 'r3'), { readAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db('eve'), 'messages', 'r3'), { readAt: serverTimestamp() }));
    // client-chosen times, other fields, and mixed edits are refused
    await assertFails(updateDoc(doc(db('ann'), 'messages', 'r3'), { deliveredAt: new Date() }));
    await assertFails(updateDoc(doc(db('ann'), 'messages', 'r3'), { body: 'edited' }));
    await assertFails(updateDoc(doc(db('ann'), 'messages', 'r3'), { deliveredAt: serverTimestamp(), body: 'edited' }));
    await assertFails(updateDoc(doc(db('ann'), 'messages', 'r3'), { to: 'eve', readAt: serverTimestamp() }));
    await assertFails(deleteDoc(doc(db('ann'), 'messages', 'r3')));
    // pending recipient and auditor cannot add receipts
    await assertFails(updateDoc(doc(db('pen'), 'messages', 'r3'), { deliveredAt: serverTimestamp() }));
  });

  it('push tokens: owner only, own uid, server time, takeover by the next person on a device, owner-only delete', async () => {
    const T = 'tok_abcdefghijklmnopqrstuvwxyz_0123456789';
    await assertSucceeds(setDoc(doc(db('ann'), 'pushTokens', T), { uid: 'ann', updatedAt: serverTimestamp() }));
    await assertSucceeds(getDoc(doc(db('ann'), 'pushTokens', T)));
    await assertFails(getDoc(doc(db('bob'), 'pushTokens', T)));
    await assertFails(setDoc(doc(db('bob'), 'pushTokens', 'tok_other_abcdefghijklmnopqrstuvwxyz'), { uid: 'ann', updatedAt: serverTimestamp() }));
    await assertFails(setDoc(doc(db('ann'), 'pushTokens', T), { uid: 'ann', updatedAt: new Date() }));
    await assertFails(setDoc(doc(db('ann'), 'pushTokens', T), { uid: 'ann', updatedAt: serverTimestamp(), extra: 1 }));
    await assertFails(setDoc(doc(db('ann'), 'pushTokens', 'short'), { uid: 'ann', updatedAt: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(db('aud'), 'pushTokens', 'tok_aud_abcdefghijklmnopqrstuvwxyz'), { uid: 'aud', updatedAt: serverTimestamp() }));
    await assertFails(setDoc(doc(db('pen'), 'pushTokens', 'tok_pen_abcdefghijklmnopqrstuvwxyz'), { uid: 'pen', updatedAt: serverTimestamp() }));
    // shared phone: the next person to sign in takes the token over; the previous owner then loses access
    await assertSucceeds(setDoc(doc(db('bob'), 'pushTokens', T), { uid: 'bob', updatedAt: serverTimestamp() }));
    await assertFails(getDoc(doc(db('ann'), 'pushTokens', T)));
    await assertFails(deleteDoc(doc(db('ann'), 'pushTokens', T)));
    await assertSucceeds(deleteDoc(doc(db('bob'), 'pushTokens', T)));
  });

  const C = (uid, extra) => ({ book: 'Atomic Habits', about: 'Habits', month: '2026-12', uid, name: uid.toUpperCase(), createdAt: serverTimestamp(), ...extra });
  it('member can start, join, post in and leave a study circle', async () => {
    await assertSucceeds(setDoc(doc(db('ann'), 'circles', 'c2'), C('ann')));
    await assertSucceeds(setDoc(doc(db('ann'), 'circleMembers', 'c2_ann'), { circle: 'c2', uid: 'ann', name: 'ANN', createdAt: serverTimestamp() }));
    await assertSucceeds(addDoc(collection(db('ann'), 'circlePosts'), { circle: 'c2', body: 'Chapter 1', uid: 'ann', name: 'ANN', createdAt: serverTimestamp() }));
    await assertSucceeds(deleteDoc(doc(db('ann'), 'circleMembers', 'c2_ann')));
  });
  it('rejects circle posts from non-members, joins for others, bad circles and auditors', async () => {
    await assertFails(addDoc(collection(db('eve'), 'circlePosts'), { circle: 'c1', body: 'hi', uid: 'eve', name: 'EVE', createdAt: serverTimestamp() }));
    await assertFails(setDoc(doc(db('eve'), 'circleMembers', 'c1_ann'), { circle: 'c1', uid: 'ann', name: 'ANN', createdAt: serverTimestamp() }));
    await assertFails(setDoc(doc(db('eve'), 'circleMembers', 'nope_eve'), { circle: 'nope', uid: 'eve', name: 'EVE', createdAt: serverTimestamp() }));
    await assertFails(setDoc(doc(db('eve'), 'circles', 'c3'), C('eve', { book: '' })));
    await assertFails(setDoc(doc(db('aud'), 'circles', 'c4'), C('aud')));
    await assertFails(deleteDoc(doc(db('eve'), 'circleMembers', 'c1_bob')));
  });

  it('member can list themselves in the roster but not someone else; all active members can read it', async () => {
    await assertSucceeds(setDoc(doc(db('ann'), 'roster', 'ann'), { name: 'ANN', updatedAt: serverTimestamp() }));
    await assertFails(setDoc(doc(db('ann'), 'roster', 'bob'), { name: 'BOB', updatedAt: serverTimestamp() }));
    await assertFails(setDoc(doc(db('ann'), 'roster', 'ann'), { name: 'Other', updatedAt: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(db('aud'), 'roster', 'aud'), { name: 'AUD', updatedAt: serverTimestamp() }));
    await assertSucceeds(getDoc(doc(db('bob'), 'roster', 'ann')));
  });
});
