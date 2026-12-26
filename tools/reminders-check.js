const assert = require('assert'), { run, runAdmin, toGo } = require('./reminders/send.js');
assert.strictEqual(toGo([], null), 30000);
assert.strictEqual(toGo([], { balance: 12000 }), 18000);
assert.strictEqual(toGo([{ type: 'saving', amount: 102000 }, { type: 'share', shares: 3, detail: 'AUTO-SAVINGS-SHARE:x' }], null), 18000);
const snap = rows => ({ docs: rows.map(([id, v]) => ({ id, data: () => v })) });
const written = {}, removed = [], pushed = [];
const data = {
  members: [['a', { email: 'a@x', role: 'member' }], ['b', { email: 'b@x', role: 'auditor' }]],
  entries: [], shareConversionBalances: [['a', { balance: 5000 }]], pushTokens: [['good', { uid: 'a' }], ['dead', { uid: 'a' }]]
};
const db = { collection: c => ({
  where() { return this; }, get: async () => snap(data[c]),
  doc: id => ({ set: async v => { written[c + '/' + id] = v; }, delete: async () => removed.push(id) })
}) };
const messaging = { sendEachForMulticast: async m => { pushed.push(m); return { responses: [{ success: true }, { success: false, error: { code: 'messaging/registration-token-not-registered' } }] }; } };
run(db, messaging, () => 'now').then(out => {
  assert.deepStrictEqual(Object.keys(written), []);
  assert.strictEqual(pushed[0].data.title, 'Share reminder: UGX 25,000 remaining');
  assert.deepStrictEqual(out, { members: 1, sent: 1, failed: 1, removed: 1 });
  assert.deepStrictEqual(removed, ['reminder_a', 'dead']);
  assert.strictEqual(pushed[0].data.type, 'reminder');
  console.log('reminders-check: passed');
}).catch(e => { console.error(e); process.exit(1); });

/* Administrator reminders: only the chosen active member's phones, then marked as sent. */
(async () => {
  const rows = l => ({ docs: l.map(([id, v]) => ({ id, data: () => v })) }), done = {}, out = [];
  const set = { adminReminders: [['r1', { title: 'T', body: 'B', to: 'a' }]], members: [['a', {}], ['c', {}]], pushTokens: [['p1', { uid: 'a' }], ['p2', { uid: 'c' }]] };
  const store = { collection: c => ({ where() { return this; }, get: async () => rows(set[c]), doc: id => ({ update: async v => { done[id] = v; } }) }) };
  const res = await runAdmin(store, { sendEachForMulticast: async m => { out.push(m); return { responses: m.tokens.map(() => ({ success: true })) }; } }, () => 'now');
  assert.deepStrictEqual(res, { reminders: 1, sent: 1 });
  assert.deepStrictEqual(out[0].tokens, ['p1']);
  assert.strictEqual(done.r1.status, 'sent');
  console.log('admin-reminders-check: passed');
})().catch(e => { console.error(e); process.exit(1); });
