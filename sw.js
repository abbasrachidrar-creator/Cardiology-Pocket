/* Cardio Pocket service worker: offline cache. Version 1.0 beta (build 9) (0ba9aa9847) */
const CACHE = "cardio-pocket-0ba9aa9847";
const FILES = ["./", "index.html", "atkinson-0.woff2", "atkinson-1.woff2", "atkinson-2.woff2", "atkinson-3.woff2", "fonts.css", "icon-192.png", "icon-512.png", "maskable-512.png", "apple-touch-icon.png", "manifest.webmanifest"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("cardio-pocket-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("message", e => { if(e.data === "skip") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  const r = e.request; if(r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if(r.mode === "navigate"){
    /* network first (3 s), so updates arrive; cached copy when offline */
    e.respondWith(Promise.race([fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put("./", c)); return res; }),
      new Promise((_, no) => setTimeout(no, 3000))]).catch(() => caches.match("./").then(m => m || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r)));
});
