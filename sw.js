// Offline: App-Dateien beim Installieren speichern, Daten beim Abruf merken, heruntergeladene MP3s ausliefern.
const V = 'sakina-v18';
// Nur eigene App-Versionen (sakina-v…) werden gelöscht. Downloads (sakina-data/-files/-audio) und fremde Caches derselben Domain bleiben.
const OWN_VERSION = /^sakina-v\d+$/;
const SHELL = ['./', 'index.html', 'styles.css', 'design.css', 'app.js', 'i18n.js', 'duas.js', 'prayer.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    // Alles oder nichts: Fehlt eine App-Datei, bleibt die alte Version aktiv (keine gemischten Versionen offline).
    const m = await (await fetch('offline-manifest.json', { cache: 'no-store' })).json();
    const files = [...new Set([...SHELL, ...m.files.filter(f => f.g === 'app').map(f => f.p)])];
    const reqs = files.map(f => new Request(f, { cache: 'no-cache' }));
    const tmp = V + '-install';
    await caches.delete(tmp);
    const t = await caches.open(tmp);
    await t.addAll(reqs);
    const c = await caches.open(V);
    for (const r of await t.keys()) await c.put(r, await t.match(r));
    await caches.delete(tmp);
  })());
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && (OWN_VERSION.test(k) || /^sakina-v\d+-install$/.test(k))).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Heruntergeladene Audiodatei liefern, mit Byte-Bereichen (Safari fragt Audio in Teilen an)
async function fromAudioCache(req) {
  const c = await caches.open('sakina-audio');
  const hit = await c.match(req.url);
  if (!hit) return null;
  const range = req.headers.get('range');
  if (hit.type === 'opaque' || !range) return hit;
  const blob = await hit.blob();
  return rangeResponse(blob, range, hit.headers.get('content-type') || 'audio/mpeg');
}
// Ein einzelner Byte-Bereich nach RFC 9110. Ungültige oder mehrere Bereiche: Range ignorieren (200, ganze Datei).
// Nicht erfüllbar (Start hinter Dateiende, Suffix 0): 416 mit «bytes */Grösse».
function rangeResponse(blob, range, type) {
  const size = blob.size;
  const full = () => new Response(blob, { status: 200, headers: { 'Content-Type': type, 'Content-Length': String(size), 'Accept-Ranges': 'bytes' } });
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(range).trim());
  if (!m || (m[1] === '' && m[2] === '')) return full();
  let start, end;
  if (m[1] === '') { const n = +m[2]; if (n === 0 || size === 0) return unsat(size); start = Math.max(0, size - n); end = size - 1; }
  else { start = +m[1]; end = m[2] === '' ? Infinity : +m[2]; if (end < start) return full(); if (start >= size) return unsat(size); end = Math.min(end, size - 1); }
  return new Response(blob.slice(start, end + 1), { status: 206, headers: {
    'Content-Type': type, 'Content-Length': String(end - start + 1), 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes' } });
}
const unsat = size => new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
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
      .catch(async () => (await caches.match(req)) ||
        (req.mode === 'navigate' && ((await caches.match('index.html')) || (await caches.match('./')))) || Response.error()));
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
