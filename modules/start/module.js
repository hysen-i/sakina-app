// Modul «start»: Startseite mit wählbaren Widgets, Aya des Tages, nächstes Gebet mit Gebets-Tracker, Tasbih-Zähler.
// Inhalte: Koranvers und Übersetzung kommen über ctx.quran.verse (Quran.com, belegte Übersetzer).
// Tasbih nach dem Gebet: Wortlaut und Anzahl nach Sahih Muslim 597 (nur Arabisch, keine eigene Übersetzung).
(function () {
'use strict';
const SKI = (n, c) => (window.Sakina && window.Sakina.icon ? window.Sakina.icon(n, c) : '');


const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const ALL_TIMES = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

// Bekannte, in sich geschlossene Verse für die «Aya des Tages» (nur Auswahl der Stellen, Text kommt von Quran.com).
const AYAT = ['2:152', '2:153', '2:186', '2:201', '2:255', '2:286', '3:8', '3:26', '3:139', '3:173', '3:190', '3:200', '4:28',
  '6:162', '7:23', '7:56', '7:156', '8:46', '9:51', '9:129', '10:62', '11:88', '12:87', '13:11', '13:28', '14:7', '14:41',
  '15:49', '16:18', '16:90', '16:97', '17:23', '17:24', '17:80', '18:10', '18:46', '20:25', '20:114', '21:83', '21:87',
  '23:118', '24:35', '25:63', '25:74', '28:24', '28:77', '29:45', '29:69', '30:21', '31:17', '33:21', '33:41', '33:56',
  '35:15', '39:10', '39:53', '40:60', '41:34', '42:30', '47:7', '49:10', '49:13', '50:16', '51:56', '55:13', '57:4',
  '59:18', '59:22', '64:11', '65:2', '65:3', '66:8', '67:2', '73:20', '87:14', '93:5', '94:5', '94:6', '112:1'];
const FALLBACK_TR = { de: 27, sq: 89, en: 20 }; // nur falls ctx.quran fehlt: Bubenheim/Elyas, Sherif Ahmeti, Saheeh International

// Tasbih nach dem Pflichtgebet, Sahih Muslim 597 (Abu Huraira): je 33-mal, zur Vervollständigung der 100 das Tahlil.
const TASBIH = [
  { ar: 'سُبْحَانَ ٱللَّٰهِ', n: 33 },
  { ar: 'ٱلْحَمْدُ لِلَّٰهِ', n: 33 },
  { ar: 'ٱللَّٰهُ أَكْبَرُ', n: 33 },
  { ar: 'لَا إِلَٰهَ إِلَّا ٱللَّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', n: 1 }
];

const I18N = {
  de: {
    start_title: 'Start', start_customize: 'Startseite anpassen', start_done: 'Fertig', start_up: 'Nach oben', start_down: 'Nach unten',
    start_widgets_hint: 'Wähle, welche Kärtchen die Startseite zeigt, und ordne sie mit den Pfeilen.',
    start_w_prayer: 'Nächstes Gebet und Gebets-Tracker', start_w_aya: 'Aya des Tages', start_w_tasbih: 'Tasbih nach dem Gebet',
    start_next: 'Nächstes Gebet', start_in: 'in {h} h {m} min', start_tomorrow: 'morgen',
    start_prayed_q: 'Heute gebetet', start_tracker: 'Gebets-Tracker', start_tracker_open: 'Verlauf ansehen',
    start_aya: 'Aya des Tages', start_read_surah: 'In der Sure lesen', start_no_tr: 'Für diese Sprache ist keine Übersetzung gewählt.',
    start_load_err: 'Konnte nicht geladen werden.', start_retry: 'Nochmals',
    start_tasbih: 'Tasbih nach dem Gebet', start_tasbih_src: 'Sahih Muslim 597', start_reset: 'Zurücksetzen', start_tap: 'Tippen zum Zählen',
    start_complete: 'Vollständig (100)',
    start_p_fajr: 'Fajr', start_p_sunrise: 'Sonnenaufgang', start_p_dhuhr: 'Dhuhr', start_p_asr: 'Asr', start_p_maghrib: 'Maghrib', start_p_isha: 'Isha', start_p_witr: 'Witr',
    start_week: 'Diese Woche', start_streak: 'Tage in Folge alle Gebete', start_rate: 'Gebete erfüllt',
    start_prev_week: 'Vorherige Woche', start_next_week: 'Nächste Woche', start_witr: 'Witr im Tracker mitzählen',
    start_tracker_note: 'Die Einträge bleiben nur auf diesem Gerät gespeichert.', start_settings: 'Startseite und Tracker',
    start_empty: 'Keine Kärtchen gewählt.'
  },
  en: {
    start_title: 'Home', start_customize: 'Customise home', start_done: 'Done', start_up: 'Move up', start_down: 'Move down',
    start_widgets_hint: 'Choose which cards the home screen shows and order them with the arrows.',
    start_w_prayer: 'Next prayer and prayer tracker', start_w_aya: 'Verse of the day', start_w_tasbih: 'Tasbih after prayer',
    start_next: 'Next prayer', start_in: 'in {h} h {m} min', start_tomorrow: 'tomorrow',
    start_prayed_q: 'Prayed today', start_tracker: 'Prayer tracker', start_tracker_open: 'View history',
    start_aya: 'Verse of the day', start_read_surah: 'Read in surah', start_no_tr: 'No translation selected for this language.',
    start_load_err: 'Could not be loaded.', start_retry: 'Retry',
    start_tasbih: 'Tasbih after prayer', start_tasbih_src: 'Sahih Muslim 597', start_reset: 'Reset', start_tap: 'Tap to count',
    start_complete: 'Complete (100)',
    start_p_fajr: 'Fajr', start_p_sunrise: 'Sunrise', start_p_dhuhr: 'Dhuhr', start_p_asr: 'Asr', start_p_maghrib: 'Maghrib', start_p_isha: 'Isha', start_p_witr: 'Witr',
    start_week: 'This week', start_streak: 'days in a row with all prayers', start_rate: 'prayers completed',
    start_prev_week: 'Previous week', start_next_week: 'Next week', start_witr: 'Count Witr in tracker',
    start_tracker_note: 'Entries are stored only on this device.', start_settings: 'Home and tracker',
    start_empty: 'No cards selected.'
  },
  sq: {
    start_title: 'Kreu', start_customize: 'Përshtat faqen kryesore', start_done: 'Gati', start_up: 'Lart', start_down: 'Poshtë',
    start_widgets_hint: 'Zgjidh cilat karta shfaq faqja kryesore dhe rendit ato me shigjeta.',
    start_w_prayer: 'Namazi i radhës dhe ndjekja e namazit', start_w_aya: 'Ajeti i ditës', start_w_tasbih: 'Tesbihati pas namazit',
    start_next: 'Namazi i radhës', start_in: 'pas {h} orë {m} min', start_tomorrow: 'nesër',
    start_prayed_q: 'Falur sot', start_tracker: 'Ndjekja e namazit', start_tracker_open: 'Shiko historikun',
    start_aya: 'Ajeti i ditës', start_read_surah: 'Lexo në sure', start_no_tr: 'Për këtë gjuhë nuk është zgjedhur përkthim.',
    start_load_err: 'Nuk u ngarkua.', start_retry: 'Provo përsëri',
    start_tasbih: 'Tesbihati pas namazit', start_tasbih_src: 'Sahih Muslim 597', start_reset: 'Rifillo', start_tap: 'Prek për të numëruar',
    start_complete: 'I plotë (100)',
    start_p_fajr: 'Sabahu', start_p_sunrise: 'Lindja e diellit', start_p_dhuhr: 'Dreka', start_p_asr: 'Ikindia', start_p_maghrib: 'Akshami', start_p_isha: 'Jacia', start_p_witr: 'Vitri',
    start_week: 'Këtë javë', start_streak: 'ditë radhazi me të gjitha namazet', start_rate: 'namaze të falura',
    start_prev_week: 'Java e kaluar', start_next_week: 'Java tjetër', start_witr: 'Numëro edhe vitrin',
    start_tracker_note: 'Shënimet ruhen vetëm në këtë pajisje.', start_settings: 'Faqja kryesore dhe ndjekja',
    start_empty: 'Asnjë kartë e zgjedhur.'
  },
  ar: {
    start_title: 'الرئيسية', start_customize: 'تخصيص الصفحة الرئيسية', start_done: 'تم', start_up: 'إلى الأعلى', start_down: 'إلى الأسفل',
    start_widgets_hint: 'اختر البطاقات التي تظهر في الصفحة الرئيسية ورتّبها بالأسهم.',
    start_w_prayer: 'الصلاة القادمة ومتابعة الصلوات', start_w_aya: 'آية اليوم', start_w_tasbih: 'التسبيح بعد الصلاة',
    start_next: 'الصلاة القادمة', start_in: 'بعد {h} س {m} د', start_tomorrow: 'غدًا',
    start_prayed_q: 'صلّيت اليوم', start_tracker: 'متابعة الصلوات', start_tracker_open: 'عرض السجل',
    start_aya: 'آية اليوم', start_read_surah: 'اقرأ في السورة', start_no_tr: 'لم تُختر ترجمة لهذه اللغة.',
    start_load_err: 'تعذّر التحميل.', start_retry: 'أعد المحاولة',
    start_tasbih: 'التسبيح بعد الصلاة', start_tasbih_src: 'صحيح مسلم ٥٩٧', start_reset: 'إعادة', start_tap: 'اضغط للعدّ',
    start_complete: 'تمام المئة',
    start_p_fajr: 'الفجر', start_p_sunrise: 'الشروق', start_p_dhuhr: 'الظهر', start_p_asr: 'العصر', start_p_maghrib: 'المغرب', start_p_isha: 'العشاء', start_p_witr: 'الوتر',
    start_week: 'هذا الأسبوع', start_streak: 'أيام متتالية بكل الصلوات', start_rate: 'صلوات مؤداة',
    start_prev_week: 'الأسبوع السابق', start_next_week: 'الأسبوع التالي', start_witr: 'احتساب الوتر في المتابعة',
    start_tracker_note: 'تُحفظ البيانات على هذا الجهاز فقط.', start_settings: 'الرئيسية والمتابعة',
    start_empty: 'لم تُختر أي بطاقة.'
  }
};

const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k]);
const DAY = 864e5;
const noon = (y, m, d) => new Date(y, m - 1, d, 12);
const addDays = (date, n) => { const x = new Date(date); x.setDate(x.getDate() + n); x.setHours(12, 0, 0, 0); return x; };
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// Albanisch fehlt in manchen Browsern (z. B. Chrome) in Intl: dann eigene Monats-/Wochentagsnamen.
const SQ = { wl: ['e diel', 'e hënë', 'e martë', 'e mërkurë', 'e enjte', 'e premte', 'e shtunë'], ws: ['Die', 'Hën', 'Mar', 'Mër', 'Enj', 'Pre', 'Sht'],
  wn: ['D', 'H', 'M', 'M', 'E', 'P', 'Sh'], ml: ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'],
  ms: ['jan', 'shk', 'mar', 'pri', 'maj', 'qer', 'korr', 'gush', 'sht', 'tet', 'nën', 'dhj'] };
