// Keeps the whole game on the tablet so it plays without internet.
// Written by hand because the usual generator trips over the apostrophe in this project's folder name.
const files = [...new Map(self.__WB_MANIFEST.map(f => [f.url, f])).values()];   // no repeats, or the browser refuses the lot
const name = 'meadow-' + files.map(f => f.url + (f.revision ?? '')).join('|').split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
const home = new URL('index.html', self.registration.scope).href;
self.addEventListener('install', e => e.waitUntil(Promise.all([self.skipWaiting(), caches.open(name).then(c => c.addAll(files.map(f => new Request(new URL(f.url, self.registration.scope), { cache: 'reload' }))))])));
// A new version takes over once it is all here. A game already open has loaded everything it needs, so it carries on; toybox/updates.ts decides when to show the new one.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith('meadow-') && k !== name).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const want = e.request.mode === 'navigate' ? home : e.request;
  e.respondWith(caches.match(want, { ignoreSearch: true, ignoreVary: true }).then(hit => hit ?? fetch(e.request)));
});
