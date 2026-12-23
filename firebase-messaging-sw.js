/* EZERVEST SERVICE WORKER: offline access + push alerts (one worker, one scope).
   1) OFFLINE: the portal pages, scripts, styles and the Firebase libraries are stored on the device the first time the
      portal opens online, so it still opens with no connection. Data comes from the Firestore cache (see js/offline.js).
   2) PUSH: wakes when a push arrives while the portal is closed or in the background (unchanged, below).
   Release note: portal.html is always fetched fresh when online; versioned files (?v=N) are kept until a newer page replaces them. */
const EZ_CACHE = 'ez-offline-v1';
const EZ_BASE = self.registration.scope;
const ez = p => new URL(p, EZ_BASE).href;
const EZ_SHELL = ['portal.html', 'index.html', 'roe.html', 'logo.jpg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
const ezExternal = u => (u.hostname === 'www.gstatic.com' && u.pathname.indexOf('/firebasejs/') === 0) || u.hostname === 'cdn.jsdelivr.net' || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
const ezCross = u => new URL(u).origin !== self.location.origin;

function ezAssets(html, pageUrl) {
  const out = new Set(); const re = /(?:src|href)\s*=\s*"([^"#]+)"/gi; let m;
  while ((m = re.exec(html))) {
    let u; try { u = new URL(m[1], pageUrl); } catch (e) { continue; }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') continue;
    const same = u.origin === self.location.origin;
    if (same ? /\.(js|css|png|jpg|jpeg|svg|webmanifest|json)$/i.test(u.pathname) : ezExternal(u)) out.add(u.href);
  }
  return out;
}
async function ezStore(cache, u) {
  if (await cache.match(u)) return;
  try {
    const r = await fetch(ezCross(u) ? new Request(u, { mode: 'no-cors' }) : new Request(u, { cache: 'reload' }));
    if (r.ok || r.type === 'opaque') await cache.put(u, r);
  } catch (e) { /* offline or blocked: the next online visit fills it */ }
}
async function ezSync(html, pageUrl) {
  const cache = await caches.open(EZ_CACHE), want = ezAssets(html, pageUrl);
  await Promise.all([...want].map(u => ezStore(cache, u)));
  const paths = new Set([...want].map(u => new URL(u).origin + new URL(u).pathname));
  for (const req of await cache.keys()) {            // drop older versions of a file the current page no longer uses
    const k = new URL(req.url);
    if (paths.has(k.origin + k.pathname) && !want.has(req.url)) await cache.delete(req);
  }
}
async function ezPrecache() {
  const cache = await caches.open(EZ_CACHE);
  try {
    const r = await fetch(ez('portal.html'), { cache: 'reload' });
    if (r.ok) { await cache.put(ez('portal.html'), r.clone()); await ezSync(await r.text(), ez('portal.html')); }
  } catch (e) { /* installed while offline: nothing to store yet */ }
  await Promise.all(EZ_SHELL.slice(1).map(p => ezStore(cache, ez(p))));
}
self.addEventListener('install', e => { e.waitUntil(ezPrecache().then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^ez-offline-/.test(k) && k !== EZ_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function ezPage(event) {
  const req = event.request, cache = await caches.open(EZ_CACHE);
  const have = (await cache.match(req, { ignoreSearch: true })) || (await cache.match(ez('portal.html')));
  try {
    const net = fetch(req);
    const r = have ? await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 6000))]) : await net;
    if (r && r.ok) {
      const key = new URL(req.url); key.search = '';
      cache.put(key.href, r.clone());
      if (/\/(portal|index)\.html$/.test(key.pathname)) event.waitUntil(r.clone().text().then(t => ezSync(t, key.href)).catch(() => {}));
      return r;
    }
    return r && r.status >= 500 && have ? have : r;
  } catch (err) {
    if (have) return have;
    return new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:16px Arial;padding:28px;color:#062B72"><h2>You are offline</h2><p>Open the portal once while connected, then it will work without a connection.</p>', { status: 503, headers: { 'Content-Type': 'text/html' } });
  }
}
async function ezAsset(req) {
  const cache = await caches.open(EZ_CACHE), hit = await cache.match(req);
  if (hit) return hit;
  try {
    const r = await fetch(req);
    if (r.ok || r.type === 'opaque') cache.put(req, r.clone());
    return r;
  } catch (err) {
    const near = await cache.match(req, { ignoreSearch: true });
    if (near) return near;
    throw err;
  }
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url), same = u.origin === self.location.origin;
  if (!same && !ezExternal(u)) return;               // Firebase data, sign-in and storage calls always go straight to the network
  if (same && (req.mode === 'navigate' || /\/(portal|index)\.html$/.test(u.pathname))) return e.respondWith(ezPage(e));
  e.respondWith(ezAsset(req));
});

/* ---------- PUSH ALERTS (unchanged) ---------- */
try {
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
firebase.initializeApp({apiKey:"AIzaSyBdLzN1n5iyP9AECpLOfydZxXW8g1cGZhc",authDomain:"ezervest-digital-roe-be93f.firebaseapp.com",projectId:"ezervest-digital-roe-be93f",storageBucket:"ezervest-digital-roe-be93f.firebasestorage.app",messagingSenderId:"804776204820",appId:"1:804776204820:web:d785b7d7d4b8188161e501"});
const messaging = firebase.messaging();
const whoIsSignedIn = () => new Promise(res => { const un = firebase.auth().onAuthStateChanged(u => { un(); res(u); }); });
async function markDelivered(id) {
  try {
    const u = await whoIsSignedIn();
    if (!u) return;
    await firebase.firestore().collection('messages').doc(id).update({ deliveredAt: firebase.firestore.FieldValue.serverTimestamp() });
  } catch (e) { /* already delivered by the open portal, or the rules refused: nothing to do */ }
}
messaging.onBackgroundMessage(async payload => {
  const d = (payload && payload.data) || {};
  const jobs = [self.registration.showNotification(d.title || 'New message', {
    body: d.body || 'Open Ezervest to read it.', icon: 'icon-192.png', badge: 'icon-192.png',
    tag: 'ez-msg-' + (d.from || ''), data: { url: 'portal.html' }
  })];
  if (d.type === 'message' && d.messageId) jobs.push(markDelivered(d.messageId));
  await Promise.all(jobs);
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || 'portal.html';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if ('focus' in c) return c.focus(); }
    return clients.openWindow(url);
  }));
});
} catch (e) { /* messaging libraries unavailable (for example offline): the offline layer above still works */ }