let sqOk = null;
function fmtDate(lang, d, o) {
  const tag = { de: 'de-CH', sq: 'sq', en: 'en-GB', ar: 'ar' }[lang] || 'de-CH';
  if (lang === 'sq' && sqOk === null) { try { sqOk = Intl.DateTimeFormat.supportedLocalesOf(['sq']).length > 0; } catch { sqOk = false; } }
  if (lang !== 'sq' || sqOk) { try { return new Intl.DateTimeFormat(tag, o).format(d); } catch { return d.toLocaleDateString(); } }
  const wd = o.weekday ? SQ[{ long: 'wl', short: 'ws', narrow: 'wn' }[o.weekday]][d.getDay()] : '';
  const md = [o.day && d.getDate(), o.month && (o.month === 'long' ? SQ.ml : SQ.ms)[d.getMonth()], o.year && d.getFullYear()].filter(Boolean).join(' ');
  return [wd, md].filter(Boolean).join(', ');
}
const num = (ctx, n) => ctx.lang === 'ar' ? new Intl.NumberFormat('ar-u-nu-arab', { useGrouping: false }).format(n) : String(n);

// ---------- Gebetszeiten (über ctx.prayer, sonst direkt window.Prayer) ----------
function prayerSettings(ctx) { return (ctx.prayer && ctx.prayer.settings) || {}; }
function tz(ctx) { return prayerSettings(ctx).tz || Intl.DateTimeFormat().resolvedOptions().timeZone; }
function timesFor(ctx, offsetDays) {
  const P = prayerSettings(ctx);
  if (!offsetDays && ctx.prayer && ctx.prayer.today) return ctx.prayer.today();
  if (window.Prayer && P.lat != null) return window.Prayer.compute(window.Prayer.ymdIn(tz(ctx), new Date(Date.now() + offsetDays * DAY)), P.lat, P.lng, P);
  if (ctx.prayer && ctx.prayer.compute) return ctx.prayer.compute(new Date(Date.now() + offsetDays * DAY));
  return null;
}
const fmtTime = (ctx, d) => d ? new Intl.DateTimeFormat(ctx.lang === 'ar' ? 'ar' : 'de-CH', { timeZone: tz(ctx), hour: '2-digit', minute: '2-digit' }).format(d) : '–';
// Heutiges Datum in der Zeitzone des Gebets-Standorts
function todayKey(ctx) {
  try {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz(ctx), year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    return p;
  } catch { return dateKey(new Date()); }
}
const keyToDate = k => { const [y, m, d] = k.split('-').map(Number); return noon(y, m, d); };

