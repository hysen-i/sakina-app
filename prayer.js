// Gebetszeiten-Berechnung (astronomischer Standardalgorithmus, rechnet offline auf dem Gerät).
// Ergebnis: Date-Objekte (UTC-korrekt), Anzeige in der Zeitzone des Standorts.
(function () {
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
  const sin = d => Math.sin(rad(d)), cos = d => Math.cos(rad(d)), tan = d => Math.tan(rad(d));
  const asin = x => deg(Math.asin(x)), acos = x => deg(Math.acos(x)), atan2 = (y, x) => deg(Math.atan2(y, x));
  const acot = x => deg(Math.atan(1 / x));
  const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };

  // Methoden: Fajr-Winkel, Isha-Winkel oder Isha-Minuten nach Maghrib
  const METHODS = {
    diyanet: { name: 'Diyanet (Türkei)', fajr: 18, isha: 17, adj: { fajr: 0, sunrise: -7, dhuhr: 5, asr: 4, maghrib: 7, isha: 0 } },
    mwl:     { name: 'Muslim World League', fajr: 18, isha: 17 },
    karachi: { name: 'Karachi (Univ. of Islamic Sciences)', fajr: 18, isha: 18 },
    isna:    { name: 'ISNA (Nordamerika)', fajr: 15, isha: 15 },
    egypt:   { name: 'Ägypten (Egyptian General Authority)', fajr: 19.5, isha: 17.5 },
    makkah:  { name: 'Umm al-Qura (Mekka)', fajr: 18.5, ishaMin: 90 },
    uoif:    { name: 'Frankreich (UOIF, 12°)', fajr: 12, isha: 12 },
    custom:  { name: 'custom', fajr: 18, isha: 17 }
  };

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  function sunPos(jd) {
    const D = jd - 2451545.0;
    const g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
    const L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360);
    const e = 23.439 - 0.00000036 * D;
    const RA = atan2(cos(e) * sin(L), cos(L)) / 15;
    return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - fix(RA, 24) };
  }

  // date: {y,m,d}; lat,lng; opts: {method, fajr, isha, ishaMin, asr:'hanafi'|'standard', highLat, offsets{}}
  function compute(date, lat, lng, opts) {
    const base = METHODS[opts.method] || METHODS.mwl;
    const fajrA = opts.method === 'custom' ? +opts.fajr : base.fajr;
    const ishaA = opts.method === 'custom' ? +opts.isha : base.isha;
    const ishaMin = opts.method === 'custom' ? +(opts.ishaMin || 0) : (base.ishaMin || 0);
    const asrF = opts.asr === 'standard' ? 1 : 2;
    const jd0 = julian(date.y, date.m, date.d) - lng / (15 * 24);

    const mid = t => fix(12 - sunPos(jd0 + t).eqt, 24);
    const angleTime = (angle, t, ccw) => {
      const { decl } = sunPos(jd0 + t);
      const noon = mid(t);
      const T = acos((-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat))) / 15;
      return noon + (ccw ? -T : T);
    };
    const asrTime = (f, t) => {
      const { decl } = sunPos(jd0 + t);
      return angleTime(-acot(f + tan(Math.abs(lat - decl))), t);
    };

    // erste Schätzung in Stunden, dann eine Verfeinerung
    let tm = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, isha: 18 };
    for (let i = 0; i < 2; i++) {
      const p = k => tm[k] / 24;
      tm = {
        fajr: angleTime(fajrA, p('fajr'), true),
        sunrise: angleTime(0.833, p('sunrise'), true),
        dhuhr: mid(p('dhuhr')),
        asr: asrTime(asrF, p('asr')),
        sunset: angleTime(0.833, p('sunset')),
        isha: ishaMin ? 0 : angleTime(ishaA, p('isha'))
      };
    }
    // Zeiten sind jetzt Ortszeit nach Sonne; in UTC umrechnen
    for (const k in tm) tm[k] = tm[k] - lng / 15;
    tm.maghrib = tm.sunset;
    if (ishaMin) tm.isha = tm.maghrib + ishaMin / 60;

    // Hohe Breitengrade: Fajr/Isha begrenzen, wenn sie nicht definiert oder zu weit weg sind
    const night = fix(tm.sunrise - tm.sunset, 24);
    const hl = opts.highLat || 'angle';
    if (hl !== 'none') {
      const portion = a => hl === 'middle' ? 0.5 : hl === 'seventh' ? 1 / 7 : a / 60;
      const fp = portion(fajrA) * night;
      if (isNaN(tm.fajr) || fix(tm.sunrise - tm.fajr, 24) > fp) tm.fajr = tm.sunrise - fp;
      if (!ishaMin) {
        const ip = portion(ishaA) * night;
        if (isNaN(tm.isha) || fix(tm.isha - tm.sunset, 24) > ip) tm.isha = tm.sunset + ip;
      }
    }

    // Methoden-Anpassung (z. B. Diyanet Temkin) + Benutzerkorrekturen in Minuten
    const adj = base.adj || {};
    const off = opts.offsets || {};
    const out = {};
    for (const k of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      const minutes = tm[k] * 60 + (adj[k] || 0) + (+off[k] || 0);
      out[k] = isNaN(minutes) ? null : new Date(Date.UTC(date.y, date.m - 1, date.d, 0, Math.round(minutes)));
    }
    return out;
  }

  // Datum (Jahr/Monat/Tag) in einer bestimmten Zeitzone
  function ymdIn(tz, when = new Date()) {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(when);
    const g = t => +p.find(x => x.type === t).value;
    return { y: g('year'), m: g('month'), d: g('day') };
  }

  window.Prayer = { METHODS, compute, ymdIn };
})();
