/* Toma de Inventario: guarda la app en el equipo para que abra y funcione sin internet.
   Los datos (conteos, lotes) los guarda Firestore en el equipo; este archivo solo guarda la app. */
const VERSION = '202612030301';
const CACHE = 'invlote-' + VERSION;
const APP = ['./', 'index.html', 'manifest.webmanifest', 'assets/icons/favicon-32.png', 'assets/icons/icon-180.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/icon-maskable-512.png', 'assets/ilustraciones/ilustracion_actividad.png', 'assets/ilustraciones/ilustracion_inventario.png', 'assets/ilustraciones/ilustracion_login.png', 'assets/ilustraciones/ilustracion_respaldo.png', 'assets/ilustraciones/ilustracion_sin_conteos.png', 'assets/ilustraciones/ilustracion_sincronizacion.png', 'assets/ilustraciones/ilustracion_trabajando.png', 'assets/ilustraciones/ilustracion_ubicaciones.png', 'assets/pdf/jspdf.plugin.autotable.min.js', 'assets/pdf/jspdf.umd.min.js', 'assets/zxing/barcode-detector-ponyfill.js', 'assets/zxing/zxing_reader.wasm'];
const EXT = [
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
];
const EXT_HOSTS = /^(www\.gstatic\.com|cdnjs\.cloudflare\.com|unpkg\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // con mala señal se guarda lo que se alcance; lo que falte se guarda la próxima vez que se use
    await Promise.all(APP.map(u => fetch(new Request(u, { cache:'reload' })).then(r => r.ok && c.put(u, r)).catch(() => {})));
    await Promise.all(EXT.map(u => fetch(u, { mode:'cors', cache:'reload' }).then(r => r.ok && c.put(u, r)).catch(() => {})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const old = await caches.keys(); const prev = old.filter(k => k.startsWith('invlote-') && k !== CACHE).sort().pop();
    // lo que ya estaba guardado de terceros (Firebase, fuentes) se pasa a la versión nueva
    if (prev) { const a = await caches.open(prev), b = await caches.open(CACHE); for (const req of await a.keys()) { if (new URL(req.url).origin !== location.origin && !(await b.match(req))) { const r = await a.match(req); if (r) await b.put(req, r); } } }
    for (const k of old) if (k.startsWith('invlote-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (u.pathname.endsWith('/version.json') || u.pathname.endsWith('/sw.js')) return;        // siempre desde la red
    if (req.mode === 'navigate') return e.respondWith(page(req));
    return e.respondWith(stored(req));
  }
  if (EXT_HOSTS.test(u.hostname)) e.respondWith(stored(req));                                  // Firestore y el inicio de sesión no pasan por aquí
});
/* la página: primero la red (para tener la última versión); si no hay señal o tarda, la guardada */
async function page(req){
  const c = await caches.open(CACHE);
  try {
    const r = await Promise.race([fetch(req, { cache:'no-store' }), new Promise((_, rej) => setTimeout(() => rej(new Error('lenta')), 4000))]);
    if (r.ok) { c.put('index.html', r.clone()); return r; }
    throw new Error('HTTP ' + r.status);
  } catch {
    return (await c.match('index.html')) || (await c.match('./')) || Response.error();
  }
}
/* archivos de la app y librerías: los guardados; si faltan, de la red y se guardan */
async function stored(req){
  const c = await caches.open(CACHE);
  const hit = await c.match(req, { ignoreVary:true }); if (hit) return hit;
  try { const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }
  catch { return Response.error(); }
}