// ---------- Tracker-Speicher ----------
const trAll = ctx => ctx.store.get('tracker', {});
function trToggle(ctx, key, p, on) {
  const T = trAll(ctx); const day = T[key] || {};
  if (on) day[p] = 1; else delete day[p];
  if (Object.keys(day).length) T[key] = day; else delete T[key];
  ctx.store.set('tracker', T);
}
const trList = ctx => ctx.store.get('witr', false) ? PRAYERS.concat('witr') : PRAYERS;
function checksHtml(ctx, key, idPrefix) {
  const day = trAll(ctx)[key] || {};
  return `<div class="start-checks">${trList(ctx).map(p => `<label class="start-check ${day[p] ? 'on' : ''}">
    <input type="checkbox" data-p="${p}" data-k="${key}" ${day[p] ? 'checked' : ''} id="${idPrefix}-${key}-${p}">
    <span class="start-check-box" aria-hidden="true">${SKI('check')}</span><span class="start-check-l">${ctx.esc(ctx.t('start_p_' + p))}</span></label>`).join('')}</div>`;
}
function bindChecks(el, ctx, after) {
  el.querySelectorAll('input[data-p]').forEach(c => c.onchange = () => {
    trToggle(ctx, c.dataset.k, c.dataset.p, c.checked);
    c.closest('.start-check').classList.toggle('on', c.checked);
    if (c.checked && navigator.vibrate) navigator.vibrate(15);
    after && after();
  });
}
function streak(ctx) {
  const T = trAll(ctx), list = trList(ctx); let n = 0; let d = keyToDate(todayKey(ctx));
  const full = k => list.every(p => (T[k] || {})[p]);
  if (!full(dateKey(d))) d = addDays(d, -1); // heute zählt erst, wenn vollständig
  while (full(dateKey(d)) && n < 3650) { n++; d = addDays(d, -1); }
  return n;
}

