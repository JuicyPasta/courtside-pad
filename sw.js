// Keeps the pad loadable when the arena network drops: page from cache when the
// network fails, API calls always straight to the network.
const CACHE = "courtside-pad-v3";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add("./")).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.mode !== "navigate" || url.origin !== location.origin) return;   // the page itself, nothing else
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        const copy = r.clone();
        caches.open(CACHE).then((c) => c.put("./", copy));
        return r;
      })
      .catch(() => caches.match("./"))
  );
});
