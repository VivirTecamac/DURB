// Service worker: permite abrir la app sin internet (red primero, caché de respaldo)
const CACHE = "pce-v4";
const SHELL = ["./", "index.html", "app.js", "config.js", "campos.js", "logo.png", "manifest.json", "icon-192.png", "icon-512.png", "monitor.html", "logo-vivir.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL).catch(() => {})));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: "no-cache" }).then((res) => {   // no-cache: siempre revalida, así no se mezclan versiones
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }   // solo se guardan respuestas buenas (no 404)
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match("index.html")))
  );
});
