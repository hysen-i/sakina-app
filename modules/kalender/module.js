// Modul «kalender»: islamischer Kalender (Hijri) mit Monaten, Feiertagen, grossen Nächten und Fasten-Tracker.
// Umrechnung über den im Browser eingebauten Kalender (Intl, Umm al-Qura bzw. tabellarisch).
// Keine Inhalte aus fremden Quellen, nur Daten und Namen der Feiertage.
(function () {
'use strict';
const SKI = (n, c) => (window.Sakina && window.Sakina.icon ? window.Sakina.icon(n, c) : '');


// ---------- Monatsnamen (Eigennamen, je Sprache übliche Schreibweise) ----------
const MONTHS = {
  de: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi ath-Thani', 'Dschumada al-Ula', 'Dschumada al-Achira', 'Radschab', 'Schaban', 'Ramadan', 'Schawwal', 'Dhu l-Qada', 'Dhu l-Hiddscha'],
  sq: ['Muharrem', 'Sefer', 'Rebiul Evvel', 'Rebiul Ahir', 'Xhemazijel Evvel', 'Xhemazijel Ahir', 'Rexheb', 'Shaban', 'Ramazan', 'Sheval', 'Dhul Kade', 'Dhul Hixhe'],
  en: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'],
  ar: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة']
};

// ---------- Feiertage und grosse Nächte ----------
// night: true = die Nacht beginnt am Abend VOR dem angegebenen Tag (islamischer Tag beginnt mit Maghrib).
const EVENTS = [
  { id: 'newyear', m: 1, d: 1, type: 'day' },
  { id: 'ashura', m: 1, d: 10, type: 'day' },
  { id: 'mawlid', m: 3, d: 12, type: 'night', night: true },
  { id: 'raghaib', m: 7, d: 'firstFriday', type: 'night', night: true },
  { id: 'miraj', m: 7, d: 27, type: 'night', night: true },
  { id: 'barat', m: 8, d: 15, type: 'night', night: true },
  { id: 'ramadan', m: 9, d: 1, type: 'fast', night: true },
  { id: 'qadr', m: 9, d: 27, type: 'night', night: true },
  { id: 'fitr', m: 10, d: 1, type: 'eid', len: 3 },
  { id: 'arafat', m: 12, d: 9, type: 'day' },
  { id: 'adha', m: 12, d: 10, type: 'eid', len: 4 }
];

const I18N = {
  de: {
    kalender_title: 'Kalender', kalender_widget_today: 'Datum und nächster Feiertag', kalender_widget_fast: 'Fasten-Tracker',
    kalender_today: 'Heute', kalender_upcoming: 'Kommende Feiertage und Nächte', kalender_in_days: 'in {n} Tagen', kalender_tomorrow: 'morgen',
    kalender_tonight: 'Heute Abend', kalender_night_of: 'Nacht von {a} auf {b}', kalender_days: '{n} Tage',
    kalender_prev: 'Vorheriger Monat', kalender_next: 'Nächster Monat', kalender_goto_today: 'Heute',
    kalender_settings: 'Kalender', kalender_cal_type: 'Berechnung des Hijri-Datums', kalender_cal_umalqura: 'Umm al-Qura (Saudi-Arabien)',
    kalender_cal_civil: 'Tabellarisch (zivil)', kalender_cal_tbla: 'Tabellarisch (astronomische Epoche)', kalender_offset: 'Korrektur in Tagen',
    kalender_offset_note: 'Die Daten sind berechnet. Deine Moschee oder Gemeinschaft kann wegen der Mondsichtung um einen Tag abweichen. Gleiche hier mit ihrem Kalender ab.',
    kalender_night_note: 'Der islamische Tag beginnt mit dem Maghrib. Eine heilige Nacht ist deshalb der Abend vor dem angegebenen Tag.',
    kalender_ev_newyear: 'Islamisches Neujahr', kalender_ev_ashura: 'Aschura', kalender_ev_mawlid: 'Maulid-Nacht (Geburt des Propheten ﷺ)',
    kalender_ev_raghaib: 'Raghaib-Nacht', kalender_ev_miraj: 'Nacht von Isra und Miradsch', kalender_ev_barat: 'Barat-Nacht',
    kalender_ev_ramadan: 'Beginn des Ramadan', kalender_ev_qadr: 'Lailat al-Qadr (Nacht der Bestimmung)', kalender_ev_fitr: 'Ramadanfest (Eid al-Fitr)',
    kalender_ev_arafat: 'Tag von Arafat', kalender_ev_adha: 'Opferfest (Eid al-Adha)',
    kalender_qadr_note: 'Die Nacht wird in den letzten zehn Nächten des Ramadan gesucht, traditionell in der 27. Nacht.',
    kalender_fast_title: 'Fasten', kalender_fast_q: 'Hast du an diesem Tag gefastet?', kalender_fast_yes: 'Gefastet', kalender_fast_no: 'Nicht gefastet',
    kalender_fast_reason: 'Grund', kalender_r_sick: 'Krankheit', kalender_r_travel: 'Reise', kalender_r_period: 'Menstruation / Wochenbett', kalender_r_other: 'Anderer Grund',
    kalender_fast_clear: 'Kein Eintrag', kalender_fast_vol: 'Freiwillig gefastet', kalender_fast_qada: 'Nachgeholt (Kaza)',
    kalender_fast_done: 'gefastet', kalender_fast_missed: 'nicht gefastet', kalender_fast_open: 'Nachzuholen', kalender_fast_made: 'nachgeholt',
    kalender_fast_today_q: 'Heute gefastet?', kalender_ramadan_in: 'Ramadan beginnt {when}', kalender_ramadan_day: '{n}. Tag des Ramadan',
    kalender_fast_progress: '{a} von {b} Tagen gefastet', kalender_fast_tap: 'Tippe auf einen Tag, um das Fasten einzutragen.',
    kalender_fast_track: 'Fasten-Tracker im Kalender anzeigen', kalender_open: 'Kalender öffnen', kalender_hijri: 'Hijri', kalender_greg: 'Gregorianisch'
  },
  en: {
    kalender_title: 'Calendar', kalender_widget_today: 'Date and next holy day', kalender_widget_fast: 'Fasting tracker',
    kalender_today: 'Today', kalender_upcoming: 'Upcoming holy days and nights', kalender_in_days: 'in {n} days', kalender_tomorrow: 'tomorrow',
    kalender_tonight: 'Tonight', kalender_night_of: 'Night of {a} to {b}', kalender_days: '{n} days',
    kalender_prev: 'Previous month', kalender_next: 'Next month', kalender_goto_today: 'Today',
    kalender_settings: 'Calendar', kalender_cal_type: 'Hijri date calculation', kalender_cal_umalqura: 'Umm al-Qura (Saudi Arabia)',
    kalender_cal_civil: 'Tabular (civil)', kalender_cal_tbla: 'Tabular (astronomical epoch)', kalender_offset: 'Adjustment in days',
    kalender_offset_note: 'Dates are calculated. Your mosque or community may differ by one day because of moon sighting. Adjust to match their calendar.',
    kalender_night_note: 'The Islamic day begins at Maghrib, so a holy night is the evening before the given day.',
    kalender_ev_newyear: 'Islamic New Year', kalender_ev_ashura: 'Ashura', kalender_ev_mawlid: 'Mawlid night (birth of the Prophet ﷺ)',
    kalender_ev_raghaib: 'Night of Raghaib', kalender_ev_miraj: 'Night of Isra and Miraj', kalender_ev_barat: 'Night of Baraah',
    kalender_ev_ramadan: 'Start of Ramadan', kalender_ev_qadr: 'Laylat al-Qadr', kalender_ev_fitr: 'Eid al-Fitr',
    kalender_ev_arafat: 'Day of Arafah', kalender_ev_adha: 'Eid al-Adha',
    kalender_qadr_note: 'It is sought in the last ten nights of Ramadan, traditionally on the 27th night.',
    kalender_fast_title: 'Fasting', kalender_fast_q: 'Did you fast on this day?', kalender_fast_yes: 'Fasted', kalender_fast_no: 'Did not fast',
    kalender_fast_reason: 'Reason', kalender_r_sick: 'Illness', kalender_r_travel: 'Travel', kalender_r_period: 'Menstruation / postpartum', kalender_r_other: 'Other reason',
    kalender_fast_clear: 'No entry', kalender_fast_vol: 'Voluntary fast', kalender_fast_qada: 'Made up (qada)',
    kalender_fast_done: 'fasted', kalender_fast_missed: 'missed', kalender_fast_open: 'To make up', kalender_fast_made: 'made up',
    kalender_fast_today_q: 'Fasted today?', kalender_ramadan_in: 'Ramadan starts {when}', kalender_ramadan_day: 'Day {n} of Ramadan',
    kalender_fast_progress: '{a} of {b} days fasted', kalender_fast_tap: 'Tap a day to log your fast.',
    kalender_fast_track: 'Show fasting tracker in calendar', kalender_open: 'Open calendar', kalender_hijri: 'Hijri', kalender_greg: 'Gregorian'
  },
  sq: {
    kalender_title: 'Kalendari', kalender_widget_today: 'Data dhe festa e radhës', kalender_widget_fast: 'Ndjekja e agjërimit',
    kalender_today: 'Sot', kalender_upcoming: 'Festat dhe netët e mëdha që vijnë', kalender_in_days: 'pas {n} ditësh', kalender_tomorrow: 'nesër',
    kalender_tonight: 'Sonte', kalender_night_of: 'Nata nga {a} në {b}', kalender_days: '{n} ditë',
    kalender_prev: 'Muaji i kaluar', kalender_next: 'Muaji tjetër', kalender_goto_today: 'Sot',
    kalender_settings: 'Kalendari', kalender_cal_type: 'Llogaritja e datës hixhrije', kalender_cal_umalqura: 'Umm al-Qura (Arabia Saudite)',
    kalender_cal_civil: 'Tabelore (civile)', kalender_cal_tbla: 'Tabelore (epoka astronomike)', kalender_offset: 'Korrigjim në ditë',
    kalender_offset_note: 'Datat janë të llogaritura. Xhamia ose bashkësia jote mund të ndryshojë me një ditë për shkak të shikimit të hënës. Përshtate këtu sipas kalendarit të saj.',
    kalender_night_note: 'Dita islame fillon me akshamin. Prandaj nata e shenjtë është mbrëmja para ditës së dhënë.',
    kalender_ev_newyear: 'Viti i Ri Hixhri', kalender_ev_ashura: 'Dita e Ashures', kalender_ev_mawlid: 'Nata e Mevludit (lindja e Pejgamberit ﷺ)',
    kalender_ev_raghaib: 'Nata e Regaibit', kalender_ev_miraj: 'Nata e Isra dhe Miraxhit', kalender_ev_barat: 'Nata e Beratit',
    kalender_ev_ramadan: 'Fillimi i Ramazanit', kalender_ev_qadr: 'Nata e Kadrit', kalender_ev_fitr: 'Fitër Bajrami',
    kalender_ev_arafat: 'Dita e Arafatit', kalender_ev_adha: 'Kurban Bajrami',
    kalender_qadr_note: 'Kërkohet në dhjetë netët e fundit të Ramazanit, tradicionalisht në natën e 27-të.',
    kalender_fast_title: 'Agjërimi', kalender_fast_q: 'A ke agjëruar këtë ditë?', kalender_fast_yes: 'Agjërova', kalender_fast_no: 'Nuk agjërova',
    kalender_fast_reason: 'Arsyeja', kalender_r_sick: 'Sëmundje', kalender_r_travel: 'Udhëtim', kalender_r_period: 'Menstruacione / lehoni', kalender_r_other: 'Arsye tjetër',
    kalender_fast_clear: 'Pa shënim', kalender_fast_vol: 'Agjërim vullnetar', kalender_fast_qada: 'Kaza (agjërim i kompensuar)',
    kalender_fast_done: 'agjëruar', kalender_fast_missed: 'pa agjëruar', kalender_fast_open: 'Për t’u kompensuar', kalender_fast_made: 'kompensuar',
    kalender_fast_today_q: 'Agjërove sot?', kalender_ramadan_in: 'Ramazani fillon {when}', kalender_ramadan_day: 'Dita e {n} e Ramazanit',
    kalender_fast_progress: '{a} nga {b} ditë agjëruar', kalender_fast_tap: 'Prek një ditë për të shënuar agjërimin.',
    kalender_fast_track: 'Shfaq ndjekjen e agjërimit në kalendar', kalender_open: 'Hap kalendarin', kalender_hijri: 'Hixhri', kalender_greg: 'Gregorian'
  },
  ar: {
    kalender_title: 'التقويم', kalender_widget_today: 'التاريخ والمناسبة القادمة', kalender_widget_fast: 'متابعة الصيام',
    kalender_today: 'اليوم', kalender_upcoming: 'المناسبات والليالي القادمة', kalender_in_days: 'بعد {n} يوم', kalender_tomorrow: 'غدًا',
    kalender_tonight: 'الليلة', kalender_night_of: 'ليلة {a} إلى {b}', kalender_days: '{n} أيام',
    kalender_prev: 'الشهر السابق', kalender_next: 'الشهر التالي', kalender_goto_today: 'اليوم',
    kalender_settings: 'التقويم', kalender_cal_type: 'حساب التاريخ الهجري', kalender_cal_umalqura: 'أم القرى (السعودية)',
    kalender_cal_civil: 'جدولي (مدني)', kalender_cal_tbla: 'جدولي (فلكي)', kalender_offset: 'تصحيح بالأيام',
    kalender_offset_note: 'التواريخ محسوبة، وقد يختلف تقويم مسجدك أو جاليتك بيوم واحد بسبب رؤية الهلال. اضبطه هنا ليوافق تقويمهم.',
    kalender_night_note: 'يبدأ اليوم الإسلامي بالمغرب، فالليلة المباركة هي مساء اليوم الذي قبل التاريخ المذكور.',
    kalender_ev_newyear: 'رأس السنة الهجرية', kalender_ev_ashura: 'يوم عاشوراء', kalender_ev_mawlid: 'ليلة المولد النبوي ﷺ',
    kalender_ev_raghaib: 'ليلة الرغائب', kalender_ev_miraj: 'ليلة الإسراء والمعراج', kalender_ev_barat: 'ليلة النصف من شعبان',
    kalender_ev_ramadan: 'بداية رمضان', kalender_ev_qadr: 'ليلة القدر', kalender_ev_fitr: 'عيد الفطر',
    kalender_ev_arafat: 'يوم عرفة', kalender_ev_adha: 'عيد الأضحى',
    kalender_qadr_note: 'تُلتمس في العشر الأواخر من رمضان، وتقليديًا في ليلة السابع والعشرين.',
    kalender_fast_title: 'الصيام', kalender_fast_q: 'هل صمت هذا اليوم؟', kalender_fast_yes: 'صمت', kalender_fast_no: 'لم أصم',
    kalender_fast_reason: 'السبب', kalender_r_sick: 'مرض', kalender_r_travel: 'سفر', kalender_r_period: 'حيض / نفاس', kalender_r_other: 'سبب آخر',
    kalender_fast_clear: 'بلا تسجيل', kalender_fast_vol: 'صيام تطوع', kalender_fast_qada: 'قضاء',
    kalender_fast_done: 'صيام', kalender_fast_missed: 'إفطار', kalender_fast_open: 'أيام للقضاء', kalender_fast_made: 'تم قضاؤها',
    kalender_fast_today_q: 'هل صمت اليوم؟', kalender_ramadan_in: 'يبدأ رمضان {when}', kalender_ramadan_day: 'اليوم {n} من رمضان',
    kalender_fast_progress: 'صمت {a} من {b} يوم', kalender_fast_tap: 'اضغط على يوم لتسجيل صيامك.',
    kalender_fast_track: 'إظهار متابعة الصيام في التقويم', kalender_open: 'فتح التقويم', kalender_hijri: 'هجري', kalender_greg: 'ميلادي'
  }
};

// ---------- Hilfsfunktionen Datum ----------
const DAY = 864e5;
const noon = (y, m, d) => new Date(y, m - 1, d, 12);
const addDays = (date, n) => { const x = new Date(date); x.setDate(x.getDate() + n); x.setHours(12, 0, 0, 0); return x; };
const todayNoon = () => { const n = new Date(); return noon(n.getFullYear(), n.getMonth() + 1, n.getDate()); };
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const sameDay = (a, b) => dateKey(a) === dateKey(b);
const daysBetween = (a, b) => Math.round((b - a) / DAY);
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k]);

