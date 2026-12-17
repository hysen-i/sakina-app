// Modul «qibla»: Qibla-Richtung aus dem Standort (Grosskreis-Peilung zur Kaaba) und Kompass über die Handy-Sensoren.
// Keine fremden Daten. Kaaba-Koordinaten: 21.422487° N, 39.826206° O.
(function () {
'use strict';
const SKI = (n, c) => (window.Sakina && window.Sakina.icon ? window.Sakina.icon(n, c) : '');

const KAABA = { lat: 21.422487, lng: 39.826206 };
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const norm = a => ((a % 360) + 360) % 360;
const diff = (a, b) => { const d = norm(a - b); return d > 180 ? d - 360 : d; };

function bearing(lat, lng) {
  const p1 = rad(lat), p2 = rad(KAABA.lat), dl = rad(KAABA.lng - lng);
  return norm(deg(Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl))));
}
function distanceKm(lat, lng) {
  const p1 = rad(lat), p2 = rad(KAABA.lat), dp = p2 - p1, dl = rad(KAABA.lng - lng);
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const I18N = {
  de: {
    qibla_title: 'Qibla', qibla_widget: 'Qibla-Richtung', qibla_dir: '{d}° von Norden ({c})', qibla_dist: '{km} km bis zur Kaaba',
    qibla_start: 'Kompass starten', qibla_gps: 'Meinen Standort verwenden', qibla_loc: 'Standort', qibla_aligned: 'Du schaust in Richtung Qibla',
    qibla_turn_l: 'Nach links drehen', qibla_turn_r: 'Nach rechts drehen', qibla_hold: 'Handy flach halten, oben vom Körper weg.',
    qibla_calib: 'Ungenau? Bewege das Handy in einer liegenden Acht, um den Kompass zu kalibrieren. Abstand zu Metall und Magneten halten.',
    qibla_denied: 'Zugriff auf Bewegung und Ausrichtung wurde abgelehnt. iPhone: Safari neu laden und «Erlauben» wählen.',
    qibla_nosensor: 'Dieses Gerät liefert keine Kompassdaten. Nutze die Gradzahl mit einem Kompass oder richte dich nach der Karte unten.',
    qibla_static: 'Ohne Sensor zeigt die Scheibe Norden oben.', qibla_heading: 'Ausrichtung des Handys: {d}°',
    qibla_decl: 'Kompass-Korrektur (Missweisung, Grad)', qibla_decl_note: 'Handy-Kompasse zeigen oft den magnetischen Norden. In der Schweiz beträgt der Unterschied etwa +3°, im Kosovo und in Albanien etwa +5°.',
    qibla_loc_err: 'Standort nicht verfügbar. Bitte in den Gebetszeiten einen Ort wählen.', qibla_settings: 'Qibla',
    qibla_c: 'N,NO,O,SO,S,SW,W,NW', qibla_open: 'Kompass öffnen'
  },
  en: {
    qibla_title: 'Qibla', qibla_widget: 'Qibla direction', qibla_dir: '{d}° from north ({c})', qibla_dist: '{km} km to the Kaaba',
    qibla_start: 'Start compass', qibla_gps: 'Use my location', qibla_loc: 'Location', qibla_aligned: 'You are facing the Qibla',
    qibla_turn_l: 'Turn left', qibla_turn_r: 'Turn right', qibla_hold: 'Hold the phone flat, top pointing away from you.',
    qibla_calib: 'Inaccurate? Move the phone in a figure eight to calibrate the compass. Keep away from metal and magnets.',
    qibla_denied: 'Access to motion and orientation was denied. iPhone: reload Safari and choose “Allow”.',
    qibla_nosensor: 'This device provides no compass data. Use the degree value with a compass.',
    qibla_static: 'Without a sensor the dial shows north at the top.', qibla_heading: 'Phone heading: {d}°',
    qibla_decl: 'Compass correction (declination, degrees)', qibla_decl_note: 'Phone compasses often show magnetic north. In Switzerland the difference is about +3°, in Kosovo and Albania about +5°.',
    qibla_loc_err: 'Location not available. Please choose a place in prayer times.', qibla_settings: 'Qibla',
    qibla_c: 'N,NE,E,SE,S,SW,W,NW', qibla_open: 'Open compass'
  },
  sq: {
    qibla_title: 'Kibla', qibla_widget: 'Drejtimi i Kibles', qibla_dir: '{d}° nga veriu ({c})', qibla_dist: '{km} km deri te Qabja',
    qibla_start: 'Nis busullën', qibla_gps: 'Përdor vendndodhjen time', qibla_loc: 'Vendndodhja', qibla_aligned: 'Je kthyer nga Kibla',
    qibla_turn_l: 'Kthehu majtas', qibla_turn_r: 'Kthehu djathtas', qibla_hold: 'Mbaje telefonin rrafsh, me pjesën e sipërme larg trupit.',
    qibla_calib: 'Jo e saktë? Lëviz telefonin në formë tetëshi për ta kalibruar busullën. Qëndro larg metaleve dhe magneteve.',
    qibla_denied: 'Qasja te lëvizja dhe orientimi u refuzua. iPhone: rifresko Safarin dhe zgjidh «Lejo».',
    qibla_nosensor: 'Kjo pajisje nuk jep të dhëna busulle. Përdor gradët me një busull.',
    qibla_static: 'Pa sensor, veriu është lart.', qibla_heading: 'Drejtimi i telefonit: {d}°',
    qibla_decl: 'Korrigjimi i busullës (deklinacioni, gradë)', qibla_decl_note: 'Busullat e telefonave shpesh tregojnë veriun magnetik. Në Zvicër dallimi është rreth +3°, në Kosovë dhe Shqipëri rreth +5°.',
    qibla_loc_err: 'Vendndodhja nuk është e disponueshme. Zgjidh një vend te kohët e namazit.', qibla_settings: 'Kibla',
    qibla_c: 'V,VL,L,JL,J,JP,P,VP', qibla_open: 'Hap busullën'
  },
  ar: {
    qibla_title: 'القبلة', qibla_widget: 'اتجاه القبلة', qibla_dir: '{d}° من الشمال ({c})', qibla_dist: '{km} كم إلى الكعبة',
    qibla_start: 'تشغيل البوصلة', qibla_gps: 'استخدم موقعي', qibla_loc: 'الموقع', qibla_aligned: 'أنت متجه إلى القبلة',
    qibla_turn_l: 'استدر يسارًا', qibla_turn_r: 'استدر يمينًا', qibla_hold: 'أمسك الهاتف أفقيًا وأعلاه بعيدًا عنك.',
    qibla_calib: 'غير دقيق؟ حرّك الهاتف على شكل رقم ثمانية لمعايرة البوصلة، وابتعد عن المعادن والمغناطيس.',
    qibla_denied: 'تم رفض الوصول إلى الحركة والاتجاه. في آيفون: أعد تحميل سفاري واختر «سماح».',
    qibla_nosensor: 'هذا الجهاز لا يوفّر بيانات بوصلة. استخدم الدرجة مع بوصلة.',
    qibla_static: 'بدون مستشعر يكون الشمال في الأعلى.', qibla_heading: 'اتجاه الهاتف: {d}°',
    qibla_decl: 'تصحيح البوصلة (الانحراف المغناطيسي، درجات)', qibla_decl_note: 'غالبًا ما تُظهر بوصلة الهاتف الشمال المغناطيسي. الفرق في سويسرا نحو ‎+3°‎ وفي كوسوفو وألبانيا نحو ‎+5°‎.',
    qibla_loc_err: 'الموقع غير متاح. اختر مكانًا في أوقات الصلاة.', qibla_settings: 'القبلة',
    qibla_c: 'ش,شق,ق,جق,ج,جغ,غ,شغ', qibla_open: 'فتح البوصلة'
  }
};
const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k]);
const cardinal = (ctx, b) => ctx.t('qibla_c').split(',')[Math.round(b / 45) % 8];
const fmtNum = (ctx, n, f = 0) => new Intl.NumberFormat(ctx.lang === 'ar' ? 'ar-u-nu-arab' : 'de-CH', { useGrouping: ctx.lang !== 'ar', maximumFractionDigits: f, minimumFractionDigits: f }).format(n);

