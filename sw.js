/* Offline shell, with the page itself network-first.
 *
 * القاعدة هنا:
 *  - صفحة التطبيق (index.html وأي تنقّل) وملف version.json يُقرآن من الشبكة أولاً،
 *    والكاش بديل عند انقطاع الإنترنت فقط. قبل كده كانت الصفحة تُخدَم من الكاش،
 *    فكان كل نشر جديد غير مرئي حتى يمسح المستخدم الـ service worker بنفسه.
 *  - الأصول ذات الاسم المتغيّر (assets/index-XXXX.js و .css) تبقى من الكاش أولاً،
 *    لأن اسمها يتغيّر مع كل بناء، فلا داعي لطلبها من الشبكة كل مرة.
 *  - اسم الكاش مختوم برقم البناء نفسه (يُستبدل 99aded199e43 وقت البناء):
 *    كل نشر = عامل جديد وكاش جديد، والقديم يتمسح عند التفعيل فلا تتراكم
 *    أصول الإصدارات السابقة حتى تمتلئ مساحة الجهاز.
 *  - النسخة الجديدة من العامل تاخد مكانها فوراً بلا أي تدخّل من المستخدم،
 *    ولا تُمسّ قاعدة البيانات (IndexedDB) ولا localStorage إطلاقاً.
 */
const BUILD = '99aded199e43';
const scopePath = new URL(self.registration.scope).pathname;
let scopeHash = 0;
for (let i = 0; i < scopePath.length; i++) scopeHash = ((scopeHash * 31) + scopePath.charCodeAt(i)) >>> 0;
const CACHE = `quyud-${BUILD}-${scopeHash.toString(36)}`;
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png',
  './favicon-32.png',
  './apple-touch-icon.png',
  './sql-wasm.wasm',
];

const abs = (path) => new URL(path, self.registration.scope).href;

async function precache() {
  const cache = await caches.open(CACHE);
  await Promise.all(CORE.map((u) => cache.add(abs(u)).catch(() => undefined)));
  // The built page loads hashed scripts and styles: cache every one it names so
  // the app opens offline on the very first visit, not only on the second.
  // Lazy chunks (PDF/OCR libraries loaded on first use) and the local Cairo
  // woff2 fonts are discovered from the main bundle/CSS and precached in the
  // background too, so offline printing/import works before first online use.
  try {
    const res = await fetch(abs('index.html'), { cache: 'reload' });
    const html = await res.text();
    const urls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
      .map((m) => m[1])
      .filter((u) => !/^(https?:|data:|mailto:|#|\/\/)/.test(u))
      .map((u) => new URL(u, abs('')).href);
    await Promise.all(urls.map((u) => cache.add(u).catch(() => undefined)));

    const discovered = new Set();
    // مستويان: قطع كسولة (مسح الباركود مثلًا) ملفاتها مذكورة داخل قطع
    // وسيطة لا في الحزمة الرئيسية، فلا بد نمشي وراها مستوى كمان عشان
    // محرك المسح wasm يدخل الكاش ويشتغل أوفلاين من أول مرة.
    let frontier = urls.filter((x) => /\.(js|css)$/.test(x));
    for (let depth = 0; depth < 3 && frontier.length; depth++) {
      const next = [];
      for (const u of frontier) {
        try {
          const text = await (await fetch(u)).text();
          if (u.endsWith('.js')) {
            for (const m of text.matchAll(/["'`](?:\.\/)?(?:assets\/)?([A-Za-z0-9_.-]+\.(?:js|mjs|wasm))["'`]/g)) {
              const found = abs('assets/' + m[1]);
              if (!discovered.has(found)) { discovered.add(found); if (found.endsWith('.js')) next.push(found); }
            }
          } else {
            for (const m of text.matchAll(/url\(([^)]+\.woff2)\)/g)) {
              discovered.add(new URL(m[1].replace(/["']/g, ''), u).href);
            }
          }
        } catch { /* اكتشاف اختياري: الكاش يمتلئ عند أول استخدام */ }
      }
      frontier = next;
    }
    await Promise.all([...discovered].slice(0, 160).map((u) => cache.add(u).catch(() => undefined)));
  } catch {
    /* partial shell: the fetch handler still fills the cache on first use */
  }
}

self.addEventListener('install', (event) => {
  // النسخة الجديدة تاخد مكانها بمجرد ما تخلص تحميلها، من غير ما نستنى المستخدم
  // يضغط أي حاجة: أي نشر جديد لازم يبان له من أول فتحة.
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const suffix = `-${scopeHash.toString(36)}`;
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k !== CACHE && k.startsWith('quyud-') && (k.endsWith(suffix) || /^quyud-v\d+$/.test(k)))
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// من الشبكة أولاً، والكاش عند الانقطاع فقط. لكن الصفحة لا تنتظر شبكة بطيئة
// أكثر من 700ms إن عندها نسخة كاش: تفتح فوراً وتتحدث في الخلفية، فلا تتأخر
// شاشة الدخول أحياناً بسبب النت. فحص التحديث عند الفتح يجيب الجديد بنفس الجلسة.
async function networkFirst(req, key, timeoutMs = 0) {
  const network = (async () => {
    const res = await fetch(req, { cache: 'reload' });
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(key, copy)).catch(() => {});
      return res;
    }
    const hit = await caches.match(key);
    return hit || res;
  })();
  if (!timeoutMs) {
    try { return await network; } catch (err) {
      const hit = await caches.match(key);
      if (hit) return hit;
      const shell = await caches.match(abs('index.html'));
      if (shell) return shell;
      throw err;
    }
  }
  const cached = await caches.match(key);
  if (!cached) {
    try { return await network; } catch (err) {
      const shell = await caches.match(abs('index.html'));
      if (shell) return shell;
      throw err;
    }
  }
  return Promise.race([
    network.catch(() => cached),
    new Promise((resolve) => setTimeout(() => resolve(cached.clone()), timeoutMs)),
  ]);
}

// من الكاش أولاً. الأصول المبنية بأسماء متغيّرة ثابتة المحتوى فلا إعادة
// تحقق منها كل مرة (توفير بيانات وبطارية)؛ غيرها يُحدَّث صامتاً في الخلفية.
async function cacheFirst(req) {
  const hit = await caches.match(req);
  if (hit) {
    if (!/\/assets\/[^/]+-[A-Za-z0-9_-]{6,}\.[a-z0-9]+$/i.test(new URL(req.url).pathname)) {
      fetch(req)
        .then((res) => {
          if (res && res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone())).catch(() => {});
        })
        .catch(() => {});
    }
    return hit;
  }
  try {
    const res = await fetch(req);
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
    }
    return res;
  } catch (err) {
    const shell = await caches.match(abs('index.html'));
    if (shell) return shell;
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(scopePath)) return;
  // سكربت العامل نفسه يديره المتصفح، ولا نتدخّل فيه.
  if (url.pathname.endsWith('/sw.js')) return;
  // فحوص النسخة (index.html?t= أو طلب no-store) تمر للشبكة مباشرة بلا كاش.
  if (url.search.indexOf('t=') !== -1) return;
  if (req.cache === 'no-store') return;

  const isDoc = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  const isVersion = url.pathname.endsWith('/version.json');

  if (isDoc) {
    event.respondWith(networkFirst(req, abs('index.html'), 700));
    return;
  }
  if (isVersion) {
    event.respondWith(networkFirst(req, req.url));
    return;
  }
  event.respondWith(cacheFirst(req));
});
