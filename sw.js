// Offline: App-Dateien beim Installieren speichern, Daten beim Abruf merken, heruntergeladene MP3s ausliefern.
const V = 'sakina-v16';
const KEEP = [V, 'sakina-data', 'sakina-files', 'sakina-audio'];
const SHELL = ['./', 'index.html', 'styles.css', 'design.css', 'app.js', 'i18n.js', 'duas.js', 'prayer.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(SHELL);
    // Module und ihre kleinen Daten gleich mitspeichern (grosse Hadith-Daten nur über «Downloads»)
    try {
      const m = await (await fetch('offline-manifest.json', { cache: 'no-store' })).json();
      await Promise.all(m.files.filter(f => f.g === 'app').map(f => c.add(f.p).catch(() => {})));
    } catch {}
  })());
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !KEEP.includes(k)).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Heruntergeladene Audiodatei liefern, mit Byte-Bereichen (Safari fragt Audio in Teilen an)
async function fromAudioCache(req) {
  const c = await caches.open('sakina-audio');
  const hit = await c.match(req.url);
  if (!hit) return null;
  const range = req.headers.get('range');
  if (hit.type === 'opaque' || !range) return hit;
  const blob = await hit.blob(), size = blob.size;
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  let start = m[1] ? +m[1] : 0, end = m[2] ? +m[2] : size - 1;
  if (!m[1] && m[2]) { start = Math.max(0, size - +m[2]); end = size - 1; }
  end = Math.min(end, size - 1);
  return new Response(blob.slice(start, end + 1), { status: 206, headers: {
    'Content-Type': hit.headers.get('content-type') || 'audio/mpeg', 'Content-Length': String(end - start + 1),
    'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes' } });
}
const put = (name, req, r) => { const copy = r.clone(); caches.open(name).then(c => c.put(req, copy)).catch(() => {}); };

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (/\.(mp3|m4a|wav|ogg)$/i.test(u.pathname)) {
    e.respondWith(fromAudioCache(req).then(r => r || fetch(req)).catch(() => fetch(req)));
    return;
  }
  if (req.headers.has('range')) return;
  const isData = /api\.quran\.com|mp3quran\.net|hisnmuslim\.com|hadeethenc\.com|fonts\.(googleapis|gstatic)\.com/.test(u.host);
  if (u.origin === location.origin) {
    // App-Dateien: zuerst Netz (für Updates), sonst gespeicherte Fassung
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok) put(V, req, r); return r; })
      .catch(async () => (await caches.match(req)) || (await caches.match(req, { ignoreSearch: true })) ||
        (req.mode === 'navigate' && await caches.match('index.html', { ignoreSearch: true })) || Response.error()));
  } else if (isData) {
    // Daten: gespeicherte Fassung sofort, im Hintergrund auffrischen
    e.respondWith((async () => {
      const hit = await caches.match(req);
      const net = fetch(req).then(r => { if (r.ok) put('sakina-data', req, r); return r; });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net;
    })());
  }
});
