(() => {
'use strict';
const QURAN = 'https://api.quran.com/api/v4';
const MP3Q = 'https://www.mp3quran.net/api/v3';
const WORD_AUDIO = ['https://audio.qurancdn.com/', 'https://verses.quran.com/'];
// Nur veröffentlichte, belegte Übersetzungen (Quran.com / Quran Foundation). Nichts wird selbst übersetzt.
// Die Namen der Übersetzer erscheinen nur in den Einstellungen und Quellen, nicht beim Lesen.
const TRANSLATIONS = [
  { id: 27, lang: 'de', name: 'A. S. F. Bubenheim & N. Elyas' },
  { id: 208, lang: 'de', name: 'Abu Rida Muhammad ibn Ahmad ibn Rassoul' },
  { id: 89, lang: 'sq', name: 'Sherif Ahmeti' },
  { id: 88, lang: 'sq', name: 'Hasan Efendi Nahi' },
  { id: 20, lang: 'en', name: 'Saheeh International' },
  { id: 85, lang: 'en', name: 'M.A.S. Abdel Haleem' },
  { id: 22, lang: 'en', name: 'Abdullah Yusuf Ali' }
];
const TR = Object.fromEntries(TRANSLATIONS.map(x => [x.id, x]));
// Von Menschen gelesene Aufnahmen der belegten Übersetzungen. Nur wo Aufnahme und Text vom selben Übersetzer stammen.
// kind 'surah': eine Datei pro Sure (kein Vers-Zeitplan); kind 'verse': eine Datei pro Vers.
const HUMAN = {
  27: { kind: 'surah', reader: 'Neil Bin Radhan', src: 'IslamHouse.com', page: 'https://islamhouse.com/de/audios/2830271/',
    url: n => `https://d1.islamhouse.com/data/de/ih_sounds/chain/quran-audio-auf-deutsch/de-${pad(n)}-quran-audio-auf-deutsch.mp3` },
  88: { kind: 'surah', skipIntro: true, reader: '', src: 'IslamHouse.com', page: 'https://islamhouse.com/sq/audios/2773941/',
    url: n => `https://d1.islamhouse.com/data/sq/ih_sounds/chain/Perkthimi_i_kuptimeve_te_Kuranit_ne_gjuhen_shqipe/sq_${pad(n)}_Perkthimi_i_kuptimeve_te_Kuranit_ne_gjuhen_shqipe.mp3` },
  20: { kind: 'verse', reader: 'Ibrahim Walk', src: 'EveryAyah.com', page: 'https://everyayah.com/data/English/Sahih_Intnl_Ibrahim_Walk_192kbps/',
    url: (s, a) => `https://everyayah.com/data/English/Sahih_Intnl_Ibrahim_Walk_192kbps/${pad(s)}${pad(a)}.mp3` }
};
const human = id => (S.voice !== 'device' && HUMAN[id]) || null;
// Hörbuch pro Inhaltssprache: Übersetzer, zu dem es eine Sprecher-Aufnahme gibt.
const HB_ID = { de: 27, sq: 88, en: 20 };
// Vers-Startzeiten in den Suren-Aufnahmen (DE/SQ), berechnet aus den Sprechpausen der Aufnahme
// und der Länge des Übersetzungstextes (tools/hoerbuch-zeiten). Deshalb ungefähr, nicht auf die Sekunde genau.
let hbTimes = null;
const hoerbuchTimes = () => hbTimes || (hbTimes = getJSON('hoerbuch-zeiten.json').catch(e => { hbTimes = null; throw e; }));
const LANG_NAME = { de: 'Deutsch', sq: 'Shqip', en: 'English' };
const MP3Q_LANG = { de: 'de', en: 'eng', sq: 'eng', ar: 'ar' };

const CITIES = [
  ['Zürich', 47.3769, 8.5417, 'Europe/Zurich'], ['Bern', 46.948, 7.4474, 'Europe/Zurich'], ['Basel', 47.5596, 7.5886, 'Europe/Zurich'],
  ['Genf', 46.2044, 6.1432, 'Europe/Zurich'], ['Lausanne', 46.5197, 6.6323, 'Europe/Zurich'], ['Luzern', 47.0502, 8.3093, 'Europe/Zurich'],
  ['St. Gallen', 47.4245, 9.3767, 'Europe/Zurich'], ['Winterthur', 47.4988, 8.7237, 'Europe/Zurich'], ['Lugano', 46.0037, 8.9511, 'Europe/Zurich'],
  ['Prishtina', 42.6629, 21.1655, 'Europe/Belgrade'], ['Prizren', 42.2139, 20.7397, 'Europe/Belgrade'], ['Tirana', 41.3275, 19.8187, 'Europe/Tirane'],
  ['Shkodër', 42.0683, 19.5126, 'Europe/Tirane'], ['Skopje', 41.9981, 21.4254, 'Europe/Skopje'], ['Tetovo', 42.0069, 20.9715, 'Europe/Skopje'],
  ['Preševo', 42.3067, 21.6492, 'Europe/Belgrade'], ['Ulcinj', 41.9294, 19.2242, 'Europe/Podgorica'],
  ['Berlin', 52.52, 13.405, 'Europe/Berlin'], ['München', 48.1351, 11.582, 'Europe/Berlin'], ['Stuttgart', 48.7758, 9.1829, 'Europe/Berlin'],
  ['Wien', 48.2082, 16.3738, 'Europe/Vienna'], ['Istanbul', 41.0082, 28.9784, 'Europe/Istanbul'], ['London', 51.5074, -0.1278, 'Europe/London'],
  ['Mekka', 21.4225, 39.8262, 'Asia/Riyadh'], ['Medina', 24.4672, 39.6111, 'Asia/Riyadh']
];

// ---------- Zustand ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem('sakina.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  // Speicherfehler (voll, privater Modus) nicht verschlucken: einmal pro Sitzung melden
  set(k, v) { try { localStorage.setItem('sakina.' + k, JSON.stringify(v)); return true; } catch (e) { console.error(e); if (!store.warned) { store.warned = true; setTimeout(() => { try { alertNote(t('storage_error')); } catch {} }); } return false; } }
};
const browserLang = (navigator.language || 'de').slice(0, 2);
const clampRate = r => Math.min(2, Math.max(0.5, Math.round((+r || 1) * 10) / 10));
const S = {
  lang: store.get('lang', ['de', 'en', 'sq', 'ar'].includes(browserLang) ? browserLang : 'de'),
  transIds: store.get('transIds', [27, 89]),
  wbwInline: store.get('wbwInline', false),
  arSize: store.get('arSize', 30),
  reciter: store.get('reciter', null),
  favReciters: store.get('favReciters', []),     // ['rid-mid', ...]
  readReciter: store.get('readReciter', 7),      // quran.com Rezitation mit Wort-Zeitmarken
  readMode: store.get('readMode', 'full'),       // 'full' (mit Übersetzung) | 'mushaf' (nur Arabisch)
  clang: store.get('clang', null),               // Sprache der Inhalte (de|sq|en), null = wie App-Sprache
  trAll: store.get('trAll', false),              // alle gewählten Übersetzungen gleichzeitig zeigen
  translit: store.get('translit', 'qc') === 'off' ? 'off' : 'qc',
  live: store.get('live', true),
  follow: store.get('follow', true),
  rate: clampRate(store.get('rate', 1)),
  tts: store.get('tts', 'off'),                  // 'off' | 'after' | 'only'
  ttsId: store.get('ttsId', 27),
  voice: store.get('voice', 'human'),            // 'human' (Sprecher-Aufnahme, wo vorhanden) | 'device'
  lastRead: store.get('lastRead', null),
  bookmarks: store.get('bookmarks', []),
  prayer: store.get('prayer', { city: 'Zürich', lat: 47.3769, lng: 8.5417, tz: 'Europe/Zurich', method: 'mwl',
    fajr: 18, isha: 17, ishaMin: 0, asr: 'hanafi', highLat: 'angle', offsets: {} })
};
const save = k => store.set(k, S[k]);
// Eine gemeinsame «Sprache der Inhalte» für Koran-Übersetzung, Duas, Dhikr, Hadith, 99 Namen und Hörbuch.
const CLANGS = ['de', 'sq', 'en'];
const clang = () => CLANGS.includes(S.clang) ? S.clang : (CLANGS.includes(S.lang) ? S.lang : 'en');
function setClang(l) { if (!CLANGS.includes(l)) return; S.clang = l; save('clang'); }
// Welche Koran-Übersetzungen gezeigt werden: die gewählten Übersetzer der Inhaltssprache (oder alle gewählten).
function shownTrIds() {
  const sel = S.transIds.length ? S.transIds : [27];
  if (S.trAll) return sel;
  const l = clang(), mine = sel.filter(id => TR[id]?.lang === l);
  return mine.length ? mine : [TRANSLATIONS.find(x => x.lang === l).id];
}
const clangChips = (cur = clang()) => `<div class="chips clang" role="group" aria-label="${esc(t('content_lang'))}">${CLANGS.map(l =>
  `<button class="chip${l === cur ? ' on' : ''}" data-clang="${l}" lang="${l}">${esc(LANG_NAME[l])}</button>`).join('')}</div>`;
const t = k => { const L = I18N[S.lang] || I18N.de; return k in L ? L[k] : (k in I18N.en ? I18N.en[k] : k); };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stripTags = s => String(s ?? '').replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '');
const $ = id => document.getElementById(id);
// #view bleibt fest (Klick-Delegation). Jede Route zeichnet in ein eigenes, neues Kind-Element (VIEW-Seite):
// Verspätete Antworten einer verlassenen Route schreiben so nur noch in ein abgehängtes Element.
const viewRoot = $('view');
let view = viewRoot;
let GEN = 0, ROUTE_AC = null, DISPOSE = [];
const live = g => g === GEN;
const arNum = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

