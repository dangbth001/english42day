// Vỏ app: ưu tiên mạng, mất mạng thì dùng bản đã lưu. Giọng đọc và bộ máy chấm: lưu một lần.
const C = 'app-7', SHELL = ['./', 'index.html', 'app.js', 'score.js', 'worker.js', 'data.js', 'read.js', 'manifest.webmanifest', 'icon-meo.png', 'font/latin.woff2', 'font/latin-ext.woff2', 'font/vietnamese.woff2',
  'vendor/ort.wasm.min.mjs', 'vendor/ort-wasm-simd-threaded.mjs', 'vendor/ort-wasm-simd-threaded.wasm'];
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('app-') && k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/model/')) return;
  const save = async r => { if (r.ok) (await caches.open(C)).put(e.request, r.clone()); return r; };
  const fixed = /\/(a|vendor|font)\//.test(u.pathname);
  e.respondWith((async () => {
    const hit = await caches.match(e.request);
    if (fixed && hit) return hit;
    try { return await save(await fetch(e.request)); } catch (x) { if (hit) return hit; throw x; }
  })());
});
