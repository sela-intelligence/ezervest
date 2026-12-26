/* Share reminders. Run by .github/workflows/share-reminders.yml (free: no Cloud Functions, no Blaze plan).
   For every active member it (1) puts one up-to-date reminder in their Notifications and (2) pushes it to each phone
   where they turned reminders on. Set DRY_RUN=1 to see the figures without writing or sending anything. */
const PRICE = 30000, AUTO = 'AUTO-SAVINGS-SHARE:';
const num = v => Number(v) || 0;
const ugx = n => 'UGX ' + Number(n).toLocaleString('en-US');

/* Same rule as bgToGo in js/badges.js. */
function toGo(entries, balance) {
  let have = balance ? num(balance.balance)
    : entries.filter(e => e.type === 'saving').reduce((a, e) => a + num(e.amount), 0)
      - entries.filter(e => e.type === 'share' && String(e.detail || '').startsWith(AUTO)).reduce((a, e) => a + num(e.shares), 0) * PRICE;
  if (have >= PRICE) have %= PRICE;
  return Math.ceil(PRICE - have);
}

async function run(db, messaging, stamp, dry) {
  const [members, entries, balances, tokens] = await Promise.all([
    db.collection('members').where('status', '==', 'active').get(),
    db.collection('entries').where('status', '==', 'approved').get(),
    db.collection('shareConversionBalances').get(),
    db.collection('pushTokens').get()
  ]);
  const group = (docs, key, val) => docs.reduce((m, d) => { const k = d.data()[key]; if (!m.has(k)) m.set(k, []); m.get(k).push(val(d)); return m; }, new Map());
  const byMember = group(entries.docs, 'uid', d => d.data()), phones = group(tokens.docs, 'uid', d => d.id);
  const bal = new Map(balances.docs.map(d => [d.id, d.data()]));
  const out = { members: 0, sent: 0, failed: 0, removed: 0 };
  for (const m of members.docs) {
    if (m.data().role === 'auditor' || !m.data().email) continue;
    const left = toGo(byMember.get(m.id) || [], bal.get(m.id));
    const title = ('Share reminder: ' + ugx(left) + ' remaining').slice(0, 120);
    const body = 'Top up ' + ugx(left) + ' to buy another share and go to your next Membership experience.';
    out.members++;
    if (dry) continue;
    /* One document per member, replaced each time, so the list never fills with old amounts. */
    await db.collection('notices').doc('reminder_' + m.id).set({ uid: m.id, title, body, read: false, createdAt: stamp() });
    const list = phones.get(m.id) || [];
    if (!list.length) continue;
    const res = await messaging.sendEachForMulticast({ tokens: list, data: { type: 'reminder', title, body }, webpush: { headers: { Urgency: 'high', TTL: '86400' } } });
    for (let i = 0; i < res.responses.length; i++) {
      const r = res.responses[i];
      if (r.success) { out.sent++; continue; }
      out.failed++;
      const code = String(r.error && r.error.code);
      console.warn('Push failed:', code);
      if (/registration-token-not-registered|invalid-registration-token/.test(code)) { await db.collection('pushTokens').doc(list[i]).delete(); out.removed++; }
    }
  }
  return out;
}
module.exports = { run, toGo };

if (require.main === module) {
  const admin = require('firebase-admin');
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) { console.error('The FIREBASE_SERVICE_ACCOUNT secret is missing.'); process.exit(1); }
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  run(admin.firestore(), admin.messaging(), () => admin.firestore.FieldValue.serverTimestamp(), process.env.DRY_RUN === '1')
    .then(o => console.log(o)).catch(e => { console.error(e); process.exit(1); });
}