async function getLoc(ctx) {
  const saved = ctx.store.get('loc', null);
  if (saved) return saved;
  if (ctx.location) { try { const l = await ctx.location(); if (l && l.lat != null) return l; } catch {} }
  const P = ctx.prayer && ctx.prayer.settings;
  if (P && P.lat != null) return { lat: +P.lat, lng: +P.lng, city: P.city };
  throw new Error('noloc');
}
function gps() {
  return new Promise((ok, no) => {
    if (!navigator.geolocation) return no(new Error('nogps'));
    navigator.geolocation.getCurrentPosition(p => ok({ lat: p.coords.latitude, lng: p.coords.longitude, gps: true }), no, { enableHighAccuracy: true, timeout: 15000 });
  });
}

const DIAL = ctx => {
  const c = ctx.t('qibla_c').split(',');
  const ticks = Array.from({ length: 72 }, (_, i) => { const a = i * 5, long = a % 30 === 0;
    return `<line x1="100" y1="${long ? 12 : 16}" x2="100" y2="22" transform="rotate(${a} 100 100)" class="${long ? 'qibla-tick-l' : 'qibla-tick'}"/>`; }).join('');
  const labels = [0, 2, 4, 6].map(i => `<text x="100" y="40" transform="rotate(${i * 45} 100 100)" class="qibla-lbl ${i === 0 ? 'qibla-n' : ''}" text-anchor="middle">${ctx.esc(c[i])}</text>`).join('');
  return `<svg viewBox="0 0 200 200" class="qibla-svg" aria-hidden="true">
    <circle cx="100" cy="100" r="96" class="qibla-ring"/>${ticks}${labels}
    <g class="qibla-needle-g"><path d="M100 30 L108 100 L100 92 L92 100 Z" class="qibla-needle"/>
      <rect x="91" y="18" width="18" height="18" rx="2" class="qibla-kaaba"/><rect x="91" y="22" width="18" height="3" class="qibla-kaaba-band"/></g>
    <circle cx="100" cy="100" r="5" class="qibla-hub"/></svg>`;
};

