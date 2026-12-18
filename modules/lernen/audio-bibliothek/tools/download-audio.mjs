#!/usr/bin/env node
// Sakina Audio-Bibliothek: lädt die zulässig direkt abrufbaren Aufnahmen aus audio-manifest.json herunter,
// prüft sie technisch und schreibt den Stand in <ziel>/audio-manifest.lokal.json.
//
// Voraussetzung: Node 18 oder neuer. Optional: ffprobe/ffmpeg (für Dauer, Stummprüfung und --schneiden).
//
//   node tools/download-audio.mjs --paket grundkurs                 (Kursaufnahmen QLL + Noorani-Proben, ca. 9 MB)
//   node tools/download-audio.mjs --paket woerter-kurs              (Wort-Audio Sure 1 und 78–114)
//   node tools/download-audio.mjs --paket woerter                   (alle 77'429 Wörter, ca. 2 GB)
//   node tools/download-audio.mjs --paket ayat                      (alle 6'236 Ayat, mehrere GB)
//   node tools/download-audio.mjs --paket suren                     (alle 114 Suren, mehrere GB)
//   node tools/download-audio.mjs --paket grundkurs --schneiden     (zusätzlich Silben/Tajwid-Abschnitte schneiden, braucht ffmpeg)
//   Weitere Optionen: --ziel <Ordner> (Standard: ../sakina-audio neben dem Repository), --parallel 4, --nur-pruefen
//
// Der Zielordner liegt bewusst AUSSERHALB des Git-Repositorys: geschützte Aufnahmen dürfen nicht ins öffentliche Repo.

import fs from 'node:fs/promises';
import fss from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const BIB = path.resolve(HERE, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const PAKET = arg('paket', 'grundkurs');
const ZIEL = path.resolve(arg('ziel', path.resolve(BIB, '../../../../sakina-audio')));
const PAR = +arg('parallel', 4);
const NUR_PRUEFEN = !!arg('nur-pruefen', false);
const SCHNEIDEN = !!arg('schneiden', false);
const API = 'https://api.quran.com/api/v4/';
const UA = 'Sakina-Familienapp (privat, nicht kommerziell)';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const run = (cmd, a) => new Promise(res => execFile(cmd, a, { maxBuffer: 1 << 24 }, (e, so, se) => res(e ? null : (so || '') + (se || ''))));
const HAS_FFPROBE = !!(await run('ffprobe', ['-version']));
const HAS_FFMPEG = !!(await run('ffmpeg', ['-version']));

async function getJSON(url) {
  for (let t = 1; t <= 4; t++) {
    try { const r = await fetch(url, { headers: { 'User-Agent': UA } }); if (r.ok) return await r.json(); if (r.status === 404) return null; } catch {}
    await sleep(800 * t);
  }
  throw new Error('nicht erreichbar: ' + url);
}

// Technische Prüfung: Grösse, MP3-Kennung, Dauer, Stille (falls ffprobe/ffmpeg vorhanden)
async function pruefe(file) {
  const st = await fs.stat(file).catch(() => null);
  if (!st || st.size < 1000) return { ok: false, grund: 'fehlt oder zu klein' };
  const fh = await fs.open(file); const b = Buffer.alloc(4); await fh.read(b, 0, 4, 0); await fh.close();
  const mp3 = b.toString('latin1', 0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0);
  if (!mp3) return { ok: false, grund: 'keine MP3-Datei (z. B. Fehlerseite)', bytes: st.size };
  let dauer = null, laut = null;
  if (HAS_FFPROBE) { const o = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]); dauer = o ? +(+o.trim()).toFixed(2) : null; }
  if (HAS_FFMPEG) { const o = await run('ffmpeg', ['-hide_banner', '-i', file, '-af', 'volumedetect', '-f', 'null', '-']); const m = o && /max_volume: (-?[\d.]+) dB/.exec(o); laut = m ? +m[1] : null; }
  if (dauer !== null && dauer < 0.2) return { ok: false, grund: 'Dauer unter 0,2 s', bytes: st.size, dauer };
  if (laut !== null && laut < -45) return { ok: false, grund: 'praktisch stumm (' + laut + ' dB)', bytes: st.size, dauer };
  return { ok: true, bytes: st.size, dauer, laut };
}

async function lade(url, ziel) {
  await fs.mkdir(path.dirname(ziel), { recursive: true });
  for (let t = 1; t <= 4; t++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA } });
      if (r.status === 404 || r.status === 403) return { ok: false, grund: 'HTTP ' + r.status };
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const tmp = ziel + '.part'; await fs.writeFile(tmp, Buffer.from(await r.arrayBuffer())); await fs.rename(tmp, ziel);
      return { ok: true };
    } catch (e) { if (t === 4) return { ok: false, grund: String(e.message || e) }; await sleep(1000 * t); }
  }
}

async function pool(items, fn) {
  let i = 0, done = 0; const n = items.length;
  await Promise.all(Array.from({ length: Math.min(PAR, n) }, async () => {
    while (i < n) { const k = i++; await fn(items[k]); done++; if (done % 25 === 0 || done === n) process.stdout.write(`\r  ${done}/${n}`); }
  }));
  if (n) process.stdout.write('\n');
}

