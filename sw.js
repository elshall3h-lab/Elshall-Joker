/* Offline shell, with the page itself network-first.
 *
 * القاعدة هنا:
 *  - صفحة التطبيق (index.html وأي تنقّل) وملف version.json يُقرآن من الشبكة أولاً،
 *    والكاش بديل عند انقطاع الإنترنت فقط. قبل كده كانت الصفحة تُخدَم من الكاش،
 *    فكان كل نشر جديد غير مرئي حتى يمسح المستخدم الـ service worker بنفسه.
 *  - الأصول ذات الاسم المتغيّر (assets/index-XXXX.js و .css) تبقى من الكاش أولاً،
 *    لأن اسمها يتغيّر مع كل بناء، فلا داعي لطلبها من الشبكة كل مرة.
 *  - اسم الكاش مختوم برقم البناء نفسه (يُستبدل 73a90de26a4f وقت البناء):
 *    كل نشر = عامل جديد وكاش جديد، والقديم يتمسح عند التفعيل فلا تتراكم
 *    أصول الإصدارات السابقة حتى تمتلئ مساحة الجهاز.
 *  - النسخة الجديدة من العامل تاخد مكانها فوراً بلا أي تدخّل من المستخدم،
 *    ولا تُمسّ قاعدة البيانات (IndexedDB) ولا localStorage إطلاقاً.
 *    (سلوك التفعيل الصامت الحالي باقٍ كما هو في هذه البروفة؛ مواءمته مع
 *    النمط الموثق — تثبيت بلا تفعيل صامت وانتظار ضغطة «تحديث» — قرار
 *    محمد، لم يُحسم هنا.)
 *
 * إصلاحات 26 ديسمبر 2026 (بروفة محلية):
 *  - التثبيت خفيف: قبل skipWaiting تُخزَّن القشرة الأساسية فقط (الصفحة
 *    وأصولها الرئيسية والأيقونات ومحرك قاعدة البيانات)، فلا يُجهض إغلاق
 *    سريع للتطبيق تثبيتَ النسخة الجديدة وهي تنزّل ملفات كسولة ثقيلة.
 *    الملفات الكسولة (قطع PDF/OCR والخطوط وملفات ocr/) تُخزَّن بعد
 *    التفعيل في الخلفية، وما نقص منها يُستكمل عند فتحات لاحقة أو عند
 *    أول استخدام.
 *  - سباق الـ 700ms لم يعد صامتاً: لو فُتحت الصفحة من الكاش لسرعة الفتح
 *    ووصل index أحدث في الخلفية، يُشعَر التطبيق فوراً برسالة
 *    elshall-index-updated فيفحص ويحدّث في نفس الجلسة بدل انتظار
 *    الفحص الدوري.
 */
const BUILD = '73a90de26a4f';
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
/* ملفات OCR الثابتة الاسم: العامل واللغة العربية فقط. نوى Tesseract
   الثلاث (كل واحدة ~3.9MB) لا تُخزَّن مسبقاً: المتصفح يختار واحدة منها
   وقت التشغيل فتُخزَّن عند أول استخدام، بدل تنزيل الثلاث على حسابه. */
const LAZY_FIXED = [
  './ocr/worker.min.js',
  './ocr/ara.traineddata.gz',
];

const abs = (path) => new URL(path, self.registration.scope).href;

function bundleOf(html) {
  const m = String(html || '').match(/assets\/index-[A-Za-z0-9_-]+\.js/);
  return m ? m[0].split('/').pop() : '';
}