let stopFn = null;
function viewQibla(ctx) {
  if (stopFn) stopFn();
  ctx.setHeader(ctx.t('qibla_title'));
  ctx.view.innerHTML = `<div class="qibla-wrap">
    <div class="qibla-top" aria-hidden="true">${SKI('down')}</div>
    <div class="qibla-dial" id="qDial">${DIAL(ctx)}</div>
    <div class="qibla-status" id="qStatus" aria-live="polite"></div>
    <div class="qibla-info" id="qInfo"><p class="muted">…</p></div>
    <p class="qibla-btns"><button class="btn" id="qStart">${SKI('compass')} ${ctx.esc(ctx.t('qibla_start'))}</button>
      <button class="btn ghost" id="qGps">${SKI('pin')} ${ctx.esc(ctx.t('qibla_gps'))}</button></p>
    <p class="note" id="qHint">${ctx.esc(ctx.t('qibla_static'))}</p></div>`;
  const dial = ctx.view.querySelector('#qDial svg'), needle = dial.querySelector('.qibla-needle-g');
  const status = ctx.view.querySelector('#qStatus'), info = ctx.view.querySelector('#qInfo'), hint = ctx.view.querySelector('#qHint');
  let qb = null, heading = null, smooth = null, raf = 0, aligned = false, gotData = false;
  const decl = () => +ctx.store.get('decl', 0) || 0;

  const showLoc = l => {
    qb = bearing(l.lat, l.lng);
    info.innerHTML = `<div class="qibla-deg">${fmtNum(ctx, qb, 1)}°</div>
      <div>${ctx.esc(fill(ctx.t('qibla_dir'), { d: fmtNum(ctx, qb, 1), c: cardinal(ctx, qb) }))}</div>
      <div class="muted">${ctx.esc(fill(ctx.t('qibla_dist'), { km: fmtNum(ctx, distanceKm(l.lat, l.lng)) }))}</div>
      <div class="muted">${ctx.esc(ctx.t('qibla_loc'))}: ${ctx.esc(l.city || `${fmtNum(ctx, l.lat, 3)}, ${fmtNum(ctx, l.lng, 3)}`)}</div>`;
    needle.setAttribute('transform', `rotate(${qb} 100 100)`);
  };
  getLoc(ctx).then(showLoc).catch(() => { info.innerHTML = `<p class="err">${ctx.esc(ctx.t('qibla_loc_err'))}</p>`; });

  ctx.view.querySelector('#qGps').onclick = () => gps().then(l => { ctx.store.set('loc', null); showLoc(l); })
    .catch(() => { info.insertAdjacentHTML('beforeend', `<p class="err">${ctx.esc(ctx.t('qibla_loc_err'))}</p>`); });

  const screenAngle = () => (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  const onOri = e => {
    if (!ctx.view.contains(dial)) return stop();
    let h = null;
    if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) h = e.webkitCompassHeading;
    else if ((e.absolute || e.type === 'deviceorientationabsolute') && e.alpha != null) h = 360 - e.alpha;
    if (h == null) return;
    gotData = true;
    heading = norm(h + screenAngle() + decl());
    if (!raf) raf = requestAnimationFrame(draw);
  };
  const draw = () => {
    raf = 0;
    if (heading == null) return;
    smooth = smooth == null ? heading : norm(smooth + diff(heading, smooth) * 0.25);
    dial.style.transform = `rotate(${-smooth}deg)`;
    if (qb != null) {
      const d = diff(qb, smooth), ok = Math.abs(d) <= 4;
      if (ok && !aligned && navigator.vibrate) navigator.vibrate(60);
      aligned = ok;
      ctx.view.querySelector('.qibla-wrap').classList.toggle('qibla-ok', ok);
      status.innerHTML = ok ? SKI('check') + ' ' + ctx.esc(ctx.t('qibla_aligned')) : (d < 0 ? SKI('turnL') + ' ' + ctx.esc(ctx.t('qibla_turn_l')) : SKI('turnR') + ' ' + ctx.esc(ctx.t('qibla_turn_r'))) + ` (${ctx.esc(fmtNum(ctx, Math.abs(d)))}°)`;
    }
    if (Math.abs(diff(heading, smooth)) > 0.5) raf = requestAnimationFrame(draw);
  };
  let evName = null;
  const stop = () => { if (evName) removeEventListener(evName, onOri); evName = null; cancelAnimationFrame(raf); stopFn = null; };
  stopFn = stop;
  ctx.view.querySelector('#qStart').onclick = async () => {
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const r = await DeviceOrientationEvent.requestPermission();
        if (r !== 'granted') { hint.textContent = ctx.t('qibla_denied'); return; }
      }
    } catch { hint.textContent = ctx.t('qibla_denied'); return; }
    if (typeof DeviceOrientationEvent === 'undefined') { hint.textContent = ctx.t('qibla_nosensor'); return; }
    stop(); stopFn = stop;
    evName = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    addEventListener(evName, onOri);
    hint.textContent = ctx.t('qibla_hold') + ' ' + ctx.t('qibla_calib');
    setTimeout(() => { if (!gotData && evName) hint.textContent = ctx.t('qibla_nosensor'); }, 3000);
  };
  addEventListener('hashchange', function h() { removeEventListener('hashchange', h); stop(); });
}