// ---------- Widget: nächstes Gebet + Tracker ----------
let prTimer = 0;
function widgetPrayer(el, ctx) {
  const draw = () => {
    if (!el.isConnected) { clearInterval(prTimer); return; }
    const today = timesFor(ctx, 0), now = Date.now();
    let next = today && PRAYERS.find(k => today[k] && +today[k] > now), when = next ? today[next] : null, tmr = false;
    if (today && !next) { const t2 = timesFor(ctx, 1); next = 'fajr'; when = t2 && t2.fajr; tmr = true; }
    const mins = when ? Math.max(0, Math.round((+when - now) / 60000)) : 0;
    const key = todayKey(ctx);
    el.innerHTML = `<div class="start-prayer">
      ${today ? `<a class="start-next" href="#prayer">
        <span class="start-next-l">${ctx.esc(ctx.t('start_next'))}${tmr ? ' · ' + ctx.esc(ctx.t('start_tomorrow')) : ''}</span>
        <span class="start-next-big">${ctx.esc(ctx.t('start_p_' + next))} <b>${ctx.esc(fmtTime(ctx, when))}</b></span>
        <span class="start-next-l">${ctx.esc(fill(ctx.t('start_in'), { h: num(ctx, Math.floor(mins / 60)), m: num(ctx, mins % 60) }))}</span></a>
      <div class="start-times">${ALL_TIMES.map(k => `<div class="${k === next && !tmr ? 'on' : ''} ${k === 'sunrise' ? 'sun' : ''}"><span>${ctx.esc(ctx.t('start_p_' + k))}</span><b>${ctx.esc(fmtTime(ctx, today[k]))}</b></div>`).join('')}</div>` : ''}
      <div class="start-sub">${ctx.esc(ctx.t('start_prayed_q'))}</div>
      ${checksHtml(ctx, key, 'w')}
      <a class="start-link" href="#start-tracker">${ctx.esc(ctx.t('start_tracker_open'))} ›</a></div>`;
    bindChecks(el, ctx);
  };
  draw(); clearInterval(prTimer); prTimer = setInterval(draw, 30000);
}