// Eintrag herunterladen + prüfen, Status im Eintrag setzen
async function bearbeite(e) {
  const file = path.join(ZIEL, e.pfad);
  if (!NUR_PRUEFEN) {
    const vorh = await pruefe(file);
    if (!(vorh.ok && (!e.bytes || Math.abs(vorh.bytes - e.bytes) < 64))) {
      const r = await lade(e.quelle.url, file);
      if (!r.ok) { e.download_status = 'fehlgeschlagen'; e.technischer_pruefstatus = 'fehlerhaft'; e.hinweis_lokal = r.grund; return; }
    }
  }
  const p = await pruefe(file);
  e.download_status = p.ok ? 'heruntergeladen' : (p.bytes ? 'fehlgeschlagen' : 'nicht_heruntergeladen');
  e.technischer_pruefstatus = p.ok ? 'lokal_geprueft' : 'fehlerhaft';
  if (p.bytes) e.bytes = p.bytes; if (p.dauer) e.dauer_s = p.dauer;
  if (!p.ok) e.hinweis_lokal = p.grund;
}

// Quran-Wörter: Liste aus der API (Text, Position, Audio) → audio-manifest-woerter.json
async function woerterListe(suren) {
  const out = [];
  for (const s of suren) {
    for (let page = 1; ; page++) {
      const j = await getJSON(`${API}verses/by_chapter/${s}?words=true&word_fields=text_uthmani&per_page=50&page=${page}`);
      for (const v of j.verses) for (const w of v.words) {
        if (w.char_type_name !== 'word' || !w.audio_url) continue;
        const [S, A, W] = [s, v.verse_number, w.position].map(x => String(x).padStart(3, '0'));
        out.push({ id: `surah-${S}-ayah-${A}-word-${W}`, arabisch: w.text_uthmani, arabisch_herkunft: 'api.quran.com (Uthmani)', kategorie: 'words',
          element: `${s}:${v.verse_number}:${w.position}`, umschrift: w.transliteration && w.transliteration.text, lernstufe: 4,
          datei: `surah-${S}-ayah-${A}-word-${W}.mp3`, pfad: `audio/words/${S}/surah-${S}-ayah-${A}-word-${W}.mp3`, verfuegbarkeit: 'vorhanden',
          quelle: { webseite: 'Quran.com (Wort-Audio)', url: 'https://audio.qurancdn.com/' + w.audio_url, original_datei: w.audio_url.split('/').pop() },
          sprecher: 'Quran.com Wort-für-Wort-Audio', nutzungsfreigabe: 'Quran.com / Quran Foundation: Nutzungsbedingungen beachten, Quelle nennen, nicht weiterverbreiten.',
          download_status: 'nicht_heruntergeladen', technischer_pruefstatus: 'ungeprueft', fachlicher_pruefstatus: 'ungeprueft', paket: 'woerter' });
      }
      if (!j.pagination || !j.pagination.next_page) break;
    }
    process.stdout.write(`\r  Wortliste Sure ${s}  (${out.length} Wörter)`);
  }
  process.stdout.write('\n');
  return out;
}

// Aya-Texte nachtragen
async function ayatTexte(M) {
  const byId = new Map(M.map(e => [e.id, e]));
  for (let s = 1; s <= 114; s++) for (let page = 1; ; page++) {
    const j = await getJSON(`${API}verses/by_chapter/${s}?fields=text_uthmani&per_page=50&page=${page}`);
    for (const v of j.verses) { const e = byId.get(`surah-${String(s).padStart(3, '0')}-ayah-${String(v.verse_number).padStart(3, '0')}`); if (e) e.arabisch = v.text_uthmani; }
    if (!j.pagination || !j.pagination.next_page) break;
  }
}

