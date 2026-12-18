// Browser-Tests (Audit T06, T07, T12, T18 teilweise). Aufruf: node run.mjs <url-neu> [<url-alt>]
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright/index.js'); import assert from 'node:assert/strict'; import { routeApi } from './fixtures.mjs';
const [NEW, OLD] = process.argv.slice(2);
const browser = await chromium.launch();
const results = [];
async function fresh(base, opts) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', locale: 'de-CH' });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await routeApi(page, opts);
  await page.goto(base + '#start'); await page.waitForTimeout(400);
  return { ctx, page, errors };
}
async function test(name, fn) { try { await fn(); results.push(['OK', name]); } catch (e) { results.push(['FEHLER', name, e.message.split('\n')[0]]); } }
const text = p => p.evaluate(() => document.getElementById('view').innerText);

await test('T12 Hadith: alter Link Bukhari 19/1132 zeigt beide Texte', async () => {
  const { page, ctx } = await fresh(NEW);
  await page.evaluate(() => location.hash = 'hadith-h-bukhari-19-1132'); await page.waitForSelector('.hadith-card');
  assert.equal(await page.locator('.hadith-card').count(), 2);
  assert.match(await text(page), /mehrere Texte/);
  await ctx.close();
});
await test('T12 Hadith: eindeutiger Link 1132/13 öffnet genau diesen Text, Stern speichert eindeutige ID', async () => {
  const { page, ctx } = await fresh(NEW);
  await page.evaluate(() => location.hash = 'hadith-h-bukhari-19-1132-13'); await page.waitForSelector('.hadith-card');
  assert.equal(await page.locator('.hadith-card').count(), 1);
  assert.match(await page.locator('.hadith-en').innerText(), /Al-Ashath/);
  await page.click('[data-act=fav]');
  const favs = await page.evaluate(() => JSON.parse(localStorage.getItem('sakina.hadith.favs')));
  assert.deepEqual(favs, ['bukhari|19|1132|13']);
  await page.evaluate(() => location.hash = 'hadith-fav'); await page.waitForSelector('.hadith-card');
  assert.equal(await page.locator('.hadith-card').count(), 1);
  assert.match(await page.locator('.hadith-en').innerText(), /Al-Ashath/);
  await ctx.close();
});
await test('T12 Hadith: alte Favoriten werden migriert, mehrdeutige zur Auswahl gezeigt', async () => {
  const { page, ctx } = await fresh(NEW);
  await page.evaluate(() => { localStorage.setItem('sakina.hadith.favs', JSON.stringify(['bukhari|19|1131', 'bukhari|19|1132'])); location.hash = 'hadith-fav'; });
  await page.waitForSelector('.hadith-card');
  assert.equal(await page.locator('.hadith-card').count(), 3);
  let favs = await page.evaluate(() => JSON.parse(localStorage.getItem('sakina.hadith.favs')));
  assert.deepEqual(favs, ['bukhari|19|1131|11', 'bukhari|19|1132']);
  // Auswahl: Stern beim zweiten (Nr. im Buch 13) ersetzt den alten mehrdeutigen Eintrag
  await page.locator('.hadith-ambig .hadith-card').nth(1).locator('[data-act=fav]').click();
  favs = await page.evaluate(() => JSON.parse(localStorage.getItem('sakina.hadith.favs')));
  assert.deepEqual(favs, ['bukhari|19|1132|13', 'bukhari|19|1131|11']);
  await ctx.close();
});
await test('T12 Hadith: Suche nach 1132 liefert zwei eindeutige Treffer-Links', async () => {
  const { page, ctx } = await fresh(NEW);
  await page.evaluate(() => { localStorage.setItem('sakina.hadith.lastQ', '"1132"'); localStorage.setItem('sakina.hadith.searchCols', '["bukhari"]'); location.hash = 'hadith-search'; });
  await page.waitForSelector('.hadith-hit');
  const hrefs = await page.locator('.hadith-hit').evaluateAll(a => a.map(x => x.getAttribute('href')));
  assert.deepEqual(hrefs.sort(), ['#hadith-h-bukhari-19-1132-12', '#hadith-h-bukhari-19-1132-13']);
  await ctx.close();
});
await test('T06 Reader: #surah-2-200 lädt bis Vers 200 und markiert ihn', async () => {
  const { page, ctx, errors } = await fresh(NEW);
  await page.evaluate(() => location.hash = 'surah-2-200'); await page.waitForSelector('#v2-200.hl', { timeout: 8000 });
  assert.equal(errors.length, 0, errors.join());
  await ctx.close();
});
await test('T06 Reader: Fehler 500 beim Nachladen -> Retry-Knopf, kein Anfragesturm, App bleibt bedienbar', async () => {
  let n = 0;
  const { page, ctx } = await fresh(NEW, { hook: (u, route) => { if (/by_chapter\/2/.test(u.pathname) && u.searchParams.get('page') === '2') { n++; route.fulfill({ status: 500, body: 'x' }); return true; } } });
  await page.evaluate(() => location.hash = 'surah-2-200'); await page.waitForSelector('#mr', { timeout: 8000 });
  await page.waitForTimeout(1500);
  assert.ok(n <= 3, 'Anfragen an Seite 2: ' + n);
  await page.evaluate(() => location.hash = 'settings'); await page.waitForTimeout(400);
  assert.ok(await page.locator('#arSize').count() === 1, 'Einstellungen sichtbar');
  await ctx.close();
});
await test('T06 Reader: Vers 2:999 gibt es nicht -> Hinweis statt Endlosschleife', async () => {
  const { page, ctx } = await fresh(NEW);
  await page.evaluate(() => location.hash = 'surah-2-999'); await page.waitForTimeout(2500);
  assert.match(await text(page), /Die Sure hat 286 Verse/);
  await ctx.close();
});
await test('T18 Verspätete Antwort überschreibt neue Seite nicht (Hadith -> Einstellungen)', async () => {
  const { page, ctx } = await fresh(NEW);
  await page.route('**/modules/hadith/data/bukhari/19.json', async r => { await new Promise(res => setTimeout(res, 1500)); r.continue(); });
  await page.evaluate(() => location.hash = 'hadith-book-bukhari-19'); await page.waitForTimeout(200);
  await page.evaluate(() => location.hash = 'settings'); await page.waitForTimeout(2200);
  assert.equal(await page.locator('.hadith-card').count(), 0);
  assert.equal(await page.locator('#arSize').count(), 1);
  await ctx.close();
});
await test('T18 Verspätete Antwort im Kern (Lesen -> Einstellungen)', async () => {
  const { page, ctx } = await fresh(NEW, { hook: async (u, route) => { if (u.pathname.endsWith('/chapters')) { await new Promise(r => setTimeout(r, 1500)); return false; } } });
  await page.evaluate(() => location.hash = 'read'); await page.waitForTimeout(200);
  await page.evaluate(() => location.hash = 'settings'); await page.waitForTimeout(2200);
  assert.equal(await page.locator('#sl').count(), 0); assert.equal(await page.locator('#arSize').count(), 1);
  await ctx.close();
});
await test('T18 20 schnelle Routenwechsel ohne JS-Fehler', async () => {
  const { page, ctx, errors } = await fresh(NEW);
  const R = ['start', 'read', 'surah-1', 'hadith', 'duas-dhikr', 'settings', 'lernen', 'kalender', 'qibla', 'namen-allahs', 'prayer', 'downloads', 'listen', 'more', 'lernen-l-L1', 'hadith-col-bukhari', 'lernen-fluss-112', 'surah-112-2', 'hoerbuch', 'start'];
  for (const r of R) { await page.evaluate(h => location.hash = h, r); await page.waitForTimeout(120); }
  await page.waitForTimeout(1500);
  assert.deepEqual(errors, []);
  assert.equal(await page.locator('#view > .vpage').count(), 1);
  await ctx.close();
});
if (OLD) {
  // T07: Ganzseiten-Modus (Lernen -> Fliessend lesen) und Koran-Leser «nur Arabisch» liefern dieselbe Darstellung wie vorher
  for (const [name, hash, pre] of [['Fliessend lesen Sure 112', 'lernen-fluss-112', null], ['Fliessend lesen Sure 2 ab Wort 5', 'lernen-fluss-2-5', null],
    ['Leser nur Arabisch Sure 1', 'surah-1', () => localStorage.setItem('sakina.readMode', '"mushaf"')]]) {
    await test('T07 unverändert: ' + name, async () => {
      const snap = async base => { const { page, ctx } = await fresh(base); if (pre) { await page.evaluate(pre); await page.reload(); await page.waitForTimeout(300); }
        await page.evaluate(h => location.hash = h, hash); await page.waitForTimeout(2500);
        const h = await page.evaluate(() => { const v = document.getElementById('view'); return (v.querySelector(':scope > .vpage') || v).innerHTML; });
        await page.screenshot({ path: `/tmp/e2e/${base === NEW ? 'neu' : 'alt'}-${hash}.png` }); await ctx.close(); return h; };
      const a = await snap(OLD), b = await snap(NEW);
      assert.ok(a.length > 500, 'Inhalt alt zu kurz');
      assert.equal(b, a);
    });
  }
}
await browser.close();
for (const r of results) console.log(r.join(' | '));
process.exit(results.some(r => r[0] !== 'OK') ? 1 : 0);