// ---------- Widget: Aya des Tages ----------
function dayIndex() { const n = new Date(); return Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / DAY); }
async function loadVerse(ctx, key) {
  if (ctx.quran && ctx.quran.verse) return ctx.quran.verse(key);
  const id = FALLBACK_TR[ctx.lang];
  const r = await ctx.getJSON(`https://api.quran.com/api/v4/verses/by_key/${key}?fields=text_uthmani${id ? '&translations=' + id : ''}`);
  return r.verse;
}
const clean = s => String(s ?? '').replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '').trim();
function widgetAya(el, ctx) {
  const key = AYAT[dayIndex() % AYAT.length];
  el.innerHTML = `<div class="start-aya"><div class="start-h">${ctx.esc(ctx.t('start_aya'))}</div><p class="muted">…</p></div>`;
  loadVerse(ctx, key).then(v => {
    const ar = v.text_uthmani || v.arabic || v.text || '';
    // Übersetzungen: nur die der App-Sprache (gewählte Übersetzer); bei Arabisch keine.
    const L = ctx.clang || ctx.lang; // gemeinsame Sprache der Inhalte
    const trs = (v.translations || []).filter(x => !x.lang || x.lang === L || x.language === L
      || (x.language_name && { german: 'de', albanian: 'sq', english: 'en' }[String(x.language_name).toLowerCase()] === L));
    const [s, a] = key.split(':');
    el.innerHTML = `<div class="start-aya"><div class="start-h">${ctx.esc(ctx.t('start_aya'))} · ${ctx.esc(key)}</div>
      <p class="arabic start-aya-ar" lang="ar" dir="rtl">${ctx.esc(ar)} <span class="start-ayanum">﴿${new Intl.NumberFormat('ar-u-nu-arab', { useGrouping: false }).format(+a)}﴾</span></p>
      ${ctx.lang === 'ar' ? '' : trs.length ? trs.map(x => `<p class="tr start-aya-tr" dir="auto">${ctx.esc(clean(x.text))}</p>`).join('') : `<p class="muted">${ctx.esc(ctx.t('start_no_tr'))}</p>`}
      <a class="start-link" href="#surah-${s}-${a}">${ctx.esc(ctx.t('start_read_surah'))} ›</a></div>`;
  }).catch(() => {
    el.innerHTML = `<div class="start-aya"><div class="start-h">${ctx.esc(ctx.t('start_aya'))}</div>
      <p class="muted">${ctx.esc(ctx.t('start_load_err'))}</p><button class="btn ghost">${ctx.esc(ctx.t('start_retry'))}</button></div>`;
    el.querySelector('button').onclick = () => widgetAya(el, ctx);
  });
}

