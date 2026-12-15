// Đăng Khoa 20 năm · service worker: trang luôn lấy bản mới khi có mạng, ảnh lưu sẵn để mở nhanh và xem được khi mất mạng
const BAN = 'dk20-v4';
const GOC = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(BAN).then(c => c.addAll(GOC))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dk20-') && k !== BAN).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (new URL(r.url).pathname.startsWith('/lich/')) return; // lịch có service worker riêng
  if (r.mode === 'navigate' || r.url.endsWith('.html')) {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(BAN).then(x => x.put(r, c)); return res; }).catch(() => caches.match(r).then(m => m || caches.match('./'))));
    return;
  }
  if (r.headers.has('range')) return; // video tua: để trình duyệt tự lo
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(BAN).then(x => x.put(r, c)); } return res; })));
});
