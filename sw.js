// Service worker: يحفظ الموقع على الموبايل علشان يفتح من غير نت
const CACHE = 'farm-v1'; // نفس الاسم عمدًا: تغييره يمسح مكتبة فايربيس المحفوظة
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg'];
// مصادر خارجية مسموح تتحفظ (مكتبة فايربيس والخطوط)
const EXT = ['www.gstatic.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
// طلبات قاعدة البيانات ودوال الخادم: لا تمر على الـ service worker ولا تتحفظ
const isPrivate = url => url.pathname.startsWith('/google.firestore.') || url.pathname.startsWith('/api/');

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      // مسح ردود قاعدة البيانات اللي النسخة القديمة حفظتها
      .then(() => caches.open(CACHE))
      .then(c => c.keys().then(rs => Promise.all(rs.filter(r => isPrivate(new URL(r.url))).map(r => c.delete(r)))))
      .then(() => self.clients.claim())
  );
});

const putCache = (req, res) => {
  if (res && (res.ok || res.type === 'opaque')) {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
  }
  return res;
};

// نت أولًا (أحدث نسخة) وبعد ٤ ثواني من غير رد نرجع للنسخة المحفوظة
const networkFirst = (req, fallbackUrl) => {
  const net = fetch(req).then(r => putCache(req, r));
  const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000));
  return Promise.race([net, timeout]).catch(() =>
    caches.match(req).then(m => m || (fallbackUrl && caches.match(fallbackUrl)) || net)
  );
};

// المحفوظ أولًا وبيتحدث في الخلفية
const staleWhileRevalidate = req =>
  caches.match(req).then(m => {
    const net = fetch(req).then(r => putCache(req, r)).catch(() => m);
    return m || net;
  });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (isPrivate(url)) return;
    if (req.mode === 'navigate') e.respondWith(networkFirst(req, './index.html'));
    else e.respondWith(networkFirst(req));
  } else if (EXT.includes(url.hostname) && (url.hostname !== 'www.gstatic.com' || url.pathname.startsWith('/firebasejs/'))) {
    e.respondWith(staleWhileRevalidate(req));
  }
});
