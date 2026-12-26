const assert = require('assert'), { run, toGo } = require('./reminders/send.js');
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
  assert.deepStrictEqual(Object.keys(written), ['notices/reminder_a']);
  assert.strictEqual(written['notices/reminder_a'].title, 'Share reminder: UGX 25,000 remaining');
  assert.deepStrictEqual(out, { members: 1, sent: 1, failed: 1, removed: 1 });
  assert.deepStrictEqual(removed, ['dead']);
  assert.strictEqual(pushed[0].data.type, 'reminder');
  console.log('reminders-check: passed');
}).catch(e => { console.error(e); process.exit(1); });
