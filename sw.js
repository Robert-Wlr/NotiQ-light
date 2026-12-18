// NotiQ light – Service Worker: hält die App offline verfügbar. Namen und Punkte liegen nie hier – nur im Arbeitsspeicher.
const CACHE = "notiq-light-v2";
const SHELL = ["./", "./index.html", "./icon.svg", "./manifest.webmanifest", "./vendor/exceljs.min.js",
  "./fonts/ibm-plex-sans-latin-400-normal.woff2", "./fonts/ibm-plex-sans-latin-600-normal.woff2", "./fonts/ibm-plex-sans-latin-700-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  const isPage = e.request.mode === "navigate" || /\.(html?|json)$/.test(new URL(e.request.url).pathname);
  if (isPage) {
    // Seiten zuerst aus dem Netz holen, damit Updates sofort ankommen; offline aus dem Speicher
    e.respondWith(fetch(e.request).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request).then(r => r || caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  })));
});