let cfg = { cal: 'islamic-umalqura', offset: 0, fastTrack: true };
const fmtCache = {};
function intlHijri(date, cal) {
  const k = cal;
  if (!fmtCache[k]) fmtCache[k] = new Intl.DateTimeFormat('en-u-ca-' + cal + '-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const p = fmtCache[k].formatToParts(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12));
  const g = t => parseInt((p.find(x => x.type === t) || {}).value, 10);
  const r = { y: g('year'), m: g('month'), d: g('day') };
  if (!r.y || !r.m || !r.d) throw new Error('intl');
  return r;
}
// Rückfall ohne Intl-Kalender: tabellarischer islamischer Kalender (zivil)
function tabularHijri(date) {
  const jd = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY) + 2440588;
  const l0 = jd - 1948440 + 10632, n = Math.floor((l0 - 1) / 10631), l1 = l0 - 10631 * n + 354;
  const j = Math.floor((10985 - l1) / 5316) * Math.floor(50 * l1 / 17719) + Math.floor(l1 / 5670) * Math.floor(43 * l1 / 15238);
  const l2 = l1 - Math.floor((30 - j) / 15) * Math.floor(17719 * j / 50) - Math.floor(j / 16) * Math.floor(15238 * j / 43) + 29;
  const m = Math.floor(24 * l2 / 709), d = l2 - Math.floor(709 * m / 24), y = 30 * n + j - 30;
  return { y, m, d };
}
function hijri(date) {
  const d = addDays(date, cfg.offset || 0);
  try { return intlHijri(d, cfg.cal); } catch { return tabularHijri(d); }
}
// Gregorianisches Datum zu einem Hijri-Datum (Schätzung + Suche)
function toGreg(hy, hm, hd) {
  const days = Math.round((hy - 1) * 354.36667 + (hm - 1) * 29.5306 + (hd - 1));
  const est = new Date(Date.UTC(622, 6, 19) + days * DAY);
  const base = noon(est.getUTCFullYear(), est.getUTCMonth() + 1, est.getUTCDate());
  for (let k = 0; k <= 12; k++) for (const s of k ? [k, -k] : [0]) {
    const c = addDays(base, s), h = hijri(c);
    if (h.y === hy && h.m === hm && h.d === hd) return c;
  }
  return null;
}
function monthDays(hy, hm) {
  const first = toGreg(hy, hm, 1); const out = [];
  if (!first) return out;
  for (let i = 0; i < 31; i++) { const g = addDays(first, i), h = hijri(g); if (h.m !== hm) break; out.push({ g, h }); }
  return out;
}
const shiftMonth = (hy, hm, n) => { let i = hy * 12 + (hm - 1) + n; return { y: Math.floor(i / 12), m: (i % 12) + 1 }; };