// Abschnitte schneiden (nur mit --schneiden und ffmpeg). Ergebnis bleibt fachlich ungeprüft.
async function schneide(M) {
  if (!HAS_FFMPEG) { console.log('  ffmpeg fehlt: Abschnitte werden nicht geschnitten (die App spielt sie weiterhin direkt aus der Quelldatei).'); return; }
  const byId = new Map(M.map(e => [e.id, e]));
  const seg = M.filter(e => e.verfuegbarkeit === 'vorhanden_ausschnitt');
  const segCache = new Map();
  for (const e of seg) {
    const a = e.ausschnitt; const outRel = `audio/${e.kategorie}/${e.id}.mp3`; const out = path.join(ZIEL, outRel);
    let src, von, bis;
    if (a.quelle_id) { // Silbe aus QLL-Silbenreihe: Stille-Erkennung
      const q = byId.get(a.quelle_id); src = path.join(ZIEL, q.pfad);
      if (!fss.existsSync(src)) continue;
      if (!segCache.has(src)) {
        const o = await run('ffmpeg', ['-hide_banner', '-i', src, '-af', 'silencedetect=n=-30dB:d=0.15', '-f', 'null', '-']) || '';
        const st = [...o.matchAll(/silence_start: ([\d.]+)/g)].map(m => +m[1]), en = [...o.matchAll(/silence_end: ([\d.]+)/g)].map(m => +m[1]);
        const dur = q.dauer_s || 0; const teile = []; let cur = 0;
        for (let i = 0; i < st.length; i++) { if (st[i] - cur > 0.07) teile.push([cur, st[i]]); cur = en[i] ?? dur; }
        if (dur - cur > 0.07) teile.push([cur, dur]);
        segCache.set(src, teile);
      }
      const teile = segCache.get(src);
      if (teile.length !== a.von) { e.hinweis_lokal = `Schnitt nicht eindeutig (${teile.length} statt ${a.von} Teile)`; continue; }
      [von, bis] = teile[a.silbe - 1]; von = Math.max(0, von - 0.06); bis = bis + 0.09;
    } else if (a.woerter && a.woerter !== 'ganze Aya') { // Koran-Abschnitt über Wort-Zeitmarken
      let j; try { j = await getJSON(e.quelle.zeitmarken); } catch { e.hinweis_lokal = 'Zeitmarken nicht erreichbar'; continue; } const f = j.audio_file; src = path.join(ZIEL, 'audio/quellen/husary-muallim', `${a.sure}.mp3`);
      if (!fss.existsSync(src)) { const r = await lade(f.audio_url, src); if (!r.ok) continue; }
      const t = (f.timestamps || []).find(x => x.verse_key === `${a.sure}:${a.aya}`); if (!t || !t.segments) continue;
      const [w1, w2] = a.woerter.split('-').map(Number);
      const s1 = t.segments.find(s => s[0] === w1), s2 = t.segments.find(s => s[0] === w2);
      if (!s1 || !s2) continue; von = s1[1] / 1000 - 0.05; bis = s2[2] / 1000 + 0.15;
    } else continue;
    await fs.mkdir(path.dirname(out), { recursive: true });
    const ok = await run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', src, '-ss', String(von), '-to', String(bis), '-c:a', 'libmp3lame', '-q:a', '4', out]);
    if (ok !== null) { const p = await pruefe(out); e.pfad_ausschnitt = outRel; e.download_status = 'heruntergeladen'; e.technischer_pruefstatus = p.ok ? 'lokal_geprueft' : 'fehlerhaft'; e.ausschnitt.zeit_s = [+von.toFixed(2), +bis.toFixed(2)]; }
  }
}

// ---------- Ablauf ----------
const manifest = JSON.parse(await fs.readFile(path.join(BIB, 'audio-manifest.json'), 'utf8'));
const lokalPfad = path.join(ZIEL, 'audio-manifest.lokal.json');
const lokal = fss.existsSync(lokalPfad) ? JSON.parse(await fs.readFile(lokalPfad, 'utf8')) : manifest;
const M = lokal.eintraege;
await fs.mkdir(ZIEL, { recursive: true });
console.log(`Ziel: ${ZIEL}\nPaket: ${PAKET}${HAS_FFPROBE ? '' : '  (ffprobe fehlt: Dauer wird nicht gemessen)'}`);

if (PAKET === 'woerter' || PAKET === 'woerter-kurs') {
  const suren = PAKET === 'woerter' ? Array.from({ length: 114 }, (_, i) => i + 1) : [1, ...Array.from({ length: 37 }, (_, i) => 78 + i)];
  const wp = path.join(ZIEL, 'audio-manifest-woerter.json');
  const alt = fss.existsSync(wp) ? JSON.parse(await fs.readFile(wp, 'utf8')) : [];
  const neu = await woerterListe(suren.filter(s => !alt.some(e => e.element.startsWith(s + ':'))));
  const W = alt.concat(neu);
  const todo = W.filter(e => suren.includes(+e.element.split(':')[0]));
  console.log(`  ${todo.length} Wort-Aufnahmen`);
  await pool(todo, bearbeite);
  await fs.writeFile(wp, JSON.stringify(W, null, 1));
} else {
  const todo = M.filter(e => e.paket === PAKET && e.verfuegbarkeit === 'vorhanden' && e.quelle && e.quelle.url && e.pfad);
  if (PAKET === 'ayat') { console.log('  Aya-Texte von api.quran.com …'); await ayatTexte(M); }
  console.log(`  ${todo.length} Aufnahmen`);
  await pool(todo, bearbeite);
  if (SCHNEIDEN && PAKET === 'grundkurs') await schneide(M);
}
lokal.stand_lokal = new Date().toISOString();
await fs.writeFile(lokalPfad, JSON.stringify(lokal, null, 1));

const c = k => M.filter(e => e[k[0]] === k[1]).length;
console.log(`Fertig. Heruntergeladen: ${c(['download_status', 'heruntergeladen'])}, technisch geprüft: ${c(['technischer_pruefstatus', 'lokal_geprueft'])}, fehlerhaft: ${c(['technischer_pruefstatus', 'fehlerhaft'])}, fehlend (keine Quelle): ${c(['verfuegbarkeit', 'fehlt'])}`);
console.log(`Stand gespeichert in ${lokalPfad}`);
