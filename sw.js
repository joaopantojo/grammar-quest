/* Modo offline: guarda o app no aparelho. Abre na hora pelo cache e, em segundo plano,
   busca a versão nova (que aparece na próxima abertura). Ao mudar arquivos, troque VERSION. */
const VERSION = "gq-2026-12-17b";
const FILES = [
  "./", "index.html", "manifest.json",
  "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png",
  ...["g-a1","v-a1","g-a2","g-a2b","v-a2","g-b1","g-b1b","v-b1","g-b1p","g-b1pb","g-b2","g-b2b","g-c1","v-b1p","v-b2","v-c1"].map(f => `data/${f}.js`)
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