// ---------- Widget: Tasbih ----------
function widgetTasbih(el, ctx) {
  const st = ctx.store.get('tasbih', { i: 0, c: 0 });
  const total = TASBIH.slice(0, st.i).reduce((a, x) => a + x.n, 0) + st.c;
  const done = st.i >= TASBIH.length;
  const cur = TASBIH[Math.min(st.i, TASBIH.length - 1)];
  el.innerHTML = `<div class="start-tasbih"><div class="start-h">${ctx.esc(ctx.t('start_tasbih'))}</div>
    <button class="start-tasbih-btn" ${done ? 'disabled' : ''} aria-label="${ctx.esc(ctx.t('start_tap'))}">
      <span class="start-tasbih-ar" lang="ar" dir="rtl">${ctx.esc(done ? 'ٱلْحَمْدُ لِلَّٰهِ' : cur.ar)}</span>
      <span class="start-tasbih-n">${done ? ctx.esc(ctx.t('start_complete')) : num(ctx, st.c) + ' / ' + num(ctx, cur.n)}</span></button>
    <div class="start-tasbih-bar"><span style="width:${total}%"></span></div>
    <div class="start-row"><span class="muted">${ctx.esc(ctx.t('start_tasbih_src'))} · ${num(ctx, total)} / ${num(ctx, 100)}</span>
      <button class="chip start-reset">${ctx.esc(ctx.t('start_reset'))}</button></div></div>`;
  el.querySelector('.start-tasbih-btn').onclick = () => {
    st.c++; if (st.c >= cur.n) { st.i++; st.c = 0; navigator.vibrate && navigator.vibrate([40, 60, 40]); } else navigator.vibrate && navigator.vibrate(8);
    ctx.store.set('tasbih', st); widgetTasbih(el, ctx);
  };
  el.querySelector('.start-reset').onclick = () => { ctx.store.set('tasbih', { i: 0, c: 0 }); widgetTasbih(el, ctx); };
}

// ---------- Widget-Verwaltung ----------
const PREFERRED = ['kalender-heute', 'start-gebet', 'start-aya', 'hadith', 'kalender-fasten', 'dhikr', 'tasbih', 'start-tasbih', 'duas', 'qibla-mini'];
function allWidgets(ctx) {
  const list = (typeof ctx.widgets === 'function' ? ctx.widgets() : ctx.widgets) || (window.Sakina && window.Sakina.widgets) || [];
  return Array.isArray(list) ? list : Object.values(list);
}
function layout(ctx) {
  const ws = allWidgets(ctx), ids = ws.map(w => w.id);
  let L = ctx.store.get('layout', null);
  if (!L) L = { order: [], off: [], seen: [] };
  // neue Widgets: an passender Stelle aufnehmen und einschalten
  for (const id of ids) if (!L.seen.includes(id)) {
    L.seen.push(id);
    if (!L.order.includes(id)) L.order.push(id);
  }
  if (!ctx.store.get('layout', null)) {
    const rank = id => { const i = PREFERRED.findIndex(p => id === p || id.startsWith(p)); return i < 0 ? 99 : i; };
    L.order.sort((a, b) => rank(a) - rank(b));
  }
  ctx.store.set('layout', L);
  return { L, ws };
}