// ---------- Netzwerk mit kleinem Cache ----------
const memo = new Map();
const byId = (list, id) => list && list.find(c => c.id === +id);
// Vorschau-Modus: Daten aus preview-data.js statt aus dem Netz, Audio als stummer Platzhalter
const PV = window.PREVIEW;
function previewData(url) {
  if (url.includes('/chapters')) return PV.chapters((url.match(/language=(\w+)/) || [])[1]);
  if (url.includes('/suwar')) { if (PV.suwar) return PV.suwar; throw new Error('preview'); }
  if (url.includes('mp3quran')) return PV.reciters;
  const k = url.match(/by_key\/(\d+):(\d+)/);
  if (k && PV.verses[k[1]]) { const v = PV.verses[k[1]].verses.find(x => x.verse_key === k[1] + ':' + k[2]); if (v) return { verse: v }; }
  const m = url.match(/by_chapter\/(\d+)/);
  if (m && PV.verses[m[1]]) return PV.verses[m[1]];
  throw new Error('preview');
}
function silentWav(ms) { // stummes WAV als blob:-URL, damit Player und Hervorhebung in der Vorschau laufen
  const rate = 8000, n = Math.ceil(rate * ms / 1000), buf = new ArrayBuffer(44 + n * 2), d = new DataView(buf);
  const w = (o, s) => [...s].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
  d.setUint32(24, rate, true); d.setUint32(28, rate * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}
async function getJSON(url) {
  if (PV && /^https?:/.test(url)) return previewData(url);
  if (memo.has(url)) return memo.get(url);
  const p = fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch(async e => { // offline: aus den heruntergeladenen Daten
      const hit = 'caches' in window && await caches.match(url).catch(() => null);
      if (hit) return hit.json();
      throw e;
    });
  memo.set(url, p);
  p.catch(() => memo.delete(url));
  return p;
}

// ---------- Module (siehe SCHNITTSTELLE.md) ----------
const MODS = [];
const MROUTES = {};
let booted = false;
function mergeI18n(src) {
  for (const l of Object.keys(src || {})) if (I18N[l]) for (const [k, v] of Object.entries(src[l])) if (!(k in I18N[l])) I18N[l][k] = v;
}
const modById = id => MODS.find(m => m.id === id);
const allWidgets = () => MODS.flatMap(m => (m.widgets || []).map(w => ({ ...w, module: m.id })));
function makeCtx(mod, gen) {
  const pre = mod ? mod.id + '.' : '';
  const mine = gen == null ? null : view; // Seite dieser Route (bleibt nach Wegnavigation abgehängt)
  const act = () => gen == null || gen === GEN;
  return {
    get view() { return mine || view; },
    // Lebenszyklus (siehe SCHNITTSTELLE.md): isActive() nach jedem await prüfen; signal für fetch; onDispose für Aufräumen
    isActive: act,
    get signal() { return gen == null ? undefined : (act() ? ROUTE_AC.signal : AbortSignal.abort()); },
    onDispose: fn => { if (act() && gen != null) DISPOSE.push(fn); else if (gen != null) { try { fn(); } catch {} } },
    get lang() { return S.lang; },
    get clang() { return clang(); },
    setClang,
    clangChips,
    t, esc, getJSON, openSheet, closeSheet,
    setHeader: (...a) => { if (act()) setHeader(...a); },
    go: h => { if (act()) location.hash = String(h).replace(/^#/, ''); },
    store: { get: (k, d) => store.get(pre + k, d), set: (k, v) => store.set(pre + k, v) },
    playUrl: (u, title, sub) => playClip(u, title, sub),
    prayer: {
      get settings() { return S.prayer; },
      names: PR,
      today: () => prayerDay(0),
      tomorrow: () => prayerDay(1),
      compute: d => Prayer.compute(d instanceof Date ? Prayer.ymdIn(S.prayer.tz, d) : d, S.prayer.lat, S.prayer.lng, S.prayer)
    },
    location: () => Promise.resolve({ lat: +S.prayer.lat, lng: +S.prayer.lng, city: S.prayer.city, tz: S.prayer.tz }),
    quran: { verse: quranVerse, chapters, surahName: id => chapters().then(l => byId(l, id)) },
    widgets: allWidgets,
    has: id => !!modById(id),
    module: id => makeCtx(modById(id))
  };
}
window.Sakina = {
  version: 2,
  register(m) {
    if (!m || !/^[a-z][a-z-]*$/.test(m.id || '') || modById(m.id)) return;
    MODS.push(m);
    mergeI18n(m.i18n);
    for (const [r, fn] of Object.entries(m.routes || {})) MROUTES[r] = { fn, mod: m };
    if (booted) { applyLang(); route(); }
  },
  icon: (name, cls) => (ICON[name] || '').replace('<svg ', `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true" `),
  get modules() { return MODS.map(m => m.id); },
  get widgets() { return allWidgets(); },
  ctx: id => makeCtx(modById(id))
};

// ---------- Icons ----------
const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON = {
  start: sv('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  read: sv('<path d="M2 5c3-1 7-1 10 1 3-2 7-2 10-1v14c-3-1-7-1-10 1-3-2-7-2-10-1z"/><path d="M12 6v14"/>'),
  listen: sv('<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="2" y="14" width="5" height="7" rx="2"/><rect x="17" y="14" width="5" height="7" rx="2"/>'),
  duas: sv('<path d="M7 21c-2-3-3-6-3-10 0-2 1-3 2-3s2 1 2 3v3"/><path d="M17 21c2-3 3-6 3-10 0-2-1-3-2-3s-2 1-2 3v3"/><path d="M12 3v4M10 5h4"/>'),
  prayer: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  download: sv('<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>'),
  more: sv('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),
  play: sv('<path d="M7 4v16l13-8z" fill="currentColor"/>'),
  pause: sv('<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/>'),
  stop: sv('<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>'),
  prev: sv('<path d="M6 5v14"/><path d="M19 5 9 12l10 7z" fill="currentColor"/>'),
  next: sv('<path d="M18 5v14"/><path d="M5 5l10 7-10 7z" fill="currentColor"/>'),
  close: sv('<path d="M6 6l12 12M18 6 6 18"/>'),
  star: sv('<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>'),
  starOn: sv('<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" fill="currentColor"/>'),
  check: sv('<path d="m5 12 5 5 9-10"/>'),
  trash: sv('<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/>'),
  speaker: sv('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'),
  plus: sv('<path d="M12 5v14M5 12h14"/>'),
  pin: sv('<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
  note: sv('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
  edit: sv('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>'),
  up: sv('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  down: sv('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  compass: sv('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'),
  moon: sv('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  dot: sv('<circle cx="12" cy="12" r="4" fill="currentColor"/>'),
  repeat: sv('<path d="M4 11V9a3 3 0 0 1 3-3h12"/><path d="m16 3 3 3-3 3"/><path d="M20 13v2a3 3 0 0 1-3 3H5"/><path d="m8 21-3-3 3-3"/>'),
  link: sv('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  slower: sv('<path d="M5 12h14"/>'),
  faster: sv('<path d="M12 5v14M5 12h14"/>'),
  turnL: sv('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  turnR: sv('<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>'),
  arrow: sv('<path d="M12 3 5 20l7-4 7 4z" fill="currentColor"/>'),
  settings: sv('<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/>')
};
const IC = (n, cls) => window.Sakina.icon(n, cls);
const setPP = on => { $('pPlay').innerHTML = IC(on ? 'pause' : 'play'); };
const TABS = ['start', 'read', 'listen', 'prayer', 'more'];

function applyLang() {
  const L = I18N[S.lang];
  document.documentElement.lang = S.lang;
  document.documentElement.dir = L.dir;
  document.documentElement.style.setProperty('--ar-size', S.arSize + 'px');
  $('tabs').innerHTML = TABS.map(k => `<a href="#${k}" data-tab="${k}">${ICON[k]}<span>${esc(t('tab_' + k))}</span></a>`).join('');
  $('backBtn').textContent = '‹';
  $('backBtn').setAttribute('aria-label', t('back'));
  $('setBtn').innerHTML = ICON.settings;
  $('setBtn').setAttribute('aria-label', t('tab_settings'));
  [['pPlay', 'play'], ['pPrev', 'prev'], ['pNext', 'next'], ['pRate', 'speed'], ['pClose', 'close'], ['sheetClose', 'close'], ['pSeek', 'position']]
    .forEach(([id, k]) => $(id).setAttribute('aria-label', t(k)));
  [['pPrev', 'prev'], ['pNext', 'next'], ['pClose', 'close'], ['sheetClose', 'close']].forEach(([id, n]) => { $(id).innerHTML = IC(n); });
  if (!$('pPlay').querySelector('svg')) setPP(false);
}

function tabOf(name) {
  if (['start', 'home'].includes(name) || name.startsWith('start-')) return 'start';
  if (name === 'surah' || name === 'read') return 'read';
  if (name === 'listen' || name === 'reciter' || name === 'hoerbuch') return 'listen';
  if (name === 'prayer') return 'prayer';
  return 'more';
}
function setHeader(title, back) {
  $('title').textContent = title;
  $('backBtn').hidden = !back;
  $('backBtn').onclick = back ? () => { location.hash = back; } : null;
  const tab = tabOf((location.hash.slice(1) || 'start').split('-')[0]);
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
}
const loading = () => { view.innerHTML = `<p class="muted">${esc(t('loading'))}</p>`; };
const failed = (retry, g) => {
  if (g != null && !live(g)) return;
  view.innerHTML = `<p class="err">${esc(t('error'))}</p><button class="btn" id="retry">${esc(t('retry'))}</button>`;
  $('retry').onclick = retry;
};

// ---------- Suren ----------
// Grunddaten (Arabisch, Umschrift, Versanzahl) von Quran.com. Übersetzte Surennamen nur aus belegten Quellen:
// EN von Quran.com, DE aus der deutschen Surenliste von mp3quran.net. Für SQ gibt es keine belegte Liste, daher keine Übersetzung.
let chaptersBase = null;
const surahNames = {};
async function chapters() {
  if (!chaptersBase) chaptersBase = getJSON(`${QURAN}/chapters?language=en`).then(d => d.chapters).catch(e => { chaptersBase = null; throw e; });
  const list = await chaptersBase;
  await surahNamesFor(S.lang);
  return list;
}
async function surahNamesFor(lang) {
  if (lang !== 'de' || surahNames.de) return;
  try {
    const d = await getJSON(`${MP3Q}/suwar?language=de`);
    surahNames.de = Object.fromEntries(d.suwar.map(s => { const p = String(s.name).trim().split(' - '); return [s.id, p.length > 1 ? p.slice(1).join(' - ').trim() : '']; }));
  } catch { surahNames.de = {}; }
}
function trName(c) {
  if (!c) return '';
  if (S.lang === 'en') return c.translated_name?.name || '';
  if (S.lang === 'de') return surahNames.de?.[c.id] || '';
  return '';
}
async function surahTitle(s) { try { return byId(await chapters(), s).name_simple; } catch { return t('surah') + ' ' + s; } }

function surahRow(c, href = `#surah-${c.id}`, extra = '') {
  const tn = trName(c);
  return `<li><a class="srow" href="${href}">
    <span class="snum"><b>${c.id}</b></span>
    <span class="main"><span class="t">${esc(c.name_simple)}</span>${tn ? `<span class="s">${esc(tn)}</span>` : ''}
      <span class="m">${c.verses_count} ${esc(t('verses'))} · ${esc(t(c.revelation_place === 'makkah' ? 'makki' : 'madani'))}${extra}</span></span>
    <span class="sar" lang="ar">${esc(c.name_arabic)}</span></a></li>`;
}

async function viewRead() {
  setHeader(t('tab_read'));
  loading();
  const g = GEN;
  let list;
  try { list = await chapters(); } catch { return failed(viewRead, g); }
  if (!live(g)) return;
  const lr = S.lastRead && byId(list, S.lastRead.s);
  view.innerHTML = `
    ${lr ? `<a class="hero cont" href="#surah-${lr.id}-${S.lastRead.v}">
      <span>${esc(t('last_read'))}</span><span class="big">${esc(lr.name_simple)}</span>
      <span>${esc(t('aya'))} ${S.lastRead.v} · ${esc(t('continue'))} ›</span><span class="hero-ar" lang="ar">${esc(lr.name_arabic)}</span></a>` : ''}
    ${S.bookmarks.length ? `<h2>${esc(t('bookmarks'))}</h2><div class="chips">${S.bookmarks.map(k => {
      const [s, v] = k.split(':'); return `<a class="chip" href="#surah-${s}-${v}">${IC('starOn')} ${esc(byId(list, s)?.name_simple || '')} ${esc(k)}</a>`; }).join('')}</div>` : ''}
    <input class="search" id="q" type="search" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}">
    <ul class="slist" id="sl"></ul>`;
  const draw = q => {
    q = q.trim().toLowerCase();
    $('sl').innerHTML = list.filter(c => !q || String(c.id) === q || c.name_simple.toLowerCase().includes(q) ||
        c.name_arabic.includes(q) || trName(c).toLowerCase().includes(q)).map(c => surahRow(c)).join('');
  };
  draw('');
  $('q').oninput = e => draw(e.target.value);
}

const READ_RECITERS = { 7: 'Mishari Rashid al-Afasy', 2: 'Abdul Basit Abdus-Samad (Murattal)', 1: 'Abdul Basit Abdus-Samad (Mujawwad)',
  3: 'Abdur-Rahman as-Sudais', 4: 'Abu Bakr al-Shatri', 5: 'Hani ar-Rifai', 6: 'Mahmoud Khalil al-Husary',
  12: 'Mahmoud Khalil al-Husary (Muallim)', 9: 'Muhammad Siddiq al-Minshawi (Murattal)', 8: 'Muhammad Siddiq al-Minshawi (Mujawwad)',
  10: 'Saud ash-Shuraim', 11: 'Muhammad al-Tablawi' };
// Immer dieselbe Adresse mit allen belegten Übersetzungen: so passt der Offline-Speicher zu jeder Auswahl.
const ALL_TR = TRANSLATIONS.map(x => x.id).sort((a, b) => a - b).join(',');
const versesUrl = (n, page) => `${QURAN}/verses/by_chapter/${n}?words=true&word_fields=text_uthmani&translations=${ALL_TR}` +
  `&translation_fields=resource_id&language=en&per_page=50&page=${page}`;
const wordData = new Map();
let readerLoadMore = null, readerSurah = 0;

async function viewSurah(n, focusVerse) {
  n = Math.min(114, Math.max(1, n | 0));
  loading();
  const g = GEN;
  let ch;
  try { ch = byId(await chapters(), n); if (!ch) throw 0; } catch { return failed(() => viewSurah(n, focusVerse), g); }
  if (!live(g)) return;
  setHeader(`${n}. ${ch.name_simple}`, 'read');
  const transIds = S.transIds.length ? S.transIds : [27];
  const tn = trName(ch);
  const mushaf = S.readMode === 'mushaf';
  view.innerHTML = `
    <div class="surah-head">
      <div class="sh-ar" lang="ar">سُورَةُ ${esc(ch.name_arabic)}</div>
      <div class="sh-t">${esc(ch.name_simple)}${tn ? ` · <span class="muted">${esc(tn)}</span>` : ''}</div>
      <div class="muted sh-m">${ch.verses_count} ${esc(t('verses'))} · ${esc(t(ch.revelation_place === 'makkah' ? 'makki' : 'madani'))}</div>
      <div class="sh-actions"><button class="btn" id="playS">${IC('play')} ${esc(t('play_surah'))}</button>
        <button class="btn ghost" id="playHB">${IC('speaker')} ${esc(t('hb_title'))} · ${esc(clang().toUpperCase())}</button>
        <div class="seg" role="group"><button class="${mushaf ? '' : 'on'}" data-mode="full">${esc(t('read_full'))}</button><button class="${mushaf ? 'on' : ''}" data-mode="mushaf">${esc(t('read_mushaf'))}</button></div></div>
      <a class="muted sh-r" href="#settings">${esc(t('reciter'))}: ${esc(READ_RECITERS[S.readReciter] || '')}</a>
      ${mushaf ? '' : clangChips()}</div>
    ${n !== 1 && n !== 9 ? '<div class="bismillah" lang="ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>' : ''}
    <div id="verses" class="${mushaf ? 'mushaf' : ''}" ${mushaf ? 'lang="ar" dir="rtl"' : ''}></div><div id="more" class="muted" style="text-align:center;padding:16px">${esc(t('loading'))}</div>`;
  $('playS').onclick = () => {
    if (current?.s === n && (current.mode === 'read' || (current.mode === 'tts' && !current.id)) && (speaking || !audio.paused)) return togglePlay();
    if (current?.mode === 'book' || current?.id) { audio.pause(); stopSpeech(); current = null; }
    playVerse(n + ':1');
  };
  $('playHB').onclick = () => {
    if (current?.s === n && (current.mode === 'book' || (current.mode === 'tts' && current.id))) return togglePlay();
    const a = S.lastRead?.s === n ? S.lastRead.v : 1;
    startHoerbuch(n, a);
  };
  view.querySelectorAll('.surah-head [data-clang]').forEach(b => b.onclick = () => {
    setClang(b.dataset.clang); viewSurah(n, current?.s === n ? current.a : (S.lastRead?.s === n ? S.lastRead.v : null));
  });
  view.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
    S.readMode = b.dataset.mode; save('readMode');
    viewSurah(n, current?.s === n ? current.a : (S.lastRead?.s === n ? S.lastRead.v : null));
  });
  readerLoadMore = loadPage; readerSurah = n;

  let page = 1, done = false, busy = null;
  const box = $('verses');
  function loadPage() {
    if (busy) return busy;
    if (done) return Promise.resolve();
    busy = (async () => {
      const url = versesUrl(n, page);
      let data;
      try { data = await getJSON(url); } catch {
        if (live(g) && $('more')) { $('more').innerHTML = `<button class="btn ghost" id="mr">${esc(t('retry'))}</button>`; $('mr').onclick = () => loadPage(); }
        return false; // Fehler: Aufrufer bricht ab (kein endloses Nachladen)
      }
      if (readerSurah !== n || !box.isConnected || !live(g)) return false;
      box.insertAdjacentHTML('beforeend', data.verses.map(mushaf ? renderVerseMushaf : renderVerse).join(''));
      data.verses.forEach(v => wordData.set(v.verse_key, v));
      page++;
      done = !data.pagination?.next_page;
      $('more').textContent = done ? '' : t('loading');
      markVerse(false);
      return true;
    })().finally(() => { busy = null; });
    return busy;
  }
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) loadPage(); }, { rootMargin: '600px' });
  io.observe($('more'));
  DISPOSE.push(() => io.disconnect());
  const ok = await loadPage();
  if (!live(g)) return;
  if (focusVerse && ok !== false) {
    let el, tries = 0;
    // höchstens so viele Seiten wie die Sure hat; bei Fehler sofort aufhören (Retry-Knopf bleibt sichtbar)
    while (!(el = $(`v${n}-${focusVerse}`)) && !done && readerSurah === n && live(g) && tries++ < 8) { if (await loadPage() === false) break; }
    if (el && live(g)) { el.classList.add('hl'); el.scrollIntoView({ block: 'center' }); }
    else if (live(g) && done && focusVerse > ch.verses_count && $('more')) $('more').textContent = t('verse_not_found').replace('{n}', ch.verses_count);
  }
  if (!live(g)) return;
  S.lastRead = { s: n, v: focusVerse || (S.lastRead?.s === n ? S.lastRead.v : 1) }; save('lastRead');
}

function translitLine(v) {
  if (S.translit === 'off') return '';
  const line = v.words.filter(w => w.char_type_name === 'word').map(w => w.transliteration?.text || '').join(' ');
  return `<p class="translit" dir="ltr" lang="en">${esc(line)}</p>`;
}
const wordBtn = (v, w, i) => w.char_type_name === 'end'
  ? `<span class="w end"><span>${esc(w.text_uthmani)}</span></span>`
  : `<button class="w" data-k="${esc(v.verse_key)}" data-i="${i}" data-p="${w.position}">${esc(w.text_uthmani)}${S.wbwInline ? `<small>${esc(w.translation?.text)}</small>` : ''}</button>`;
function renderVerse(v) {
  const [s, a] = v.verse_key.split(':');
  const words = v.words.map((w, i) => wordBtn(v, w, i)).join('');
  const ids = shownTrIds();
  const shown = (v.translations || []).filter(tr => ids.includes(tr.resource_id))
    .sort((x, y) => ids.indexOf(x.resource_id) - ids.indexOf(y.resource_id));
  const showLab = new Set(shown.map(x => TR[x.resource_id]?.lang)).size > 1;
  const trs = shown.map(tr => `<p class="tr" dir="ltr" lang="${TR[tr.resource_id]?.lang || ''}" data-id="${tr.resource_id}">${showLab ? `<span class="lab">${esc((TR[tr.resource_id]?.lang || '').toUpperCase())}</span>` : ''}<span class="tx">${esc(stripTags(tr.text))}</span></p>`).join('');
  const bm = S.bookmarks.includes(v.verse_key);
  return `<article class="verse" id="v${s}-${a}">
    <div class="vbar"><span class="vno">${a}</span>
      <button class="icon-btn" data-play="${esc(v.verse_key)}" aria-label="${esc(t('play'))}">${IC('play')}</button><span class="spacer"></span>
      <button class="icon-btn ${bm ? 'on' : ''}" data-bm="${esc(v.verse_key)}" aria-label="${esc(t('bookmark'))}">${IC(bm ? 'starOn' : 'star')}</button></div>
    <div class="arabic" lang="ar">${words}</div>${translitLine(v)}${trs}</article>`;
}
function renderVerseMushaf(v) {
  const [s, a] = v.verse_key.split(':');
  return `<span class="mv" id="v${s}-${a}">${v.words.map((w, i) => wordBtn(v, w, i)).join('')}</span> `;
}

viewRoot.addEventListener('click', e => {
  const pv = e.target.closest('[data-play]');
  if (pv) return playVerse(pv.dataset.play);
  const w = e.target.closest('.w[data-k]');
  if (w) return openWord(w.dataset.k, +w.dataset.i, w);
  const b = e.target.closest('[data-bm]');
  if (b) {
    const k = b.dataset.bm, i = S.bookmarks.indexOf(k);
    if (i >= 0) S.bookmarks.splice(i, 1); else S.bookmarks.push(k);
    save('bookmarks'); b.classList.toggle('on', i < 0); b.innerHTML = IC(i < 0 ? 'starOn' : 'star');
    const [s, v] = k.split(':'); S.lastRead = { s: +s, v: +v }; save('lastRead');
  }
});

function openWord(key, i, el) {
  const v = wordData.get(key); if (!v) return;
  const w = v.words[i];
  document.querySelectorAll('.w.on').forEach(x => x.classList.remove('on'));
  el.classList.add('on');
  const [s, a] = key.split(':'); S.lastRead = { s: +s, v: +a }; save('lastRead');
  const missing = t('wbw_missing');
  const trs = (v.translations || []).filter(tr => shownTrIds().includes(tr.resource_id)).map(tr => `<p class="tr" dir="ltr"><span class="lab">${esc((TR[tr.resource_id]?.lang || '').toUpperCase())}</span>${esc(stripTags(tr.text))}</p>`).join('');
  openSheet(`
    <div class="big-ar" lang="ar">${esc(w.text_uthmani)}</div>
    <dl class="kv"><dt>${esc(t('transliteration'))}</dt><dd dir="ltr">${esc(w.transliteration?.text || '–')}</dd>
      <dt>${esc(t('meaning'))} (EN)</dt><dd dir="ltr">${esc(w.translation?.text || '–')}</dd></dl>
    ${missing ? `<p class="note">${esc(missing)}</p>` : ''}
    <p class="sheet-actions">${w.audio_url ? `<button class="btn" id="pw">${IC('play')} ${esc(t('play_word'))}</button>` : ''}
      <button class="btn ghost" id="pfrom">${IC('play')} ${esc(t('play_from_here'))}</button></p>
    <h2>${esc(t('verse_translation'))} ${esc(key)}</h2>${trs || '<p class="muted">–</p>'}`);
  if (w.audio_url) $('pw').onclick = () => {
    const au = $('wordAudio'); let k = 0;
    au.onerror = () => { if (++k < WORD_AUDIO.length) { au.src = WORD_AUDIO[k] + w.audio_url; au.play().catch(() => {}); } };
    au.src = WORD_AUDIO[0] + w.audio_url; au.play().catch(() => {});
  };
  $('pfrom').onclick = () => { closeSheet(); playVerse(key); };
}
function openSheet(html) { $('sheetBody').innerHTML = html; $('sheet').hidden = false; $('sheetClose').focus(); }
function closeSheet() { $('sheet').hidden = true; document.querySelectorAll('.w.on').forEach(x => x.classList.remove('on')); }
$('sheetClose').onclick = closeSheet;
$('sheet').onclick = e => { if (e.target.id === 'sheet') closeSheet(); };
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

// ---------- Rezitatoren (mp3quran.net) mit Kategorien und Favoriten ----------
// Kategorien richten sich nach den Angaben von mp3quran.net (Art der Aufnahme, Lesart) und nach dem Kurznamen im Datei-Pfad.
const CAT_RULES = {
  mecca: /sudais|shuraim|shuraym|muaiqly|meaqly|baleela|balilah|yasser-d|juhan|saleh-taleb|ali-jaber|kalbani|khayyat|subayil|ghazzawi/,
  medina: /huthai|hudhai|hothaif|budair|bdair|mohsin-qasim|muhsin-qasim|ahmad-humaid|mohanna|muhanna|muhammad-ayyub|akhdar|thubait|hussain-sheikh|buayjan|bouayjan/,
  egypt: /basit|minshawi|husary|hussary|mustafa-ismail|mahmoud-banna|tablawi|jibreel|shahat|naina|tarouti|shuaisha|bahtimi|refaat|rifaat/
};
const CATS = ['fav', 'all', 'mecca', 'medina', 'egypt', 'mujawwad', 'muallim', 'riwayat'];
const recKey = r => r.rid + '-' + r.mid;
function recCats(r) {
  const c = new Set(['all']);
  for (const k of ['mecca', 'medina', 'egypt']) if (CAT_RULES[k].test(r.slug)) c.add(k);
  if (r.type === 12 || /mojaw|mujaw|مجود/i.test(r.moshaf)) c.add('mujawwad');
  if (r.type === 13 || /mo'?lim|mu'?allim|معلم/i.test(r.moshaf)) c.add('muallim');
  if (r.rewaya && r.rewaya !== 1) c.add('riwayat');
  if (S.favReciters.includes(recKey(r))) c.add('fav');
  return c;
}
const recitersCache = {};
async function reciters() {
  const l = MP3Q_LANG[S.lang];
  if (!recitersCache[l]) {
    const d = await getJSON(`${MP3Q}/reciters?language=${l}`);
    recitersCache[l] = d.reciters.flatMap(r => (r.moshaf || []).map(m => ({
      rid: r.id, mid: m.id, name: r.name, moshaf: m.name, server: m.server, type: m.moshaf_type, rewaya: m.rewaya_id,
      slug: (String(m.server || '').match(/audio\/([^/]+)/) || [, ''])[1].toLowerCase(),
      list: String(m.surah_list || '').split(',').map(Number).filter(Boolean)
    }))).sort((a, b) => a.name.localeCompare(b.name));
  }
  return recitersCache[l];
}

let listenCat = null, ownUrl = null;
async function viewListen() {
  setHeader(t('reciters'));
  loading();
  const g = GEN;
  // Eigene Aufnahmen sind lokal: auch ohne Netz/Rezitatorliste anzeigen (C02)
  const own = await ownRecordings.list().catch(() => []);
  let all;
  try { all = await reciters(); } catch { all = null; }
  if (!live(g)) return;
  if (!all && !own.length) return failed(viewListen, g);
  all = all || [];
  const people = new Set(all.map(r => r.rid)).size;
  if (!listenCat) listenCat = S.favReciters.length ? 'fav' : 'all';
  view.innerHTML = `
    <a class="row hb-link" href="#hoerbuch"><span class="num">${ICON.speaker}</span><span class="main"><span class="t">${esc(t('hb_title'))}</span>
      <span class="s">${esc(t('hb_sub'))}</span></span>›</a>
    <div class="hero"><span class="big">${people}</span><span>${esc(t('reciters'))} · ${all.length} ${esc(t('recordings'))}</span></div>
    ${S.reciter ? `<a class="row sel" href="#reciter"><span class="main"><span class="s">${esc(t('current_reciter'))}</span><span class="t">${esc(S.reciter.name)}</span></span>›</a>` : ''}
    <div class="chips" id="cats">${CATS.map(k => `<button class="chip ${k === listenCat ? 'on' : ''}" data-cat="${k}">${k === 'fav' ? IC('starOn') + ' ' : ''}${esc(t('cat_' + k))}</button>`).join('')}</div>
    <input class="search" id="q" type="search" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}">
    <ul class="list" id="rl"></ul>
    <h2>${esc(t('own_recordings'))}</h2>
    <p class="muted">${esc(t('own_hint'))}</p>
    <label class="btn ghost" style="cursor:pointer">${IC('plus')} MP3 <input id="ownFiles" type="file" accept="audio/*" multiple hidden></label>
    <ul class="list" id="ol" style="margin-top:10px">${own.map(o => `<li class="rrow"><button class="row" data-own="${o.id}"><span class="num">${o.surah || IC('note')}</span>
      <span class="main"><span class="t">${esc(o.name)}</span></span></button>
      <button class="icon-btn" data-owndel="${o.id}" aria-label="${esc(t('dl_delete'))}: ${esc(o.name)}">${IC('trash')}</button></li>`).join('')}</ul>`;
  const draw = () => {
    const q = $('q').value.trim().toLowerCase();
    const found = all.filter(r => (q || recCats(r).has(listenCat)) && (!q || r.name.toLowerCase().includes(q) || r.moshaf.toLowerCase().includes(q)));
    const hits = found.slice(0, 400);
    $('rl').innerHTML = (hits.length ? hits.map(r => {
      const sel = S.reciter && S.reciter.mid === r.mid && S.reciter.rid === r.rid, fav = S.favReciters.includes(recKey(r));
      return `<li class="rrow"><button class="row ${sel ? 'sel' : ''}" data-r="${r.rid}" data-m="${r.mid}"><span class="main"><span class="t">${esc(r.name)}</span>
        <span class="s">${esc(r.moshaf)} · ${r.list.length}/114</span></span>${sel ? IC('check') : ''}</button>
        <button class="star ${fav ? 'on' : ''}" data-fav="${recKey(r)}" aria-label="${esc(t('cat_fav'))}" aria-pressed="${fav}">${IC(fav ? 'starOn' : 'star')}</button></li>`;
    }).join('') : `<li class="muted">${esc(t(listenCat === 'fav' ? 'fav_empty' : 'no_results'))}</li>`)
      + (found.length > hits.length ? `<li class="muted">${esc(t('more_results').replace('{n}', found.length - hits.length))}</li>` : '');
  };
  draw();
  $('q').oninput = draw;
  $('cats').onclick = e => { const b = e.target.closest('[data-cat]'); if (!b) return; listenCat = b.dataset.cat;
    $('cats').querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); draw(); };
  $('rl').onclick = e => {
    const f = e.target.closest('[data-fav]');
    if (f) { const k = f.dataset.fav, i = S.favReciters.indexOf(k); if (i >= 0) S.favReciters.splice(i, 1); else S.favReciters.push(k); save('favReciters'); return draw(); }
    const b = e.target.closest('[data-r]'); if (!b) return;
    S.reciter = all.find(x => x.rid == b.dataset.r && x.mid == b.dataset.m); save('reciter');
    location.hash = 'reciter';
  };
  $('ownFiles').onchange = async e => {
    let r; try { r = await ownRecordings.add([...e.target.files]); } catch { return alertNote(t('storage_error')); }
    if (!live(g)) return;
    viewListen();
    if (r.rejected) alertNote(t('own_rejected').replace('{n}', r.rejected));
  };
  $('ol').onclick = async e => {
    const d = e.target.closest('[data-owndel]');
    if (d) { // Löschen nur nach Bestätigung
      openSheet(`<p>${esc(t('own_delete_q'))}</p><p class="sheet-actions"><button class="btn" id="ownDelYes">${esc(t('dl_delete'))}</button> <button class="btn ghost" id="ownDelNo">${esc(t('cancel'))}</button></p>`);
      $('ownDelNo').onclick = closeSheet;
      $('ownDelYes').onclick = async () => { closeSheet(); try { await ownRecordings.remove(+d.dataset.owndel); } catch { return alertNote(t('storage_error')); } if (live(g)) viewListen(); };
      return;
    }
    const b = e.target.closest('[data-own]'); if (!b) return;
    const o = await ownRecordings.get(+b.dataset.own).catch(() => null);
    if (!o?.blob) return alertNote(t('storage_error'));
    if (ownUrl) URL.revokeObjectURL(ownUrl);
    ownUrl = URL.createObjectURL(o.blob);
    playClip(ownUrl, o.name, t('own_recordings'));
  };
}

async function viewReciter() {
  const r = S.reciter;
  if (!r) { location.hash = 'listen'; return; }
  setHeader(r.name, 'listen');
  const g0 = GEN;
  let list;
  try { list = await chapters(); } catch { return failed(viewReciter, g0); }
  const have = PV ? new Set() : await audioKeys();
  if (!live(g0)) return;
  const url = n => r.server + pad(n) + '.mp3';
  const nHave = r.list.filter(n => have.has(url(n))).length;
  const g = 'rec:' + recKey(r);
  view.innerHTML = `<p class="muted">${esc(r.moshaf)}</p>
    <div class="dl-sum"><span>${esc(t('dl_saved_n').replace('{n}', nHave).replace('{m}', r.list.length))}</span>
      ${nHave < r.list.length ? `<button class="btn ghost" id="dlAll">${IC('download')} ${esc(t('dl_save_all'))} (${esc(t('dl_est'))} ${fmtSize(refSize(r.list.filter(n => !have.has(url(n)))))})</button>` : ''}
      ${nHave ? `<button class="icon-btn" id="dlDel" aria-label="${esc(t('dl_delete'))}">${IC('trash')}</button>` : ''}</div>
    <input class="search" id="q" type="search" placeholder="${esc(t('search'))}"><ul class="slist" id="sl"></ul>`;
  const draw = q => {
    q = q.trim().toLowerCase();
    $('sl').innerHTML = list.filter(c => !q || String(c.id) === q || c.name_simple.toLowerCase().includes(q) || trName(c).toLowerCase().includes(q))
      .map(c => r.list.includes(c.id)
        ? `<li class="rrow">${surahRow(c, `#reciter`, have.has(url(c.id)) ? ' · offline' : '').replace(/^<li>|<\/li>$/g, '').replace('<a class="srow" href="#reciter"', `<a class="srow" href="#reciter" data-s="${c.id}"`)}
           ${have.has(url(c.id)) ? '' : `<button class="star" data-dls="${c.id}" aria-label="${esc(t('dl_title'))}">${IC('download')}</button>`}</li>`
        : surahRow(c, '#reciter', ` · ${esc(t('not_available'))}`).replace('<a class="srow"', '<a class="srow off" aria-disabled="true"')).join('');
  };
  draw('');
  $('q').oninput = e => draw(e.target.value);
  $('sl').onclick = e => {
    const d = e.target.closest('[data-dls]');
    if (d) { d.disabled = true; d.textContent = '…'; return runDownload([`recs:${recKey(r)}:${d.dataset.dls}`]); }
    const b = e.target.closest('[data-s]'); e.preventDefault(); if (b) playSurah(+b.dataset.s);
  };
  $('dlAll') && ($('dlAll').onclick = () => runDownload([g]));
  $('dlDel') && ($('dlDel').onclick = async () => { await dlDelete(g); viewReciter(); });
}

// ---------- Player ----------
// Lesemodus: eine durchgehende Surendatei (Quran.com, chapter_recitations) mit Zeitmarken pro Vers und Wort.
// Dadurch gibt es keine Pause zwischen den Versen; Hervorhebung folgt der Abspielposition, auch bei anderem Tempo.
const audio = $('audio');
let current = null; // {mode:'read'|'tts'|'surah'|'clip', s, a, ...}
audio.playbackRate = S.rate;
if ('preservesPitch' in audio) audio.preservesPitch = true;

const timelines = new Map();
function chapterTimeline(s) {
  const k = S.readReciter + ':' + s;
  if (!timelines.has(k)) timelines.set(k, (async () => {
    if (PV) return previewTimeline(s);
    const f = (await getJSON(`${QURAN}/chapter_recitations/${S.readReciter}/${s}?segments=true`)).audio_file;
    return { url: f.audio_url, ts: f.timestamps.map(x => ({ a: +x.verse_key.split(':')[1], from: x.timestamp_from, to: x.timestamp_to,
      segs: (x.segments || []).filter(g => g.length >= 3).map(g => [g[g.length - 3], g[g.length - 2], g[g.length - 1]]) })) };
  })().catch(e => { timelines.delete(k); throw e; }));
  return timelines.get(k);
}
function previewTimeline(s) {
  let off = 0;
  const ts = PV.verses[s].verses.map(v => {
    const segs = (v.audio?.segments || []).map(g => [g[g.length - 3], g[g.length - 2] + off, g[g.length - 1] + off]);
    const dur = (v.audio?.segments?.at(-1)?.at(-1) || 3000) + 300;
    const x = { a: +v.verse_key.split(':')[1], from: off, to: off + dur, segs };
    off += dur; return x;
  });
  return { url: silentWav(off + 200), ts };
}
function seekMs(ms) {
  const go = () => { try { audio.currentTime = ms / 1000; } catch {} };
  if (audio.readyState >= 1) go(); else audio.addEventListener('loadedmetadata', go, { once: true });
}

async function playVerse(key) {
  const [s, a] = key.split(':').map(Number);
  if (current?.mode === 'book' && current.s === s) return bookSeek(a);
  if (current?.mode === 'tts' && current.id && current.s === s) { stopSpeech(); current.a = a; return ttsStep(); }
  stopSpeech();
  const name = await surahTitle(s);
  if (S.tts === 'only' && human(S.ttsId)?.kind === 'surah') return playBook(s, a);
  if (S.tts === 'only') {
    audio.pause();
    current = { mode: 'tts', s, a, name };
    showPlayer(`${name} · ${t('aya')} ${a}`, t('tts_title'));
    markVerse();
    return ttsStep();
  }
  let tl;
  try { tl = await chapterTimeline(s); } catch { return alertNote(t('error')); }
  const idx = tl.ts.findIndex(x => x.a === a);
  if (idx < 0) return;
  const same = current?.mode === 'read' && current.tl === tl;
  current = { mode: 'read', s, a, idx, tl, name };
  if (!same) {
    audio.src = tl.url;
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: name, artist: READ_RECITERS[S.readReciter] || '', album: 'Sakina' });
  }
  showPlayer(`${name} · ${t('aya')} ${a}`, READ_RECITERS[S.readReciter] || '');
  seekMs(tl.ts[idx].from);
  audio.play().catch(() => {});
  markVerse();
}

function setVerse(i) {
  const c = current;
  c.idx = i; c.a = c.tl.ts[i].a;
  $('pTitle').textContent = `${c.name} · ${t('aya')} ${c.a}`;
  S.lastRead = { s: c.s, v: c.a }; save('lastRead');
  markVerse();
}
function markVerse(scroll = true) {
  document.querySelectorAll('.verse.playing,.mv.playing').forEach(x => x.classList.remove('playing'));
  document.querySelectorAll('.w.live').forEach(x => x.classList.remove('live'));
  lastWord = null;
  updateLive();
  if (!current || !current.a || !['read', 'tts', 'book'].includes(current.mode)) return;
  const el = $(`v${current.s}-${current.a}`);
  if (!el) { if (readerSurah === current.s && readerLoadMore && $('verses')) readerLoadMore().then(() => $(`v${current.s}-${current.a}`) && markVerse(scroll)); return; }
  el.classList.add('playing');
  if (scroll && S.follow) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
let liveRaf = 0, lastWord = null;
function liveLoop() {
  cancelAnimationFrame(liveRaf);
  const c = current;
  if (audio.paused || !c) return;
  if (c.mode === 'book') {
    if (c.times) {
      const sec = audio.currentTime; let a = 1;
      for (let i = 0; i < c.times.length; i++) if (c.times[i] <= sec) a = i + 1; else break;
      if (sec < c.times[0]) a = 0; // Einleitung (Surenname, Basmala)
      if (a !== c.a) { c.a = a; if (a) { S.lastRead = { s: c.s, v: a }; save('lastRead'); } $('pTitle').textContent = a ? `${c.name} · ${t('aya')} ${a}` : c.name; markVerse(); }
    }
    liveRaf = requestAnimationFrame(liveLoop); return;
  }
  if (c.mode !== 'read') return;
  const ms = audio.currentTime * 1000, ts = c.tl.ts;
  let i = c.idx;
  if (!(ms >= ts[i].from && ms < ts[i].to)) { const j = ts.findIndex(x => ms >= x.from && ms < x.to); if (j >= 0) i = j; }
  if (i !== c.idx) {
    if (S.tts === 'after' && i === c.idx + 1) { // erst die belegte Übersetzung des fertigen Verses vorlesen
      audio.pause();
      const prev = `${c.s}:${c.a}`;
      return speakKey(prev, () => { if (current !== c) return; setVerse(i); seekMs(ts[i].from); audio.play().catch(() => {}); });
    }
    setVerse(i);
  }
  if (S.live) {
    const seg = ts[c.idx].segs.find(g => ms >= g[1] && ms < g[2]);
    const pos = seg ? seg[0] : null;
    if (pos !== lastWord) {
      lastWord = pos;
      document.querySelectorAll('.w.live').forEach(x => x.classList.remove('live'));
      if (pos != null) $(`v${c.s}-${c.a}`)?.querySelector(`.w[data-p="${pos}"]`)?.classList.add('live');
    }
  }
  liveRaf = requestAnimationFrame(liveLoop);
}
async function ttsStep() { // Modus «nur Übersetzung»: Vers für Vers vorlesen
  const c = current;
  if (c?.mode !== 'tts') return;
  $('pTitle').textContent = `${c.name} · ${t('aya')} ${c.a}`;
  markVerse();
  speakKey(`${c.s}:${c.a}`, async () => {
    if (current !== c) return;
    const max = byId(await chapters().catch(() => []), c.s)?.verses_count || 0;
    if (c.a < max) { c.a++; S.lastRead = { s: c.s, v: c.a }; save('lastRead'); ttsStep(); }
    else if (c.id && c.s < 114) { followSurah(c.s, c.s + 1); startHoerbuch(c.s + 1, 1, c.lang); }
    else { setPP(false); }
  }, c.id);
}
function stepVerse(d) {
  const c = current;
  if (!c) return;
  if (c.mode === 'read') { const i = c.idx + d; if (i >= 0 && i < c.tl.ts.length) { stopSpeech(); setVerse(i); seekMs(c.tl.ts[i].from); audio.play().catch(() => {}); } return; }
  if (c.mode === 'tts') { stopSpeech(); c.a = Math.max(1, c.a + d); return ttsStep(); }
  if (c.mode === 'surah') { if (d < 0) audio.currentTime = 0; else nextSurah(); }
  if (c.mode === 'book') {
    if (c.times && c.a + d >= 1 && c.a + d <= c.times.length) return bookSeek(c.a + d);
    if (d < 0 && audio.currentTime > 3) audio.currentTime = 0; else if (c.s + d >= 1 && c.s + d <= 114) playBook(c.s + d);
  }
}

// ---------- Vorlesen der belegten Übersetzung (Sprachausgabe des Geräts) ----------
// Liest den veröffentlichten Text 1:1 vor; es wird nichts verändert oder übersetzt. Das gesprochene Wort wird markiert.
let speaking = false;
function ttsVoice(lang) {
  const vs = speechSynthesis.getVoices();
  return vs.find(v => v.lang.toLowerCase().startsWith(lang) && /de-CH|sq-AL/i.test(v.lang)) || vs.find(v => v.lang.toLowerCase().startsWith(lang)) || null;
}
const ttsAvailable = id => 'speechSynthesis' in window && !!ttsVoice(TR[id]?.lang);
function wrapWords(text) {
  let c = 0, out = '';
  for (const part of text.split(/(\s+)/)) { out += !part.trim() ? esc(part) : `<span data-c="${c}">${esc(part)}</span>`; c += part.length; }
  return out;
}
const hAudio = new Audio(); hAudio.preload = 'auto';
let hActive = false;
function speakHuman(key, h, done, id = S.ttsId) { // Sprecher-Aufnahme eines Verses statt Computerstimme
  const [s, a] = key.split(':').map(Number);
  stopSpeech();
  const tr = document.querySelector(`#v${s}-${a} .tr[data-id="${id}"]`);
  const finish = () => { hActive = false; tr?.classList.remove('speaking'); };
  tr?.classList.add('speaking');
  speaking = true; hActive = true; setPP(true);
  hAudio.onended = () => { finish(); if (speaking) { speaking = false; done(); } };
  hAudio.onerror = () => { finish(); speaking = false; setPP(false); alertNote(t('error')); };
  hAudio.src = h.url(s, a); hAudio.playbackRate = S.rate;
  hAudio.play().catch(() => {});
}
async function speakKey(key, done, id = S.ttsId) {
  const h = human(id);
  if (h?.kind === 'verse') return speakHuman(key, h, done, id);
  let tr = (wordData.get(key)?.translations || []).find(x => x.resource_id === id);
  if (!tr) try { tr = (await getJSON(`${QURAN}/verses/by_key/${key}?translations=${id}&translation_fields=resource_id`)).verse.translations.find(x => x.resource_id === id); } catch {}
  if (!tr || !('speechSynthesis' in window)) return done();
  const voice = ttsVoice(TR[id].lang);
  if (!voice) { alertNote(t('tts_no_voice')); return; }
  speechSynthesis.cancel();
  const text = stripTags(tr.text);
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice; u.lang = voice.lang; u.rate = S.rate;
  const tx = document.querySelector(`#v${key.replace(':', '-')} .tr[data-id="${id}"] .tx`);
  let spans = [];
  if (tx) { tx.innerHTML = wrapWords(text); spans = [...tx.querySelectorAll('[data-c]')]; tx.parentElement.classList.add('speaking'); }
  u.onboundary = e => {
    if (!spans.length || (e.name && e.name !== 'word')) return;
    let hit = null; for (const s of spans) { if (+s.dataset.c <= e.charIndex) hit = s; else break; }
    spans.forEach(s => s.classList.toggle('said', s === hit));
  };
  const finish = () => { if (tx) { tx.textContent = text; tx.parentElement.classList.remove('speaking'); } };
  speaking = true; setPP(true);
  u.onend = () => { finish(); if (speaking) { speaking = false; done(); } };
  u.onerror = () => { finish(); speaking = false; };
  speechSynthesis.speak(u);
}
function stopSpeech() {
  speaking = false;
  if (hActive) { hActive = false; hAudio.pause(); }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  document.querySelectorAll('.tr.speaking').forEach(x => { x.classList.remove('speaking'); const tx = x.querySelector('.tx'); if (tx) tx.textContent = tx.textContent; });
}
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => {};

// ---------- ganze Suren (mp3quran) und einzelne Audios ----------
const pad = n => String(n).padStart(3, '0');
async function playSurah(n) {
  if (!S.reciter) { location.hash = 'listen'; return; }
  if (!S.reciter.list.includes(n)) { alertNote(t('not_available')); return; }
  const name = `${n}. ${await surahTitle(n)}`;
  current = { mode: 'surah', s: n }; markVerse();
  playUrl(PV ? silentWav(8000) : S.reciter.server + pad(n) + '.mp3', name, S.reciter.name);
}
async function playBook(n, at = 0, id = S.ttsId) { // ganze Sure als Sprecher-Aufnahme der Übersetzung, mit Vers-Anzeige
  const h = HUMAN[id]; if (!h || h.kind !== 'surah') return;
  const name = `${n}. ${await surahTitle(n)}`;
  const c = { mode: 'book', s: n, name, id, a: 0, times: null };
  let times = null; try { times = (await hoerbuchTimes())[id]?.[n] || null; } catch {}
  c.raw = times; c.off = (store.get('hbOff', {})[id] || {})[n] || 0;
  c.times = times && times.map(x => x + c.off);
  playUrl(PV ? silentWav(Math.round(((times?.at(-1) || 0) + 8) * 1000)) : h.url(n), name, [h.reader, h.src].filter(Boolean).join(' · '));
  current = c; markVerse();
  if (at > 1) bookSeek(at);
  else if (h.skipIntro && c.times) bookSeek(1); // Einleitung der Aufnahme überspringen (Nutzerwunsch SQ)
}
// Vers-Anzeige von Hand korrigieren: verschiebt alle Zeiten dieser Sure (gespeichert pro Übersetzer und Sure).
function bookShift(d) {
  const c = current; if (c?.mode !== 'book' || !c.raw) return;
  const now = audio.currentTime, a = c.a || 0;
  if (d < 0 && a >= 1) c.off += now + 0.4 - c.times[a - 1];       // aktueller Vers beginnt erst jetzt: zurück zum vorherigen
  else if (d > 0 && a < c.times.length) c.off += now - 0.3 - c.times[a]; // nächster Vers hat schon begonnen
  else return;
  c.off = Math.round(c.off * 10) / 10;
  c.times = c.raw.map(x => x + c.off);
  const all = store.get('hbOff', {}); (all[c.id] = all[c.id] || {})[c.s] = c.off; store.set('hbOff', all);
}
function bookSeek(a) {
  const c = current; if (c?.mode !== 'book') return;
  if (c.times?.[a - 1] != null) { seekMs(c.times[a - 1] * 1000); c.a = a; $('pTitle').textContent = `${c.name} · ${t('aya')} ${a}`; markVerse(); }
  if (audio.paused) audio.play().catch(() => {});
}
// Hörbuch starten: Sprecher-Aufnahme der Inhaltssprache (DE ganze Sure, SQ ganze Sure, EN Vers für Vers), sonst Computerstimme.
async function startHoerbuch(s, a = 1, lang = clang()) {
  const id = HB_ID[lang] || 27, h = human(id);
  stopSpeech();
  if (h?.kind === 'surah') return playBook(s, a, id);
  audio.pause();
  const name = await surahTitle(s);
  current = { mode: 'tts', s, a, name, id, lang };
  showPlayer(`${name} · ${t('aya')} ${a}`, h ? [h.reader, h.src].filter(Boolean).join(' · ') : t('voice_device'));
  markVerse();
  return ttsStep();
}
function followSurah(from, to) { // Leser folgt dem Hörbuch in die nächste Sure, wenn er gerade offen ist
  if (new RegExp(`^#surah-${from}(-|$)`).test(location.hash)) location.hash = `surah-${to}`; // genau diese Sure (nicht 10–19 bei 1)
}

// Live-Anzeige des aktuellen Verses (Arabisch + Übersetzung) über dem Player, auf jeder Seite.
const liveBox = document.createElement('div');
liveBox.id = 'pLive'; liveBox.className = 'p-live'; liveBox.hidden = true;
$('player').before(liveBox);
let liveKey = '';
liveBox.onclick = e => { const sh = e.target.closest('[data-hb-shift]'); if (sh) { bookShift(+sh.dataset.hbShift); return; }
  if (e.target.closest('[data-live-hide]')) { S.liveBox = false; store.set('liveBox', false); updateLive(); return; }
  if (current?.s) location.hash = `surah-${current.s}-${current.a || 1}`; };
S.liveBox = store.get('liveBox', true);
async function verseData(s, a) {
  const k = `${s}:${a}`;
  if (wordData.has(k)) return wordData.get(k);
  const pg = await getJSON(versesUrl(s, Math.ceil(a / 50)));
  pg.verses.forEach(v => wordData.set(v.verse_key, v));
  return wordData.get(k);
}
function updateLive() {
  const c = current;
  const onReader = c && readerSurah === c.s && location.hash.startsWith('#surah-') && S.readMode !== 'mushaf';
  // In der geöffneten Sure ist der Vers selbst markiert; sonst (Start, Duas, …) zeigt die Live-Anzeige ihn an.
  const want = c && c.a && (!onReader || c.mode === 'book') && ['book', 'tts', 'read'].includes(c.mode);
  const compact = onReader && c?.mode === 'book';
  document.body.classList.toggle('has-live', !!(want && S.liveBox !== false));
  if (!want) { liveBox.hidden = true; liveKey = ''; if (c?.mode === 'book' && !c.a && !onReader) { liveBox.hidden = S.liveBox === false; liveBox.innerHTML = `<p class="pl-intro">${esc(t('hb_intro'))}</p>`; } return; }
  const id = c.id || (c.mode === 'tts' ? S.ttsId : shownTrIds()[0]);
  const k = `${c.s}:${c.a}:${id}:${compact ? 'c' : ''}`;
  if (S.liveBox === false) { liveBox.hidden = false; liveBox.innerHTML = `<button class="pl-show" type="button">${esc(t('aya'))} ${c.a} · ${esc(t('hb_show_verse'))}</button>`;
    liveBox.querySelector('.pl-show').onclick = ev => { ev.stopPropagation(); S.liveBox = true; store.set('liveBox', true); liveKey = ''; updateLive(); }; return; }
  if (k === liveKey) return;
  liveKey = k; liveBox.hidden = false;
  verseData(c.s, c.a).then(v => {
    if (liveKey !== k || !v) return;
    const ar = v.words.filter(w => w.char_type_name === 'word').map(w => w.text_uthmani).join(' ');
    const tr = (v.translations || []).find(x => x.resource_id === id)
      || (PV && (v.translations || []).find(x => TR[x.resource_id]?.lang === TR[id]?.lang)); // Vorschau hat nur einen Übersetzer pro Sprache
    const approx = c.mode === 'book' ? ` · ${esc(t('hb_approx'))}` : '';
    const sync = c.mode === 'book' && c.raw ? `<div class="pl-sync"><span>${esc(t('hb_sync_q'))}</span>
        <button type="button" class="chip" data-hb-shift="-1">‹ ${esc(t('hb_sync_back'))}</button><button type="button" class="chip" data-hb-shift="1">${esc(t('hb_sync_fwd'))} ›</button></div>` : '';
    liveBox.classList.toggle('compact', compact);
    liveBox.innerHTML = `<div class="pl-top"><span class="pl-ref">${esc(c.name)} · ${esc(t('aya'))} ${c.a}${approx}</span>
        <button type="button" class="pl-hide" data-live-hide aria-label="${esc(t('close'))}">${IC('close')}</button></div>
      ${compact ? '' : `<p class="pl-ar" lang="ar" dir="rtl">${esc(ar)}</p>
      ${tr ? `<p class="pl-tr" lang="${TR[id]?.lang || ''}" dir="ltr">${esc(stripTags(tr.text))}</p>` : ''}`}${sync}`;
  }).catch(() => { if (liveKey === k) liveBox.hidden = true; });
}
function nextSurah() {
  if (current?.mode !== 'surah' || !S.reciter) return;
  const next = S.reciter.list.find(x => x > current.s);
  if (next) playSurah(next);
}
function playClip(src, title, sub) { // für Duas, Module, eigene Aufnahmen: spielt nur diese eine Datei, kein Weiterspielen
  current = { mode: 'clip' }; markVerse();
  playUrl(src, title, sub);
}
function showPlayer(title, sub) {
  $('pTitle').textContent = title; $('pSub').textContent = sub;
  $('player').hidden = false; document.body.classList.add('has-player');
}
function playUrl(src, title, sub) {
  stopSpeech();
  audio.src = src;
  audio.play().catch(e => { if (e?.name !== 'AbortError' && audio.src === src) { $('pSub').textContent = t('play_failed'); setPP(false); } });
  showPlayer(title, sub);
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title, artist: sub, album: 'Sakina' });
}
function alertNote(msg) { openSheet(`<p>${esc(msg)}</p>`); }
function togglePlay() {
  if (hActive) {
    if (hAudio.paused) { hAudio.play().catch(() => {}); setPP(true); } else { hAudio.pause(); setPP(false); }
    return;
  }
  if ('speechSynthesis' in window && (speaking || speechSynthesis.paused)) {
    if (speechSynthesis.paused) { speechSynthesis.resume(); setPP(true); }
    else { speechSynthesis.pause(); setPP(false); }
    return;
  }
  if (current?.mode === 'tts') return ttsStep();
  audio.paused ? audio.play().catch(() => {}) : audio.pause();
}
$('pPlay').onclick = togglePlay;
$('pClose').onclick = () => { audio.pause(); stopSpeech(); $('player').hidden = true; document.body.classList.remove('has-player'); current = null; markVerse(); };
audio.onplay = () => { setPP(true); audio.playbackRate = S.rate; liveLoop(); };
audio.onerror = () => { if (!navigator.onLine && current) alertNote(t('dl_not_offline')); };
audio.onpause = () => { if (!speaking) setPP(false); };
audio.ontimeupdate = () => { if (audio.duration) $('pSeek').value = Math.round(audio.currentTime / audio.duration * 1000); };
$('pSeek').oninput = e => { if (audio.duration) { stopSpeech(); audio.currentTime = e.target.value / 1000 * audio.duration; } };
$('pPrev').onclick = () => stepVerse(-1);
$('pNext').onclick = () => stepVerse(1);
audio.onended = () => {
  const c = current;
  if (c?.mode === 'read') {
    const done = () => { if (current === c) { setPP(false); } };
    if (S.tts === 'after') return speakKey(`${c.s}:${c.a}`, done);
    return done();
  }
  if (c?.mode === 'surah') nextSurah();
  if (c?.mode === 'book' && c.s < 114) { followSurah(c.s, c.s + 1); playBook(c.s + 1, 0, c.id); }
};
if ('mediaSession' in navigator) {
  try {
    navigator.mediaSession.setActionHandler('previoustrack', () => stepVerse(-1));
    navigator.mediaSession.setActionHandler('nexttrack', () => stepVerse(1));
  } catch {}
}

// Tempo 0,5–2,0 in 0,1-Schritten. Die Hervorhebung richtet sich nach der Abspielposition und bleibt dadurch synchron.
const fmtRate = r => (S.lang === 'de' || S.lang === 'sq' ? r.toFixed(1).replace('.', ',') : r.toFixed(1)) + '×';
function setRate(r) {
  S.rate = clampRate(r); save('rate');
  audio.playbackRate = S.rate; hAudio.playbackRate = S.rate;
  $('pRate').textContent = fmtRate(S.rate);
  if ($('rateVal')) { $('rateVal').textContent = fmtRate(S.rate); $('rateRange').value = S.rate; }
  document.querySelectorAll('[data-rate]').forEach(b => b.classList.toggle('on', +b.dataset.rate === S.rate));
}
function openRate() {
  openSheet(`<h2>${esc(t('speed'))}</h2>
    <div class="rate-box"><button class="btn ghost" id="rMinus" aria-label="−0.1">−</button><b id="rateVal">${fmtRate(S.rate)}</b><button class="btn ghost" id="rPlus" aria-label="+0.1">+</button></div>
    <input id="rateRange" type="range" min="0.5" max="2" step="0.1" value="${S.rate}" aria-label="${esc(t('speed'))}">
    <div class="chips wrap">${[0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2].map(r =>
      `<button class="chip ${r === S.rate ? 'on' : ''}" data-rate="${r}">${fmtRate(r)}</button>`).join('')}</div>
    <p class="muted">${esc(t('speed_note'))}</p>`);
  $('rMinus').onclick = () => setRate(S.rate - 0.1);
  $('rPlus').onclick = () => setRate(S.rate + 0.1);
  $('rateRange').oninput = e => setRate(+e.target.value);
  $('sheetBody').querySelectorAll('[data-rate]').forEach(b => b.onclick = () => setRate(+b.dataset.rate));
}
$('pRate').onclick = openRate;
$('pRate').textContent = fmtRate(S.rate);

// ---------- Eigene Aufnahmen (IndexedDB) ----------
const ownRecordings = (() => {
  const open = () => new Promise((res, rej) => {
    const r = indexedDB.open('sakina', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('own', { keyPath: 'id', autoIncrement: true });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => {
    const x = db.transaction('own', mode); const st = x.objectStore('own'); const out = fn(st);
    x.oncomplete = () => { db.close(); res(out.result ?? out); }; x.onerror = x.onabort = () => { db.close(); rej(x.error); }; }); };
  // Nur echte Audiodateien (Typ oder Endung), nicht leer, höchstens 300 MB; Surennummer nur 1–114
  const okFile = f => f && f.size > 0 && f.size <= 300 * 1024 * 1024 && (/^audio\//.test(f.type) || /\.(mp3|m4a|aac|wav|ogg|opus)$/i.test(f.name));
  return {
    add: async files => {
      const good = files.filter(okFile), bad = files.length - good.length;
      if (good.length) await tx('readwrite', st => { good.forEach(f => { const m = f.name.match(/^(\d{1,3})/); const s = m && +m[1] >= 1 && +m[1] <= 114 ? +m[1] : null;
        st.add({ name: f.name.replace(/\.[^.]+$/, ''), surah: s, blob: f, added: Date.now() }); }); return {}; });
      return { added: good.length, rejected: bad };
    },
    list: () => tx('readonly', st => st.getAll()).then(a => a.map(({ blob, ...r }) => r).sort((a, b) => (a.surah || 999) - (b.surah || 999))),
    get: id => tx('readonly', st => st.get(id)),
    remove: id => tx('readwrite', st => st.delete(id))
  };
})();

// ---------- Duas (Hisn al-Muslim, hisnmuslim.com) ----------
async function hisnIndex() {
  if (PV) return PV.hisn.index.English;
  return (await getJSON(`${HISN.base}/en/husn_en.json`)).English;
}
async function hisnChapter(id) {
  const d = PV ? PV.hisn.chapters[id] : await getJSON(`${HISN.base}/en/${id}.json`);
  if (!d) throw new Error('missing');
  const [title, items] = Object.entries(d)[0];
  return { title, items };
}
const httpsUrl = u => String(u || '').replace(/^http:/, 'https:');
async function viewDuas() {
  setHeader('Hisn al-Muslim', 'more');
  loading();
  const g = GEN;
  let list;
  try { list = await hisnIndex(); } catch { return failed(viewDuas, g); }
  if (!live(g)) return;
  view.innerHTML = `
    <p class="note">${esc(t('duas_source'))}</p>
    <input class="search" id="q" type="search" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}">
    <ul class="list" id="dl"></ul>`;
  const draw = () => {
    const q = $('q').value.trim().toLowerCase();
    $('dl').innerHTML = list.filter(c => !q || c.TITLE.toLowerCase().includes(q)).map(c =>
      `<li><a class="row" href="#dua-${c.ID}"><span class="num">${c.ID}</span><span class="main"><span class="t" dir="ltr">${esc(c.TITLE)}</span></span></a></li>`).join('');
  };
  draw();
  $('q').oninput = draw;
}
async function viewDua(id) {
  setHeader('Hisn al-Muslim', 'duas');
  loading();
  const g = GEN;
  let ch;
  try { ch = await hisnChapter(id); } catch { return failed(() => viewDua(id), g); }
  if (!live(g)) return;
  setHeader(ch.title, 'duas');
  view.innerHTML = ch.items.map((d, i) => `<article class="dua">
      <div class="arabic" lang="ar" dir="rtl">${esc(d.ARABIC_TEXT)}</div>
      <p class="translit" dir="ltr">${esc(d.LANGUAGE_ARABIC_TRANSLATED_TEXT)}</p>
      <p dir="ltr" lang="en">${esc(d.TRANSLATED_TEXT)}</p>
      <div class="meta"><span>${esc(t('source'))}: ${esc(HISN.source)} · ${esc(t('number'))} ${esc(d.ID)}</span>${d.REPEAT > 1 ? `<span>· ${esc(d.REPEAT)} ${esc(t('repeat'))}</span>` : ''}
        <span class="spacer"></span>
        ${d.AUDIO && !PV ? `<button class="btn ghost" data-au="${esc(httpsUrl(d.AUDIO))}" aria-label="${esc(t('play'))}">${IC('play')}</button>` : ''}
        <button class="btn ghost" data-copy="${i}">${esc(t('copy'))}</button></div></article>`).join('')
    + `<p class="note">${esc(t('duas_lang_note'))}</p>`;
  view.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => { const d = ch.items[+b.dataset.copy];
    try { await navigator.clipboard.writeText(`${d.ARABIC_TEXT}\n\n${d.TRANSLATED_TEXT}\n(${HISN.source}, ${t('number')} ${d.ID})`); b.textContent = t('copied'); } catch {} });
  view.querySelectorAll('[data-au]').forEach(b => b.onclick = () => playClip(b.dataset.au, ch.title, 'Hisn al-Muslim'));
}

// ---------- Vers für Module (z. B. «Aya des Tages») ----------
async function quranVerse(key) {
  const ids = shownTrIds().join(',');
  const [s0, a0] = key.split(':').map(Number);
  let v;
  try { v = (await getJSON(`${QURAN}/verses/by_key/${key}?fields=text_uthmani&words=${PV ? 'true' : 'false'}&translations=${ids}&translation_fields=resource_id`)).verse; }
  catch (e) { // offline: aus der heruntergeladenen Surenseite
    const pg = await getJSON(versesUrl(s0, Math.ceil(a0 / 50)));
    v = pg.verses.find(x => x.verse_key === key); if (!v) throw e;
  }
  const text = v.text_uthmani || (v.words || []).filter(w => w.char_type_name === 'word').map(w => w.text_uthmani).join(' ');
  const [s, a] = key.split(':').map(Number);
  let ch = null; try { ch = byId(await chapters(), s); } catch {}
  return { key, verse_key: key, s, a, text, text_uthmani: text, surah: ch ? { id: s, name: ch.name_simple, arabic: ch.name_arabic, translated: trName(ch) } : { id: s },
    translations: (v.translations || []).filter(x => shownTrIds().includes(x.resource_id)).map(x => ({ id: x.resource_id, resource_id: x.resource_id, lang: TR[x.resource_id].lang, text: stripTags(x.text), translator: TR[x.resource_id].name })) };
}

// ---------- Gebetszeiten ----------
const PR = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
let prTimer;
function viewPrayer() {
  setHeader(t('prayer_times'));
  const P = S.prayer;
  const M = Prayer.METHODS;
  view.innerHTML = `
    <div class="hero" id="nextBox"></div>
    <div class="times" id="times"></div>
    <div id="prTracker"></div>
    <p class="note">${esc(t('madhab_note'))}</p>
    <details class="settings-box"><summary>${esc(t('prayer_settings'))}</summary>
    <form id="pf" onsubmit="return false">
      <fieldset><legend>${esc(t('location'))}</legend>
        <label class="f">${esc(t('city'))}<select id="city"><option value="">–</option>${CITIES.map(c => `<option ${c[0] === P.city ? 'selected' : ''}>${esc(c[0])}</option>`).join('')}</select></label>
        <button type="button" class="btn ghost" id="gps">${IC('pin')} ${esc(t('use_gps'))}</button>
        <div class="grid2">
          <label class="f">${esc(t('latitude'))}<input id="lat" inputmode="decimal" value="${esc(P.lat)}"></label>
          <label class="f">${esc(t('longitude'))}<input id="lng" inputmode="decimal" value="${esc(P.lng)}"></label>
          <label class="f">${esc(t('timezone'))}<input id="tz" value="${esc(P.tz)}"></label>
        </div>
      </fieldset>
      <fieldset><legend>${esc(t('method'))}</legend>
        <label class="f">${esc(t('method'))}<select id="method">${Object.entries(M).map(([k, m]) =>
          `<option value="${k}" ${k === P.method ? 'selected' : ''}>${esc(k === 'custom' ? t('custom') : m.name)}${m.fajr && k !== 'custom' ? ` (${m.fajr}° / ${m.ishaMin ? m.ishaMin + ' min' : m.isha + '°'})` : ''}</option>`).join('')}</select></label>
        <div class="grid2" id="customBox">
          <label class="f">${esc(t('fajr_angle'))}<input id="fajr" inputmode="decimal" value="${esc(P.fajr)}"></label>
          <label class="f">${esc(t('isha_angle'))}<input id="isha" inputmode="decimal" value="${esc(P.isha)}"></label>
          <label class="f">${esc(t('isha_minutes'))}<input id="ishaMin" inputmode="numeric" value="${esc(P.ishaMin)}"></label>
        </div>
        <label class="f">${esc(t('asr_method'))}<select id="asr">
          <option value="hanafi" ${P.asr === 'hanafi' ? 'selected' : ''}>${esc(t('asr_hanafi'))}</option>
          <option value="standard" ${P.asr === 'standard' ? 'selected' : ''}>${esc(t('asr_standard'))}</option></select></label>
        <label class="f">${esc(t('high_lat'))}<select id="highLat">${['angle', 'seventh', 'middle', 'none'].map(k =>
          `<option value="${k}" ${k === P.highLat ? 'selected' : ''}>${esc(t('hl_' + k))}</option>`).join('')}</select></label>
      </fieldset>
      <fieldset><legend>${esc(t('corrections'))}</legend><div class="grid2">
        ${PR.map(k => `<label class="f">${esc(t(k))}<input id="off_${k}" type="number" inputmode="numeric" step="1" value="${esc(P.offsets[k] || 0)}"></label>`).join('')}
      </div></fieldset>
    </form></details>`;
  const sync = () => { $('customBox').style.display = $('method').value === 'custom' ? '' : 'none'; };
  const readForm = () => {
    const num = (id, d) => { const v = parseFloat(String($(id).value).replace(',', '.')); return isNaN(v) ? d : v; };
    Object.assign(P, { lat: num('lat', P.lat), lng: num('lng', P.lng), tz: $('tz').value.trim() || P.tz, method: $('method').value,
      fajr: num('fajr', 18), isha: num('isha', 17), ishaMin: num('ishaMin', 0), asr: $('asr').value, highLat: $('highLat').value,
      offsets: Object.fromEntries(PR.map(k => [k, num('off_' + k, 0)])) });
    try { new Intl.DateTimeFormat('en', { timeZone: P.tz }); } catch { P.tz = Intl.DateTimeFormat().resolvedOptions().timeZone; }
    save('prayer'); drawTimes();
  };
  $('pf').addEventListener('input', e => { if (e.target.id === 'lat' || e.target.id === 'lng') { P.city = ''; $('city').value = ''; } sync(); readForm(); });
  $('city').onchange = e => { const c = CITIES.find(x => x[0] === e.target.value); if (!c) return;
    P.city = c[0]; $('lat').value = c[1]; $('lng').value = c[2]; $('tz').value = c[3]; readForm(); };
  $('gps').onclick = () => {
    if (!navigator.geolocation) return alertNote(t('gps_denied'));
    navigator.geolocation.getCurrentPosition(p => {
      P.city = ''; $('city').value = '';
      $('lat').value = p.coords.latitude.toFixed(4); $('lng').value = p.coords.longitude.toFixed(4);
      $('tz').value = Intl.DateTimeFormat().resolvedOptions().timeZone; readForm();
    }, () => alertNote(t('gps_denied')), { timeout: 15000 });
  };
  sync(); drawTimes();
  if (window.SakinaPrayerTracker?.render) {
    try { window.SakinaPrayerTracker.render($('prTracker'), makeCtx(modById('start'))); placeChecks(); } catch (e) { console.error(e); }
  }
  clearInterval(prTimer); prTimer = setInterval(() => { if ($('nextBox')) drawTimes(); else clearInterval(prTimer); }, 30000);
}
function prayerDay(offsetDays) {
  const P = S.prayer;
  const now = new Date(Date.now() + offsetDays * 864e5);
  return Prayer.compute(Prayer.ymdIn(P.tz, now), P.lat, P.lng, P);
}
const fmtTime = d => d ? new Intl.DateTimeFormat(S.lang === 'ar' ? 'ar' : 'de-CH', { timeZone: S.prayer.tz, hour: '2-digit', minute: '2-digit' }).format(d) : '–';
function nextPrayer() {
  const today = prayerDay(0), now = Date.now();
  let next = PR.filter(k => k !== 'sunrise').find(k => today[k] && today[k] > now);
  const time = next ? today[next] : prayerDay(1).fajr; if (!next) next = 'fajr';
  return { today, next, time, mins: Math.max(0, Math.round((time - now) / 60000)) };
}
// Häkchen «Heute gebetet» direkt in die Zeile der jeweiligen Gebetszeit setzen (Design-Thread)
function parkChecks() {
  const home = $('prTracker')?.querySelector('.start-checks');
  if (home) $('times')?.querySelectorAll('.start-check').forEach(l => home.appendChild(l));
}
function placeChecks() {
  const tr = $('prTracker'), box = $('times'); if (!tr || !box) return;
  tr.querySelectorAll('.start-check').forEach(l => {
    const row = box.querySelector(`.time[data-k="${l.querySelector('input')?.dataset.p}"]`);
    if (row) row.appendChild(l);
  });
  tr.classList.toggle('pr-tracker-rest', !!tr.querySelector('.start-check'));
  box.classList.add('with-checks');
}
function drawTimes() {
  const P = S.prayer;
  const { today, next, time, mins } = nextPrayer();
  parkChecks();
  $('times').innerHTML = PR.map(k => `<div data-k="${k}" class="time ${k === next && today[k] === time ? 'next' : ''} ${k === 'sunrise' ? 'sun' : ''}"><span>${esc(t(k))}</span><b>${fmtTime(today[k])}</b></div>`).join('');
  placeChecks();
  $('nextBox').innerHTML = `<span>${esc(t('next_prayer'))} · ${esc(P.city || `${(+P.lat).toFixed(2)}, ${(+P.lng).toFixed(2)}`)}</span>
    <span class="big">${esc(t(next))} ${fmtTime(time)}</span><span>${esc(t('in'))} ${Math.floor(mins / 60)} h ${mins % 60} min</span>`;
}

// ---------- Start (falls kein Start-Modul eingebunden ist) und «Mehr» ----------
async function viewHomeFallback() {
  setHeader('Sakina');
  const { next, time } = nextPrayer();
  const g = GEN;
  let lr = null; try { lr = S.lastRead && byId(await chapters(), S.lastRead.s); } catch {}
  if (!live(g)) return;
  view.innerHTML = `
    <a class="hero" href="#prayer"><span>${esc(t('next_prayer'))}</span><span class="big">${esc(t(next))} ${fmtTime(time)}</span></a>
    ${lr ? `<a class="hero cont" href="#surah-${lr.id}-${S.lastRead.v}"><span>${esc(t('last_read'))}</span><span class="big">${esc(lr.name_simple)}</span><span>${esc(t('aya'))} ${S.lastRead.v} ›</span><span class="hero-ar" lang="ar">${esc(lr.name_arabic)}</span></a>` : ''}
    <div class="tiles">${moreItems().map(tile).join('')}</div>`;
}
function moreItems() {
  const items = [];
  if (!modById('duas-dhikr')) items.push({ route: 'duas', icon: ICON.duas, label: 'Hisn al-Muslim' });
  for (const m of MODS) for (const it of (m.menu || [])) if (it.route !== 'start') items.push(it);
  items.push({ route: 'downloads', icon: ICON.download, label: 'dl_title' });
  items.push({ route: 'settings', icon: ICON.settings, label: 'tab_settings' });
  return items;
}
// Einheitliche Symbole für die Kacheln im Bereich «Mehr» (Design-Thread)
const TILE_IC = {
 'duas-dhikr': sv('<path d="M12 20.5H8.2A4.2 4.2 0 0 1 4 16.3V7.2a1.4 1.4 0 0 1 2.8 0v5"/><path d="M6.8 12.2l2.6 1.9c.7.5 1.1 1.3 1.1 2.1"/><path d="M12 20.5h3.8a4.2 4.2 0 0 0 4.2-4.2V7.2a1.4 1.4 0 0 0-2.8 0v5"/><path d="M17.2 12.2l-2.6 1.9c-.7.5-1.1 1.3-1.1 2.1"/>'),
 'duas-dhikr-tasbih': sv('<circle cx="12" cy="3.6" r="1.4"/><circle cx="17" cy="5.6" r="1.4"/><circle cx="18.6" cy="10.4" r="1.4"/><circle cx="16.2" cy="14.6" r="1.4"/><circle cx="7.8" cy="14.6" r="1.4"/><circle cx="5.4" cy="10.4" r="1.4"/><circle cx="7" cy="5.6" r="1.4"/><path d="M12 15.5v3.5"/><path d="M10.5 22l1.5-3 1.5 3"/>'),
 'hadith': sv('<path d="M7 3h11a2 2 0 0 1 2 2v12"/><path d="M5 7V5a2 2 0 1 1 4 0v14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-1H11"/><path d="M5 7h4"/><path d="M12 8h5M12 11.5h5"/>'),
 'kalender': sv('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M14.2 12.8a3 3 0 1 0 .8 4.5 2.4 2.4 0 0 1-.8-4.5z"/>'),
 'lernen': sv('<path d="M3 6.5c3.2-1 6.2-.6 9 1.6 2.8-2.2 5.8-2.6 9-1.6v6.8c-3.2-1-6.2-.6-9 1.6-2.8-2.2-5.8-2.6-9-1.6z"/><path d="M12 8.1v6.8"/><path d="M6.5 16.5 4 21M17.5 16.5 20 21"/>'),
 'namen-allahs': sv('<path d="M12 2.5v2.5"/><path d="M9.5 5h5l1.5 3h-8z"/><path d="M8 8c-1.5 2-2 4.5-1.5 7.5L8 20h8l1.5-4.5c.5-3 0-5.5-1.5-7.5"/><path d="M12 11.5c-1 1.2-1.4 2.2-1.4 3a1.4 1.4 0 0 0 2.8 0c0-.8-.4-1.8-1.4-3z"/><path d="M7 22h10"/>'),
 'qibla': sv('<path d="M12 3.5 20 7.5v9l-8 4-8-4v-9z"/><path d="M4 7.5l8 4 8-4M12 11.5v9"/><path d="M4 10.5l8 4 8-4"/>'),
 'start-tracker': sv('<path d="M4 6.5l1.6 1.6L8.5 5"/><path d="M4 12.5l1.6 1.6 2.9-3.1"/><path d="M4 18.5l1.6 1.6 2.9-3.1"/><path d="M11.5 6.5h8.5M11.5 12.5h8.5M11.5 18.5h8.5"/>')
};
const tile = it => `<a class="tile" href="#${esc(it.route)}"><span class="ti">${TILE_IC[it.route] || it.icon || ICON.more}</span><span>${esc(t(it.label))}</span></a>`;
function viewMore() {
  setHeader(t('tab_more'));
  view.innerHTML = `<div class="tiles">${moreItems().map(tile).join('')}</div>`;
}

// ---------- Downloads & Offline ----------
// Alles, was offline gebraucht wird, liegt im Cache-Speicher des Browsers:
//  sakina-files (App-Dateien, Hadith-Daten), sakina-data (API-Antworten), sakina-audio (MP3s).
// Der Service Worker liefert MP3s aus sakina-audio (auch mit Byte-Bereichen, wie sie das iPhone anfragt).
const C_FILES = 'sakina-files', C_DATA = 'sakina-data', C_AUDIO = 'sakina-audio';
// Richtgrössen pro Sure in MB (Dateigrössen der Rezitation Mishari al-Afasy laut api.quran.com), für Schätzungen bei mp3quran.net
const REF_MB = [0.8,120.9,75.6,76.8,60.5,69.6,79.9,29.4,58,43.1,44.6,40.4,19.7,19.6,15.3,40.7,32,32.2,20.5,26.1,25.4,28.4,24,29.5,17.6,29.6,25.2,30.5,20.6,18.7,
  11.5,8.4,28.1,18.3,16.9,17,23.4,17.1,26.1,25.3,18.6,18.7,19.7,9.5,10.4,15.3,11.8,11.6,8.3,9,8.7,7.8,7.4,7.7,10.9,11.5,13.2,9.8,10,7.2,4.7,3.4,4.1,5.2,5.8,6,
  7.3,7.3,6.5,5.1,4.5,5.4,3.9,5.2,3.4,5.1,4.8,4.7,4.1,3.5,2.5,2.2,5,2.6,3.2,1.6,1.7,2.2,3.4,1.9,1.4,1.8,1.1,0.7,1,1.5,0.7,2,1,1.1,1,1,0.4,0.9,0.8,0.7,0.9,0.4,0.9,0.6,0.7,0.4,0.5,0.8];
const MB = 1e6;
const refSize = list => list.reduce((a, n) => a + (REF_MB[n - 1] || 0) * MB, 0);
const HUMAN_TOTAL = { 27: 626 * MB, 88: 666 * MB }; // Angaben von IslamHouse
const fmtSize = b => {
  const loc = S.lang === 'ar' ? 'ar' : S.lang === 'en' ? 'en' : 'de-CH';
  const f = (x, d) => new Intl.NumberFormat(loc, { maximumFractionDigits: d }).format(x);
  return b >= 1e12 ? f(b / 1e12, 1) + ' TB' : b >= 1e9 ? f(b / 1e9, 1) + ' GB' : b >= MB ? f(b / MB, 0) + ' MB' : f(Math.max(b, 0) / 1e3, 0) + ' kB';
};
const dlMeta = { get: () => store.get('dl', {}), set: v => store.set('dl', v) };

// Gruppen: jede liefert eine Dateiliste {url, cache, size}
async function dlFiles(g, signal) {
  const [kind, id] = g.split(':');
  if (kind === 'app' || kind === 'hadith') {
    const r = await fetch('offline-manifest.json', { cache: 'no-store', signal });
    if (!r.ok) throw new Error('manifest ' + r.status);
    const m = await r.json();
    const files = m.files.filter(f => f.g === kind).map(f => ({ url: new URL(f.p, location.href).href, cache: C_FILES, size: f.s }));
    if (kind === 'app') {
      files.push({ url: new URL('./', location.href).href, cache: C_FILES, size: 3000 });
      for (const l of document.querySelectorAll('link[rel=stylesheet][href^="https://fonts"]')) files.push({ url: l.href, cache: C_DATA, size: 2000, fonts: true });
    }
    return files;
  }
  if (kind === 'text') {
    const list = await chapters();
    const urls = [`${QURAN}/chapters?language=en`, `${MP3Q}/suwar?language=de`, ...['eng', 'de', 'ar'].map(l => `${MP3Q}/reciters?language=${l}`)];
    for (const c of list) for (let p = 1; p <= Math.ceil(c.verses_count / 50); p++) urls.push(versesUrl(c.id, p));
    return urls.map(url => ({ url, cache: C_DATA, size: 30 * MB / 170 }));
  }
  if (kind === 'read') {
    const d = await getJSON(`${QURAN}/chapter_recitations/${id}`);
    const out = [];
    for (const f of d.audio_files) {
      out.push({ url: `${QURAN}/chapter_recitations/${id}/${f.chapter_id}?segments=true`, cache: C_DATA, size: 40000 });
      out.push({ url: f.audio_url, cache: C_AUDIO, size: f.file_size || 0, audio: true });
    }
    return out;
  }
  if (kind === 'rec' || kind === 'recs') {
    const r = (await reciters()).find(x => recKey(x) === id);
    if (!r) return [];
    const one = +g.split(':')[2];
    return (kind === 'recs' ? r.list.filter(n => n === one) : r.list).map(n => ({ url: r.server + pad(n) + '.mp3', cache: C_AUDIO, size: (REF_MB[n - 1] || 0) * MB, audio: true }));
  }
  if (kind === 'book') {
    const h = HUMAN[id]; if (!h) return [];
    if (h.kind === 'surah') return Array.from({ length: 114 }, (_, i) => ({ url: h.url(i + 1), cache: C_AUDIO, size: (HUMAN_TOTAL[id] || 0) / 114, audio: true }));
    const list = await chapters();
    return list.flatMap(c => Array.from({ length: c.verses_count }, (_, i) => ({ url: h.url(c.id, i + 1), cache: C_AUDIO, size: 0, audio: true })));
  }
  return [];
}
async function dlEstimate(g) {
  const [kind, id] = g.split(':');
  if (kind === 'text') return 30 * MB;
  if (kind === 'app' || kind === 'hadith') { try { const m = await (await fetch('offline-manifest.json')).json(); return m.files.filter(f => f.g === kind).reduce((a, f) => a + f.s, 0); } catch { return kind === 'hadith' ? 31 * MB : 3 * MB; } }
  if (kind === 'read') { try { return (await getJSON(`${QURAN}/chapter_recitations/${id}`)).audio_files.reduce((a, f) => a + (f.file_size || 0), 0); } catch { return refSize(Array.from({ length: 114 }, (_, i) => i + 1)); } }
  if (kind === 'rec') { const r = (await reciters().catch(() => [])).find(x => recKey(x) === id); return r ? refSize(r.list) : 0; }
  if (kind === 'book') return HUMAN_TOTAL[id] || refSize(Array.from({ length: 114 }, (_, i) => i + 1)) * 0.6;
  return 0;
}
function dlLabel(g) {
  const [kind, id] = g.split(':');
  if (kind === 'app') return t('dl_app');
  if (kind === 'text') return t('dl_text');
  if (kind === 'hadith') return t('dl_hadith');
  if (kind === 'read') return READ_RECITERS[id] || id;
  if (kind === 'rec' || kind === 'recs') { const r = (recitersCache[MP3Q_LANG[S.lang]] || []).find(x => recKey(x) === id) || dlMeta.get()[g]; return r ? `${r.name} · ${r.moshaf || ''}${kind === 'recs' ? ' · ' + t('surah') + ' ' + g.split(':')[2] : ''}` : id; }
  if (kind === 'book') return `${LANG_NAME[TR[id]?.lang] || ''} – ${TR[id]?.name || ''}${HUMAN[id]?.reader ? ' (' + HUMAN[id].reader + ')' : ''}`;
  return g;
}

// Ablauf: eine Warteschlange, 3 Dateien gleichzeitig, bereits Gespeichertes wird übersprungen
const DL = { job: null, queue: [], running: false };
// Nur echte, vollständige Antworten zählen. Eine undurchsichtige no-cors-Antwort (Server ohne CORS) kann nicht geprüft werden:
// Sie wird gespeichert (abspielbar), aber als «nicht prüfbar» gezählt und macht das Paket nicht «vollständig».
async function fetchForCache(f, signal) {
  const to = AbortSignal.any ? AbortSignal.any([signal, AbortSignal.timeout(60000)]) : signal;
  try {
    const r = await fetch(f.url, { mode: 'cors', signal: to });
    if (!r.ok) { const e = new Error('http ' + r.status); e.http = r.status; throw e; }
    return r;
  } catch (e) {
    if (signal.aborted || !f.audio || e.http) throw e; // HTTP-Fehler (403/404/429 …) nie als Erfolg speichern
    return fetch(f.url, { mode: 'no-cors', signal: to });
  }
}
// Gespeicherte Antwort brauchbar? (ok, nicht leer; undurchsichtige Antworten lassen sich nicht prüfen)
function cachedUsable(r) { return !!r && (r.type === 'opaque' || (r.ok && r.headers.get('content-length') !== '0')); }
async function runDownload(groups) {
  if (DL.running) { DL.queue.push(...groups.filter(g => !DL.queue.includes(g) && DL.job?.g !== g)); drawDlToast(); return; }
  DL.running = true; // sofort sperren (vor jedem await), sonst Doppelstart bei schnellem Doppeltippen
  DL.queue.push(...groups.filter((g, i, a) => a.indexOf(g) === i));
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
  let lock = null; try { lock = await navigator.wakeLock?.request('screen'); } catch {}
  while (DL.queue.length) {
    const g = DL.queue.shift();
    const ac = new AbortController();
    DL.job = { g, done: 0, total: 0, bytes: 0, failed: 0, ac };
    drawDlToast();
    let files = [];
    try { files = await dlFiles(g, ac.signal); } catch { DL.job.failed = 1; }
    DL.job.total = files.length;
    let opaque = 0;
    const caches_ = {};
    const open = n => caches_[n] || (caches_[n] = caches.open(n));
    const meta = dlMeta.get(); const m = meta[g] || (meta[g] = { bytes: 0, files: 0 });
    if (g.startsWith('rec:')) { const r = (await reciters().catch(() => [])).find(x => recKey(x) === g.slice(4)); if (r) { m.name = r.name; m.moshaf = r.moshaf; } }
    let i = 0, full = false;
    const worker = async () => {
      while (i < files.length && !ac.signal.aborted && !full) {
        const f = files[i++];
        try {
          const c = await open(f.cache);
          const old = !f.fonts && await c.match(f.url);
          if (cachedUsable(old)) { if (old.type === 'opaque') opaque++; DL.job.done++; continue; }
          const r = await fetchForCache(f, ac.signal);
          if (r.type === 'opaque') opaque++;
          let size = +r.headers.get('content-length') || 0;
          if (f.fonts) { // Google-Schriften: CSS und die darin genannten Schriftdateien
            const css = await r.clone().text();
            for (const u of css.match(/https:\/\/fonts\.gstatic\.com[^)'"]+/g) || []) { if (!await c.match(u)) { const fr = await fetch(u); if (fr.ok) await c.put(u, fr); } }
          }
          await c.put(f.url, r);
          if (!size) size = f.size || 0;
          m.bytes += size; m.files++; DL.job.bytes += size; DL.job.done++;
        } catch (e) {
          if (e?.name === 'QuotaExceededError') { full = true; break; }
          if (!ac.signal.aborted) DL.job.failed++;
        }
        if (DL.job.done % 5 === 0) { dlMeta.set(meta); drawDlToast(); }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    // Vollständig nur, wenn es überhaupt Dateien gab und alle geladen und prüfbar sind (0/0 ist kein Erfolg)
    m.total = files.length; m.opaque = opaque; m.checked = Date.now();
    m.complete = !ac.signal.aborted && !full && files.length > 0 && DL.job.failed === 0 && DL.job.done === files.length && opaque === 0;
    if (!files.length && !ac.signal.aborted) DL.job.failed = Math.max(1, DL.job.failed);
    dlMeta.set(meta);
    if (full) { DL.queue.length = 0; alertNote(t('dl_full')); }
    else if (DL.job.failed && !ac.signal.aborted) alertNote(t('dl_failed').replace('{n}', DL.job.failed) + ' ' + t('dl_retry_hint'));
    if (ac.signal.aborted) DL.queue.length = 0;
  }
  DL.job = null; DL.running = false; drawDlToast();
  try { await lock?.release(); } catch {}
  if (location.hash === '#downloads') viewDownloads(); else if (location.hash === '#reciter') viewReciter();
}
function drawDlToast() {
  let el = $('dlToast');
  if (!DL.job) { el?.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'dlToast'; el.className = 'dl-toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  const j = DL.job, pct = j.total ? Math.round(j.done / j.total * 100) : 0;
  el.innerHTML = `<div class="dl-t"><b>${esc(t('dl_progress'))}</b> · ${esc(dlLabel(j.g))}</div>
    <div class="dl-bar"><span style="width:${pct}%"></span></div>
    <div class="dl-t muted">${j.done}/${j.total || '…'} · ${fmtSize(j.bytes)}${DL.queue.length ? ` · +${DL.queue.length}` : ''}</div>
    <button class="btn ghost" id="dlStop">${esc(t('dl_cancel'))}</button>`;
  $('dlStop').onclick = () => { DL.queue.length = 0; j.ac.abort(); };
}
// Löschen: Dateien, die ein anderes geladenes Paket auch braucht (z. B. ganzer Rezitator und einzelne Sure), bleiben.
// Kann die Dateiliste eines anderen Pakets nicht ermittelt werden (offline), wird nichts gelöscht.
async function dlDelete(g) {
  const meta = dlMeta.get();
  const files = await dlFiles(g);
  const keep = new Set();
  for (const o of Object.keys(meta)) if (o !== g && meta[o]?.files) for (const f of await dlFiles(o)) keep.add(f.url);
  const cs = {};
  for (const f of files) { if (keep.has(f.url)) continue; const c = cs[f.cache] || (cs[f.cache] = await caches.open(f.cache)); await c.delete(f.url); }
  delete meta[g]; dlMeta.set(meta);
}
// Abgleich mit dem tatsächlichen Speicher (z. B. nach Löschung durch das Gerät): «offline» nur, wenn alle Dateien da sind
async function dlReconcile(meta) {
  let changed = false; const keyCache = {};
  for (const g of Object.keys(meta)) {
    const m = meta[g]; if (!m?.files) continue;
    let files; try { files = await dlFiles(g); } catch { continue; }
    const byCache = {};
    for (const f of files) (byCache[f.cache] = byCache[f.cache] || []).push(f.url);
    let have = 0;
    for (const [cn, urls] of Object.entries(byCache)) {
      const keys = keyCache[cn] || (keyCache[cn] = new Set((await (await caches.open(cn)).keys()).map(r => r.url)));
      have += urls.filter(u => keys.has(u)).length;
    }
    const complete = files.length > 0 && have === files.length && !m.opaque;
    if (m.have !== have || m.total !== files.length || m.complete !== complete) { m.have = have; m.total = files.length; m.complete = complete; changed = true; }
  }
  return changed;
}
async function audioKeys() { try { return new Set((await (await caches.open(C_AUDIO)).keys()).map(r => r.url)); } catch { return new Set(); } }

async function viewDownloads() {
  setHeader(t('dl_title'), 'settings');
  loading();
  const meta = dlMeta.get();
  const sel = new Set(store.get('dlSel', ['app', 'text']));
  let est = {}, persisted = false, quota = null;
  const g = GEN;
  try { persisted = await navigator.storage?.persisted?.(); quota = await navigator.storage?.estimate?.(); } catch {}
  const all = await reciters().catch(() => []);
  if (!live(g)) return;
  const recGroups = [...new Set([...S.favReciters, ...(S.reciter ? [recKey(S.reciter)] : []),
    ...Object.keys(meta).filter(k => k.startsWith('rec:')).map(k => k.slice(4))])].map(k => 'rec:' + k);
  const groups = { text: ['app', 'text', 'hadith'], read: Object.keys(READ_RECITERS).map(k => 'read:' + k), rec: recGroups, book: Object.keys(HUMAN).map(k => 'book:' + k) };
  if (!PV && 'caches' in window) { try { if (await dlReconcile(meta)) dlMeta.set(meta); } catch {} if (!live(g)) return; }
  const row = g => {
    const m = meta[g];
    const cnt = m?.total ? ` · ${m.have ?? m.files}/${m.total}` : '';
    const state = m?.complete ? `<span class="ok">${IC('check')} ${esc(t('dl_done'))} · ${fmtSize(m.bytes)}${cnt}</span>`
      : m?.files ? `<span>${esc(t('dl_partial_short'))} · ${fmtSize(m.bytes)}${cnt}${m.opaque ? ' · ' + esc(t('dl_unverified').replace('{n}', m.opaque)) : ''}</span>` : '';
    return `<li class="dl-row"><label class="check"><input type="checkbox" data-g="${esc(g)}" ${sel.has(g) ? 'checked' : ''}>
      <span class="main"><span class="t">${esc(dlLabel(g))}</span><span class="s"><span data-size="${esc(g)}">${esc(t('dl_est'))} …</span> ${state}</span></span></label>
      ${m?.files ? `<button class="icon-btn" data-del="${esc(g)}" aria-label="${esc(t('dl_delete'))}">${IC('trash')}</button>` : ''}</li>`;
  };
  const free = quota?.quota ? quota.quota - quota.usage : null;
  view.innerHTML = `
    <div class="hero"><span>${esc(t('dl_storage'))}</span>
      <span class="big">${quota ? fmtSize(quota.usage) : '–'}</span>
      <span>${free != null ? esc(t('dl_free').replace('{free}', fmtSize(free))) : ''}</span></div>
    <p class="note">${esc(persisted ? t('dl_persisted') : t('dl_not_persisted'))} ${persisted ? '' : `<button class="btn ghost" id="persist">${esc(t('dl_persist'))}</button>`}</p>
    <div class="dl-sum"><span>${esc(t('dl_selected'))}: <b id="selSize">…</b></span><button class="btn" id="dlGo">${IC('download')} ${esc(t('dl_start'))}</button></div>
    <p class="muted">${esc(t('dl_keep_open'))}</p>
    <h2>${esc(t('dl_sec_text'))}</h2><ul class="dl-list">${groups.text.map(row).join('')}</ul>
    <h2>${esc(t('dl_sec_read'))}</h2><p class="muted">${esc(t('dl_read_hint'))}</p><ul class="dl-list">${groups.read.map(row).join('')}</ul>
    <h2>${esc(t('dl_sec_rec'))}</h2><p class="muted">${esc(t('dl_rec_hint'))}</p><ul class="dl-list" id="recList">${groups.rec.map(row).join('')}</ul>
    <input class="search" id="recQ" type="search" placeholder="${esc(t('dl_search'))}"><ul class="list" id="recHits"></ul>
    <h2>${esc(t('dl_sec_book'))}</h2><ul class="dl-list">${groups.book.map(row).join('')}</ul>
    <h2>${esc(t('dl_everything'))}</h2>
    <p id="allSize" class="muted">…</p>
    <p class="note">${esc(t('dl_offline_note'))}</p>`;
  const drawSel = async () => {
    let sum = 0, unknown = false;
    for (const g of sel) { if (!(g in est)) est[g] = await dlEstimate(g).catch(() => 0); if (!est[g]) unknown = true; sum += Math.max(0, est[g] - (meta[g]?.complete ? est[g] : meta[g]?.bytes || 0)); }
    if ($('selSize')) $('selSize').textContent = (unknown ? '> ' : '') + fmtSize(sum);
    return sum;
  };
  const fill = async g => { if (!(g in est)) est[g] = await dlEstimate(g).catch(() => 0);
    const el = view.querySelector(`[data-size="${CSS.escape(g)}"]`); if (el) el.textContent = est[g] ? `${t('dl_est')} ${fmtSize(est[g])}` : t('dl_unknown'); };
  view.addEventListener('change', e => { const c = e.target.closest('[data-g]'); if (!c) return;
    c.checked ? sel.add(c.dataset.g) : sel.delete(c.dataset.g); store.set('dlSel', [...sel]); drawSel(); });
  view.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { b.disabled = true;
    try { await dlDelete(b.dataset.del); } catch { alertNote(t('dl_delete_offline')); }
    if (live(g)) viewDownloads(); });
  $('persist') && ($('persist').onclick = async () => { await navigator.storage?.persist?.().catch(() => {}); viewDownloads(); });
  $('dlGo').onclick = async () => {
    const list = [...sel].filter(g => !meta[g]?.complete);
    if (!list.length) return;
    const need = await drawSel();
    const go = () => { closeSheet(); runDownload(list); };
    if (free != null && need > free) {
      openSheet(`<p>${esc(t('dl_space_warn').replace('{sel}', fmtSize(need)).replace('{free}', fmtSize(free)))}</p><button class="btn" id="goAnyway">${esc(t('dl_start_anyway'))}</button>`);
      $('goAnyway').onclick = go;
    } else go();
  };
  $('recQ').oninput = e => {
    const q = e.target.value.trim().toLowerCase();
    $('recHits').innerHTML = q.length < 2 ? '' : all.filter(r => r.name.toLowerCase().includes(q) || r.moshaf.toLowerCase().includes(q)).slice(0, 30).map(r =>
      `<li><button class="row" data-add="${esc(recKey(r))}"><span class="main"><span class="t">${esc(r.name)}</span><span class="s">${esc(r.moshaf)} · ${esc(t('dl_est'))} ${fmtSize(refSize(r.list))}</span></span>${IC('plus')}</button></li>`).join('');
  };
  $('recHits').onclick = e => { const b = e.target.closest('[data-add]'); if (!b) return; const g = 'rec:' + b.dataset.add;
    if (!view.querySelector(`[data-g="${CSS.escape(g)}"]`)) { $('recList').insertAdjacentHTML('beforeend', row(g)); }
    sel.add(g); store.set('dlSel', [...sel]); view.querySelector(`[data-g="${CSS.escape(g)}"]`).checked = true; fill(g); drawSel(); };
  [...groups.text, ...groups.read, ...groups.rec, ...groups.book].forEach(g => fill(g));
  drawSel();
  // Gesamtgrösse «alles»: alle Aufnahmen von mp3quran.net (geschätzt) + Mitlese-Rezitationen + Hörbuch + Texte
  (async () => {
    let recAll = all.reduce((a, r) => a + refSize(r.list), 0), read = 0, book = 0, rest = 0;
    for (const g of groups.read) { if (!(g in est)) est[g] = await dlEstimate(g).catch(() => 0); read += est[g]; }
    for (const g of groups.book) { if (!(g in est)) est[g] = await dlEstimate(g).catch(() => 0); book += est[g]; }
    for (const g of groups.text) { if (!(g in est)) est[g] = await dlEstimate(g).catch(() => 0); rest += est[g]; }
    if ($('allSize')) $('allSize').textContent = t('dl_all_sizes')
      .replace('{all}', fmtSize(recAll + read + book + rest)).replace('{rec}', fmtSize(recAll)).replace('{n}', all.length)
      .replace('{read}', fmtSize(read)).replace('{book}', fmtSize(book)).replace('{text}', fmtSize(rest));
  })();
}

// ---------- Einstellungen ----------
// Hörbuch: belegte Übersetzung zum Anhören, gelesen von einem Sprecher. Während der Wiedergabe zeigt die
// Live-Anzeige über dem Player den aktuellen Vers auf Arabisch und in der Übersetzung.
async function viewHoerbuch() {
  setHeader(t('hb_title'), 'listen');
  loading();
  const g = GEN;
  let list;
  try { list = await chapters(); } catch { return failed(viewHoerbuch, g); }
  if (!live(g)) return;
  const l = clang(), id = HB_ID[l], h = HUMAN[id], hum = human(id);
  view.innerHTML = `${clangChips(l)}
    <div class="note hb-info">
      <p><b>${esc(TR[id].name)}</b> (${esc(LANG_NAME[l])})</p>
      <p>${hum ? esc(t('hb_rec').replace('{reader}', h.reader || t('voice_reader_unnamed')).replace('{src}', h.src)) : esc(t('hb_device'))}</p>
      <p class="muted">${esc(t(h?.kind === 'surah' ? 'hb_how_surah' : 'hb_how_verse'))}</p></div>
    <input class="search" id="q" type="search" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}">
    <ul class="slist" id="sl"></ul>`;
  view.querySelectorAll('[data-clang]').forEach(b => b.onclick = () => { setClang(b.dataset.clang); viewHoerbuch(); });
  const draw = q => {
    q = q.trim().toLowerCase();
    $('sl').innerHTML = list.filter(c => !q || String(c.id) === q || c.name_simple.toLowerCase().includes(q) || trName(c).toLowerCase().includes(q))
      .map(c => surahRow(c, `#surah-${c.id}`).replace('<a class="srow"', `<a class="srow" data-hb="${c.id}"`)).join('');
  };
  draw('');
  $('q').oninput = e => draw(e.target.value);
  $('sl').onclick = e => { const b = e.target.closest('[data-hb]'); if (!b) return; startHoerbuch(+b.dataset.hb, 1, l); };
}

function viewSettings() {
  setHeader(t('tab_settings'), 'more');
  view.innerHTML = `
    <a class="row dl-link" href="#downloads"><span class="num">${ICON.download}</span><span class="main"><span class="t">${esc(t('dl_title'))}</span><span class="s">${esc(t('dl_link_hint'))}</span></span>›</a>
    <fieldset><legend>${esc(t('ui_language'))}</legend>
      <div class="chips wrap">${['de', 'sq', 'en', 'ar'].map(k => `<button class="chip ${k === S.lang ? 'on' : ''}" data-l="${k}">${esc(I18N[k].name)}</button>`).join('')}</div>
      <p class="muted">${esc(t('ui_language_note'))}</p></fieldset>
    <fieldset><legend>${esc(t('content_lang'))}</legend>
      <div id="setClang">${clangChips()}</div>
      <p class="muted">${esc(t('content_lang_note'))}</p>
      <label class="check"><input type="checkbox" id="trAll" ${S.trAll ? 'checked' : ''}> ${esc(t('tr_all'))}</label></fieldset>
    <fieldset><legend>${esc(t('show_translations'))}</legend>
      ${['de', 'sq', 'en'].map(l => `<p class="grp">${esc(LANG_NAME[l])}</p>` + TRANSLATIONS.filter(x => x.lang === l)
        .map(x => `<label class="check"><input type="checkbox" data-tr="${x.id}" ${S.transIds.includes(x.id) ? 'checked' : ''}> ${esc(x.name)}</label>`).join('')).join('')}
      <label class="check"><input type="checkbox" id="wbwInline" ${S.wbwInline ? 'checked' : ''}> ${esc(t('show_wbw_inline'))}</label>
      <label class="f">${esc(t('translit'))}<select id="translit">${['qc', 'off'].map(k =>
        `<option value="${k}" ${S.translit === k ? 'selected' : ''}>${esc(t('translit_' + k))}</option>`).join('')}</select></label>
      <label class="f">${esc(t('arabic_size'))}<input id="arSize" type="range" min="22" max="48" value="${S.arSize}"></label>
      <div class="arabic" lang="ar" id="arPrev">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
    </fieldset>
    <fieldset><legend>${esc(t('follow_along'))}</legend>
      <label class="f">${esc(t('read_reciter'))}<select id="readReciter">${Object.entries(READ_RECITERS).map(([k, n]) =>
        `<option value="${k}" ${+k === S.readReciter ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <label class="check"><input type="checkbox" id="live" ${S.live ? 'checked' : ''}> ${esc(t('live_highlight'))}</label>
      <label class="check"><input type="checkbox" id="follow" ${S.follow ? 'checked' : ''}> ${esc(t('follow_scroll'))}</label>
      <label class="f">${esc(t('speed'))} <b id="setRateVal">${fmtRate(S.rate)}</b><input id="setRate" type="range" min="0.5" max="2" step="0.1" value="${S.rate}"></label>
    </fieldset>
    <fieldset><legend>${esc(t('tts_title'))}</legend>
      <label class="f">${esc(t('tts_mode'))}<select id="tts">${['off', 'after', 'only'].map(k =>
        `<option value="${k}" ${S.tts === k ? 'selected' : ''}>${esc(t('tts_' + k))}</option>`).join('')}</select></label>
      <label class="f">${esc(t('tts_which'))}<select id="ttsId">${TRANSLATIONS.map(x =>
        `<option value="${x.id}" ${x.id === S.ttsId ? 'selected' : ''}>${esc(LANG_NAME[x.lang] + ' – ' + x.name + (HUMAN[x.id] ? ' – ' + t('rec_mark') : ''))}</option>`).join('')}</select></label>
      <label class="f">${esc(t('tts_voice'))}<select id="voice">${['human', 'device'].map(k =>
        `<option value="${k}" ${S.voice === k ? 'selected' : ''}>${esc(t('voice_' + k))}</option>`).join('')}</select></label>
      <p class="muted" id="ttsInfo"></p>
      <button type="button" class="btn ghost" id="ttsTest">${IC('speaker')} ${esc(t('tts_test'))}</button>
    </fieldset>
    <div id="modSettings"></div>
    <fieldset><legend>${esc(t('about'))}</legend>
      <p>${esc(t('install_hint'))}</p><p class="muted">${esc(t('offline_saved'))}</p>
      <h2>${esc(t('sources_title'))}</h2>
      <ul class="muted">
        <li>${esc(t('src_quran'))}</li>
        <li>${esc(t('src_translators'))}: ${TRANSLATIONS.map(x => esc(x.name) + ' (' + x.lang.toUpperCase() + ')').join(', ')}</li>
        <li>${esc(t('src_names'))}</li>
        <li>${esc(t('src_recitations'))}</li>
        <li>${esc(t('src_human'))}: ${Object.entries(HUMAN).map(([id, h]) => esc(`${TR[id].name} – ${h.reader ? h.reader + ', ' : ''}${h.src}`)).join('; ')}</li>
        <li>${esc(t('src_duas'))}</li>
      </ul></fieldset>`;
  view.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { S.lang = b.dataset.l; save('lang'); applyLang(); route(); });
  $('setClang').onclick = e => { const b = e.target.closest('[data-clang]'); if (!b) return; setClang(b.dataset.clang); $('setClang').innerHTML = clangChips(); };
  $('trAll').onchange = e => { S.trAll = e.target.checked; save('trAll'); };
  view.querySelectorAll('[data-tr]').forEach(c => c.onchange = () => {
    const id = +c.dataset.tr; S.transIds = S.transIds.filter(x => x !== id); if (c.checked) S.transIds.push(id); save('transIds'); });
  $('wbwInline').onchange = e => { S.wbwInline = e.target.checked; save('wbwInline'); };
  $('translit').onchange = e => { S.translit = e.target.value; save('translit'); };
  $('readReciter').onchange = e => { S.readReciter = +e.target.value; save('readReciter'); };
  $('live').onchange = e => { S.live = e.target.checked; save('live'); if (!S.live) document.querySelectorAll('.w.live').forEach(x => x.classList.remove('live')); };
  $('follow').onchange = e => { S.follow = e.target.checked; save('follow'); };
  $('setRate').oninput = e => { setRate(+e.target.value); $('setRateVal').textContent = fmtRate(S.rate); };
  const ttsInfo = () => {
    const h = human(S.ttsId);
    $('ttsInfo').textContent = h
      ? t('tts_human_note').replace('{reader}', h.reader || t('voice_reader_unnamed')).replace('{src}', h.src) + ' ' + (h.kind === 'surah' ? t('tts_human_surah') : '')
      : t('tts_note') + ' ' + (HUMAN[S.ttsId] ? '' : t('tts_no_human')) + ' ' + (ttsAvailable(S.ttsId) ? '' : t('tts_no_voice'));
  };
  $('voice').onchange = e => { S.voice = e.target.value; save('voice'); ttsInfo(); };
  $('tts').onchange = e => { S.tts = e.target.value; save('tts'); };
  $('ttsId').onchange = e => { S.ttsId = +e.target.value; save('ttsId'); ttsInfo(); };
  $('ttsTest').onclick = () => human(S.ttsId)?.kind === 'surah' ? playBook(1) : speakKey('1:1', () => { setPP(false); });
  ttsInfo(); if ('speechSynthesis' in window) speechSynthesis.addEventListener?.('voiceschanged', ttsInfo);
  $('arSize').oninput = e => { S.arSize = +e.target.value; save('arSize'); document.documentElement.style.setProperty('--ar-size', S.arSize + 'px'); };
  for (const m of MODS) if (typeof m.settings === 'function') {
    const fs = document.createElement('fieldset');
    fs.innerHTML = `<legend>${esc(t(m.menu?.[0]?.label || m.id))}</legend><div></div>`;
    $('modSettings').append(fs);
    try { m.settings(fs.lastElementChild, makeCtx(m)); } catch (e) { console.error(e); }
  }
}

// ---------- Router ----------
function route() {
  // Lebenszyklus: alte Route beenden (Abbruch laufender Abrufe, Beobachter/Timer aufräumen), neue Seite anlegen
  GEN++;
  for (const f of DISPOSE.splice(0)) { try { f(); } catch (e) { console.error(e); } }
  try { ROUTE_AC?.abort(); } catch {}
  ROUTE_AC = new AbortController();
  view = document.createElement('div'); view.className = 'vpage';
  viewRoot.replaceChildren(view);
  closeSheet();
  if (readerSurah && !location.hash.startsWith('#surah-')) readerSurah = 0;
  let h = location.hash.slice(1);
  try { h = decodeURIComponent(h); } catch {}
  if (!h || h === 'home') h = 'start';
  const parts = h.split('-');
  window.scrollTo(0, 0);
  for (let i = parts.length; i > 0; i--) {
    const r = MROUTES[parts.slice(0, i).join('-')];
    if (r) {
      setHeader(t(r.mod.menu?.[0]?.label || r.mod.id), h === 'start' ? null : 'more');
      const g = GEN;
      try { return Promise.resolve(r.fn(makeCtx(r.mod, g), parts.slice(i))).catch(e => { console.error(e); failed(route, g); }); }
      catch (e) { console.error(e); return failed(route); }
    }
  }
  const [name, a, b] = parts;
  if (name === 'surah') return viewSurah(+a, +b || null);
  if (name === 'dua') return viewDua(+a);
  ({ start: viewHomeFallback, read: viewRead, listen: viewListen, reciter: viewReciter, duas: viewDuas, prayer: viewPrayer,
     more: viewMore, settings: viewSettings, downloads: viewDownloads, hoerbuch: viewHoerbuch }[name] || viewHomeFallback)();
}
addEventListener('hashchange', route);
addEventListener('hashchange', () => setTimeout(updateLive, 0));
function boot() {
  if (booted) return;
  booted = true;
  applyLang();
  route();
}
// Module werden nach app.js geladen; erst danach starten.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot);

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
