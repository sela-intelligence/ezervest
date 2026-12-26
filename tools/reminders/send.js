/* Share reminders. Run by .github/workflows/share-reminders.yml (free: no Cloud Functions, no Blaze plan).
   For every active member it pushes a reminder to each phone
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
    /* Phone notification bar only: also clears the in-app reminder left by earlier versions. */
    await db.collection('notices').doc('reminder_' + m.id).delete();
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
/* Reminders the Administrator wrote in the portal (collection adminReminders). */
async function runAdmin(db, messaging, stamp) {
  const queued = await db.collection('adminReminders').where('status', '==', 'queued').get();
  if (!queued.docs.length) return { reminders: 0, sent: 0 };
  const [members, tokens] = await Promise.all([db.collection('members').where('status', '==', 'active').get(), db.collection('pushTokens').get()]);
  const active = new Set(members.docs.filter(m => m.data().role !== 'auditor').map(m => m.id));
  let total = 0;
  for (const r of queued.docs) {
    const d = r.data();
    const list = tokens.docs.filter(t => active.has(t.data().uid) && (d.to === 'all' || t.data().uid === d.to)).map(t => t.id);
    let sent = 0;
    for (let i = 0; i < list.length; i += 500) {
      const res = await messaging.sendEachForMulticast({ tokens: list.slice(i, i + 500), data: { type: 'reminder', tag: 'ez-admin-' + r.id, title: String(d.title), body: String(d.body) }, webpush: { headers: { Urgency: 'high', TTL: '86400' } } });
      sent += res.responses.filter(x => x.success).length;
    }
    await db.collection('adminReminders').doc(r.id).update({ status: 'sent', sent, sentAt: stamp() });
    total += sent;
  }
  return { reminders: queued.docs.length, sent: total };
}
module.exports = { run, runAdmin, toGo };

if (require.main === module) {
  const admin = require('firebase-admin');
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) { console.error('The FIREBASE_SERVICE_ACCOUNT secret is missing.'); process.exit(1); }
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  const db = admin.firestore(), messaging = admin.messaging(), stamp = () => admin.firestore.FieldValue.serverTimestamp(), mode = process.env.MODE || 'admin';
  (async () => {
    if (mode === 'shares') console.log(await run(db, messaging, stamp, process.env.DRY_RUN === '1'));
    else console.log(await runAdmin(db, messaging, stamp));
  })().catch(e => { console.error(e); process.exit(1); });
}
