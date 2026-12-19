// NotiQ light – Service Worker: hält die App offline verfügbar. Daten liegen nie hier, sondern verschlüsselt im Browser-Speicher.
// Alles wird zuerst aus dem Netz geholt (Updates kommen sofort an), offline aus dem Speicher.
const CACHE = "notiq-light-v6";
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "./index.html"])));
  // Konzentrationsklänge im Hintergrund vorladen, damit der Timer auch offline klingt
  caches.open(CACHE).then(c => c.addAll(["rain","fireplace","clock","birds","brown-noise"].map(n => `./sounds/${n}.mp3`))).catch(() => {}); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request).then(r => r || (e.request.mode === "navigate" ? caches.match("./index.html") : undefined))));
});