function viewStart(ctx) {
  ctx.setHeader('Sakina');
  const { L, ws } = layout(ctx);
  const byId = Object.fromEntries(ws.map(w => [w.id, w]));
  const shown = L.order.filter(id => byId[id] && !L.off.includes(id));
  ctx.view.innerHTML = `<div class="start-wrap">${shown.map(id => `<section class="start-card" data-w="${ctx.esc(id)}"></section>`).join('')
    || `<p class="muted">${ctx.esc(ctx.t('start_empty'))}</p>`}
    <p class="start-center"><button class="btn ghost" id="startEdit">${SKI('edit')} ${ctx.esc(ctx.t('start_customize'))}</button></p></div>`;
  ctx.view.querySelectorAll('[data-w]').forEach(sec => {
    try { byId[sec.dataset.w].render(sec, ctx); } catch (e) { console.warn('Widget', sec.dataset.w, e); sec.remove(); }
  });
  ctx.view.querySelector('#startEdit').onclick = () => editLayout(ctx);
}
function editLayout(ctx) {
  const { L, ws } = layout(ctx);
  const byId = Object.fromEntries(ws.map(w => [w.id, w]));
  const order = L.order.filter(id => byId[id]);
  ctx.setHeader(ctx.t('start_customize'), 'start');
  ctx.view.innerHTML = `<p class="muted">${ctx.esc(ctx.t('start_widgets_hint'))}</p>
    <ul class="list">${order.map((id, i) => `<li class="row start-edit-row">
      <label class="check start-edit-l"><input type="checkbox" data-id="${ctx.esc(id)}" ${L.off.includes(id) ? '' : 'checked'}> ${ctx.esc(ctx.t(byId[id].label || id))}</label>
      <button class="icon-btn" data-mv="${i}" data-d="-1" ${i ? '' : 'disabled'} aria-label="${ctx.esc(ctx.t('start_up'))}">${SKI('up')}</button>
      <button class="icon-btn" data-mv="${i}" data-d="1" ${i < order.length - 1 ? '' : 'disabled'} aria-label="${ctx.esc(ctx.t('start_down'))}">${SKI('down')}</button></li>`).join('')}</ul>
    <p class="start-center"><button class="btn" id="startDone">${ctx.esc(ctx.t('start_done'))}</button></p>`;
  ctx.view.querySelectorAll('input[data-id]').forEach(c => c.onchange = () => {
    L.off = L.off.filter(x => x !== c.dataset.id); if (!c.checked) L.off.push(c.dataset.id); ctx.store.set('layout', L);
  });
  ctx.view.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => {
    const i = +b.dataset.mv, j = i + +b.dataset.d; [order[i], order[j]] = [order[j], order[i]];
    L.order = order.concat(L.order.filter(id => !order.includes(id))); ctx.store.set('layout', L); editLayout(ctx);
  });
  ctx.view.querySelector('#startDone').onclick = () => ctx.go('start');
}

