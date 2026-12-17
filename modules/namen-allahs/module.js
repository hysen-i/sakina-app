/* Sakina – Modul «namen-allahs»: Die 99 Namen Allahs
   Grundsatz: nichts selbst übersetzt oder erfunden.
   - Liste, Arabisch, Umschrift, englische Bedeutung: Jami` at-Tirmidhi 3507 (sunnah.com, engl. Übersetzung Darussalam), unverändert.
   - Koranstellen: Volltextsuche api.quran.com, Verse in den belegten Übersetzungen der App.
   - Hadithe und Duas mit Erklärung und Lehren (DE/SQ/EN/AR): HadeethEnc.com (Encyclopedia of Translated Prophetic Hadiths), live geladen.
   - Erklärung jedes Namens: al-Ghazali, al-Maqsad al-asna (arabischer Originaltext, OpenITI) mit MASCHINELLER Übersetzung DE/SQ/EN –
     vom Nutzer ausdrücklich freigegebene Ausnahme, in der App gekennzeichnet, Original jederzeit einblendbar (data/ghazali.json).
   Zuordnung Name → Hadith ist eine automatische Wortsuche im arabischen Hadith-Text (siehe QUELLEN.md). */
(function () {
  'use strict';
  const SKI = (n, c) => (window.Sakina && window.Sakina.icon ? window.Sakina.icon(n, c) : '');
  const ID = 'namen-allahs';
  const BASE = 'modules/' + ID + '/data/';
  const QURAN = 'https://api.quran.com/api/v4';
  const HEC = 'https://hadeethenc.com/api/v1';
  const FALLBACK_TR = { de: 27, sq: 89, en: 20 };
  const IDX_VERSION = 1;
  // HadeethEnc-Kategorien, die nach Namen durchsucht werden (Glaube an Allah, Namen und Eigenschaften, Dhikr, Duas)
  const SCAN_CATS = [72, 73, 74, 271, 278, 279, 299, 300, 301, 302, 303, 305, 306, 307, 308, 311, 312, 313, 465, 211, 321, 484];
  const DUA_CATS = new Set(['211', '268', '299', '300', '301', '302', '303', '305', '306', '307', '308', '309', '310', '311', '312', '313', '465', '484']);
  // Hadithe über die 99 Namen allgemein (HadeethEnc-IDs)
  const GENERAL_HADITH = [10416, 64673];

  let names = null, sourceInfo = null, isPreview = false;
  const mem = {};

  const ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" opacity=".35"/><circle cx="12" cy="12" r="3.2"/></svg>';

  // ---------- Arabisch normalisieren ----------
  const TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function norm(s) {
    return String(s || '').replace(TASHKEEL, '')
      .replace(/[\u0671\u0622\u0623\u0625]/g, '\u0627')   // ٱ آ أ إ → ا
      .replace(/\u0649/g, '\u064A')                      // ى → ي
      .replace(/[\u0624\u0626]/g, '\u0621');             // ؤ ئ → ء
  }
  // Vokal-Skelett für Koranwörter (unterscheidet z. B. al-Malik von al-Mulk)
  function vk(s) {
    let t = String(s || '').replace(/[\u0670\u0652\u06E1\u0653\u0654\u0655\u06D6-\u06ED\u0640]/g, '')
      .replace(/[\u0671\u0622\u0623\u0625]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/[\u0624\u0626]/g, '\u0621')
      .replace(/[^\u0621-\u064A\u064E-\u0651\s]/g, '')
      .replace(/\u064E/g, '').replace(/(?!^)\u0627/g, '');
    t = t.replace(/^[\u0648\u0641\u0628\u0643\u0644][\u064F\u0650]?(?=\u0644)/, '\u0627');
    return t.replace(/[\u064B-\u0650]+$/, '');
  }
  const lettersOnly = s => norm(s).replace(/[^\u0621-\u064A ]/g, '').trim();

  // Formen eines Namens für die Suche
  function forms(nm) {
    const plain = lettersOnly(nm.ar);
    if (nm.n === 84) return { phrase: ['مالك الملك'], q: 'مالك الملك' };
    if (nm.n === 85) return { phrase: ['الجلال والاكرام'], q: 'الجلال والاكرام' };
    const base = plain.replace(/^ال/, '');
    return { def: 'ال' + base, base, q: plain };
  }
  // Eindeutige Namen: Treffer genügt. Alle anderen brauchen Kontext (z. B. «Allah …», «Du bist …», «Ya …»).
  const UNAMB = new Set(['رحمن', 'رحيم', 'قدوس', 'مهيمن', 'جبار', 'خالق', 'بارء', 'غفار', 'قهار', 'وهاب', 'رزاق', 'فتاح', 'غفور', 'ودود', 'قيوم', 'صمد', 'متعالي', 'رءوف', 'محيي', 'مميت', 'مقتدر', 'لطيف', 'خبير', 'سميع', 'بصير', 'عليم', 'حكيم', 'مجيد']);
  const CTX_BEFORE = new Set(['الله', 'هو', 'انت', 'انا', 'انك', 'انه', 'ربنا', 'ربي', 'ربك', 'ربه', 'اللهم', 'لله', 'بالله']);
  const INDEF_BEFORE = new Set(['انك', 'انه', 'الله', 'انت', 'هو']);
  const AMBIG_INDEF = new Set(['حق', 'نور', 'بر', 'ولي', 'والي', 'سلام', 'عدل', 'حي', 'كبير', 'جامع', 'واحد', 'ملك', 'حكم', 'اول', 'اخر', 'ظاهر', 'باطن', 'شهيد', 'مءمن', 'غني', 'قوي']);
  const CTX_AFTER = new Set(['سبحانه', 'تعالي', 'عز', 'جل', 'تبارك', 'الله']);
  // Koran: Namen, bei denen die Vokale zählen (gleiche Konsonanten, andere Wörter)
  const Q_STRICT = new Set(['الملك', 'الحكم', 'الحق', 'النور', 'البر', 'الولي', 'الوالي', 'السلام', 'العدل', 'الحي', 'الكبير', 'الجامع', 'الواحد']);

  function tokens(text) {
    return norm(text).split(/[^\u0621-\u064A]+/).filter(Boolean).map(t => {
      if (/^[وفبك]ال/.test(t)) return t.slice(1);
      if (/^[وف]?لل./.test(t) && !/^[وف]?لله$/.test(t)) return 'ال' + t.replace(/^[وف]?لل/, '');
      if (/^و./.test(t) && t !== 'و') return t;
      return t;
    });
  }
  function stripW(t) { return t.replace(/^[وف](?=.)/, ''); }

  function matchNames(text) {
    const tk = tokens(text);
    const defs = new Map();
    names.forEach(nm => { const f = forms(nm); if (f.def) defs.set(f.def, nm); });
    const hits = new Set();
    const cand = [], strong = [];
    for (let i = 0; i < tk.length; i++) {
      const t = tk[i], prev = tk[i - 1] ? stripW(tk[i - 1]) : '', next = tk[i + 1] || '';
      let nm = defs.get(t), voc = false;
      if (!nm && prev === 'يا') { nm = defs.get('ال' + t); voc = !!nm; }
      if (!nm && INDEF_BEFORE.has(prev)) { const c = defs.get('ال' + t); if (c && !AMBIG_INDEF.has(t)) { nm = c; voc = true; } }
      if (!nm || nm.n === 1) continue;
      cand[i] = nm;
      strong[i] = voc || UNAMB.has(forms(nm).base) || CTX_BEFORE.has(prev) || CTX_AFTER.has(next) || prev === 'يا';
    }
    // Ketten wie «al-ʿAzīz al-Ḥakīm»: Nachbarn eines belegten Namens zählen mit
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < tk.length; i++) if (cand[i] && !strong[i] && (strong[i - 1] && cand[i - 1] || strong[i + 1] && cand[i + 1])) { strong[i] = true; changed = true; }
    }
    cand.forEach((nm, i) => { if (nm && strong[i]) hits.add(nm.n); });
    const flat = norm(text).replace(/[^\u0621-\u064A]+/g, ' ');
    names.forEach(nm => { const f = forms(nm); if (f.phrase && f.phrase.some(p => flat.includes(norm(p)))) hits.add(nm.n); });
    return [...hits];
  }

  // ---------- Daten ----------
  async function loadNames(ctx) {
    if (names) return names;
    let d;
    try { d = await ctx.getJSON(BASE + 'names.json'); }
    catch (e) { d = await ctx.getJSON(BASE + 'preview.json'); isPreview = true; }
    names = d.names; sourceInfo = d.source || null;
    return names;
  }
  async function j(ctx, url) {
    if (mem[url] !== undefined) return mem[url];
    const r = await ctx.getJSON(url);
    mem[url] = r;
    return r;
  }
  const hecLang = l => (l === 'de' || l === 'sq' || l === 'en' || l === 'ar') ? l : 'en';
  // Gemeinsame «Sprache der Inhalte» der App (DE/SQ/EN); bei arabischer Oberfläche bleibt Arabisch.
  const cl = ctx => ctx.lang === 'ar' && !ctx.clang ? 'ar' : (ctx.clang || (['de', 'sq', 'en'].includes(ctx.lang) ? ctx.lang : 'en'));
  async function hadeeth(ctx, id) {
    const want = hecLang(cl(ctx));
    let d = await j(ctx, `${HEC}/hadeeths/one/?language=${want}&id=${id}`).catch(() => null);
    if (d && d.id) return { d, lang: want, fallback: false };
    d = await j(ctx, `${HEC}/hadeeths/one/?language=en&id=${id}`).catch(() => null);
    if (d && d.id) return { d, lang: 'en', fallback: want !== 'en' };
    return null;
  }

  // ---------- Index Name → Hadithe (einmalig aufbauen, dann gespeichert) ----------
  let building = null;
  function getIndex(ctx) {
    const idx = ctx.store.get('idx', null);
    return idx && idx.v === IDX_VERSION ? idx : null;
  }
  async function listCat(ctx, cat) {
    const ids = [];
    for (let page = 1; page < 20; page++) {
      const r = await ctx.getJSON(`${HEC}/hadeeths/list/?language=ar&category_id=${cat}&page=${page}&per_page=100`);
      const data = (r && r.data) || [];
      data.forEach(x => ids.push(+x.id));
      const last = r && r.meta && +r.meta.last_page;
      if (!data.length || !last || page >= last) break;
    }
    return ids;
  }
  function buildIndex(ctx, onProgress) {
    if (building) return building;
    building = (async () => {
      await loadNames(ctx);
      const all = new Set();
      for (const c of SCAN_CATS) { try { (await listCat(ctx, c)).forEach(id => all.add(id)); } catch (e) { /* Kategorie überspringen */ } }
      const ids = [...all];
      const map = {}, cats = {};
      let done = 0, failed = 0;
      const queue = ids.slice();
      async function worker() {
        while (queue.length) {
          const id = queue.shift();
          try {
            const d = await ctx.getJSON(`${HEC}/hadeeths/one/?language=ar&id=${id}`);
            if (d && d.id) {
              const hits = matchNames(d.hadeeth_ar || d.hadeeth);
              if (hits.length) {
                cats[id] = (d.categories || []).map(String);
                hits.forEach(n => (map[n] = map[n] || []).push(id));
              }
            } else failed++;
          } catch (e) { failed++; }
          done++;
          onProgress && onProgress(done, ids.length);
        }
      }
      await Promise.all(Array.from({ length: 6 }, worker));
      if (ids.length && failed < ids.length / 2) {
        const idx = { v: IDX_VERSION, built: new Date().toISOString().slice(0, 10), total: ids.length, map, cats };
        ctx.store.set('idx', idx);
        return idx;
      }
      throw new Error('index');
    })();
    building.catch(() => {}).finally(() => { building = null; });
    return building;
  }

  // ---------- Koranstellen ----------
  async function quranVerses(ctx, nm) {
    const f = forms(nm);
    const search = async q => {
      const r = await j(ctx, `${QURAN}/search?q=${encodeURIComponent(q)}&size=30&language=${cl(ctx) === 'ar' ? 'en' : cl(ctx)}`);
      return (r && r.search && r.search.results) || [];
    };
    let res = await search(f.q);
    const target = vk(nm.ar);
    const keep = r => {
      const hw = (r.words || []).filter(w => w.highlight).map(w => w.text);
      if (f.phrase || !hw.length) return true;
      return hw.some(w => Q_STRICT.has(lettersOnly(nm.ar)) ? vk(w) === target : (vk(w) === target || lettersOnly(w).replace(/^[وفبك](?=ال)/, '') === f.def));
    };
    res = res.filter(keep);
    let indefinite = false;
    if (!res.length && f.base) {
      res = (await search(f.base)).filter(r => {
        const hw = (r.words || []).filter(w => w.highlight).map(w => lettersOnly(w.text));
        return !hw.length || hw.some(w => w === f.base || w === f.base + 'ا');
      });
      indefinite = res.length > 0;
    }
    return { keys: res.map(r => r.verse_key), indefinite };
  }
  async function loadVerse(ctx, key) {
    if (ctx.quran && ctx.quran.verse) return ctx.quran.verse(key);
    const id = FALLBACK_TR[ctx.lang];
    const r = await j(ctx, `${QURAN}/verses/by_key/${key}?fields=text_uthmani${id ? '&translations=' + id : ''}`);
    return r.verse;
  }
  const clean = s => String(s ?? '').replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '').trim();

  // ---------- Darstellung ----------
  const num = (ctx, n) => ctx.lang === 'ar' ? new Intl.NumberFormat('ar').format(n) : String(n);
  function meaningHtml(ctx, nm) {
    const t = ctx.t, e = ctx.esc;
    if (cl(ctx) === 'en' || ctx.lang === 'ar')
      return `<p class="${ID}-mean" dir="ltr" lang="en">${e(nm.en)}</p>`;
    return `<p class="${ID}-mean" dir="ltr" lang="en"><span class="${ID}-lab">${e(t('namen-allahs_meaning_en'))}</span> ${e(nm.en)}</p>
      <p class="${ID}-missing">${e(t('namen-allahs_no_' + cl(ctx)))}</p>`;
  }

  async function viewList(ctx) {
    const t = ctx.t, e = ctx.esc;
    ctx.setHeader(t('namen-allahs_title'));
    ctx.view.innerHTML = `<p class="muted">…</p>`;
    await loadNames(ctx);
    const fav = new Set(ctx.store.get('fav', []));
    ctx.view.innerHTML = `
      <div class="${ID}-intro note">
        <p>${e(t('namen-allahs_intro'))}</p>
        <p class="${ID}-src">${e(t('namen-allahs_src_list'))} <a href="https://sunnah.com/tirmidhi:3507" target="_blank" rel="noopener">Jami\` at-Tirmidhi 3507</a> · ${e(t('namen-allahs_grade'))}: Da’if (Darussalam)</p>
      </div>
      <input class="search" id="${ID}-q" type="search" placeholder="${e(t('namen-allahs_search'))}" autocomplete="off">
      <div class="chips" style="margin:8px 0"><button class="chip on" data-f="all">${e(t('namen-allahs_all'))}</button><button class="chip" data-f="fav">${SKI('starOn')} ${e(t('namen-allahs_favs'))}</button><button class="chip" data-f="about">${e(t('namen-allahs_about_hadith'))}</button></div>
      <ul class="list" id="${ID}-list"></ul>
      <div id="${ID}-about" hidden></div>`;
    const list = ctx.view.querySelector('#' + ID + '-list');
    let filter = 'all';
    const render = () => {
      const q = ctx.view.querySelector('#' + ID + '-q').value.trim();
      const qa = lettersOnly(q), ql = q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[`’'‘\-\s]/g, '');
      const rows = names.filter(nm => (filter !== 'fav' || fav.has(nm.n)) && (!q || String(nm.n) === q ||
        (qa && lettersOnly(nm.ar).includes(qa)) ||
        (ql && (nm.tr.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[`’'‘\-\s]/g, '').includes(ql) || nm.en.toLowerCase().includes(q.toLowerCase())))));
      list.innerHTML = rows.map(nm => `<li><a class="row" href="#${ID}-name-${nm.n}"><span class="num">${num(ctx, nm.n)}</span>
        <span class="main"><span class="t" dir="ltr">${e(nm.tr)}${fav.has(nm.n) ? ' ' + SKI('starOn') : ''}</span><br><span class="s" dir="ltr" lang="en">${e(nm.en)}${cl(ctx) !== 'en' && ctx.lang !== 'ar' ? ' · EN' : ''}</span></span>
        <span class="ar ${ID}-rowar" lang="ar" dir="rtl">${e(nm.ar)}</span></a></li>`).join('') || `<li class="muted" style="padding:12px">${e(t('namen-allahs_none'))}</li>`;
    };
    ctx.view.querySelector('#' + ID + '-q').oninput = render;
    ctx.view.querySelectorAll('.chips .chip').forEach(b => b.onclick = () => {
      ctx.view.querySelectorAll('.chips .chip').forEach(x => x.classList.toggle('on', x === b));
      filter = b.dataset.f;
      const about = ctx.view.querySelector('#' + ID + '-about');
      about.hidden = filter !== 'about'; list.hidden = filter === 'about';
      if (filter === 'about') renderHadithList(ctx, about, GENERAL_HADITH, false); else render();
    });
    render();
  }

  async function renderHadithList(ctx, el, ids, split) {
    const t = ctx.t, e = ctx.esc;
    if (isPreview) { el.innerHTML = `<p class="note">${e(t('namen-allahs_preview'))}</p>`; return; }
    el.innerHTML = `<p class="muted">${e(t('namen-allahs_loading'))}</p>`;
    const items = (await Promise.all(ids.map(id => hadeeth(ctx, id).catch(() => null)))).map((x, i) => x && Object.assign(x, { id: ids[i] })).filter(Boolean);
    if (!items.length) { el.innerHTML = `<p class="muted">${e(t('namen-allahs_load_err'))}</p>`; return; }
    el.innerHTML = items.map(({ d, lang, fallback, id }) => {
      const dir = lang === 'ar' ? 'rtl' : 'ltr';
      const hints = (d.hints || []).filter(h => String(h).trim());
      const words = (d.words_meanings || []).filter(w => w && w.word);
      return `<article class="${ID}-had">
        ${fallback ? `<p class="${ID}-missing">${e(t('namen-allahs_had_fallback'))}</p>` : ''}
        ${ctx.lang !== 'ar' && d.hadeeth_ar ? `<p class="arabic ${ID}-had-ar" lang="ar" dir="rtl">${e(d.hadeeth_ar)}</p>` : ''}
        <p class="tr" dir="${dir}" lang="${lang}">${e(d.hadeeth)}</p>
        <p class="meta ${ID}-meta" dir="${dir}">${e(d.attribution || '')}${d.grade ? ' · ' + e(d.grade) : ''} · <a href="https://hadeethenc.com/${lang}/browse/hadith/${id}" target="_blank" rel="noopener">HadeethEnc #${id}</a></p>
        <details class="${ID}-det"><summary>${e(t('namen-allahs_expl'))}</summary><div dir="${dir}" lang="${lang}">${e(d.explanation || '').replace(/\r?\n/g, '<br>')}</div></details>
        ${hints.length ? `<details class="${ID}-det"><summary>${e(t('namen-allahs_hints'))}</summary><ul dir="${dir}" lang="${lang}">${hints.map(h => `<li>${e(String(h).trim())}</li>`).join('')}</ul></details>` : ''}
        ${words.length ? `<details class="${ID}-det"><summary>${e(t('namen-allahs_words'))}</summary><ul dir="${dir}" lang="${lang}">${words.map(w => `<li><b>${e(w.word)}</b>: ${e(w.meaning)}</li>`).join('')}</ul></details>` : ''}
      </article>`;
    }).join('');
  }

  // ---------- Erklärung al-Ghazali (al-Maqsad al-asna) ----------
  // Arabischer Originaltext + maschinelle Übersetzung DE/SQ/EN (vom Nutzer ausdrücklich freigegebene Ausnahme, klar gekennzeichnet)
  let gz = null;
  async function loadGhazali(ctx) {
    if (!gz) gz = ctx.getJSON(BASE + 'ghazali.json').catch(err => { gz = null; throw err; });
    return gz;
  }
  async function renderGhazali(ctx, el, n) {
    const t = ctx.t, e = ctx.esc;
    let d;
    try { d = await loadGhazali(ctx); }
    catch (err) { el.innerHTML = `<p class="${ID}-missing">${e(t('namen-allahs_no_expl'))}</p>`; return; }
    const g = d.groups[d.names[String(n)]];
    if (!g) { el.innerHTML = `<p class="${ID}-missing">${e(t('namen-allahs_no_expl'))}</p>`; return; }
    const lang = ctx.lang === 'ar' ? 'ar' : cl(ctx);
    const isAr = lang === 'ar';
    const showAr = isAr || ctx.store.get('gz_ar', false);
    const src = d.source || {};
    const others = g.names.filter(x => x !== n).map(x => { const o = names.find(y => y.n === x); return o ? `<a href="#${ID}-name-${x}">${e(isAr ? o.ar : o.tr)}</a>` : ''; }).filter(Boolean);
    const item = it => {
      if (it.k === 'h') return `<p class="${ID}-gzh">${isAr ? `<span lang="ar" dir="rtl">${e(it.ar)}</span>` : `${e(it[lang] || '')}${showAr ? ` · <span lang="ar" dir="rtl">${e(it.ar)}</span>` : ''}`}</p>`;
      const ar = `<p class="arabic ${ID}-gzar" lang="ar" dir="rtl">${e(it.ar)}</p>`;
      if (isAr) return ar;
      return `<p class="${ID}-gzp" lang="${lang}" dir="ltr">${e(it[lang] || '')}</p>${showAr ? ar : ''}`;
    };
    const items = g.items;
    const firstP = Math.max(0, items.findIndex(it => it.k === 'p'));
    const head = items.slice(0, firstP + 1), rest = items.slice(firstP + 1);
    el.innerHTML = `<div class="${ID}-gz">
      ${isAr ? '' : `<p class="${ID}-mt">${e(t('namen-allahs_gz_mt'))}</p>`}
      ${others.length ? `<p class="${ID}-auto">${e(t('namen-allahs_gz_shared'))} ${others.join(', ')}</p>` : ''}
      ${isAr ? '' : `<label class="${ID}-gzt"><input type="checkbox" id="${ID}-gzar"${showAr ? ' checked' : ''}> ${e(t('namen-allahs_gz_showar'))}</label>`}
      ${head.map(item).join('')}
      ${rest.length ? `<details class="${ID}-det"><summary>${e(t('namen-allahs_gz_more'))}</summary>${rest.map(item).join('')}</details>` : ''}
      <p class="${ID}-src">${e(t('namen-allahs_gz_src'))} <span lang="ar" dir="rtl">${e(src.author_ar || '')}، ${e(src.work_ar || '')}</span> – ${e(src.edition || '')}. ${e(t('namen-allahs_gz_digital'))} <a href="${e(src.url || '#')}" target="_blank" rel="noopener">OpenITI</a></p>
    </div>`;
    const cb = el.querySelector('#' + ID + '-gzar');
    if (cb) cb.onchange = () => {
      ctx.store.set('gz_ar', cb.checked);
      const open = !!el.querySelector('details[open]');
      renderGhazali(ctx, el, n).then(() => { if (open) { const dt = el.querySelector('details'); if (dt) dt.open = true; } });
    };
  }

  async function viewName(ctx, args) {
    const t = ctx.t, e = ctx.esc;
    await loadNames(ctx);
    const n = +args[0];
    const nm = names.find(x => x.n === n);
    if (!nm) { ctx.go('#' + ID); return; }
    ctx.setHeader(nm.tr, '#' + ID);
    const fav = new Set(ctx.store.get('fav', []));
    const prev = names.find(x => x.n === n - 1), next = names.find(x => x.n === n + 1);
    ctx.view.innerHTML = `
      <div class="hero ${ID}-hero">
        <div class="${ID}-no">${num(ctx, n)} / ${num(ctx, 99)}</div>
        <div class="big arabic ${ID}-big" lang="ar" dir="rtl">${e(nm.ar)}</div>
        <div class="translit" dir="ltr">${e(nm.tr)}</div>
        ${meaningHtml(ctx, nm)}
        <p class="${ID}-src">${e(t('namen-allahs_src_list'))} <a href="https://sunnah.com/tirmidhi:3507" target="_blank" rel="noopener">Jami\` at-Tirmidhi 3507</a> (Darussalam)</p>
        <button class="btn ghost" id="${ID}-fav">${fav.has(n) ? SKI('starOn') + ' ' + e(t('namen-allahs_unfav')) : SKI('star') + ' ' + e(t('namen-allahs_fav'))}</button>
      </div>
      <h3 class="${ID}-h">${e(t('namen-allahs_gz_title'))}</h3><div id="${ID}-g"><p class="muted">${e(t('namen-allahs_loading'))}</p></div>
      <h3 class="${ID}-h">${e(t('namen-allahs_quran'))}</h3><div id="${ID}-q"><p class="muted">${e(t('namen-allahs_loading'))}</p></div>
      <h3 class="${ID}-h">${e(t('namen-allahs_duas'))}</h3><div id="${ID}-d"></div>
      <h3 class="${ID}-h">${e(t('namen-allahs_hadith'))}</h3><div id="${ID}-h"></div>
      <div class="${ID}-nav">${prev ? `<a class="btn ghost" href="#${ID}-name-${prev.n}">‹ ${e(prev.tr)}</a>` : '<span></span>'}${next ? `<a class="btn ghost" href="#${ID}-name-${next.n}">${e(next.tr)} ›</a>` : ''}</div>`;
    ctx.view.querySelector('#' + ID + '-fav').onclick = () => {
      fav.has(n) ? fav.delete(n) : fav.add(n);
      ctx.store.set('fav', [...fav]); viewName(ctx, args);
    };
    const qEl = ctx.view.querySelector('#' + ID + '-q');
    const dEl = ctx.view.querySelector('#' + ID + '-d');
    const hEl = ctx.view.querySelector('#' + ID + '-h');
    renderGhazali(ctx, ctx.view.querySelector('#' + ID + '-g'), n);

    // Koran
    if (n === 1) qEl.innerHTML = `<p class="muted">${e(t('namen-allahs_q_allah'))}</p>`;
    else if (isPreview) qEl.innerHTML = `<p class="note">${e(t('namen-allahs_preview'))}</p>`;
    else quranVerses(ctx, nm).then(async ({ keys, indefinite }) => {
      if (!keys.length) { qEl.innerHTML = `<p class="muted">${e(t('namen-allahs_q_none'))}</p>`; return; }
      const show = keys.slice(0, 8);
      qEl.innerHTML = (indefinite ? `<p class="muted">${e(t('namen-allahs_q_indef'))}</p>` : '') + `<p class="muted">${e(t('namen-allahs_q_found').replace('{n}', keys.length))}</p>` + show.map(k => `<div class="${ID}-verse" data-k="${k}"><p class="muted">${e(k)} …</p></div>`).join('') +
        (keys.length > show.length ? `<button class="btn ghost" id="${ID}-more">${e(t('namen-allahs_more'))}</button>` : '');
      const fill = async (box, k) => {
        try {
          const v = await loadVerse(ctx, k);
          const [s, a] = k.split(':');
          const trs = ctx.lang === 'ar' ? [] : (v.translations || []);
          box.innerHTML = `<p class="arabic" lang="ar" dir="rtl">${e(v.text_uthmani || v.arabic || v.text || '')} ﴿${e(new Intl.NumberFormat('ar').format(+a))}﴾</p>
            ${trs.map(x => `<p class="tr" dir="auto">${e(clean(x.text))}</p>`).join('')}
            <p class="meta"><a href="#surah-${s}-${a}">${e(t('namen-allahs_surah'))} ${e(k)} ›</a></p>`;
        } catch (er) { box.innerHTML = `<p class="muted">${e(k)} · ${e(t('namen-allahs_load_err'))}</p>`; }
      };
      qEl.querySelectorAll('.' + ID + '-verse').forEach(b => fill(b, b.dataset.k));
      const more = qEl.querySelector('#' + ID + '-more');
      if (more) more.onclick = () => {
        more.remove();
        keys.slice(show.length).forEach(k => { const d = document.createElement('div'); d.className = ID + '-verse'; qEl.appendChild(d); fill(d, k); });
      };
    }).catch(() => { qEl.innerHTML = `<p class="muted">${e(t('namen-allahs_load_err'))}</p>`; });

    // Hadithe / Duas
    const showIdx = idx => {
      if (n === 1) { dEl.innerHTML = `<p class="muted">${e(t('namen-allahs_h_allah'))}</p>`; renderHadithList(ctx, hEl, GENERAL_HADITH); return; }
      const ids = (idx.map[n] || []);
      const duas = ids.filter(id => (idx.cats[id] || []).some(c => DUA_CATS.has(c)));
      const rest = ids.filter(id => !duas.includes(id));
      const note = `<p class="${ID}-auto">${e(t('namen-allahs_auto'))}</p>`;
      if (duas.length) { dEl.innerHTML = note + '<div></div>'; renderHadithList(ctx, dEl.lastChild, duas); } else dEl.innerHTML = `<p class="muted">${e(t('namen-allahs_d_none'))}</p>`;
      if (rest.length) { hEl.innerHTML = (duas.length ? '' : note) + '<div></div>'; renderHadithList(ctx, hEl.lastChild, rest); } else hEl.innerHTML = `<p class="muted">${e(t('namen-allahs_h_none'))}</p>`;
    };
    if (isPreview) { dEl.innerHTML = hEl.innerHTML = `<p class="note">${e(t('namen-allahs_preview'))}</p>`; return; }
    const idx = getIndex(ctx);
    if (idx) showIdx(idx);
    else {
      dEl.innerHTML = `<p class="muted">${e(t('namen-allahs_idx_building'))} <span id="${ID}-pr"></span></p>`;
      hEl.innerHTML = '';
      buildIndex(ctx, (d, total) => { const p = document.getElementById(ID + '-pr'); if (p) p.textContent = `${d} / ${total}`; })
        .then(ix => { if (location.hash === '#' + ID + '-name-' + n) showIdx(ix); })
        .catch(() => { dEl.innerHTML = `<p class="muted">${e(t('namen-allahs_load_err'))}</p>`; });
    }
  }

  // ---------- Widget: Name des Tages ----------
  function widgetDay(el, ctx) {
    const t = ctx.t, e = ctx.esc;
    loadNames(ctx).then(() => {
      const d = new Date();
      const i = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % names.length;
      const nm = names[i];
      el.innerHTML = `<a class="${ID}-widget" href="#${ID}-name-${nm.n}">
        <div class="${ID}-wh">${e(t('namen-allahs_widget'))} · ${num(ctx, nm.n)}</div>
        <div class="arabic ${ID}-wa" lang="ar" dir="rtl">${e(nm.ar)}</div>
        <div class="translit" dir="ltr">${e(nm.tr)}</div>
        <div class="s" dir="ltr" lang="en">${e(nm.en)}${cl(ctx) !== 'en' && ctx.lang !== 'ar' ? ' · EN' : ''}</div></a>`;
    }).catch(() => { el.innerHTML = `<p class="muted">${e(t('namen-allahs_load_err'))}</p>`; });
  }

  // ---------- Einstellungen ----------
  function settings(el, ctx) {
    const t = ctx.t, e = ctx.esc;
    const idx = getIndex(ctx);
    el.innerHTML = `<fieldset><legend>${e(t('namen-allahs_title'))}</legend>
      <p class="note">${e(t('namen-allahs_set_idx'))} ${idx ? e(t('namen-allahs_set_built').replace('{d}', idx.built)) : e(t('namen-allahs_set_not'))}</p>
      <button class="btn ghost" id="${ID}-rb">${e(t('namen-allahs_set_rebuild'))}</button> <span id="${ID}-rbp" class="muted"></span>
      <p class="${ID}-src" style="margin-top:12px">${e(t('namen-allahs_set_sources'))}<br>
        · Jami\` at-Tirmidhi 3507 – sunnah.com (Darussalam)<br>
        · HadeethEnc.com – Encyclopedia of Translated Prophetic Hadiths<br>
        · Quran.com / Quran Foundation (api.quran.com)</p></fieldset>`;
    el.querySelector('#' + ID + '-rb').onclick = () => {
      ctx.store.set('idx', null);
      const p = el.querySelector('#' + ID + '-rbp');
      buildIndex(ctx, (d, total) => { p.textContent = `${d} / ${total}`; })
        .then(() => settings(el, ctx)).catch(() => { p.textContent = t('namen-allahs_load_err'); });
    };
  }

  // ---------- Texte der Oberfläche ----------
  const i18n = {
    de: {
      'namen-allahs_title': '99 Namen Allahs', 'namen-allahs_widget': 'Name des Tages',
      'namen-allahs_intro': 'Die Namen nach der Überlieferung bei at-Tirmidhi. Arabisch, Umschrift und englische Bedeutung stammen unverändert aus der Quelle. Koranstellen und Hadithe werden aus belegten Quellen geladen.',
      'namen-allahs_src_list': 'Quelle der Liste:', 'namen-allahs_grade': 'Einstufung', 'namen-allahs_search': 'Suchen (Nummer, Umschrift, Arabisch, Englisch)',
      'namen-allahs_all': 'Alle', 'namen-allahs_favs': 'Gemerkt', 'namen-allahs_about_hadith': 'Hadith zu den 99 Namen', 'namen-allahs_none': 'Nichts gefunden.',
      'namen-allahs_meaning_en': 'Bedeutung (Englisch):',
      'namen-allahs_no_de': 'Eine belegte deutsche Kurzbedeutung ist noch nicht eingebunden. Die deutschen Übersetzungen der Koranverse und Hadithe unten stammen aus veröffentlichten Quellen.',
      'namen-allahs_no_sq': 'Eine belegte albanische Kurzbedeutung ist noch nicht eingebunden. Die albanischen Übersetzungen der Koranverse und Hadithe unten stammen aus veröffentlichten Quellen.',
      'namen-allahs_fav': 'Merken', 'namen-allahs_unfav': 'Gemerkt', 'namen-allahs_quran': 'Im Koran', 'namen-allahs_duas': 'Duas und Dhikr mit diesem Namen', 'namen-allahs_hadith': 'Hadithe mit diesem Namen',
      'namen-allahs_gz_title': 'Erklärung des Namens (al-Ghazali)', 'namen-allahs_gz_mt': 'Maschinell übersetzt aus dem Arabischen: al-Ghazali, «al-Maqsad al-asna». Massgebend ist der arabische Originaltext.', 'namen-allahs_gz_shared': 'Al-Ghazali erklärt diesen Namen gemeinsam mit:', 'namen-allahs_gz_showar': 'Arabisches Original anzeigen', 'namen-allahs_gz_more': 'Ganze Erklärung lesen', 'namen-allahs_gz_src': 'Quelle:', 'namen-allahs_gz_digital': 'Digitaler Text:', 'namen-allahs_expl_name': 'Erklärung des Namens', 'namen-allahs_no_expl': 'Eine belegte Erklärung zu jedem einzelnen Namen (aus einem anerkannten Erklärwerk) ist noch nicht eingebunden. Erklärungen und Lehren für den Alltag findest du bei den Hadithen oben.',
      'namen-allahs_loading': 'Wird geladen …', 'namen-allahs_load_err': 'Konnte nicht geladen werden. Bitte Internetverbindung prüfen.',
      'namen-allahs_q_allah': 'Der Name «Allah» kommt im Koran über 2600 Mal vor.', 'namen-allahs_q_none': 'Keine Koranstelle mit genau dieser Wortform gefunden.',
      'namen-allahs_q_indef': 'Im Koran nur ohne Artikel gefunden:', 'namen-allahs_q_found': '{n} Stellen gefunden (Suche Quran.com).', 'namen-allahs_more': 'Alle anzeigen', 'namen-allahs_surah': 'Im Zusammenhang lesen',
      'namen-allahs_h_allah': 'Siehe die Hadithe zu den 99 Namen unten.', 'namen-allahs_d_none': 'In der durchsuchten Hadith-Sammlung keine Dua mit diesem Namen gefunden.',
      'namen-allahs_h_none': 'In der durchsuchten Hadith-Sammlung kein Hadith mit diesem Namen gefunden.',
      'namen-allahs_auto': 'Automatisch gefunden: Hadithe, in deren arabischem Text dieser Name vorkommt (Quelle HadeethEnc.com).',
      'namen-allahs_idx_building': 'Hadithe werden einmalig durchsucht …', 'namen-allahs_expl': 'Erklärung', 'namen-allahs_hints': 'Lehren für den Alltag', 'namen-allahs_words': 'Wortbedeutungen',
      'namen-allahs_had_fallback': 'Auf Deutsch noch nicht übersetzt, angezeigt wird die englische Fassung.',
      'namen-allahs_preview': 'In der Vorschau nicht verfügbar (braucht Internet).',
      'namen-allahs_set_idx': 'Hadith-Zuordnung:', 'namen-allahs_set_built': 'erstellt am {d}.', 'namen-allahs_set_not': 'noch nicht erstellt.', 'namen-allahs_set_rebuild': 'Neu durchsuchen', 'namen-allahs_set_sources': 'Quellen:'
    },
    en: {
      'namen-allahs_title': '99 Names of Allah', 'namen-allahs_widget': 'Name of the day',
      'namen-allahs_intro': 'The names as narrated by at-Tirmidhi. Arabic, transliteration and English meaning are taken unchanged from the source. Qur\'an verses and hadiths are loaded from documented sources.',
      'namen-allahs_src_list': 'Source of the list:', 'namen-allahs_grade': 'Grade', 'namen-allahs_search': 'Search (number, transliteration, Arabic, English)',
      'namen-allahs_all': 'All', 'namen-allahs_favs': 'Saved', 'namen-allahs_about_hadith': 'Hadith on the 99 names', 'namen-allahs_none': 'Nothing found.',
      'namen-allahs_meaning_en': 'Meaning (English):', 'namen-allahs_no_de': 'No verified German short meaning is included yet.', 'namen-allahs_no_sq': 'No verified Albanian short meaning is included yet.',
      'namen-allahs_fav': 'Save', 'namen-allahs_unfav': 'Saved', 'namen-allahs_quran': 'In the Qur\'an', 'namen-allahs_duas': 'Duas and dhikr with this name', 'namen-allahs_hadith': 'Hadiths with this name',
      'namen-allahs_gz_title': 'Explanation of the name (al-Ghazali)', 'namen-allahs_gz_mt': 'Machine-translated from the Arabic: al-Ghazali, «al-Maqsad al-asna». The Arabic original text is authoritative.', 'namen-allahs_gz_shared': 'Al-Ghazali explains this name together with:', 'namen-allahs_gz_showar': 'Show Arabic original', 'namen-allahs_gz_more': 'Read the full explanation', 'namen-allahs_gz_src': 'Source:', 'namen-allahs_gz_digital': 'Digital text:', 'namen-allahs_expl_name': 'Explanation of the name', 'namen-allahs_no_expl': 'A documented explanation of each individual name (from a recognised commentary) is not included yet. Explanations and lessons for daily life are shown with the hadiths above.',
      'namen-allahs_loading': 'Loading …', 'namen-allahs_load_err': 'Could not be loaded. Please check your connection.',
      'namen-allahs_q_allah': 'The name "Allah" occurs more than 2600 times in the Qur\'an.', 'namen-allahs_q_none': 'No verse found with exactly this word form.',
      'namen-allahs_q_indef': 'Found in the Qur\'an only without the article:', 'namen-allahs_q_found': '{n} places found (Quran.com search).', 'namen-allahs_more': 'Show all', 'namen-allahs_surah': 'Read in context',
      'namen-allahs_h_allah': 'See the hadiths on the 99 names below.', 'namen-allahs_d_none': 'No dua with this name found in the searched hadith collection.',
      'namen-allahs_h_none': 'No hadith with this name found in the searched hadith collection.',
      'namen-allahs_auto': 'Found automatically: hadiths whose Arabic text contains this name (source HadeethEnc.com).',
      'namen-allahs_idx_building': 'Searching hadiths once …', 'namen-allahs_expl': 'Explanation', 'namen-allahs_hints': 'Lessons for daily life', 'namen-allahs_words': 'Word meanings',
      'namen-allahs_had_fallback': '', 'namen-allahs_preview': 'Not available in the preview (needs internet).',
      'namen-allahs_set_idx': 'Hadith matching:', 'namen-allahs_set_built': 'created on {d}.', 'namen-allahs_set_not': 'not created yet.', 'namen-allahs_set_rebuild': 'Search again', 'namen-allahs_set_sources': 'Sources:'
    },
    sq: {
      'namen-allahs_title': '99 Emrat e Allahut', 'namen-allahs_widget': 'Emri i ditës',
      'namen-allahs_intro': 'Emrat sipas transmetimit të Tirmidhiut. Arabishtja, transliterimi dhe kuptimi në anglisht janë marrë të pandryshuara nga burimi. Ajetet e Kuranit dhe hadithet ngarkohen nga burime të dokumentuara.',
      'namen-allahs_src_list': 'Burimi i listës:', 'namen-allahs_grade': 'Vlerësimi', 'namen-allahs_search': 'Kërko (numër, transliterim, arabisht, anglisht)',
      'namen-allahs_all': 'Të gjitha', 'namen-allahs_favs': 'Të ruajtura', 'namen-allahs_about_hadith': 'Hadithi për 99 emrat', 'namen-allahs_none': 'Asgjë nuk u gjet.',
      'namen-allahs_meaning_en': 'Kuptimi (anglisht):', 'namen-allahs_no_de': 'Një kuptim i shkurtër i dokumentuar në gjermanisht ende nuk është përfshirë.',
      'namen-allahs_no_sq': 'Një kuptim i shkurtër i dokumentuar në shqip ende nuk është përfshirë. Përkthimet shqip të ajeteve dhe haditheve më poshtë janë nga burime të botuara.',
      'namen-allahs_fav': 'Ruaje', 'namen-allahs_unfav': 'E ruajtur', 'namen-allahs_quran': 'Në Kuran', 'namen-allahs_duas': 'Lutje dhe dhikër me këtë emër', 'namen-allahs_hadith': 'Hadithe me këtë emër',
      'namen-allahs_gz_title': 'Shpjegimi i emrit (el-Gazali)', 'namen-allahs_gz_mt': 'Përkthyer me makinë nga arabishtja: el-Gazali, «el-Maksad el-esna». Vendimtar është teksti origjinal arab.', 'namen-allahs_gz_shared': 'El-Gazali e shpjegon këtë emër së bashku me:', 'namen-allahs_gz_showar': 'Shfaq origjinalin arab', 'namen-allahs_gz_more': 'Lexo shpjegimin e plotë', 'namen-allahs_gz_src': 'Burimi:', 'namen-allahs_gz_digital': 'Teksti dixhital:', 'namen-allahs_expl_name': 'Shpjegimi i emrit', 'namen-allahs_no_expl': 'Një shpjegim i dokumentuar për çdo emër (nga një vepër e njohur) ende nuk është përfshirë. Shpjegime dhe mësime për jetën e përditshme gjenden te hadithet më lart.',
      'namen-allahs_loading': 'Duke u ngarkuar …', 'namen-allahs_load_err': 'Nuk u ngarkua. Ju lutemi kontrolloni lidhjen.',
      'namen-allahs_q_allah': 'Emri «Allah» përmendet në Kuran mbi 2600 herë.', 'namen-allahs_q_none': 'Nuk u gjet asnjë ajet me pikërisht këtë formë fjale.',
      'namen-allahs_q_indef': 'Në Kuran gjendet vetëm pa nyje:', 'namen-allahs_q_found': 'U gjetën {n} vende (kërkim në Quran.com).', 'namen-allahs_more': 'Shfaqi të gjitha', 'namen-allahs_surah': 'Lexo në kontekst',
      'namen-allahs_h_allah': 'Shih hadithet për 99 emrat më poshtë.', 'namen-allahs_d_none': 'Në koleksionin e kërkuar nuk u gjet lutje me këtë emër.',
      'namen-allahs_h_none': 'Në koleksionin e kërkuar nuk u gjet hadith me këtë emër.',
      'namen-allahs_auto': 'Gjetur automatikisht: hadithe në tekstin arab të të cilave gjendet ky emër (burimi HadeethEnc.com).',
      'namen-allahs_idx_building': 'Hadithet po kërkohen një herë …', 'namen-allahs_expl': 'Shpjegimi', 'namen-allahs_hints': 'Mësime për jetën e përditshme', 'namen-allahs_words': 'Kuptimi i fjalëve',
      'namen-allahs_had_fallback': 'Ende nuk është përkthyer në shqip, shfaqet versioni anglisht.',
      'namen-allahs_preview': 'Nuk është në dispozicion në parapamje (kërkon internet).',
      'namen-allahs_set_idx': 'Lidhja me hadithet:', 'namen-allahs_set_built': 'krijuar më {d}.', 'namen-allahs_set_not': 'ende e pakrijuar.', 'namen-allahs_set_rebuild': 'Kërko përsëri', 'namen-allahs_set_sources': 'Burimet:'
    },
    ar: {
      'namen-allahs_title': 'أسماء الله الحسنى', 'namen-allahs_widget': 'اسم اليوم',
      'namen-allahs_intro': 'الأسماء كما رواها الترمذي. النص العربي والنقحرة والمعنى الإنجليزي منقولة من المصدر دون تغيير. الآيات والأحاديث تُحمَّل من مصادر موثقة.',
      'namen-allahs_src_list': 'مصدر القائمة:', 'namen-allahs_grade': 'الدرجة', 'namen-allahs_search': 'بحث (رقم، اسم)',
      'namen-allahs_all': 'الكل', 'namen-allahs_favs': 'المحفوظة', 'namen-allahs_about_hadith': 'حديث الأسماء الحسنى', 'namen-allahs_none': 'لا نتائج.',
      'namen-allahs_meaning_en': 'المعنى (بالإنجليزية):', 'namen-allahs_no_de': '', 'namen-allahs_no_sq': '',
      'namen-allahs_fav': 'حفظ', 'namen-allahs_unfav': 'محفوظ', 'namen-allahs_quran': 'في القرآن', 'namen-allahs_duas': 'أدعية وأذكار بهذا الاسم', 'namen-allahs_hadith': 'أحاديث فيها هذا الاسم',
      'namen-allahs_gz_title': 'شرح الاسم (الغزالي، المقصد الأسنى)', 'namen-allahs_gz_mt': '', 'namen-allahs_gz_shared': 'شرحه الغزالي مع:', 'namen-allahs_gz_showar': '', 'namen-allahs_gz_more': 'قراءة الشرح كاملا', 'namen-allahs_gz_src': 'المصدر:', 'namen-allahs_gz_digital': 'النص الرقمي:', 'namen-allahs_expl_name': 'شرح الاسم', 'namen-allahs_no_expl': 'لم يُضَف بعد شرح موثق لكل اسم. الشروح والفوائد موجودة مع الأحاديث أعلاه.',
      'namen-allahs_loading': 'جارٍ التحميل …', 'namen-allahs_load_err': 'تعذر التحميل. تحقق من الاتصال.',
      'namen-allahs_q_allah': 'ورد لفظ الجلالة في القرآن أكثر من ٢٦٠٠ مرة.', 'namen-allahs_q_none': 'لم يُعثر على آية بهذه الصيغة.',
      'namen-allahs_q_indef': 'ورد في القرآن بغير «ال» فقط:', 'namen-allahs_q_found': 'عدد المواضع: {n} (بحث Quran.com).', 'namen-allahs_more': 'عرض الكل', 'namen-allahs_surah': 'اقرأ في السياق',
      'namen-allahs_h_allah': 'انظر الأحاديث في الأسماء الحسنى أدناه.', 'namen-allahs_d_none': 'لم يُعثر على دعاء بهذا الاسم في المجموعة.',
      'namen-allahs_h_none': 'لم يُعثر على حديث بهذا الاسم في المجموعة.',
      'namen-allahs_auto': 'بحث آلي: أحاديث ورد هذا الاسم في نصها العربي (المصدر: موسوعة الأحاديث النبوية المترجمة).',
      'namen-allahs_idx_building': 'جارٍ البحث في الأحاديث مرة واحدة …', 'namen-allahs_expl': 'الشرح', 'namen-allahs_hints': 'من فوائد الحديث', 'namen-allahs_words': 'معاني الكلمات',
      'namen-allahs_had_fallback': '', 'namen-allahs_preview': 'غير متاح في المعاينة (يحتاج إلى إنترنت).',
      'namen-allahs_set_idx': 'ربط الأحاديث:', 'namen-allahs_set_built': 'أُنشئ في {d}.', 'namen-allahs_set_not': 'لم يُنشأ بعد.', 'namen-allahs_set_rebuild': 'إعادة البحث', 'namen-allahs_set_sources': 'المصادر:'
    }
  };

  Sakina.register({
    id: ID,
    i18n,
    routes: {
      [ID]: ctx => viewList(ctx),
      [ID + '-name']: async (ctx, args) => {
        await viewName(ctx, args);
        // Sprachwahl oben wie bei Koran, Duas und Hadith (nicht bei arabischer Oberfläche)
        if (!ctx.clangChips || ctx.lang === 'ar' || !ctx.view.firstElementChild) return;
        const box = document.createElement('div'); box.innerHTML = ctx.clangChips(cl(ctx));
        ctx.view.prepend(box.firstElementChild);
        ctx.view.querySelectorAll('[data-clang]').forEach(b => b.onclick = () => { ctx.setClang(b.dataset.clang); window.scrollTo(0, 0); location.hash = location.hash; dispatchEvent(new HashChangeEvent('hashchange')); });
      }
    },
    menu: [{ route: ID, icon: ICON, label: 'namen-allahs_title' }],
    widgets: [{ id: ID + '-day', label: 'namen-allahs_widget', render: widgetDay }],
    settings
  });

  // für Tests
  if (typeof window !== 'undefined') window.__namenAllahs = { norm, vk, tokens, matchNames: t => matchNames(t), setNames: n => { names = n; } };
})();
