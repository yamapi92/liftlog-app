const VERSION = "cc77569b9321766a";
const FILES = ["assets/index-Cu06aEI4.css","assets/index-XJrGqUmB.js","icon-192.png","icon-512.png","index.html","manifest.webmanifest"];
const scope = self.registration.scope;
const prefix = 'liftlog:' + scope + ':';
const cacheName = prefix + VERSION;
const shell = new URL('index.html', scope).href;
const assets = new Set(FILES.map(file => new URL(file, scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(
    [...assets].map(url => new Request(url, { cache: 'reload' })),
  )));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = request.mode === 'navigate' ? shell : request.url;
  if (!assets.has(url)) return;
  event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(url)) ?? fetch(request)));
});
