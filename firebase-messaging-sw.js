/* Ezervest service worker: (1) message alerts + "delivered" receipt, (2) offline copy of the portal.
   To force every device to rebuild its stored copy, change EZ_CACHE. */
const EZ_CACHE = 'ez-offline-v16';

/* ---- 1) Push alerts. Wrapped so a failure here cannot stop offline mode. ---- */
try {
  ['app', 'auth', 'firestore', 'messaging'].forEach(n =>
    importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-' + n + '-compat.js'));
  firebase.initializeApp({ apiKey: "AIzaSyBdLzN1n5iyP9AECpLOfydZxXW8g1cGZhc", authDomain: "ezervest-digital-roe-be93f.firebaseapp.com", projectId: "ezervest-digital-roe-be93f", storageBucket: "ezervest-digital-roe-be93f.firebasestorage.app", messagingSenderId: "804776204820", appId: "1:804776204820:web:d785b7d7d4b8188161e501" });

  const signedInUser = () => new Promise(resolve => {
    let stop = null, done = false;
    stop = firebase.auth().onAuthStateChanged(u => { done = true; if (stop) stop(); resolve(u); });
    if (done && stop) stop();
  });

  firebase.messaging().onBackgroundMessage(async payload => {
    const d = (payload && payload.data) || {};
    if (d.type === 'reminder') {
      await self.registration.showNotification(d.title || 'Ezervest reminder', {
        body: d.body || 'Open Ezervest.', icon: 'icon-192.png', tag: d.tag || 'ez-reminder', renotify: true, data: { url: 'portal.html' }
      });
      return;
    }
    if (d.type !== 'message') return;
    await self.registration.showNotification(d.title || 'New message', {
      body: d.body || 'Open Ezervest to read it.', icon: 'icon-192.png', tag: 'ez-msg-' + d.messageId
    });
    try {
      if (d.messageId && await signedInUser()) {
        await firebase.firestore().collection('messages').doc(d.messageId)
          .update({ deliveredAt: firebase.firestore.FieldValue.serverTimestamp() });
      }
    } catch (e) { /* already recorded or not allowed */ }
  });
} catch (e) { console.warn('Message alerts unavailable:', e && e.message); }

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = list.find(c => c.url.startsWith(self.registration.scope));
    const url = e.notification.data && e.notification.data.url;
    if (!open) return self.clients.openWindow(url || 'portal.html');
    return url && open.navigate ? open.navigate(url).then(c => (c || open).focus()).catch(() => open.focus()) : open.focus();
  }));
});

/* ---- 2) Offline copy ---- */
const LIB = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|cdn\.jsdelivr\.net\/)/;
/* A redirected response (Firebase "cleanUrls") cannot answer a page load, so rebuild it. */
const clean = async r => r.redirected ? new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers }) : r;
const keep = async (cache, key, res) => { if (res && (res.ok || res.type === 'opaque')) await cache.put(key, await clean(res.clone())); };

self.addEventListener('install', e => e.waitUntil((async () => {
  self.skipWaiting();
  const cache = await caches.open(EZ_CACHE);
  const page = await fetch('portal.html', { cache: 'reload' });
  if (!page.ok) return;
  const html = await page.clone().text();
  await keep(cache, 'portal.html', page);
  const assets = [...html.matchAll(/<(?:script[^>]*\ssrc|link[^>]*\shref)="([^"]+)"/g)].map(m => m[1]);
  await Promise.all(['ezerpage.html', 'js/ezerpage.js?v=5', 'js/theme.js?v=1', 'ezerpage-icon.svg', 'ezerpage.webmanifest', 'ezerpage-192.png', 'ezerpage-512.png', 'index.html', 'roe.html', 'logo.jpg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest', ...assets]
    .map(async u => { try { await keep(cache, u, await fetch(u)); } catch (x) {} }));
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) {
    if (!n.startsWith('ez-offline-') || n === EZ_CACHE) continue;
    const c = await caches.open(n);
    for (const r of await c.keys()) if (r.url.startsWith(self.registration.scope)) await c.delete(r);
  }
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const own = req.url.startsWith(self.registration.scope);
  if (!own && !LIB.test(req.url)) return; /* Firebase data, sign-in and storage are never touched */

  if (req.mode === 'navigate') { /* page: network first, saved copy if down or slow */
    e.respondWith((async () => {
      const cache = await caches.open(EZ_CACHE);
      const net = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(async r => { await keep(cache, req, r); return clean(r); });
      net.catch(() => {});
      const saved = async () => (await cache.match(req, { ignoreSearch: true })) ||
        (/\/(portal(\.html)?)?([?#]|$)/.test(req.url) ? cache.match('portal.html') : undefined);
      const slow = new Promise(r => setTimeout(r, 4000)).then(saved);
      try { return (await Promise.race([net, slow])) || await net; }
      catch (x) { return (await saved()) || Response.error(); }
    })());
    return;
  }

  e.respondWith((async () => { /* our files: newest first, saved copy if down or slow. Libraries: saved copy first. */
    const cache = await caches.open(EZ_CACHE);
    const hit = await cache.match(req);
    if (hit && LIB.test(req.url)) return hit;
    const net = fetch(req, own ? { cache: 'no-cache' } : undefined).then(async r => { await keep(cache, req, r); return r; });
    net.catch(() => {});
    if (!hit) return net;
    const slow = new Promise(r => setTimeout(r, 4000)).then(() => hit);
    try { return await Promise.race([net, slow]); } catch (x) { return hit; }
  })());
});
