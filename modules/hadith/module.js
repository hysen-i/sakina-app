/* Sakina – Modul «hadith»: Sahih al-Bukhari und Sahih Muslim (Arabisch + Englisch, belegt)
   Daten: hadith-api (fawazahmed0, gemeinfrei), Texte unverändert. Siehe QUELLEN.md. */
(function () {
  'use strict';
  const BASE = 'modules/hadith/data/';
  const SUNNAH = { bukhari: 'https://sunnah.com/bukhari:', muslim: 'https://sunnah.com/muslim:' };
  const PAGE = 40;
  const mem = {};
  let preview = null;

  const ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7M9 11.5h5"/></svg>';
  const STAR = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
  const STAR_O = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
  const SHARE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>';

  // ---------- Daten laden (mit Vorschau-Fallback) ----------
  async function loadPreview(ctx) {
    if (!preview) preview = await ctx.getJSON(BASE + 'preview.json');
    return preview;
  }
  async function data(ctx, path) {
    if (mem[path]) return mem[path];
    try {
      mem[path] = await ctx.getJSON(BASE + path);
    } catch (e) {
      const p = await loadPreview(ctx);
      if (path === 'index.json') mem[path] = p.index;
      else if (path === 'daily.json') mem[path] = p.daily;
      else if (/^(bukhari|muslim)\/\d+\.json$/.test(path) && p.books[path.replace('.json', '')]) mem[path] = p.books[path.replace('.json', '')];
      else if (/^search-/.test(path)) {
        const c = path.slice(7, -5);
        mem[path] = Object.entries(p.books).filter(([k]) => k.startsWith(c + '/')).flatMap(([k, rows]) => rows.map(r => [r[0], +k.split('/')[1], r[2], r[1]]));
        mem[path].partial = true;
      } else throw e;
    }
    return mem[path];
  }
  const colOf = (idx, id) => idx.collections.find(c => c.id === id);

  // ---------- Einstellungen / Favoriten ----------
  const opt = (ctx) => ({ ar: ctx.store.get('showAr', true), en: ctx.store.get('showEn', true) });
  const favs = (ctx) => ctx.store.get('favs', []);
  // Eindeutige interne ID: Sammlung | Buch | sichtbare Nummer | Nr. im Buch (inbook).
  // Grund: In Bukhari gibt es 25 Fälle, in denen dieselbe Nummer im selben Buch für zwei verschiedene Texte steht.
  // Alte Favoriten (ohne inbook) werden in favorites() eindeutig zugeordnet oder zur Auswahl angezeigt, nie geraten.
  const favKey = (c, b, n, i) => `${c}|${b}|${n}|${i}`;
  const rowsFor = (rows, n, i) => (rows || []).filter(r => r[0] === n && (i == null || i === '' || r[1] === +i));
  const hRoute = (c, b, n, i) => `#hadith-h-${c}-${b}-${encodeURIComponent(n)}-${i}`;
  function toggleFav(ctx, k) {
    const f = favs(ctx); const i = f.indexOf(k);
    if (i >= 0) f.splice(i, 1); else f.unshift(k);
    ctx.store.set('favs', f); return i < 0;
  }

  // Gemeinsame «Sprache der Inhalte» der App (DE/SQ/EN), sonst App-Sprache
  // Sprachwahl oben wie bei Koran und Duas; Wechsel zeichnet die Ansicht neu
  function clangTop(ctx, again) {
    if (!ctx.clangChips) return;
    const box = document.createElement('div'); box.innerHTML = ctx.clangChips(cl(ctx));
    ctx.view.prepend(box.firstElementChild);
    ctx.view.querySelectorAll('[data-clang]').forEach(b => b.onclick = () => { ctx.setClang(b.dataset.clang); again(); });
  }
  const cl = (ctx) => ctx.clang || (['de', 'sq', 'en'].includes(ctx.lang) ? ctx.lang : 'en');
  // ---------- Darstellung ----------
  function langNote(ctx) {
    if (cl(ctx) === 'en') return '';
    return `<p class="note hadith-langnote">${ctx.esc(ctx.t('hadith_only_en'))}</p>`;
  }
  function refLine(ctx, col, b, n, inbook) {
    const name = col.name;
    return `${ctx.esc(name)} ${ctx.esc(n)} · ${ctx.esc(ctx.t('hadith_book'))} ${b}` + (inbook ? `, ${ctx.esc(ctx.t('hadith_nr'))} ${inbook}` : '');
  }
  function card(ctx, col, b, row, o) {
    const [n, inbook, en, ar] = row;
    const k = favKey(col.id, b, n, inbook); const isF = favs(ctx).includes(k);
    return `<article class="hadith-card" data-k="${ctx.esc(k)}">
      <div class="hadith-head">
        <span class="hadith-no">${ctx.esc(n)}</span>
        <span class="hadith-grade">${ctx.esc(ctx.t('hadith_grade_sahih'))}</span>
        <span class="hadith-sp"></span>
        <button class="hadith-ic hadith-fav${isF ? ' on' : ''}" data-act="fav" aria-label="${ctx.esc(ctx.t('hadith_fav'))}">${isF ? STAR : STAR_O}</button>
        <button class="hadith-ic" data-act="share" aria-label="${ctx.esc(ctx.t('hadith_copy'))}">${SHARE}</button>
      </div>
      ${o.ar && ar ? `<p class="arabic hadith-ar" dir="rtl" lang="ar">${ctx.esc(ar)}</p>` : ''}
      ${o.en && en ? `<p class="tr hadith-en" lang="en" dir="ltr">${ctx.esc(en)}</p>` : ''}
      ${o.en && !en ? `<p class="note">${ctx.esc(ctx.t('hadith_no_en'))}</p>` : ''}
      <p class="meta hadith-ref">${refLine(ctx, col, b, n, inbook)} · <a href="${SUNNAH[col.id]}${encodeURIComponent(n)}" target="_blank" rel="noopener">sunnah.com</a></p>
    </article>`;
  }
  function citeText(ctx, col, b, row) {
    const [n, inbook, en, ar] = row; const o = opt(ctx);
    return [o.ar ? ar : '', en, `— ${col.name} ${n} (${ctx.t('hadith_book')} ${b}${inbook ? ', ' + ctx.t('hadith_nr') + ' ' + inbook : ''}), ${SUNNAH[col.id]}${n}`].filter(Boolean).join('\n\n');
  }
  function bindCards(ctx, root, lookup) {
    root.addEventListener('click', async (ev) => {
      const btn = ev.target.closest('[data-act]'); if (!btn) return;
      const art = btn.closest('.hadith-card'); const k = art.dataset.k;
      if (btn.dataset.act === 'fav') {
        const on = toggleFav(ctx, k); btn.classList.toggle('on', on); btn.innerHTML = on ? STAR : STAR_O;
        // Auswahl bei altem, mehrdeutigem Favoriten: alter Eintrag wird durch den gewählten ersetzt
        if (on && art.dataset.legacy) { ctx.store.set('favs', favs(ctx).filter(x => x !== art.dataset.legacy)); root.querySelectorAll(`[data-legacy="${CSS.escape(art.dataset.legacy)}"]`).forEach(a => a.removeAttribute('data-legacy')); }
      } else if (btn.dataset.act === 'share') {
        const r = lookup(k); if (!r) return;
        const txt = r.cite || citeText(ctx, r.col, r.b, r.row);
        try {
          if (navigator.share) await navigator.share({ text: txt });
          else { await navigator.clipboard.writeText(txt); btn.classList.add('ok'); setTimeout(() => btn.classList.remove('ok'), 1200); }
        } catch (e) { /* abgebrochen */ }
      }
    });
  }
  function errorBox(ctx, el, retry) {
    el.innerHTML = `<p class="note">${ctx.esc(ctx.t('hadith_error'))}</p><button class="btn ghost">${ctx.esc(ctx.t('hadith_retry'))}</button>`;
    el.querySelector('button').onclick = retry;
  }

  // ---------- Hadith des Tages ----------
  function dayIndex(len, d) {
    d = d || new Date();
    const days = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    return ((days % len) + len) % len;
  }
  async function ofDay(ctx, date) {
    const list = await data(ctx, 'daily.json');
    return list[dayIndex(list.length, date)];
  }

  // ---------- Routen ----------
  async function home(ctx) {
    ctx.setHeader(ctx.t('hadith_title'));
    const v = ctx.view;
    v.innerHTML = `<div class="hadith-wrap"><p class="note">${ctx.esc(ctx.t('hadith_loading'))}</p></div>`;
    let idx;
    try { idx = await data(ctx, 'index.json'); } catch (e) { return errorBox(ctx, v.firstChild, () => home(ctx)); }
    const nf = favs(ctx).length;
    v.innerHTML = `<div class="hadith-wrap">
      <form class="hadith-sform" role="search"><input class="search" type="search" name="q" placeholder="${ctx.esc(ctx.t('hadith_search_ph'))}" enterkeyhint="search" autocomplete="off"></form>
      <div class="hadith-day-slot"></div>
      <div class="list">
        ${idx.collections.map(c => `<a class="row" href="#hadith-col-${c.id}">
          <span class="main"><span class="t">${ctx.esc(c.name)}</span><span class="s">${c.total.toLocaleString()} ${ctx.esc(ctx.t('hadith_count'))} · ${c.books.length} ${ctx.esc(ctx.t('hadith_books'))} · ${ctx.esc(ctx.t('hadith_grade_sahih'))}</span></span>
          <span class="ar" dir="rtl" lang="ar">${ctx.esc(c.ar)}</span></a>`).join('')}
        <a class="row" href="#hadith-enc"><span class="main"><span class="t">${ctx.esc(ctx.t('hadith_enc_title'))}</span><span class="s">${ctx.esc(ctx.t('hadith_enc_sub'))}</span></span></a>
        <a class="row" href="#hadith-fav"><span class="main"><span class="t">${ctx.esc(ctx.t('hadith_favs'))}</span><span class="s">${nf}</span></span></a>
      </div>
      <p class="note hadith-hanafi">${ctx.esc(ctx.t('hadith_hanafi_missing'))}</p>
      ${langNote(ctx)}
    </div>`;
    v.querySelector('form').onsubmit = (e) => { e.preventDefault(); const q = e.target.querySelector('[name=q]').value.trim(); if (q) { ctx.store.set('lastQ', q); ctx.go('#hadith-search'); } };
    renderDay(v.querySelector('.hadith-day-slot'), ctx, true);
  }

  async function collection(ctx, args) {
    const cid = args[0];
    const v = ctx.view;
    let idx; try { idx = await data(ctx, 'index.json'); } catch (e) { return errorBox(ctx, v, () => collection(ctx, args)); }
    const col = colOf(idx, cid); if (!col) return ctx.go('#hadith');
    ctx.setHeader(col.name, '#hadith');
    v.innerHTML = `<div class="hadith-wrap">
      <input class="search hadith-filter" type="search" placeholder="${ctx.esc(ctx.t('hadith_filter_books'))}" autocomplete="off">
      <div class="list hadith-books">${col.books.map(b => `<a class="row" href="#hadith-book-${cid}-${b.n}" data-name="${ctx.esc(b.name.toLowerCase())}">
        <span class="num">${b.n}</span>
        <span class="main"><span class="t" lang="en">${ctx.esc(b.name || ctx.t('hadith_intro'))}</span><span class="s">${ctx.esc(b.from)}–${ctx.esc(b.to)} · ${b.count} ${ctx.esc(ctx.t('hadith_count'))}</span></span></a>`).join('')}</div>
    </div>`;
    const f = v.querySelector('.hadith-filter');
    f.oninput = () => { const q = f.value.trim().toLowerCase(); v.querySelectorAll('.hadith-books .row').forEach(r => { r.hidden = q && !(r.dataset.name.includes(q) || r.querySelector('.num').textContent === q); }); };
  }

  async function book(ctx, args) {
    const [cid, bs, jump, ji] = args; const b = +bs;
    const v = ctx.view;
    v.innerHTML = `<div class="hadith-wrap"><p class="note">${ctx.esc(ctx.t('hadith_loading'))}</p></div>`;
    let idx, rows;
    try { idx = await data(ctx, 'index.json'); rows = await data(ctx, `${cid}/${b}.json`); } catch (e) { return errorBox(ctx, v.firstChild, () => book(ctx, args)); }
    const col = colOf(idx, cid); if (!col) return ctx.go('#hadith');
    const meta = col.books.find(x => x.n === b) || { name: '' };
    ctx.setHeader(`${ctx.t('hadith_book')} ${b}`, `#hadith-col-${cid}`);
    const o = opt(ctx);
    v.innerHTML = `<div class="hadith-wrap">
      <div class="hero hadith-hero"><div class="big" lang="en">${ctx.esc(meta.name || ctx.t('hadith_intro'))}</div><div class="s">${ctx.esc(col.name)} · ${rows.length} ${ctx.esc(ctx.t('hadith_count'))}</div></div>
      ${langNote(ctx)}
      <div class="hadith-list"></div>
      <button class="btn ghost hadith-more" hidden>${ctx.esc(ctx.t('hadith_more'))}</button>
    </div>`;
    const list = v.querySelector('.hadith-list'); const more = v.querySelector('.hadith-more');
    let shown = 0;
    let start = 0;
    if (jump) { const i = rows.findIndex(r => r[0] === jump && (ji == null || r[1] === +ji)); if (i >= 0) start = Math.max(0, i); }
    shown = start;
    const step = () => {
      const end = Math.min(rows.length, shown + PAGE);
      list.insertAdjacentHTML('beforeend', rows.slice(shown, end).map(r => card(ctx, col, b, r, o)).join(''));
      shown = end; more.hidden = shown >= rows.length;
    };
    step(); more.onclick = step;
    if (start > 0) {
      list.insertAdjacentHTML('afterbegin', `<button class="btn ghost hadith-prev">${ctx.esc(ctx.t('hadith_show_from_start'))}</button>`);
      list.querySelector('.hadith-prev').onclick = () => ctx.go(`#hadith-book-${cid}-${b}`);
    }
    bindCards(ctx, list, (k) => { const [, , n, i] = k.split('|'); const row = rowsFor(rows, n, i)[0]; return row && { col, b, row }; });
  }

  async function single(ctx, args) {
    const [cid, bs, n, i] = args; const b = +bs;
    const v = ctx.view;
    let idx, rows;
    try { idx = await data(ctx, 'index.json'); rows = await data(ctx, `${cid}/${b}.json`); } catch (e) { return errorBox(ctx, v, () => single(ctx, args)); }
    const col = colOf(idx, cid); const found = rowsFor(rows, n, i);
    if (!col || !found.length) { v.innerHTML = `<div class="hadith-wrap"><p class="note">${ctx.esc(ctx.t('hadith_not_found'))}</p><a class="btn ghost" href="#hadith">${ctx.esc(ctx.t('hadith_title'))}</a></div>`; return; }
    ctx.setHeader(`${col.name} ${n}`, '#hadith');
    // Alter Link ohne Nr. im Buch und mehrere Texte mit dieser Nummer: alle zeigen, nicht raten
    const amb = found.length > 1 ? `<p class="note">${ctx.esc(ctx.t('hadith_ambig'))}</p>` : '';
    const row = found[0];
    v.innerHTML = `<div class="hadith-wrap">${langNote(ctx)}${amb}<div class="hadith-list">${found.map(r => card(ctx, col, b, r, opt(ctx))).join('')}</div>
      <a class="btn ghost" href="#hadith-book-${cid}-${b}-${encodeURIComponent(n)}-${row[1]}">${ctx.esc(ctx.t('hadith_open_book'))}</a></div>`;
    bindCards(ctx, v.querySelector('.hadith-list'), (k) => { const [, , kn, ki] = k.split('|'); const r = rowsFor(found, kn, ki)[0]; return r && { col, b, row: r }; });
  }

  async function search(ctx) {
    ctx.setHeader(ctx.t('hadith_search'), '#hadith');
    const v = ctx.view;
    let idx; try { idx = await data(ctx, 'index.json'); } catch (e) { return errorBox(ctx, v, () => search(ctx)); }
    const sel = ctx.store.get('searchCols', idx.collections.map(c => c.id));
    v.innerHTML = `<div class="hadith-wrap">
      <form class="hadith-sform" role="search"><input class="search" type="search" name="q" value="${ctx.esc(ctx.store.get('lastQ', ''))}" placeholder="${ctx.esc(ctx.t('hadith_search_ph'))}" enterkeyhint="search" autocomplete="off"></form>
      <div class="chips">${idx.collections.map(c => `<button type="button" class="chip${sel.includes(c.id) ? ' on' : ''}" data-c="${c.id}">${ctx.esc(c.name)}</button>`).join('')}</div>
      <p class="note">${ctx.esc(ctx.t('hadith_search_hint'))}</p>
      <div class="hadith-res"></div>
      <button class="btn ghost hadith-more" hidden>${ctx.esc(ctx.t('hadith_more'))}</button>
    </div>`;
    const form = v.querySelector('form'); const qv = () => form.querySelector('[name=q]').value; const res = v.querySelector('.hadith-res'); const more = v.querySelector('.hadith-more');
    v.querySelectorAll('.chip').forEach(ch => ch.onclick = () => {
      ch.classList.toggle('on');
      const s = [...v.querySelectorAll('.chip.on')].map(x => x.dataset.c);
      ctx.store.set('searchCols', s); run();
    });
    let hits = [], shown = 0, token = 0, target = null;
    const alive = ctx.isActive || (() => true);
    const page = () => {
      const end = Math.min(hits.length, shown + PAGE);
      target.insertAdjacentHTML('beforeend', hits.slice(shown, end).map(h => {
        const col = colOf(idx, h.c);
        return `<a class="row hadith-hit" href="${hRoute(h.c, h.b, h.n, h.i)}">
          <span class="main"><span class="t">${ctx.esc(col.name)} ${ctx.esc(h.n)}</span><span class="s" lang="en" dir="ltr">${h.snip}</span></span></a>`;
      }).join(''));
      shown = end; more.hidden = shown >= hits.length;
    };
    more.onclick = page;
    async function run() {
      const q = qv().trim(); ctx.store.set('lastQ', q);
      const my = ++token; res.innerHTML = ''; more.hidden = true; hits = []; shown = 0;
      if (!q) return;
      res.innerHTML = `<p class="note">${ctx.esc(ctx.t('hadith_searching'))}</p>`;
      const cols = [...v.querySelectorAll('.chip.on')].map(x => x.dataset.c);
      const numQ = /^\d+[a-z]?$/i.test(q) ? q.toLowerCase() : null;
      const words = q.toLowerCase().split(/\s+/).filter(Boolean);
      const out = [], missing = [], partial = [];
      for (const c of cols) {
        let rows; try { rows = await data(ctx, `search-${c}.json`); } catch (e) { missing.push(c); continue; }
        if (my !== token || !alive()) return;
        if (rows.partial) partial.push(c);
        for (const [n, b, en, i] of rows) {
          if (numQ) {
            if (n.toLowerCase() === numQ || (/^\d+$/.test(numQ) && n.replace(/[a-z]+$/, '') === numQ)) out.push({ c, n, b, i, snip: ctx.esc(en.slice(0, 160)) + (en.length > 160 ? '…' : '') });
            continue;
          }
          const low = en.toLowerCase();
          if (words.every(w => low.includes(w))) out.push({ c, n, b, i, snip: snippet(ctx, en, low, words[0]) });
        }
      }
      if (my !== token || !alive()) return;
      hits = out;
      // Ehrlich anzeigen, wenn nicht alles durchsucht werden konnte (offline / nur Vorschau)
      const colName = id => (colOf(idx, id) || { name: id }).name;
      const warn = (missing.length ? `<p class="note">${ctx.esc(ctx.t('hadith_search_missing'))}: ${missing.map(colName).map(ctx.esc).join(', ')}</p>` : '')
        + (partial.length ? `<p class="note">${ctx.esc(ctx.t('hadith_search_partial'))}: ${partial.map(colName).map(ctx.esc).join(', ')}</p>` : '');
      res.innerHTML = `${warn}<p class="meta">${out.length} ${ctx.esc(ctx.t('hadith_hits'))}</p><div class="list"></div>`;
      target = res.querySelector('.list');
      page();
    }
    form.onsubmit = (e) => { e.preventDefault(); form.querySelector('[name=q]').blur(); run(); };
    if (qv()) run();
  }
  function snippet(ctx, en, low, w) {
    const i = Math.max(0, low.indexOf(w) - 60);
    const s = (i > 0 ? '…' : '') + en.slice(i, i + 180) + (i + 180 < en.length ? '…' : '');
    const e = ctx.esc(s); const ew = ctx.esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return e.replace(new RegExp(ew, 'ig'), (m) => `<mark>${m}</mark>`);
  }

  async function favorites(ctx) {
    ctx.setHeader(ctx.t('hadith_favs'), '#hadith');
    const v = ctx.view; const f = favs(ctx);
    if (!f.length) { v.innerHTML = `<div class="hadith-wrap"><p class="note">${ctx.esc(ctx.t('hadith_no_favs'))}</p></div>`; return; }
    let idx; try { idx = await data(ctx, 'index.json'); } catch (e) { return errorBox(ctx, v, () => favorites(ctx)); }
    const o = opt(ctx); const items = []; const encs = {}; let failed = 0;
    const out = f.slice(); let changed = false;
    for (const k of f) {
      const [c, b, n, i] = k.split('|');
      if (c === 'enc') { try { const h = await encOne(ctx, n, b); if (h) { encs[k] = h; items.push({ enc: true, k, h, lang: b }); } else failed++; } catch (e) { failed++; } continue; }
      const col = colOf(idx, c); if (!col) { failed++; continue; }
      let rows; try { rows = await data(ctx, `${c}/${b}.json`); } catch (e) { failed++; continue; }
      const found = rowsFor(rows, n, i);
      if (!found.length) { failed++; continue; }
      if (i == null && found.length === 1) {
        // alter Favorit, eindeutig: auf neue ID umstellen
        const nk = favKey(c, b, n, found[0][1]); out[out.indexOf(k)] = nk; changed = true;
        items.push({ col, b: +b, row: found[0] });
      } else if (i == null) {
        items.push({ ambig: k, col, b: +b, rows: found });
      } else items.push({ col, b: +b, row: found[0] });
    }
    if (changed && ctx.isActive && !ctx.isActive()) return;
    if (changed) ctx.store.set('favs', out.filter((x, j) => out.indexOf(x) === j));
    const cardOf = x => x.enc ? encCard(ctx, x.h, x.lang, false)
      : x.ambig ? `<div class="hadith-ambig"><p class="note">${ctx.esc(ctx.t('hadith_ambig_fav'))}</p>${x.rows.map(r => card(ctx, x.col, x.b, r, o).replace('<article class="hadith-card"', `<article class="hadith-card" data-legacy="${ctx.esc(x.ambig)}"`)).join('')}</div>`
      : card(ctx, x.col, x.b, x.row, o);
    v.innerHTML = `<div class="hadith-wrap">${langNote(ctx)}${failed ? `<p class="note">${ctx.esc(ctx.t('hadith_favs_unavailable').replace('{n}', failed))}</p><button class="btn ghost hadith-retry">${ctx.esc(ctx.t('hadith_retry'))}</button>` : ''}<div class="hadith-list">${items.map(cardOf).join('')}</div></div>`;
    const rb = v.querySelector('.hadith-retry'); if (rb) rb.onclick = () => favorites(ctx);
    bindCards(ctx, v.querySelector('.hadith-list'), (k) => {
      if (encs[k]) return { cite: encCite(ctx, encs[k], k.split('|')[1]) };
      const [c, b, n, i] = k.split('|');
      for (const x of items) { if (x.enc || x.col.id !== c || x.b !== +b) continue; const r = rowsFor(x.ambig ? x.rows : [x.row], n, i)[0]; if (r) return { col: x.col, b: x.b, row: r }; }
      return null;
    });
  }


  // ---------- HadeethEnc.com: Themen-Sammlung DE/SQ/EN/AR (live, CORS) ----------
  const ENC = 'https://hadeethenc.com/api/v1/';
  const ENC_LANGS = ['de', 'sq', 'en', 'ar'];
  const encLang = (ctx) => ENC_LANGS.includes(cl(ctx)) ? cl(ctx) : 'en';
  const encOnlySahihain = (ctx) => ctx.store.get('encSahihain', false);
  // Nur authentisch: Grading der Quelle (arabisch) muss «صحيح» sein
  const encIsSahih = (h) => !!h && typeof h.grade_ar === 'string' && h.grade_ar.trim().startsWith('صحيح');
  const encIsSahihain = (h) => /البخاري|مسلم|متفق عليه/.test(h.attribution_ar || '');
  async function encGet(ctx, path) {
    const url = ENC + path;
    if (mem[url]) return mem[url];
    mem[url] = await ctx.getJSON(url);
    return mem[url];
  }
  const encOne = (ctx, id, lang) => encGet(ctx, `hadeeths/one/?language=${lang}&id=${encodeURIComponent(id)}`);
  async function encCats(ctx, lang) {
    const all = await encGet(ctx, `categories/list/?language=${lang}`);
    return Array.isArray(all) ? all : [];
  }
  async function pool(items, n, fn) {
    const out = new Array(items.length); let i = 0;
    await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) { const k = i++; try { out[k] = await fn(items[k]); } catch (e) { out[k] = null; } }
    }));
    return out;
  }
  function encCite(ctx, h, lang) {
    return [opt(ctx).ar ? h.hadeeth_ar : '', h.hadeeth, `— ${h.attribution} (${h.grade}) · HadeethEnc.com: https://hadeethenc.com/${lang}/browse/hadith/${h.id}`].filter(Boolean).join('\n\n');
  }
  function encCard(ctx, h, lang, full) {
    const k = `enc|${lang}|${h.id}`; const isF = favs(ctx).includes(k); const o = opt(ctx);
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    return `<article class="hadith-card" data-k="${ctx.esc(k)}">
      <div class="hadith-head">
        <span class="hadith-grade">${ctx.esc(h.grade || '')}</span>
        <span class="hadith-sp"></span>
        <button class="hadith-ic hadith-fav${isF ? ' on' : ''}" data-act="fav" aria-label="${ctx.esc(ctx.t('hadith_fav'))}">${isF ? STAR : STAR_O}</button>
        <button class="hadith-ic" data-act="share" aria-label="${ctx.esc(ctx.t('hadith_copy'))}">${SHARE}</button>
      </div>
      ${o.ar && h.hadeeth_ar && lang !== 'ar' ? `<p class="arabic hadith-ar" dir="rtl" lang="ar">${ctx.esc(h.hadeeth_ar)}</p>` : ''}
      <p class="tr hadith-en" lang="${lang}" dir="${dir}">${ctx.esc(h.hadeeth || '')}</p>
      <p class="meta hadith-ref">${ctx.esc(h.attribution || '')} · <a href="https://hadeethenc.com/${lang}/browse/hadith/${encodeURIComponent(h.id)}" target="_blank" rel="noopener">HadeethEnc.com</a></p>
      ${full && h.explanation ? `<details class="hadith-expl"><summary>${ctx.esc(ctx.t('hadith_expl'))}</summary><p lang="${lang}" dir="${dir}">${ctx.esc(h.explanation)}</p>${Array.isArray(h.hints) && h.hints.length ? `<ul lang="${lang}" dir="${dir}">${h.hints.map(x => `<li>${ctx.esc(String(x).trim())}</li>`).join('')}</ul>` : ''}</details>` : ''}
    </article>`;
  }
  function encLangNote(ctx, lang) {
    return lang !== cl(ctx) ? `<p class="note">${ctx.esc(ctx.t('hadith_enc_lang_fallback'))}</p>` : '';
  }

  async function encHome(ctx) {
    ctx.setHeader(ctx.t('hadith_enc_title'), '#hadith');
    const v = ctx.view; const lang = encLang(ctx);
    v.innerHTML = `<div class="hadith-wrap"><p class="note">${ctx.esc(ctx.t('hadith_loading'))}</p></div>`;
    let cats; try { cats = await encCats(ctx, lang); } catch (e) { return errorBox(ctx, v.firstChild, () => encHome(ctx)); }
    const roots = cats.filter(c => !c.parent_id);
    const only = encOnlySahihain(ctx);
    v.innerHTML = `<div class="hadith-wrap">
      ${encLangNote(ctx, lang)}
      <p class="note">${ctx.esc(ctx.t('hadith_enc_intro'))}</p>
      <label class="check"><input type="checkbox" class="hadith-only"${only ? ' checked' : ''}> ${ctx.esc(ctx.t('hadith_enc_only_sahihain'))}</label>
      <div class="list">${roots.map(r => `<a class="row" href="#hadith-enccat-${encodeURIComponent(r.id)}">
        <span class="main"><span class="t" lang="${lang}">${ctx.esc(r.title)}</span><span class="s">${ctx.esc(r.hadeeths_count || '')}</span></span></a>`).join('')}</div>
    </div>`;
    v.querySelector('.hadith-only').onchange = (e) => ctx.store.set('encSahihain', e.target.checked);
    clangTop(ctx, () => encHome(ctx));
  }

  async function encCategory(ctx, args) {
    const id = String(args[0] || ''); const lang = encLang(ctx);
    const v = ctx.view;
    v.innerHTML = `<div class="hadith-wrap"><p class="note">${ctx.esc(ctx.t('hadith_loading'))}</p></div>`;
    let cats; try { cats = await encCats(ctx, lang); } catch (e) { return errorBox(ctx, v.firstChild, () => encCategory(ctx, args)); }
    const me = cats.find(c => String(c.id) === id);
    const kids = cats.filter(c => String(c.parent_id) === id);
    ctx.setHeader(me ? me.title : ctx.t('hadith_enc_title'), me && me.parent_id ? `#hadith-enccat-${me.parent_id}` : '#hadith-enc');
    v.innerHTML = `<div class="hadith-wrap">
      ${encLangNote(ctx, lang)}
      ${kids.length ? `<div class="list">${kids.map(r => `<a class="row" href="#hadith-enccat-${encodeURIComponent(r.id)}"><span class="main"><span class="t" lang="${lang}">${ctx.esc(r.title)}</span><span class="s">${ctx.esc(r.hadeeths_count || '')}</span></span></a>`).join('')}</div>` : ''}
      <div class="hadith-list"></div>
      <p class="note hadith-status"></p>
      <button class="btn ghost hadith-more" hidden>${ctx.esc(ctx.t('hadith_more'))}</button>
    </div>`;
    clangTop(ctx, () => encCategory(ctx, args));
    if (kids.length) return; // Oberkategorie: erst Unterthema wählen
    const list = v.querySelector('.hadith-list'); const more = v.querySelector('.hadith-more'); const status = v.querySelector('.hadith-status');
    const only = encOnlySahihain(ctx); let page = 0, last = 1, shownCount = 0; const items = {};
    async function next() {
      more.hidden = true; status.textContent = ctx.t('hadith_loading');
      page++;
      let res; try { res = await encGet(ctx, `hadeeths/list/?language=${lang}&category_id=${encodeURIComponent(id)}&page=${page}&per_page=20`); } catch (e) { page--; status.textContent = ctx.t('hadith_error'); more.hidden = false; return; }
      last = +(res.meta && res.meta.last_page) || 1;
      const det = await pool(res.data || [], 5, (it) => encOne(ctx, it.id, lang));
      const ok = det.filter(h => encIsSahih(h) && (!only || encIsSahihain(h)));
      ok.forEach(h => { items[h.id] = h; });
      list.insertAdjacentHTML('beforeend', ok.map(h => encCard(ctx, h, lang, true)).join(''));
      shownCount += ok.length;
      status.textContent = shownCount ? '' : (page >= last ? ctx.t('hadith_enc_none') : '');
      more.hidden = page >= last;
    }
    more.onclick = next;
    bindCards(ctx, list, (k) => { const h = items[k.split('|')[2]]; return h && { cite: encCite(ctx, h, lang) }; });
    next();
  }

  async function encSingle(ctx, args) {
    const id = String(args[0] || ''); const lang = encLang(ctx);
    const v = ctx.view; ctx.setHeader(ctx.t('hadith_enc_title'), '#hadith-enc');
    let h; try { h = await encOne(ctx, id, lang); } catch (e) { return errorBox(ctx, v, () => encSingle(ctx, args)); }
    if (!encIsSahih(h)) { v.innerHTML = `<div class="hadith-wrap"><p class="note">${ctx.esc(ctx.t('hadith_enc_none'))}</p></div>`; return; }
    v.innerHTML = `<div class="hadith-wrap">${encLangNote(ctx, lang)}<div class="hadith-list">${encCard(ctx, h, lang, true)}</div></div>`;
    bindCards(ctx, v.querySelector('.hadith-list'), () => ({ cite: encCite(ctx, h, lang) }));
    clangTop(ctx, () => encSingle(ctx, args));
  }

  // Hadith des Tages auf DE/SQ: aus HadeethEnc, Kategorie «Guter Charakter und Benehmen» (id 5), nur Sahih
  async function encOfDay(ctx, date) {
    const lang = encLang(ctx);
    const first = await encGet(ctx, `hadeeths/list/?language=${lang}&category_id=5&page=1&per_page=100`);
    const total = +(first.meta && first.meta.total_items) || (first.data || []).length;
    if (!total) return null;
    const start = dayIndex(total, date);
    for (let t = 0; t < 6; t++) {
      const idx = (start + t) % total; const pg = Math.floor(idx / 100) + 1;
      const res = pg === 1 ? first : await encGet(ctx, `hadeeths/list/?language=${lang}&category_id=5&page=${pg}&per_page=100`);
      const it = (res.data || [])[idx % 100]; if (!it) continue;
      const h = await encOne(ctx, it.id, lang);
      if (encIsSahih(h)) return { h, lang };
    }
    return null;
  }

  // ---------- Widget ----------
  async function renderDay(el, ctx, inModule) {
    el.innerHTML = `<div class="hadith-widget"><p class="note">${ctx.esc(ctx.t('hadith_loading'))}</p></div>`;
    {
      try {
        const r = await encOfDay(ctx).catch(() => localOfDay(ctx));
        if (r) {
          const o = opt(ctx); const h = r.h;
          el.innerHTML = `<a class="hadith-widget" href="${r.local ? '#duas-dhikr-h-' + encodeURIComponent(h.id) : '#hadith-ench-' + encodeURIComponent(h.id)}">
            <div class="hadith-wlabel">${ctx.esc(ctx.t('hadith_widget_day'))}</div>
            ${o.ar && h.hadeeth_ar ? `<p class="arabic hadith-ar hadith-clamp" dir="rtl" lang="ar">${ctx.esc(h.hadeeth_ar)}</p>` : ''}
            <p class="tr hadith-en hadith-clamp" lang="${r.lang}">${ctx.esc(h.hadeeth)}</p>
            <p class="meta">${ctx.esc(h.attribution || '')} · ${ctx.esc(h.grade || '')} · HadeethEnc.com</p>
          </a>`;
          return;
        }
      } catch (e) { /* zurück auf Bukhari/Muslim (Englisch) */ }
    }
    // Ohne Netz: Hadith des Tages aus den lokal mitgelieferten HadeethEnc-Daten des Moduls Duas & Dhikr (DE/SQ/EN)
    async function localOfDay(ctx) {
      const D = await ctx.getJSON('modules/duas-dhikr/data/hadeeth.json');
      const lang = encLang(ctx), ids = Object.keys(D).filter(id => D[id][lang] && D[id][lang].hadeeth && /^صحيح/.test(String((D[id].ar || {}).grade || '').trim()));
      if (!ids.length) return null;
      const id = ids[dayIndex(ids.length)], x = D[id];
      return { local: true, lang, h: { id, hadeeth: x[lang].hadeeth, hadeeth_ar: (x.ar || {}).hadeeth, attribution: x[lang].attribution, grade: x[lang].grade } };
    }
    let h, idx;
    try { h = await ofDay(ctx); idx = await data(ctx, 'index.json'); } catch (e) { el.innerHTML = `<div class="hadith-widget"><p class="note">${ctx.esc(ctx.t('hadith_error'))}</p></div>`; return; }
    if (!h) { el.innerHTML = ''; return; }
    const col = colOf(idx, h.c); const o = opt(ctx);
    el.innerHTML = `<a class="hadith-widget" href="${hRoute(h.c, h.b, h.n, h.i)}">
      <div class="hadith-wlabel">${ctx.esc(ctx.t('hadith_widget_day'))}</div>
      ${o.ar ? `<p class="arabic hadith-ar hadith-clamp" dir="rtl" lang="ar">${ctx.esc(h.ar)}</p>` : ''}
      <p class="tr hadith-en hadith-clamp" lang="en" dir="ltr">${ctx.esc(h.en)}</p>
      <p class="meta">${ctx.esc(col ? col.name : h.c)} ${ctx.esc(h.n)} · ${ctx.esc(ctx.t('hadith_grade_sahih'))}${!inModule && ctx.lang !== 'en' && ctx.lang !== 'ar' ? ' · ' + ctx.esc(ctx.t('hadith_en_short')) : ''}</p>
    </a>`;
  }

  // ---------- Einstellungen ----------
  async function settings(el, ctx) {
    const o = opt(ctx);
    el.innerHTML = `<fieldset><legend>${ctx.esc(ctx.t('hadith_title'))}</legend>
      <label class="check"><input type="checkbox" data-k="showAr"${o.ar ? ' checked' : ''}> ${ctx.esc(ctx.t('hadith_set_ar'))}</label>
      <label class="check"><input type="checkbox" data-k="showEn"${o.en ? ' checked' : ''}> ${ctx.esc(ctx.t('hadith_set_en'))}</label>
      <div class="hadith-credits note"></div>
    </fieldset>`;
    el.querySelectorAll('input[data-k]').forEach(i => i.onchange = () => ctx.store.set(i.dataset.k, i.checked));
    try {
      const idx = await data(ctx, 'index.json');
      el.querySelector('.hadith-credits').innerHTML = `<b>${ctx.esc(ctx.t('hadith_sources'))}</b><br>` +
        idx.collections.map(c => `${ctx.esc(c.name)}: ${ctx.esc(ctx.t('hadith_tr_en'))} ${ctx.esc(c.translator_en)}`).join('<br>') +
        `<br>${ctx.esc(ctx.t('hadith_src_line'))} <a href="https://github.com/fawazahmed0/hadith-api" target="_blank" rel="noopener">hadith-api</a> · <a href="https://sunnah.com" target="_blank" rel="noopener">sunnah.com</a>`;
    } catch (e) { /* offline */ }
  }

  // ---------- Oberflächentexte ----------
  const i18n = {
    de: {
      hadith_enc_title: 'Hadithe nach Themen', hadith_enc_sub: 'Deutsch · Shqip · English · nur Sahih',
      hadith_enc_intro: 'Ausgewählte Hadithe der Enzyklopädie übersetzter Hadithe (HadeethEnc.com), nach Themen geordnet. Angezeigt werden nur Hadithe mit der Bewertung «Sahih».',
      hadith_enc_only_sahihain: 'Nur Hadithe aus Bukhari und Muslim', hadith_enc_none: 'In diesem Thema gibt es keine Hadithe, die den Filter erfüllen.',
      hadith_enc_lang_fallback: 'In dieser App-Sprache gibt es keine Übersetzung; angezeigt wird Englisch.', hadith_expl: 'Erläuterung und Lehren',
      hadith_only_en: 'Sahih al-Bukhari und Sahih Muslim gibt es noch nicht vollständig auf Deutsch in einer frei verfügbaren, belegten Ausgabe. Angezeigt werden das arabische Original und die veröffentlichte englische Übersetzung. Deutsche Hadithe findest du unter «Hadithe nach Themen».',
      hadith_title: 'Hadith', hadith_widget_day: 'Hadith des Tages', hadith_search: 'Hadith-Suche',
      hadith_search_ph: 'Suchen (Englisch) oder Nummer, z. B. 1 oder 8a', hadith_search_hint: 'Die Suche durchsucht den englischen Text. Eine Nummer findet den Hadith direkt.',
      hadith_count: 'Hadithe', hadith_books: 'Bücher', hadith_book: 'Buch', hadith_nr: 'Nr.', hadith_intro: 'Einleitung',
      hadith_grade_sahih: 'Sahih', hadith_not_found: 'Dieser Hadith wurde nicht gefunden.', hadith_ambig: 'Diese Nummer steht in der Quelle für mehrere Texte. Alle werden gezeigt.', hadith_ambig_fav: 'Früher gemerkt, aber die Nummer steht für mehrere Texte. Bitte tippe beim richtigen Text auf den Stern.', hadith_favs_unavailable: '{n} gemerkte Einträge können gerade nicht geladen werden (zum Beispiel ohne Internet). Sie bleiben gespeichert.', hadith_search_missing: 'Nicht durchsucht (nicht geladen)', hadith_search_partial: 'Nur teilweise durchsucht (nur Vorschau)',
      hadith_favs: 'Gemerkte Hadithe', hadith_no_favs: 'Noch keine Hadithe gemerkt. Tippe auf den Stern bei einem Hadith.',
      hadith_fav: 'Merken', hadith_copy: 'Teilen oder kopieren', hadith_more: 'Mehr laden', hadith_loading: 'Wird geladen …',
      hadith_searching: 'Suche läuft …', hadith_hits: 'Treffer', hadith_error: 'Daten konnten nicht geladen werden.', hadith_retry: 'Erneut versuchen',
      hadith_filter_books: 'Buch filtern', hadith_open_book: 'Im Buch weiterlesen', hadith_show_from_start: 'Buch von Anfang an zeigen',
      hadith_en_short: 'Englisch', hadith_no_en: 'Keine englische Übersetzung in der Quelle.',
      hadith_hanafi_missing: 'Eine hanafitische Sammlung (z. B. Kitab al-Athar, Muwatta Imam Muhammad) ist noch nicht enthalten: Es gibt dafür bisher keine frei lizenzierte, belegte Ausgabe.',
      hadith_set_ar: 'Arabischen Text zeigen', hadith_set_en: 'Englische Übersetzung zeigen', hadith_sources: 'Quellen',
      hadith_tr_en: 'Englisch von', hadith_src_line: 'Texte unverändert aus'
    },
    en: {
      hadith_enc_title: 'Hadiths by topic', hadith_enc_sub: 'Deutsch · Shqip · English · Sahih only',
      hadith_enc_intro: 'Selected hadiths from the Encyclopedia of Translated Prophetic Hadiths (HadeethEnc.com), ordered by topic. Only hadiths graded «Sahih» are shown.',
      hadith_enc_only_sahihain: 'Only hadiths from Bukhari and Muslim', hadith_enc_none: 'No hadiths in this topic match the filter.',
      hadith_enc_lang_fallback: 'No translation in this app language; showing English.', hadith_expl: 'Explanation and lessons',
      hadith_title: 'Hadith', hadith_widget_day: 'Hadith of the day', hadith_search: 'Hadith search',
      hadith_search_ph: 'Search (English) or number, e.g. 1 or 8a', hadith_search_hint: 'Search looks through the English text. A number opens the hadith directly.',
      hadith_count: 'hadiths', hadith_books: 'books', hadith_book: 'Book', hadith_nr: 'No.', hadith_intro: 'Introduction',
      hadith_grade_sahih: 'Sahih', hadith_not_found: 'This hadith was not found.', hadith_ambig: 'The source uses this number for several texts. All are shown.', hadith_ambig_fav: 'Saved earlier, but this number stands for several texts. Please tap the star on the right one.', hadith_favs_unavailable: '{n} saved entries cannot be loaded right now (for example without internet). They stay saved.', hadith_search_missing: 'Not searched (not loaded)', hadith_search_partial: 'Only partly searched (preview only)',
      hadith_favs: 'Saved hadiths', hadith_no_favs: 'No saved hadiths yet. Tap the star on a hadith.',
      hadith_fav: 'Save', hadith_copy: 'Share or copy', hadith_more: 'Load more', hadith_loading: 'Loading …',
      hadith_searching: 'Searching …', hadith_hits: 'results', hadith_error: 'Could not load data.', hadith_retry: 'Try again',
      hadith_filter_books: 'Filter books', hadith_open_book: 'Continue reading in the book', hadith_show_from_start: 'Show book from the beginning',
      hadith_only_en: '', hadith_en_short: 'English', hadith_no_en: 'No English translation in the source.',
      hadith_hanafi_missing: 'A Hanafi collection (e.g. Kitab al-Athar, Muwatta Imam Muhammad) is not included yet: no openly licensed, verified edition is available.',
      hadith_set_ar: 'Show Arabic text', hadith_set_en: 'Show English translation', hadith_sources: 'Sources',
      hadith_tr_en: 'English by', hadith_src_line: 'Texts unchanged from'
    },
    sq: {
      hadith_enc_title: 'Hadithe sipas temave', hadith_enc_sub: 'Deutsch · Shqip · English · vetëm Sahih',
      hadith_enc_intro: 'Hadithe të zgjedhura nga Enciklopedia e haditheve të përkthyera (HadeethEnc.com), të renditura sipas temave. Shfaqen vetëm hadithet me vlerësimin «Sahih».',
      hadith_enc_only_sahihain: 'Vetëm hadithe nga Buhariu dhe Muslimi', hadith_enc_none: 'Në këtë temë nuk ka hadithe që plotësojnë filtrin.',
      hadith_enc_lang_fallback: 'Nuk ka përkthim në këtë gjuhë; shfaqet anglishtja.', hadith_expl: 'Shpjegimi dhe mësimet',
      hadith_only_en: 'Sahihu i Buhariut dhe Sahihu i Muslimit ende nuk janë të plota shqip në një botim të lirë e të verifikuar. Shfaqen origjinali arabisht dhe përkthimi i botuar anglisht. Hadithe shqip gjen te «Hadithe sipas temave».',
      hadith_title: 'Hadith', hadith_widget_day: 'Hadithi i ditës', hadith_search: 'Kërkim hadithi',
      hadith_search_ph: 'Kërko (anglisht) ose numër, p.sh. 1 ose 8a', hadith_search_hint: 'Kërkimi bëhet në tekstin anglisht. Një numër e hap hadithin direkt.',
      hadith_count: 'hadithe', hadith_books: 'libra', hadith_book: 'Libri', hadith_nr: 'Nr.', hadith_intro: 'Hyrje',
      hadith_grade_sahih: 'Sahih', hadith_not_found: 'Ky hadith nuk u gjet.', hadith_ambig: 'Burimi e përdor këtë numër për disa tekste. Shfaqen të gjitha.', hadith_ambig_fav: 'I ruajtur më herët, por ky numër vlen për disa tekste. Të lutem prek yllin te teksti i duhur.', hadith_favs_unavailable: '{n} hyrje të ruajtura nuk mund të ngarkohen tani (p.sh. pa internet). Ato mbeten të ruajtura.', hadith_search_missing: 'Nuk u kërkua (nuk u ngarkua)', hadith_search_partial: 'U kërkua vetëm pjesërisht (vetëm parapamje)',
      hadith_favs: 'Hadithet e ruajtura', hadith_no_favs: 'Ende asnjë hadith i ruajtur. Prek yllin te një hadith.',
      hadith_fav: 'Ruaj', hadith_copy: 'Ndaj ose kopjo', hadith_more: 'Shfaq më shumë', hadith_loading: 'Duke u ngarkuar …',
      hadith_searching: 'Duke kërkuar …', hadith_hits: 'rezultate', hadith_error: 'Të dhënat nuk u ngarkuan.', hadith_retry: 'Provo përsëri',
      hadith_filter_books: 'Filtro librat', hadith_open_book: 'Vazhdo leximin në libër', hadith_show_from_start: 'Shfaq librin nga fillimi',
      hadith_en_short: 'Anglisht', hadith_no_en: 'Burimi nuk ka përkthim anglisht.',
      hadith_hanafi_missing: 'Një përmbledhje hanefite (p.sh. Kitab al-Athar, Muwatta e Imam Muhamedit) ende nuk është përfshirë: nuk ka botim të lirë e të verifikuar.',
      hadith_set_ar: 'Shfaq tekstin arabisht', hadith_set_en: 'Shfaq përkthimin anglisht', hadith_sources: 'Burimet',
      hadith_tr_en: 'Anglisht nga', hadith_src_line: 'Tekstet të pandryshuara nga'
    },
    ar: {
      hadith_enc_title: 'الأحاديث حسب الموضوع', hadith_enc_sub: 'Deutsch · Shqip · English · الصحيح فقط',
      hadith_enc_intro: 'أحاديث مختارة من موسوعة الأحاديث النبوية المترجمة (HadeethEnc.com) مرتبة حسب الموضوع. تُعرض الأحاديث الصحيحة فقط.',
      hadith_enc_only_sahihain: 'أحاديث البخاري ومسلم فقط', hadith_enc_none: 'لا توجد أحاديث في هذا الموضوع تطابق التصفية.',
      hadith_enc_lang_fallback: 'لا توجد ترجمة بهذه اللغة؛ تُعرض الإنجليزية.', hadith_expl: 'الشرح والفوائد',
      hadith_title: 'الحديث', hadith_widget_day: 'حديث اليوم', hadith_search: 'البحث في الحديث',
      hadith_search_ph: 'ابحث (بالإنجليزية) أو برقم مثل 1 أو 8a', hadith_search_hint: 'البحث في النص الإنجليزي. الرقم يفتح الحديث مباشرة.',
      hadith_count: 'حديث', hadith_books: 'كتاب', hadith_book: 'كتاب', hadith_nr: 'رقم', hadith_intro: 'المقدمة',
      hadith_grade_sahih: 'صحيح', hadith_not_found: 'لم يتم العثور على هذا الحديث.', hadith_ambig: 'يستخدم المصدر هذا الرقم لعدة نصوص. تُعرض جميعها.', hadith_ambig_fav: 'محفوظ سابقًا، لكن هذا الرقم يخص عدة نصوص. اضغط النجمة عند النص الصحيح.', hadith_favs_unavailable: 'تعذّر تحميل {n} من المحفوظات الآن (مثلًا بدون إنترنت). تبقى محفوظة.', hadith_search_missing: 'لم يتم البحث (غير محمّل)', hadith_search_partial: 'بحث جزئي فقط (معاينة)',
      hadith_favs: 'الأحاديث المحفوظة', hadith_no_favs: 'لا توجد أحاديث محفوظة بعد. اضغط على النجمة عند الحديث.',
      hadith_fav: 'حفظ', hadith_copy: 'مشاركة أو نسخ', hadith_more: 'تحميل المزيد', hadith_loading: 'جارٍ التحميل …',
      hadith_searching: 'جارٍ البحث …', hadith_hits: 'نتيجة', hadith_error: 'تعذر تحميل البيانات.', hadith_retry: 'إعادة المحاولة',
      hadith_filter_books: 'تصفية الكتب', hadith_open_book: 'متابعة القراءة في الكتاب', hadith_show_from_start: 'عرض الكتاب من البداية',
      hadith_only_en: '', hadith_en_short: 'إنجليزي', hadith_no_en: 'لا توجد ترجمة إنجليزية في المصدر.',
      hadith_hanafi_missing: 'لم تُضمَّن بعد مجموعة حنفية (مثل كتاب الآثار وموطأ الإمام محمد) لعدم توفر نسخة موثقة بترخيص مفتوح.',
      hadith_set_ar: 'إظهار النص العربي', hadith_set_en: 'إظهار الترجمة الإنجليزية', hadith_sources: 'المصادر',
      hadith_tr_en: 'الترجمة الإنجليزية:', hadith_src_line: 'النصوص دون تغيير من'
    }
  };

  Sakina.register({
    id: 'hadith',
    i18n,
    routes: {
      'hadith': (ctx) => home(ctx),
      'hadith-col': (ctx, args) => collection(ctx, args),
      'hadith-book': (ctx, args) => book(ctx, args),
      'hadith-h': (ctx, args) => single(ctx, args),
      'hadith-search': (ctx) => search(ctx),
      'hadith-fav': (ctx) => favorites(ctx),
      'hadith-enc': (ctx) => encHome(ctx),
      'hadith-enccat': (ctx, args) => encCategory(ctx, args),
      'hadith-ench': (ctx, args) => encSingle(ctx, args)
    },
    menu: [{ route: 'hadith', icon: ICON, label: 'hadith_title' }],
    widgets: [{ id: 'hadith-day', label: 'hadith_widget_day', render: (el, ctx) => renderDay(el, ctx, false) }],
    settings
  });

  // Für andere Module (z. B. Dhikr-Thread): Hadith des Tages abrufbar
  window.SakinaHadith = { ofDay, encOfDay };
})();
