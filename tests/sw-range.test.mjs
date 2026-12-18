// Prüft die Byte-Bereiche des Service Workers (Audit B04). Aufruf: node tests/sw-range.test.mjs [pfad/zu/sw.js]
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const src = fs.readFileSync(process.argv[2] || new URL('../sw.js', import.meta.url), 'utf8');
const ctx = { self: { addEventListener() {} }, Response, Blob, URL, location: { origin: 'https://x' }, caches: {} };
vm.createContext(ctx); vm.runInContext(src + '\nthis.rangeResponse = rangeResponse;', ctx);
const blob = new Blob([new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])]);
const cases = [
  ['bytes=0-3', 206, 'bytes 0-3/10', 4], ['bytes=-3', 206, 'bytes 7-9/10', 3], ['bytes=5-', 206, 'bytes 5-9/10', 5],
  ['bytes=8-20', 206, 'bytes 8-9/10', 2], ['bytes=15-20', 416, 'bytes */10', 0], ['bytes=10-', 416, 'bytes */10', 0],
  ['bytes=-0', 416, 'bytes */10', 0], ['bytes=6-3', 200, null, 10], ['invalid', 200, null, 10], ['bytes=0-1,4-5', 200, null, 10], ['bytes=-', 200, null, 10]
];
let ok = 0;
for (const [range, status, cr, len] of cases) {
  const r = ctx.rangeResponse(blob, range, 'audio/mpeg');
  const body = r.status === 416 ? 0 : (await r.arrayBuffer()).byteLength;
  assert.equal(r.status, status, range); assert.equal(r.headers.get('content-range'), cr, range); assert.equal(body, len, range);
  if (status !== 416) assert.equal(+r.headers.get('content-length'), len, range);
  ok++;
}
// Aktivierung löscht nur eigene alte Versionen
const keep = ['sakina-data', 'sakina-files', 'sakina-audio', 'anderes-projekt-v1', 'sakina-lernen-x'];
const del = ['sakina-v15', 'sakina-v16', 'sakina-v16-install'];
const V = /const V = '([^']+)'/.exec(src)[1];
const re = new RegExp(/OWN_VERSION = (\/[^\n]+\/);/.exec(src)[1].slice(1, -1));
for (const k of keep) assert.ok(!(k !== V && (re.test(k) || /^sakina-v\d+-install$/.test(k))), 'darf nicht löschen: ' + k);
for (const k of del) assert.ok(k !== V && (re.test(k) || /^sakina-v\d+-install$/.test(k)), 'soll löschen: ' + k);
console.log(`sw-range: ${ok} Range-Fälle + Cache-Regeln ok (${V})`);
