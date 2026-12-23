// Retires the old offline worker. Both sites share one origin, so delete only the OLD folder's saved files.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of (await caches.keys()).filter(n => n.startsWith('ez-offline-'))) {
    const c = await caches.open(n);
    for (const r of await c.keys()) if (r.url.startsWith(self.registration.scope)) await c.delete(r);
  }
  await self.registration.unregister();
})()));
