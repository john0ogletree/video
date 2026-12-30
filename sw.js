// Keeps the Video page, its player files and its shared stylesheet so it opens
// with no network. The demo clip follows the same rule.

const CACHE = "video-v29";
const CSS = "https://john0ogletree.github.io/css/kernel.css";
const PAGE_CSS = "https://john0ogletree.github.io/css/video.css";
const PLAYER_CSS = "https://john0ogletree.github.io/css/player.css";
const SITE = "https://john0ogletree.github.io/js/site.js?v=1";
const FILES = ["./", "./index.html", "./player.js", "./demo.js", "./register.js", "./manifest.webmanifest", "./demo.vtt", "./demo-poster.png"];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const responses = await Promise.all(FILES.map((file) => fetch(new Request(file, { cache: "no-cache" }))));
    const bad = responses.findIndex((response) => !response.ok);
    if (bad !== -1) throw new Error("Could not cache " + FILES[bad]);
    for (let i = 0; i < FILES.length; i++) await cache.put(FILES[i], responses[i]);
    for (const url of [CSS, PAGE_CSS, PLAYER_CSS]) {
      try {
        const style = await fetch(url, { mode: "no-cors", cache: "no-cache" });
        if (style.ok || style.type === "opaque") await cache.put(url, style);
      } catch (error) {}
    }
    try {
      const site = await fetch(SITE, { mode: "no-cors", cache: "no-cache" });
      if (site.ok || site.type === "opaque") await cache.put(SITE, site);
    } catch (error) {}
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (request.mode === "navigate") {
    event.respondWith(page(request));
  } else if (request.url === CSS || request.url === PAGE_CSS || request.url === PLAYER_CSS || request.url === SITE) {
    event.respondWith(shared(request));
  } else if (new URL(request.url).origin === self.location.origin) {
    event.respondWith(asset(request));
  }
});

// The network first, so a new page shows when there is a link. The cache
// second, so the page opens with no link at all.
async function page(request) {
  const cache = await caches.open(CACHE);
  try {
    const fresh = await fetch(request, { cache: "no-cache" });
    if (fresh.ok) {
      const type = fresh.headers.get("content-type") || "";
      if (type.indexOf("html") !== -1) await cache.put(request.url, fresh.clone());
    }
    return fresh;
  } catch (error) {
    const kept = await cache.match(request, { ignoreSearch: true, ignoreVary: true })
      || await cache.match("./index.html", { ignoreVary: true });
    if (kept) return kept;
    throw error;
  }
}

async function shared(request) {
  const cache = await caches.open(CACHE);
  try {
    const fresh = await fetch(request, { cache: "no-cache" });
    if (fresh.ok || fresh.type === "opaque") await cache.put(request.url, fresh.clone());
    return fresh;
  } catch (error) {
    const kept = await cache.match(request.url, { ignoreVary: true });
    if (kept) return kept;
    throw error;
  }
}

async function asset(request) {
  const cache = await caches.open(CACHE);
  try {
    const fresh = await fetch(request, { cache: "no-cache" });
    if (fresh.ok || fresh.status === 206) {
      if (fresh.status === 200) await cache.put(request, fresh.clone());
      return fresh;
    }
    throw new Error("bad response");
  } catch (error) {
    const kept = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
    if (kept) return kept;
    throw error;
  }
}