function eventsOfYear(hy) {
  const out = [];
  for (const e of EVENTS) {
    let g;
    if (e.d === 'firstFriday') {
      const first = toGreg(hy, e.m, 1); if (!first) continue;
      g = addDays(first, (5 - first.getDay() + 7) % 7);
    } else g = toGreg(hy, e.m, e.d);
    if (g) out.push({ ...e, g, hy });
  }
  return out;
}
function upcoming(from, count) {
  const h = hijri(from); let list = [];
  for (let y = h.y; y <= h.y + 1; y++) list = list.concat(eventsOfYear(y));
  return list.filter(e => e.g >= from || (e.len && addDays(e.g, e.len - 1) >= from))
    .sort((a, b) => a.g - b.g).slice(0, count);
}
function eventsOn(date) {
  const h = hijri(date); const res = [];
  for (const e of eventsOfYear(h.y)) {
    const end = addDays(e.g, (e.len || 1) - 1);
    if (date >= e.g && date <= end) res.push({ ...e, dayIdx: daysBetween(e.g, date) + 1 });
  }
  return res;
}

// ---------- Formatierung ----------
let L = 'de';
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
const fmtG = (d, o) => fmtDate(L, d, o);
const num = n => L === 'ar' ? new Intl.NumberFormat('ar-u-nu-arab', { useGrouping: false }).format(n) : String(n);
const monthName = m => (MONTHS[L] || MONTHS.en)[m - 1];
const hijriText = h => L === 'ar' ? `${num(h.d)} ${monthName(h.m)} ${num(h.y)} هـ` : `${h.d}. ${monthName(h.m)} ${h.y}`.replace(/^(\d+)\. /, L === 'en' ? '$1 ' : '$1. ');
function relText(ctx, days) {
  if (days <= 0) return ctx.t('kalender_today');
  if (days === 1) return ctx.t('kalender_tomorrow');
  return fill(ctx.t('kalender_in_days'), { n: num(days) });
}
function evWhen(ctx, e) {
  if (e.night) {
    const eve = addDays(e.g, -1);
    return fill(ctx.t('kalender_night_of'), { a: fmtG(eve, { weekday: 'short', day: 'numeric', month: 'short' }), b: fmtG(e.g, { weekday: 'short', day: 'numeric', month: 'short' }) });
  }
  const s = fmtG(e.g, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  return e.len ? `${s} · ${fill(ctx.t('kalender_days'), { n: num(e.len) })}` : s;
}

// ---------- Fasten-Speicher ----------
// Werte: 'f' gefastet, 'm:<grund>' nicht gefastet (nachzuholen), 'v' freiwillig, 'q' nachgeholt
let FAST = null;
const fastAll = ctx => FAST || (FAST = ctx.store.get('fast', {}));
const fastSet = (ctx, key, v) => { const F = fastAll(ctx); if (v) F[key] = v; else delete F[key]; ctx.store.set('fast', F); };
function fastStats(ctx, hy) {
  const F = fastAll(ctx); let fasted = 0, missedYear = 0, missedAll = 0, made = 0;
  for (const [k, v] of Object.entries(F)) {
    if (v[0] === 'q') made++;
    if (v[0] === 'm') { missedAll++; const [y, m, d] = k.split('-').map(Number); if (hijri(noon(y, m, d)).y === hy) missedYear++; }
    if (v === 'f') { const [y, m, d] = k.split('-').map(Number); const h = hijri(noon(y, m, d)); if (h.y === hy && h.m === 9) fasted++; }
  }
  return { fasted, missedYear, open: Math.max(0, missedAll - made), made };
}

function loadCfg(ctx) { cfg = Object.assign({ cal: 'islamic-umalqura', offset: 0, fastTrack: true }, ctx.store.get('cfg', {})); L = ctx.lang || 'de'; }

// ---------- Ansicht Kalender ----------
let cur = null; // {y, m} angezeigter Hijri-Monat
function viewCalendar(ctx, args) {
  loadCfg(ctx); FAST = null;
  const today = todayNoon(), th = hijri(today);
  if (args && args[0] && args[1]) cur = { y: +args[0], m: +args[1] };
  if (!cur) cur = { y: th.y, m: th.m };
  ctx.setHeader(ctx.t('kalender_title'));
  const days = monthDays(cur.y, cur.m);
  const ramadan = cur.m === 9 && cfg.fastTrack;
  const evs = eventsOfYear(cur.y);
  const evByKey = {};
  for (const e of evs) for (let i = 0; i < (e.len || 1); i++) (evByKey[dateKey(addDays(e.g, i))] ||= []).push(e);
  const lead = days.length ? (days[0].g.getDay() + 6) % 7 : 0; // Montag zuerst
  const wd = Array.from({ length: 7 }, (_, i) => fmtG(new Date(2024, 0, 1 + i), { weekday: 'narrow' }));
  const gFirst = days[0]?.g, gLast = days[days.length - 1]?.g;
  const gRange = gFirst ? (gFirst.getMonth() === gLast.getMonth() ? fmtG(gFirst, { month: 'long', year: 'numeric' })
    : `${fmtG(gFirst, { month: 'short', year: gFirst.getFullYear() === gLast.getFullYear() ? undefined : 'numeric' })} – ${fmtG(gLast, { month: 'short', year: 'numeric' })}`) : '';
  const F = fastAll(ctx);
  const cell = ({ g, h }) => {
    const k = dateKey(g), ev = evByKey[k] || [], fv = F[k];
    const cls = ['kalender-day', sameDay(g, today) && 'is-today', ev.some(e => e.type === 'eid') && 'is-eid',
      ev.some(e => e.night) && 'is-night', ev.length && 'has-ev', g.getDay() === 5 && 'is-fri'].filter(Boolean).join(' ');
    const dot = fv ? `<span class="kalender-fast kalender-fast-${fv[0]}" aria-hidden="true"></span>` : '';
    return `<button class="${cls}" data-k="${k}" aria-label="${ctx.esc(hijriText(h) + ', ' + fmtG(g, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + (ev.length ? ', ' + ev.map(e => ctx.t('kalender_ev_' + e.id)).join(', ') : ''))}">
      <span class="kalender-h">${num(h.d)}</span><span class="kalender-g">${ctx.esc(fmtG(g, { day: 'numeric' }))}${g.getDate() === 1 ? ' ' + ctx.esc(fmtG(g, { month: 'short' })) : ''}</span>${dot}</button>`;
  };
  const st = ramadan ? fastStats(ctx, cur.y) : null;
  const up = upcoming(today, 8);
  ctx.view.innerHTML = `
    <div class="kalender-head">
      <button class="icon-btn kalender-nav" id="kalPrev" aria-label="${ctx.esc(ctx.t('kalender_prev'))}">‹</button>
      <div class="kalender-title"><div class="kalender-month">${ctx.esc(monthName(cur.m))} ${num(cur.y)}</div>
        <div class="kalender-sub">${ctx.esc(gRange)}</div></div>
      <button class="icon-btn kalender-nav" id="kalNext" aria-label="${ctx.esc(ctx.t('kalender_next'))}">›</button>
    </div>
    ${cur.y !== th.y || cur.m !== th.m ? `<p class="kalender-center"><button class="chip" id="kalToday">${ctx.esc(ctx.t('kalender_goto_today'))}</button></p>` : ''}
    ${ramadan ? `<div class="note kalender-fastbox"><b>${ctx.esc(fill(ctx.t('kalender_fast_progress'), { a: num(st.fasted), b: num(days.length) }))}</b>
      · ${ctx.esc(ctx.t('kalender_fast_open'))}: ${num(st.open)}<br>${ctx.esc(ctx.t('kalender_fast_tap'))}</div>` : ''}
    <div class="kalender-grid" role="grid">
      ${wd.map(w => `<div class="kalender-wd">${ctx.esc(w)}</div>`).join('')}
      ${'<div></div>'.repeat(lead)}${days.map(cell).join('')}
    </div>
    ${evs.filter(e => e.m === cur.m).length ? `<ul class="list kalender-evlist">${evs.filter(e => e.m === cur.m).map(e => evRow(ctx, e, today)).join('')}</ul>` : ''}
    <h2 class="kalender-h2">${ctx.esc(ctx.t('kalender_upcoming'))}</h2>
    <ul class="list kalender-evlist">${up.map(e => evRow(ctx, e, today)).join('')}</ul>
    <p class="note">${ctx.esc(ctx.t('kalender_night_note'))} ${ctx.esc(ctx.t('kalender_offset_note'))}</p>`;
  const go = n => { cur = shiftMonth(cur.y, cur.m, n); viewCalendar(ctx); };
  ctx.view.querySelector('#kalPrev').onclick = () => go(L === 'ar' ? 1 : -1);
  ctx.view.querySelector('#kalNext').onclick = () => go(L === 'ar' ? -1 : 1);
  const tb = ctx.view.querySelector('#kalToday'); if (tb) tb.onclick = () => { cur = null; viewCalendar(ctx); };
  ctx.view.querySelectorAll('.kalender-day').forEach(b => b.onclick = () => openDay(ctx, b.dataset.k, () => viewCalendar(ctx)));
}
function evRow(ctx, e, today) {
  const d = daysBetween(today, e.night ? addDays(e.g, -1) : e.g);
  const ic = SKI({ eid: 'starOn', night: 'moon', fast: 'moon', day: 'dot' }[e.type] || 'dot');
  return `<li class="row kalender-ev kalender-ev-${e.type}"><span class="num">${ic}</span><div class="main">
    <div class="t">${ctx.esc(ctx.t('kalender_ev_' + e.id))}</div>
    <div class="s">${ctx.esc(evWhen(ctx, e))} · ${ctx.esc(num(e.d === 'firstFriday' ? hijri(e.g).d : e.d) + '. ' + monthName(e.m))}</div>
    ${e.id === 'qadr' ? `<div class="s">${ctx.esc(ctx.t('kalender_qadr_note'))}</div>` : ''}</div>
    <span class="kalender-rel">${d >= 0 ? ctx.esc(relText(ctx, d)) : ''}</span></li>`;
}
function openDay(ctx, key, after) {
  const [y, m, d] = key.split('-').map(Number); const g = noon(y, m, d), h = hijri(g);
  const ev = eventsOn(g); const v = fastAll(ctx)[key] || '';
  const isRam = h.m === 9;
  const future = g > todayNoon();
  const opts = isRam
    ? [['', 'kalender_fast_clear'], ['f', 'kalender_fast_yes'], ['m:sick', 'kalender_r_sick'], ['m:travel', 'kalender_r_travel'], ['m:period', 'kalender_r_period'], ['m:other', 'kalender_r_other']]
    : [['', 'kalender_fast_clear'], ['v', 'kalender_fast_vol'], ['q', 'kalender_fast_qada']];
  const html = `<h2 class="kalender-sheet-h">${ctx.esc(hijriText(h))}</h2>
    <p class="muted">${ctx.esc(fmtG(g, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</p>
    ${ev.map(e => `<p class="kalender-sheet-ev">${SKI(e.night ? 'moon' : 'dot')} <b>${ctx.esc(ctx.t('kalender_ev_' + e.id))}</b>${e.night ? '<br><span class="muted">' + ctx.esc(evWhen(ctx, e)) + '</span>' : ''}</p>`).join('')}
    ${cfg.fastTrack && !future ? `<fieldset><legend>${ctx.esc(ctx.t('kalender_fast_title'))}</legend>
      ${isRam ? `<p class="muted">${ctx.esc(ctx.t('kalender_fast_q'))}</p>` : ''}
      <div class="kalender-opts">${opts.map(([val, lab]) => `<label class="check"><input type="radio" name="kalFast" value="${val}" ${v === val ? 'checked' : ''}> ${isRam && val[0] === 'm' ? ctx.esc(ctx.t('kalender_fast_no')) + ': ' : ''}${ctx.esc(ctx.t(lab))}</label>`).join('')}</div>
    </fieldset>` : ''}`;
  ctx.openSheet(html);
  document.querySelectorAll('input[name="kalFast"]').forEach(r => r.onchange = () => { fastSet(ctx, key, r.value); after && after(); });
}

// ---------- Widgets ----------
function widgetToday(el, ctx) {
  loadCfg(ctx);
  const today = todayNoon(), h = hijri(today), next = upcoming(today, 3);
  const tonight = next.find(e => e.night && sameDay(addDays(e.g, -1), today));
  const nowEv = eventsOn(today);
  const n0 = next.find(e => !(nowEv.some(x => x.id === e.id))) || next[0];
  el.innerHTML = `<a class="kalender-w" href="#kalender">
    <div class="kalender-w-date"><div class="kalender-w-hijri">${ctx.esc(hijriText(h))}</div>
      <div class="kalender-w-ar" lang="ar" dir="rtl">${L === 'ar' ? '' : ctx.esc(`${new Intl.NumberFormat('ar-u-nu-arab', { useGrouping: false }).format(h.d)} ${MONTHS.ar[h.m - 1]} ${new Intl.NumberFormat('ar-u-nu-arab', { useGrouping: false }).format(h.y)} هـ`)}</div>
      <div class="muted">${ctx.esc(fmtG(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</div></div>
    ${tonight ? `<div class="kalender-w-ev kalender-w-tonight">${SKI('moon')} ${ctx.esc(ctx.t('kalender_tonight'))}: <b>${ctx.esc(ctx.t('kalender_ev_' + tonight.id))}</b></div>` : ''}
    ${nowEv.filter(e => e.type === 'eid' || e.type === 'day').map(e => `<div class="kalender-w-ev">${SKI('dot')} ${ctx.esc(ctx.t('kalender_today'))}: <b>${ctx.esc(ctx.t('kalender_ev_' + e.id))}</b></div>`).join('')}
    ${n0 && n0 !== tonight ? `<div class="kalender-w-ev">${SKI(n0.night ? 'moon' : 'dot')} ${ctx.esc(ctx.t('kalender_ev_' + n0.id))} · <b>${ctx.esc(relText(ctx, daysBetween(today, n0.night ? addDays(n0.g, -1) : n0.g)))}</b></div>` : ''}
  </a>`;
}
function widgetFast(el, ctx) {
  loadCfg(ctx); FAST = null;
  const today = todayNoon(), h = hijri(today), key = dateKey(today);
  const st = fastStats(ctx, h.y);
  if (h.m === 9) {
    const v = fastAll(ctx)[key] || '';
    const len = monthDays(h.y, 9).length || 30;
    el.innerHTML = `<div class="kalender-w">
      <div class="kalender-w-hijri">${ctx.esc(fill(ctx.t('kalender_ramadan_day'), { n: num(h.d) }))}</div>
      <label class="check kalender-w-check"><input type="checkbox" id="kalFastToday" ${v === 'f' ? 'checked' : ''}> ${ctx.esc(ctx.t('kalender_fast_today_q'))}</label>
      <div class="kalender-bar"><span style="width:${Math.round(100 * st.fasted / len)}%"></span></div>
      <div class="muted">${ctx.esc(fill(ctx.t('kalender_fast_progress'), { a: num(st.fasted), b: num(len) }))}${st.open ? ' · ' + ctx.esc(ctx.t('kalender_fast_open')) + ': ' + num(st.open) : ''}</div>
      <a class="btn ghost" href="#kalender">${ctx.esc(ctx.t('kalender_open'))}</a></div>`;
    el.querySelector('#kalFastToday').onchange = e => { fastSet(ctx, key, e.target.checked ? 'f' : ''); widgetFast(el, ctx); };
  } else {
    const ram = upcoming(today, 12).find(e => e.id === 'ramadan');
    el.innerHTML = `<a class="kalender-w" href="#kalender">
      ${ram ? `<div class="kalender-w-ev">${SKI('moon')} ${ctx.esc(fill(ctx.t('kalender_ramadan_in'), { when: relText(ctx, daysBetween(today, addDays(ram.g, -1))) }))}</div>
      <div class="muted">${ctx.esc(evWhen(ctx, ram))}</div>` : ''}
      ${st.open ? `<div class="kalender-w-ev">${ctx.esc(ctx.t('kalender_fast_open'))}: <b>${num(st.open)}</b> · ${ctx.esc(ctx.t('kalender_fast_made'))}: ${num(st.made)}</div>` : ''}
    </a>`;
  }
}

// ---------- Einstellungen ----------
function settings(el, ctx) {
  loadCfg(ctx);
  el.innerHTML = `<fieldset><legend>${ctx.esc(ctx.t('kalender_settings'))}</legend>
    <label class="f">${ctx.esc(ctx.t('kalender_cal_type'))}<select id="kalCal">
      ${[['islamic-umalqura', 'umalqura'], ['islamic-civil', 'civil'], ['islamic-tbla', 'tbla']].map(([v, k]) => `<option value="${v}" ${cfg.cal === v ? 'selected' : ''}>${ctx.esc(ctx.t('kalender_cal_' + k))}</option>`).join('')}</select></label>
    <label class="f">${ctx.esc(ctx.t('kalender_offset'))}<select id="kalOff">
      ${[-2, -1, 0, 1, 2].map(n => `<option value="${n}" ${+cfg.offset === n ? 'selected' : ''}>${n > 0 ? '+' + n : n}</option>`).join('')}</select></label>
    <p class="muted" id="kalPrev">${ctx.esc(ctx.t('kalender_today'))}: ${ctx.esc(hijriText(hijri(todayNoon())))}</p>
    <p class="muted">${ctx.esc(ctx.t('kalender_offset_note'))}</p>
    <label class="check"><input type="checkbox" id="kalTrack" ${cfg.fastTrack ? 'checked' : ''}> ${ctx.esc(ctx.t('kalender_fast_track'))}</label>
  </fieldset>`;
  const saveCfg = () => {
    cfg = { cal: el.querySelector('#kalCal').value, offset: +el.querySelector('#kalOff').value, fastTrack: el.querySelector('#kalTrack').checked };
    ctx.store.set('cfg', cfg); el.querySelector('#kalPrev').textContent = ctx.t('kalender_today') + ': ' + hijriText(hijri(todayNoon()));
  };
  el.querySelectorAll('select,input').forEach(x => x.onchange = saveCfg);
}

// Für andere Module (z. B. Startseite): Hijri-Funktionen
window.SakinaHijri = { hijri: d => hijri(d || todayNoon()), toGreg, upcoming, eventsOn, monthName: (m, lang) => (MONTHS[lang] || MONTHS.en)[m - 1] };

Sakina.register({
  id: 'kalender',
  i18n: I18N,
  routes: { 'kalender': viewCalendar },
  menu: [{ route: 'kalender', label: 'kalender_title',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M15 14.5a2.5 2.5 0 1 1-2.2-2.5 2 2 0 0 0 2.2 2.5z"/></svg>' }],
  widgets: [
    { id: 'kalender-heute', label: 'kalender_widget_today', render: widgetToday },
    { id: 'kalender-fasten', label: 'kalender_widget_fast', render: widgetFast }
  ],
  settings
});
})();