/** أصول الصفحة الرئيسية المسماة في index.html (السكربت والستايل الأساسيان). */
async function indexAssets(cache) {
  let html = '';
  try {
    const hit = cache ? await cache.match(abs('index.html')) : null;
    if (hit) html = await hit.text();
  } catch { /* نكمل بالشبكة */ }
  if (!html) {
    const res = await fetch(abs('index.html'), { cache: 'reload' });
    html = await res.text();
  }
  return [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((u) => !/^(https?:|data:|mailto:|#|\/\/)/.test(u))
    .map((u) => new URL(u, abs('')).href);
}

/** القشرة الأساسية فقط — هي وحدها ما ينتظره التثبيت قبل skipWaiting. */
async function precacheCore() {
  const cache = await caches.open(CACHE);
  await Promise.all(CORE.map((u) => cache.add(abs(u)).catch(() => undefined)));
  try {
    const urls = await indexAssets(cache);
    await Promise.all(urls.map((u) => cache.add(u).catch(() => undefined)));
  } catch {
    /* قشرة جزئية: معالج fetch يملأ الكاش عند أول استخدام */
  }
}

let lazyInFlight = null;
/** الملفات الكسولة بعد التفعيل: قطع PDF/OCR والخطوط وملفات ocr/.
 *  ما هو مخزَّن أصلاً لا يُنزَّل ثانية، فإعادة النداء عند كل فتحة رخيصة
 *  وتستكمل ما أجهضه إغلاق سريع في مرة سابقة. */
function precacheLazy() {
  if (lazyInFlight) return lazyInFlight;
  lazyInFlight = (async () => {
    try {
      const cache = await caches.open(CACHE);
      const addIfMissing = async (u) => {
        try {
          if (await cache.match(u)) return;
          await cache.add(u);
        } catch { /* اكتشاف اختياري: الكاش يمتلئ عند أول استخدام */ }
      };
      const urls = await indexAssets(cache).catch(() => []);
      const discovered = new Set(LAZY_FIXED.map((u) => abs(u)));
      for (const u of urls.filter((x) => /\.(js|css)$/.test(x))) {
        try {
          const hit = await cache.match(u);
          const text = hit ? await hit.text() : await (await fetch(u)).text();
          if (u.endsWith('.js')) {
            for (const m of text.matchAll(/["'`](?:\.\/)?(?:assets\/)?([A-Za-z0-9_.-]+\.(?:js|mjs))["'`]/g)) {
              discovered.add(abs('assets/' + m[1]));
            }
          } else {
            for (const m of text.matchAll(/url\(([^)]+\.woff2)\)/g)) {
              discovered.add(new URL(m[1].replace(/["']/g, ''), u).href);
            }
          }
        } catch { /* اكتشاف اختياري: الكاش يمتلئ عند أول استخدام */ }
      }
      await Promise.all([...discovered].slice(0, 80).map(addIfMissing));
    } catch {
      /* الخلفية اختيارية: أول استخدام يملأ الكاش */
    } finally {
      lazyInFlight = null;
    }
  })();
  return lazyInFlight;
}

self.addEventListener('install', (event) => {
  // النسخة الجديدة تاخد مكانها بمجرد ما تخلص قشرتها الأساسية، من غير ما
  // تستنى تنزيل الملفات الكسولة ولا المستخدم يضغط أي حاجة: أي نشر جديد
  // لازم يبان له من أول فتحة، وإغلاق سريع لا يجهض التثبيت.
  event.waitUntil(precacheCore().then(() => self.skipWaiting()));
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
  // التطبيق يطلب استكمال الكسول بعد ما يفتح ويستقر، لو أجهض إغلاق سابق
  // تخزينه بعد التفعيل. المخزَّن أصلاً لا يُنزَّل ثانية.
  if (event.data === 'PRECACHE_LAZY') event.waitUntil(precacheLazy());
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
  // الكسول بعد التفعيل وفي الخلفية: لا يعطّل claim ولا فتح التطبيق،
  // وwaitUntil يبقي العامل حياً حتى يخلص أو يُغلق التطبيق (فيُستكمل
  // عند فتحة لاحقة برسالة PRECACHE_LAZY).
  event.waitUntil(precacheLazy());
});

// من الشبكة أولاً، والكاش عند الانقطاع فقط. لكن الصفحة لا تنتظر شبكة بطيئة
// أكثر من 700ms إن عندها نسخة كاش: تفتح فوراً وتتحدث في الخلفية، فلا تتأخر
// شاشة الدخول أحياناً بسبب النت. ولو وصل في الخلفية index أحدث من اللي
// اتفتح، بنشعر الصفحة فوراً (elshall-index-updated) فتفحص وتحدّث في نفس
// الجلسة — قبل كده كان الوصول صامتاً والتطبيق يفضل على القديم لحد الفحص
// الدوري أو الفتحة اللي بعدها.
async function networkFirst(req, key, timeoutMs = 0, event = null) {
  let servedFromCache = false;
  const network = (async () => {
    const res = await fetch(req, { cache: 'reload' });
    if (res && res.ok) {
      const copy = res.clone();
      let freshBundle = '';
      try { freshBundle = bundleOf(await copy.clone().text()); } catch { /* لا إشعار */ }
      const cache = await caches.open(CACHE);
      let cachedBundle = '';
      try {
        const hit = await cache.match(key);
        if (hit) cachedBundle = bundleOf(await hit.text());
      } catch { /* لا مقارنة */ }
      await cache.put(key, copy).catch(() => {});
      if (servedFromCache && freshBundle && freshBundle !== cachedBundle) {
        try {
          const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
          clients.forEach((c) => c.postMessage({ type: 'elshall-index-updated', bundle: freshBundle }));
        } catch { /* الفحص الدوري في التطبيق يلتقطه */ }
      }
      return res;
    }
    const hit = await caches.match(key);
    return hit || res;
  })();
  // الخلفية لازم تعيش بعد ما الصفحة تتخدم من الكاش، وإلا المتصفح يقتل
  // العامل قبل وصول الجديد وإشعاره.
  if (event) event.waitUntil(network.catch(() => undefined));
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
    new Promise((resolve) => setTimeout(() => {
      servedFromCache = true;
      resolve(cached.clone());
    }, timeoutMs)),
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
    event.respondWith(networkFirst(req, abs('index.html'), 700, event));
    return;
  }
  if (isVersion) {
    event.respondWith(networkFirst(req, req.url, 0, event));
    return;
  }
  event.respondWith(cacheFirst(req));
});
