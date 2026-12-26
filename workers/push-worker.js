/* Free message alerts (Cloudflare Workers free plan; no Firebase Blaze plan needed).
   The sender's portal calls this right after a message is saved. It reads that message with the SENDER's own sign-in
   (so Firestore checks who is asking), then pushes "New message from NAME" to the recipient's phones.
   Setup: paste this file into a new Worker, add the secret FIREBASE_SERVICE_ACCOUNT (the service-account JSON),
   then put the Worker's address in EZ_PUSH_URL in js/push.js. */
const PROJECT = 'ezervest-digital-roe-be93f';
const DB = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const reply = (status, text) => new Response(text, { status, headers: CORS });
const b64 = s => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function googleToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({
    iss: sa.client_email, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
    scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging' }));
  const key = await crypto.subtle.importKey('pkcs8', bytes(sa.private_key.replace(/-----[^-]+-----|\s/g, '')),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head)));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST',
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: head + '.' + b64(String.fromCharCode(...sig)) }) });
  if (!r.ok) throw new Error('Google sign-in failed: ' + r.status);
  return (await r.json()).access_token;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return reply(204, null);
    if (request.method !== 'POST') return reply(405, 'POST only');
    try {
      const idToken = (request.headers.get('Authorization') || '').replace(/^Bearer /, '');
      const { messageId } = await request.json();
      if (!idToken || !/^[A-Za-z0-9_-]{1,100}$/.test(messageId || '')) return reply(400, 'Bad request');

      const got = await fetch(DB + '/messages/' + messageId, { headers: { Authorization: 'Bearer ' + idToken } });
      if (!got.ok) return reply(403, 'Not allowed');
      const doc = await got.json(), f = doc.fields;
      /* Firestore has just accepted this token, so its contents can be trusted. */
      const uid = JSON.parse(atob(idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).user_id;
      if (f.from.stringValue !== uid || Date.now() - Date.parse(doc.createTime) > 120000) return reply(403, 'Not allowed');

      const auth = { Authorization: 'Bearer ' + await googleToken(JSON.parse(env.FIREBASE_SERVICE_ACCOUNT)), 'Content-Type': 'application/json' };
      const found = await fetch(DB + ':runQuery', { method: 'POST', headers: auth, body: JSON.stringify({ structuredQuery: {
        from: [{ collectionId: 'pushTokens' }], limit: 20,
        where: { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: f.to.stringValue } } } } }) });
      if (!found.ok) throw new Error('Token lookup failed: ' + found.status);
      const tokens = (await found.json()).filter(x => x.document).map(x => x.document.name.split('/').pop());

      /* The message text is never sent, so it cannot be read from a locked screen. */
      const data = { type: 'message', messageId, from: uid,
        title: ('New message from ' + (f.fromName.stringValue || 'a member')).slice(0, 80), body: 'Open Ezervest to read it.' };
      let sent = 0;
      for (const token of tokens) {
        const r = await fetch('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', { method: 'POST', headers: auth,
          body: JSON.stringify({ message: { token, data, webpush: { headers: { Urgency: 'high', TTL: '86400' } } } }) });
        if (r.ok) sent++;
        else if (r.status === 404) await fetch(DB + '/pushTokens/' + encodeURIComponent(token), { method: 'DELETE', headers: auth });
      }
      return reply(200, 'Sent ' + sent);
    } catch (e) {
      console.error(e && e.message);
      return reply(500, 'Could not send the alert');
    }
  }
};