function widget(el, ctx) {
  el.innerHTML = `<a class="qibla-w" href="#qibla"><span class="qibla-w-arrow" aria-hidden="true">${SKI('arrow')}</span><span class="qibla-w-t">${ctx.esc(ctx.t('qibla_widget'))}</span><span class="muted">…</span></a>`;
  getLoc(ctx).then(l => {
    const b = bearing(l.lat, l.lng);
    el.querySelector('.qibla-w-arrow').style.transform = `rotate(${b}deg)`;
    el.querySelector('.muted').textContent = fill(ctx.t('qibla_dir'), { d: fmtNum(ctx, b, 1), c: cardinal(ctx, b) }) + ' · ' + ctx.t('qibla_open') + ' ›';
  }).catch(() => { el.querySelector('.muted').textContent = ctx.t('qibla_loc_err'); });
}

function settings(el, ctx) {
  el.innerHTML = `<fieldset><legend>${ctx.esc(ctx.t('qibla_settings'))}</legend>
    <label class="f">${ctx.esc(ctx.t('qibla_decl'))}<input id="qDecl" type="number" inputmode="decimal" step="0.5" min="-30" max="30" value="${ctx.esc(ctx.store.get('decl', 0))}"></label>
    <p class="muted">${ctx.esc(ctx.t('qibla_decl_note'))}</p></fieldset>`;
  el.querySelector('#qDecl').oninput = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); ctx.store.set('decl', isNaN(v) ? 0 : Math.max(-30, Math.min(30, v))); };
}

window.SakinaQibla = { bearing, distanceKm };

Sakina.register({
  id: 'qibla',
  i18n: I18N,
  routes: { 'qibla': viewQibla },
  menu: [{ route: 'qibla', label: 'qibla_title',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M14.8 9.2 13 13l-3.8 1.8L11 11z"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/></svg>' }],
  widgets: [{ id: 'qibla-mini', label: 'qibla_widget', render: widget }],
  settings
});
})();
