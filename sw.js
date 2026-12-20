// Keeps the Video page, its page stylesheet, its player files and its shared
// stylesheet so it opens with no network. The demo clip follows the same rule.

const CACHE = "video-v2";
const CSS = "https://css.jao.life/kernel.css";
const FILES = ["./", "./index.html", "./page.css", "./player.js", "./player.css", "./register.js", "./manifest.webmanifest", "./demo.vtt", "./demo-poster.png"];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES);
    try {
      const style = await fetch(CSS, { mode: "no-cors", cache: "no-cache" });
      if (style.ok || style.type === "opaque") await cache.put(CSS, style);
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
  } else if (request.url === CSS) {
    event.respondWith(style(request));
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

async function style(request) {
  const cache = await caches.open(CACHE);
  try {
    const fresh = await fetch(request, { cache: "no-cache" });
    if (fresh.ok || fresh.type === "opaque") await cache.put(CSS, fresh.clone());
    return fresh;
  } catch (error) {
    const kept = await cache.match(CSS, { ignoreVary: true });
    if (kept) return kept;
    throw error;
  }
}

async function asset(request) {
  const cache = await caches.open(CACHE);
  try {
    const fresh = await fetch(request);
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