// ---------- Ansicht Tracker ----------
let weekOff = 0;
function viewTracker(ctx) {
  ctx.setHeader(ctx.t('start_tracker'), 'start');
  const T = trAll(ctx), list = trList(ctx);
  const today = keyToDate(todayKey(ctx));
  const monday = addDays(today, -((today.getDay() + 6) % 7) + weekOff * 7);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const past = days.filter(d => d <= today);
  const done = past.reduce((a, d) => a + list.filter(p => (T[dateKey(d)] || {})[p]).length, 0);
  const possible = past.length * list.length;
  const fmt = (d, o) => fmtDate(ctx.lang, d, o);
  ctx.view.innerHTML = `
    <div class="hero start-hero"><span>${ctx.esc(fmt(today, { weekday: 'long', day: 'numeric', month: 'long' }))}</span>
      ${weekOff === 0 ? checksHtml(ctx, dateKey(today), 't') : ''}</div>
    <div class="start-stats">
      <div><b>${num(ctx, streak(ctx))}</b><span>${ctx.esc(ctx.t('start_streak'))}</span></div>
      <div><b>${num(ctx, possible ? Math.round(100 * done / possible) : 0)}%</b><span>${ctx.esc(ctx.t('start_rate'))}</span></div>
    </div>
    <div class="start-weeknav">
      <button class="icon-btn" id="wPrev" aria-label="${ctx.esc(ctx.t('start_prev_week'))}">‹</button>
      <b>${ctx.esc(weekOff === 0 ? ctx.t('start_week') : fmt(days[0], { day: 'numeric', month: 'short' }) + ' – ' + fmt(days[6], { day: 'numeric', month: 'short' }))}</b>
      <button class="icon-btn" id="wNext" ${weekOff >= 0 ? 'disabled' : ''} aria-label="${ctx.esc(ctx.t('start_next_week'))}">›</button></div>
    <div class="start-week" style="--cols:${list.length}">
      <div></div>${list.map(p => `<div class="start-wk-h">${ctx.esc(ctx.t('start_p_' + p))}</div>`).join('')}
      ${days.map(d => { const k = dateKey(d), fut = d > today, day = T[k] || {};
        return `<div class="start-wk-d ${dateKey(d) === dateKey(today) ? 'is-today' : ''}">${ctx.esc(fmt(d, { weekday: 'short', day: 'numeric' }))}</div>` +
          list.map(p => `<label class="start-wk-c ${day[p] ? 'on' : ''}"><input type="checkbox" data-p="${p}" data-k="${k}" ${day[p] ? 'checked' : ''} ${fut ? 'disabled' : ''}
            aria-label="${ctx.esc(ctx.t('start_p_' + p) + ', ' + fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }))}"><span aria-hidden="true">${SKI('check')}</span></label>`).join(''); }).join('')}
    </div>
    <p class="note">${ctx.esc(ctx.t('start_tracker_note'))}</p>`;
  bindChecks(ctx.view, ctx, () => viewTracker(ctx));
  ctx.view.querySelector('#wPrev').onclick = () => { weekOff--; viewTracker(ctx); };
  ctx.view.querySelector('#wNext').onclick = () => { if (weekOff < 0) { weekOff++; viewTracker(ctx); } };
}

function settings(el, ctx) {
  el.innerHTML = `<fieldset><legend>${ctx.esc(ctx.t('start_settings'))}</legend>
    <label class="check"><input type="checkbox" id="startWitr" ${ctx.store.get('witr', false) ? 'checked' : ''}> ${ctx.esc(ctx.t('start_witr'))}</label>
    <a class="btn ghost" href="#start-edit">${SKI('edit')} ${ctx.esc(ctx.t('start_customize'))}</a></fieldset>`;
  el.querySelector('#startWitr').onchange = e => ctx.store.set('witr', e.target.checked);
}

// Für die Gebetsansicht der Kern-App: Häkchen für heute
window.SakinaPrayerTracker = { render(el, ctx) { el.innerHTML = `<div class="start-sub">${ctx.esc(ctx.t('start_prayed_q'))}</div>` + checksHtml(ctx, todayKey(ctx), 'p'); bindChecks(el, ctx); } };

Sakina.register({
  id: 'start',
  i18n: I18N,
  routes: { 'start': viewStart, 'start-tracker': (ctx) => { weekOff = 0; viewTracker(ctx); }, 'start-edit': editLayout },
  menu: [{ route: 'start-tracker', label: 'start_tracker',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12l3 3 7-7"/></svg>' }],
  widgets: [
    { id: 'start-gebet', label: 'start_w_prayer', render: widgetPrayer },
    { id: 'start-aya', label: 'start_w_aya', render: widgetAya },
    { id: 'start-tasbih', label: 'start_w_tasbih', render: widgetTasbih }
  ],
  settings
});
})();
