// Service worker — tạo bởi build.mjs. VERSION đổi mỗi lần build → máy người dùng nhận "Có bản mới".
const VERSION = "2b13e25df2";
const CACHE = "lichvietnam-" + VERSION;
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/apple-touch-icon.png",
  "./icons/dk-mark.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./fonts/be-vietnam-pro-vietnamese-400-normal.woff2",
  "./fonts/be-vietnam-pro-latin-400-normal.woff2",
  "./fonts/be-vietnam-pro-vietnamese-500-normal.woff2",
  "./fonts/be-vietnam-pro-latin-500-normal.woff2",
  "./fonts/be-vietnam-pro-vietnamese-600-normal.woff2",
  "./fonts/be-vietnam-pro-latin-600-normal.woff2",
  "./fonts/be-vietnam-pro-vietnamese-700-normal.woff2",
  "./fonts/be-vietnam-pro-latin-700-normal.woff2",
  "./fonts/be-vietnam-pro-vietnamese-800-normal.woff2",
  "./fonts/be-vietnam-pro-latin-800-normal.woff2",
  "./fonts/playfair-display-vietnamese-700-normal.woff2",
  "./fonts/playfair-display-latin-700-normal.woff2"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: "reload" })))));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("lichvietnam-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("message", e => {
  if (e.data === "SKIP_WAITING") self.skipWaiting();
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const scope = new URL(self.registration.scope);
  const rel = url.pathname.slice(scope.pathname.length);
  // Chỉ phục vụ trang lịch (gốc). Các trang khác cùng tên miền (vd /hmpp/) đi thẳng ra mạng.
  if (req.mode === "navigate") {
    if (rel === "" || rel === "index.html") e.respondWith(caches.open(CACHE).then(c => c.match("./index.html")).then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true })).then(r => r || fetch(req)));
});
