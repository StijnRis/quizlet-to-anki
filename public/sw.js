// Offline support: hashed build files are cache-first, everything else network-first.
const CACHE = "q2a-v1";
const scope = new URL(self.registration.scope);

const ours = (url) => url.origin === scope.origin && url.pathname.startsWith(scope.pathname);

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) => Promise.all(keys.filter((k) => k.startsWith("q2a-") && k !== CACHE).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("message", (event) => {
    const urls = (event.data || []).filter((u) => ours(new URL(u)));
    event.waitUntil(caches.open(CACHE).then((cache) => Promise.allSettled(urls.map((u) => cache.add(u)))));
});

self.addEventListener("fetch", (event) => {
    const url = new URL(event.request.url);
    if (event.request.method !== "GET" || !ours(url)) return;
    event.respondWith(
        (async () => {
            const cache = await caches.open(CACHE);
            const hashed = url.pathname.includes("/_next/static/");
            const cached = await cache.match(event.request, { ignoreSearch: !hashed });
            if (hashed && cached) return cached;
            try {
                const response = await fetch(event.request);
                if (response.ok) cache.put(event.request, response.clone());
                return response;
            } catch (error) {
                if (cached) return cached;
                throw error;
            }
        })()
    );
});
