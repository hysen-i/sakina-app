// Sakina-Modul «duas-dhikr»: Duas nach Themen + Tasbih/Dhikr mit Zähler und Hadithen.
// Inhalte unverändert aus belegten Quellen (siehe QUELLEN.md):
//  - HadeethEnc.com (Encyclopedia of Translated Prophetic Hadiths): Arabisch, Deutsch, Albanisch, Englisch,
//    mit Quelle (Überlieferer/Sammlung) und Echtheitsgrad.
//  - Hisn al-Muslim (Sa'id al-Qahtani), hisnmuslim.com: Arabisch, Umschrift, Englisch, Audio.
// Nichts wird selbst übersetzt. Fehlt eine Sprache in der Quelle, wird das angezeigt.
(function () {
const SKI = (n, c) => (window.Sakina && window.Sakina.icon ? window.Sakina.icon(n, c) : '');

  const ID = 'duas-dhikr';
  const BASE = `modules/${ID}/data/`;
  const LANGS = ['de', 'sq', 'en'];
  let DATA = null;

  // ---------- Oberflächentexte ----------
  const i18n = {
    de: {
      title: 'Duas', tasbih: 'Tasbih & Dhikr', search: 'Duas suchen …', favs: 'Favoriten', none: 'Nichts gefunden.',
      sec_hadith: 'Duas aus Hadithen', sec_hisn: 'Hisn al-Muslim', hisn_note: 'Hisn al-Muslim liegt als belegte Ausgabe nur auf Arabisch mit Umschrift und Englisch vor. Eine deutsche oder albanische Ausgabe gibt es noch nicht als Daten, darum wird hier nichts übersetzt.',
      lang_missing: 'Für diesen Eintrag gibt es keine belegte Übersetzung in deiner Sprache. Angezeigt wird:',
      source: 'Quelle', grade: 'Echtheit', explanation: 'Erläuterung', lessons: 'Lehren daraus', copy: 'Kopieren', copied: 'Kopiert',
      fav_add: 'Zu Favoriten', fav_del: 'Aus Favoriten', listen: 'Anhören', times: 'Mal', count: 'Zählen', reset: 'Zurücksetzen',
      tap: 'Tippen zum Zählen', target: 'Ziel', done: 'Ziel erreicht', today: 'Heute gezählt', free: 'Freier Zähler',
      free_sub: 'Ohne festen Text, zum Mitzählen', hadiths: 'Hadithe zum Thema', dhikr_items: 'Dhikr zum Zählen',
      loading: 'Lädt …', failed: 'Konnte nicht geladen werden.', retry: 'Nochmals', open: 'Öffnen', items: 'Einträge',
      w_counter: 'Dhikr-Zähler', w_dua: 'Dua des Tages', more: 'Mehr', show_lang: 'Sprache des Inhalts',
      set_title: 'Duas & Dhikr', set_translit: 'Umschrift zeigen', set_vibrate: 'Vibrieren beim Zählen und am Ziel',
      set_sources: 'Quellen und Übersetzer', undo: 'Rückgängig',
      th_morning: 'Morgen, Abend & Schlaf', th_prayer: 'Gebet & Moschee', th_daily: 'Alltag: Kleidung, Reinigung, Haus',
      th_food: 'Essen, Fasten & Gäste', th_travel: 'Reise & unterwegs', th_hardship: 'Sorge, Not & Schutz',
      th_sick: 'Krankheit, Tod & Trauer', th_nature: 'Natur & Wetter', th_social: 'Familie & Gemeinschaft',
      th_repent: 'Reue, Dank & Lob', th_hajj: 'Hajj, Umrah & Opfer', th_sunnah: 'Umfassende Duas aus der Sunna',
      th_situations: 'Verschiedene Situationen', th_adab: 'Etikette und Annahme der Dua',
      tt_after: 'Nach dem Gebet', tt_tasbih: 'Subhanallah, Alhamdulillah, Allahu Akbar', tt_istighfar: 'Istighfar & Reue',
      tt_salawat: 'Segenswünsche auf den Propheten ﷺ', tt_morning: 'Morgen & Abend', tt_sleep: 'Vor dem Schlafen',
      tt_virtue: 'Vorzug des Gedenkens', meaning: 'Bedeutung', pron: 'Aussprache', arabic: 'Arabisch', hadith_link: 'Hadith Nr.', topics: 'Themen mit Hadithen', g_all: 'Alle', g_praise: 'Lobpreis', g_istighfar: 'Vergebung', g_prayer: 'Nach dem Gebet', g_protection: 'Schutz, Morgen & Abend', g_dua: 'Kurze Duas'
    },
    en: {
      title: 'Duas', tasbih: 'Tasbih & Dhikr', search: 'Search duas …', favs: 'Favourites', none: 'Nothing found.',
      sec_hadith: 'Duas from hadiths', sec_hisn: 'Hisn al-Muslim', hisn_note: 'Hisn al-Muslim is available as a verified edition only in Arabic with transliteration and English.',
      lang_missing: 'There is no verified translation of this entry in your language. Showing:',
      source: 'Source', grade: 'Grade', explanation: 'Explanation', lessons: 'Benefits', copy: 'Copy', copied: 'Copied',
      fav_add: 'Add to favourites', fav_del: 'Remove from favourites', listen: 'Listen', times: 'times', count: 'Count', reset: 'Reset',
      tap: 'Tap to count', target: 'Target', done: 'Target reached', today: 'Counted today', free: 'Free counter',
      free_sub: 'No fixed text, just counting', hadiths: 'Hadiths on this topic', dhikr_items: 'Dhikr to count',
      loading: 'Loading …', failed: 'Could not be loaded.', retry: 'Retry', open: 'Open', items: 'entries',
      w_counter: 'Dhikr counter', w_dua: 'Dua of the day', more: 'More', show_lang: 'Content language',
      set_title: 'Duas & Dhikr', set_translit: 'Show transliteration', set_vibrate: 'Vibrate when counting and at target',
      set_sources: 'Sources and translators', undo: 'Undo',
      th_morning: 'Morning, evening & sleep', th_prayer: 'Prayer & mosque', th_daily: 'Daily life: clothes, purification, home',
      th_food: 'Food, fasting & guests', th_travel: 'Travel', th_hardship: 'Worry, distress & protection',
      th_sick: 'Illness, death & grief', th_nature: 'Nature & weather', th_social: 'Family & community',
      th_repent: 'Repentance, gratitude & praise', th_hajj: 'Hajj, Umrah & sacrifice', th_sunnah: 'Comprehensive duas from the Sunnah',
      th_situations: 'Various situations', th_adab: 'Etiquette and acceptance of dua',
      tt_after: 'After the prayer', tt_tasbih: 'Subhanallah, Alhamdulillah, Allahu Akbar', tt_istighfar: 'Istighfar & repentance',
      tt_salawat: 'Blessings upon the Prophet ﷺ', tt_morning: 'Morning & evening', tt_sleep: 'Before sleeping',
      tt_virtue: 'Virtue of remembrance', meaning: 'Meaning', pron: 'Pronunciation', arabic: 'Arabic', hadith_link: 'Hadith no.', topics: 'Topics with hadiths', g_all: 'All', g_praise: 'Praise', g_istighfar: 'Forgiveness', g_prayer: 'After prayer', g_protection: 'Protection, morning & evening', g_dua: 'Short duas'
    },
    sq: {
      title: 'Lutjet', tasbih: 'Tesbih & Dhikr', search: 'Kërko lutje …', favs: 'Të preferuarat', none: 'Nuk u gjet asgjë.',
      sec_hadith: 'Lutje nga hadithet', sec_hisn: 'Hisn al-Muslim', hisn_note: 'Hisn al-Muslim gjendet si botim i verifikuar vetëm në arabisht me transliterim dhe anglisht. Një botim shqip nuk është ende i disponueshëm si të dhëna, prandaj këtu nuk përkthehet asgjë.',
      lang_missing: 'Për këtë hyrje nuk ka përkthim të verifikuar në gjuhën tënde. Shfaqet:',
      source: 'Burimi', grade: 'Vlerësimi', explanation: 'Shpjegimi', lessons: 'Mësime', copy: 'Kopjo', copied: 'U kopjua',
      fav_add: 'Shto te të preferuarat', fav_del: 'Hiq nga të preferuarat', listen: 'Dëgjo', times: 'herë', count: 'Numëro', reset: 'Rifillo',
      tap: 'Prek për të numëruar', target: 'Synimi', done: 'Synimi u arrit', today: 'Numëruar sot', free: 'Numërues i lirë',
      free_sub: 'Pa tekst të caktuar, vetëm numërim', hadiths: 'Hadithe për temën', dhikr_items: 'Dhikr për numërim',
      loading: 'Duke u ngarkuar …', failed: 'Nuk mund të ngarkohej.', retry: 'Provo përsëri', open: 'Hap', items: 'hyrje',
      w_counter: 'Numëruesi i dhikrit', w_dua: 'Lutja e ditës', more: 'Më shumë', show_lang: 'Gjuha e përmbajtjes',
      set_title: 'Lutjet & Dhikri', set_translit: 'Shfaq transliterimin', set_vibrate: 'Dridhje gjatë numërimit dhe te synimi',
      set_sources: 'Burimet dhe përkthyesit', undo: 'Zhbëj',
      th_morning: 'Mëngjes, mbrëmje & gjumë', th_prayer: 'Namazi & xhamia', th_daily: 'Përditshmëria: veshja, pastrimi, shtëpia',
      th_food: 'Ushqimi, agjërimi & mysafirët', th_travel: 'Udhëtimi', th_hardship: 'Shqetësimi, vështirësia & mbrojtja',
      th_sick: 'Sëmundja, vdekja & ngushëllimi', th_nature: 'Natyra & moti', th_social: 'Familja & bashkësia',
      th_repent: 'Pendimi, falënderimi & lavdërimi', th_hajj: 'Haxhi, Umreja & kurbani', th_sunnah: 'Lutje gjithëpërfshirëse nga Suneti',
      th_situations: 'Situata të ndryshme', th_adab: 'Rregullat dhe pranimi i lutjes',
      tt_after: 'Pas namazit', tt_tasbih: 'Subhanallah, Elhamdulilah, Allahu Ekber', tt_istighfar: 'Istigfari & pendimi',
      tt_salawat: 'Salavatet mbi Pejgamberin ﷺ', tt_morning: 'Mëngjes & mbrëmje', tt_sleep: 'Para gjumit',
      tt_virtue: 'Vlera e dhikrit', meaning: 'Kuptimi', pron: 'Shqiptimi', arabic: 'Arabisht', hadith_link: 'Hadithi nr.', topics: 'Tema me hadithe', g_all: 'Të gjitha', g_praise: 'Lavdërimi', g_istighfar: 'Falja', g_prayer: 'Pas namazit', g_protection: 'Mbrojtja, mëngjes & mbrëmje', g_dua: 'Lutje të shkurtra'
    },
    ar: {
      title: 'الأدعية', tasbih: 'التسبيح والذكر', search: 'ابحث في الأدعية …', favs: 'المفضلة', none: 'لا توجد نتائج.',
      sec_hadith: 'أدعية من الأحاديث', sec_hisn: 'حصن المسلم', hisn_note: 'حصن المسلم متوفر هنا بالعربية مع النطق اللاتيني والترجمة الإنجليزية.',
      lang_missing: 'لا توجد ترجمة موثقة لهذا المدخل بلغتك. المعروض:',
      source: 'المصدر', grade: 'الدرجة', explanation: 'الشرح', lessons: 'من فوائد الحديث', copy: 'نسخ', copied: 'تم النسخ',
      fav_add: 'إضافة إلى المفضلة', fav_del: 'إزالة من المفضلة', listen: 'استماع', times: 'مرات', count: 'عدّ', reset: 'إعادة',
      tap: 'اضغط للعدّ', target: 'الهدف', done: 'تم بلوغ الهدف', today: 'عدد اليوم', free: 'عدّاد حر',
      free_sub: 'بدون نص محدد', hadiths: 'أحاديث في الموضوع', dhikr_items: 'أذكار للعدّ',
      loading: 'جارٍ التحميل …', failed: 'تعذر التحميل.', retry: 'إعادة المحاولة', open: 'فتح', items: 'مدخلات',
      w_counter: 'عدّاد الذكر', w_dua: 'دعاء اليوم', more: 'المزيد', show_lang: 'لغة المحتوى',
      set_title: 'الأدعية والأذكار', set_translit: 'إظهار النطق اللاتيني', set_vibrate: 'اهتزاز عند العدّ وعند بلوغ الهدف',
      set_sources: 'المصادر والمترجمون', undo: 'تراجع',
      th_morning: 'الصباح والمساء والنوم', th_prayer: 'الصلاة والمسجد', th_daily: 'الحياة اليومية: اللباس والطهارة والبيت',
      th_food: 'الطعام والصيام والضيافة', th_travel: 'السفر', th_hardship: 'الهم والكرب والتحصين',
      th_sick: 'المرض والموت والتعزية', th_nature: 'الطبيعة والطقس', th_social: 'الأسرة والمجتمع',
      th_repent: 'التوبة والشكر والثناء', th_hajj: 'الحج والعمرة والذبح', th_sunnah: 'أدعية جامعة من السنة',
      th_situations: 'مواقف متنوعة', th_adab: 'آداب الدعاء وأسباب الإجابة',
      tt_after: 'بعد الصلاة', tt_tasbih: 'سبحان الله والحمد لله والله أكبر', tt_istighfar: 'الاستغفار والتوبة',
      tt_salawat: 'الصلاة على النبي ﷺ', tt_morning: 'الصباح والمساء', tt_sleep: 'قبل النوم',
      tt_virtue: 'فضل الذكر', meaning: 'المعنى', pron: 'النطق', arabic: 'العربية', hadith_link: 'حديث رقم', topics: 'موضوعات مع الأحاديث', g_all: 'الكل', g_praise: 'التسبيح والتحميد', g_istighfar: 'الاستغفار', g_prayer: 'بعد الصلاة', g_protection: 'التحصين والصباح والمساء', g_dua: 'أدعية قصيرة'
    }
  };
  // Schlüssel mit Modul-Präfix
  const I18N = {};
  for (const [l, o] of Object.entries(i18n)) { I18N[l] = {}; for (const [k, v] of Object.entries(o)) I18N[l][`${ID}_${k}`] = v; }

  // ---------- Hilfen ----------
  const T = (ctx, k) => ctx.t(`${ID}_${k}`);
  const https = u => String(u || '').replace(/^http:/, 'https:');
  const today = () => new Date().toISOString().slice(0, 10);
  const contentLang = ctx => { const l = ctx.clang || ctx.store.get('clang', null) || ctx.lang; return LANGS.includes(l) ? l : 'en'; };
  // Gemeinsame Sprachwahl der App (gleich wie beim Koran); ältere Kern-Versionen: eigene Chips
  const clangBar = ctx => ctx.clangChips ? ctx.clangChips(contentLang(ctx)) : langChips(ctx, contentLang(ctx), LANGS);
  function bindClang(ctx, again) {
    ctx.view.querySelectorAll('[data-clang]').forEach(b => b.onclick = () => {
      if (ctx.setClang) ctx.setClang(b.dataset.clang); else ctx.store.set('clang', b.dataset.clang);
      again();
    });
  }

  async function load(ctx) {
    if (DATA) return DATA;
    try {
      const [hadeeth, hisn, themes, dhikr] = await Promise.all(['hadeeth', 'hisn', 'themes', 'dhikr'].map(n => ctx.getJSON(`${BASE}${n}.json`)));
      DATA = { hadeeth, hisn, themes, dhikr };
    } catch (e) {
      DATA = await ctx.getJSON(`${BASE}preview.json`); // kleine Auswahl für die Vorschau
    }
    return DATA;
  }
  function loading(ctx) { ctx.view.innerHTML = `<p class="note">${ctx.esc(T(ctx, 'loading'))}</p>`; }
  function failed(ctx, again) {
    ctx.view.innerHTML = `<p class="note">${ctx.esc(T(ctx, 'failed'))}</p><button class="btn" id="ddRetry">${ctx.esc(T(ctx, 'retry'))}</button>`;
    ctx.view.querySelector('#ddRetry').onclick = again;
  }
  async function withData(ctx, fn) {
    loading(ctx);
    try { await load(ctx); } catch { return failed(ctx, () => withData(ctx, fn)); }
    fn(DATA);
  }

  // Hadith-Text in gewünschter Sprache, sonst nächste belegte Sprache (mit Hinweis)
  function hText(h, lang) {
    for (const l of [lang, 'en', 'de', 'sq']) if (h[l] && h[l].hadeeth) return { l, d: h[l], fallback: l !== lang };
    return null;
  }
  const hTitle = (h, lang, ui) => { if (ui === 'ar' && h.ar && h.ar.title) return h.ar.title; const x = hText(h, lang); return x ? x.d.title : (h.ar && h.ar.title) || ''; };
  const hisnTitle = (c, lang) => (lang === 'ar' ? c.title_ar : c.title_en) || c.title_en || c.title_ar;

  const favs = ctx => ctx.store.get('favs', []);
  const isFav = (ctx, key) => favs(ctx).includes(key);
  function toggleFav(ctx, key) {
    const f = favs(ctx); const i = f.indexOf(key);
    i >= 0 ? f.splice(i, 1) : f.push(key); ctx.store.set('favs', f); return i < 0;
  }

  // ---------- Listenzeilen ----------
  function rowHadith(ctx, id, h) {
    const x = hText(h, contentLang(ctx));
    const sub = x ? `${x.fallback ? '[' + x.l.toUpperCase() + '] ' : ''}${x.d.attribution || ''}${x.d.grade ? ' · ' + x.d.grade : ''}` : '';
    return `<li><a class="row" href="#${ID}-h-${id}"><span class="main"><span class="t" dir="auto">${ctx.esc(hTitle(h, contentLang(ctx), ctx.lang))}</span>
      <span class="s" dir="auto">${ctx.esc(sub)}</span></span></a></li>`;
  }
  function rowHisn(ctx, cid, c) {
    return `<li><a class="row" href="#${ID}-c-${cid}"><span class="num">${ctx.esc(cid)}</span><span class="main">
      <span class="t" dir="auto">${ctx.esc(ctx.lang === 'ar' ? c.title_ar : c.title_en)}</span>
      ${ctx.lang !== 'ar' ? `<span class="s ${ID}-ar" lang="ar" dir="rtl">${ctx.esc(c.title_ar)}</span>` : ''}</span></a></li>`;
  }

  // ---------- Duas: Übersicht ----------
  function viewDuas(ctx) {
    ctx.setHeader(T(ctx, 'title'));
    withData(ctx, D => {
      const f = favs(ctx);
      ctx.view.innerHTML = `
        <div class="chips"><a class="chip on" href="#${ID}">${ctx.esc(T(ctx, 'title'))}</a><a class="chip" href="#${ID}-tasbih">${ctx.esc(T(ctx, 'tasbih'))}</a></div>
        ${clangBar(ctx)}
        <input class="search" id="ddQ" type="search" placeholder="${ctx.esc(T(ctx, 'search'))}" aria-label="${ctx.esc(T(ctx, 'search'))}">
        <div id="ddRes"></div>`;
      const themesHtml = () => `<ul class="list">
        ${f.length ? `<li><a class="row" href="#${ID}-fav"><span class="num">${SKI('starOn')}</span><span class="main"><span class="t">${ctx.esc(T(ctx, 'favs'))}</span><span class="s">${f.length} ${ctx.esc(T(ctx, 'items'))}</span></span></a></li>` : ''}
        ${D.themes.duas.map((th, i) => {
          const n = (th.hadeeth || []).length + (th.hisn || []).length;
          return `<li><a class="row" href="#${ID}-theme-${th.key}"><span class="num">${i + 1}</span><span class="main">
            <span class="t">${ctx.esc(T(ctx, 'th_' + th.key))}</span><span class="s">${n} ${ctx.esc(T(ctx, 'items'))}</span></span></a></li>`;
        }).join('')}</ul>`;
      const res = ctx.view.querySelector('#ddRes');
      res.innerHTML = themesHtml();
      bindClang(ctx, () => viewDuas(ctx));
      ctx.view.querySelector('#ddQ').oninput = e => {
        const q = e.target.value.trim().toLowerCase();
        if (q.length < 2) { res.innerHTML = themesHtml(); return; }
        const hits = [];
        for (const [id, h] of Object.entries(D.hadeeth)) {
          const hay = ['ar', ...LANGS].map(l => h[l] ? `${h[l].title} ${h[l].hadeeth}` : '').join(' ').toLowerCase();
          if (hay.includes(q)) hits.push(rowHadith(ctx, id, h));
        }
        for (const [cid, c] of Object.entries(D.hisn)) {
          const hay = `${c.title_en} ${c.title_ar} ${(c.items || []).map(it => `${it.ar} ${it.tr} ${it.en}`).join(' ')}`.toLowerCase();
          if (hay.includes(q)) hits.push(rowHisn(ctx, cid, c));
        }
        res.innerHTML = hits.length ? `<ul class="list">${hits.join('')}</ul>` : `<p class="note">${ctx.esc(T(ctx, 'none'))}</p>`;
      };
    });
  }

  function viewTheme(ctx, [key]) {
    withData(ctx, D => {
      const th = D.themes.duas.find(x => x.key === key);
      if (!th) return ctx.go(ID);
      ctx.setHeader(T(ctx, 'th_' + key), ID);
      const hs = (th.hadeeth || []).filter(id => D.hadeeth[id]);
      const cs = (th.hisn || []).filter(id => D.hisn[id]);
      ctx.view.innerHTML = `
        ${hs.length ? `<h3 class="${ID}-h">${ctx.esc(T(ctx, 'sec_hadith'))}</h3><ul class="list">${hs.map(id => rowHadith(ctx, id, D.hadeeth[id])).join('')}</ul>` : ''}
        ${cs.length ? `<h3 class="${ID}-h">${ctx.esc(T(ctx, 'sec_hisn'))}</h3><ul class="list">${cs.map(id => rowHisn(ctx, id, D.hisn[id])).join('')}</ul>
          <p class="note">${ctx.esc(T(ctx, 'hisn_note'))}</p>` : ''}`;
    });
  }

  function viewFavs(ctx) {
    ctx.setHeader(T(ctx, 'favs'), ID);
    withData(ctx, D => {
      const rows = favs(ctx).map(k => {
        const [type, id] = k.split(':');
        if (type === 'h' && D.hadeeth[id]) return rowHadith(ctx, id, D.hadeeth[id]);
        if (type === 'c' && D.hisn[id]) return rowHisn(ctx, id, D.hisn[id]);
        return '';
      }).join('');
      ctx.view.innerHTML = rows ? `<ul class="list">${rows}</ul>` : `<p class="note">${ctx.esc(T(ctx, 'none'))}</p>`;
    });
  }

  // ---------- Hadith-Eintrag (HadeethEnc) ----------
  function hadithCard(ctx, id, h, lang, opts = {}) {
    const x = hText(h, lang);
    if (!x) return '';
    const d = x.d, esc = ctx.esc;
    const ar = h.ar || {};
    const hints = Array.isArray(d.hints) ? d.hints : [];
    return `<article class="dua ${ID}-card">
      ${opts.title !== false ? `<div class="cat" dir="auto">${esc(d.title)}</div>` : ''}
      ${ar.hadeeth ? `<div class="arabic" lang="ar" dir="rtl">${esc(ar.hadeeth)}</div>` : ''}
      ${x.fallback ? `<p class="note">${esc(T(ctx, 'lang_missing'))} ${esc(x.l.toUpperCase())}</p>` : ''}
      <p class="tr ${ID}-text" lang="${x.l}" dir="ltr">${esc(d.hadeeth).replace(/\n/g, '<br>')}</p>
      <div class="meta"><span>${esc(T(ctx, 'source'))}: ${esc(d.attribution || ar.attribution || '')}</span>
        ${d.grade ? `<span>· ${esc(T(ctx, 'grade'))}: ${esc(d.grade)}</span>` : ''}
        <span>· HadeethEnc.com Nr. ${esc(id)}</span></div>
      ${opts.full ? `
        ${hints.length ? `<details class="${ID}-det"><summary>${esc(T(ctx, 'lessons'))}</summary><ul>${hints.map(s => `<li dir="auto">${esc(String(s).trim())}</li>`).join('')}</ul></details>` : ''}
        ${d.explanation ? `<details class="${ID}-det"><summary>${esc(T(ctx, 'explanation'))}</summary><p dir="auto">${esc(d.explanation).replace(/\n/g, '<br>')}</p></details>` : ''}` : ''}
    </article>`;
  }

  function langChips(ctx, cur, avail) {
    return `<div class="chips" role="group" aria-label="${ctx.esc(T(ctx, 'show_lang'))}">${LANGS.filter(l => avail.includes(l)).map(l =>
      `<button class="chip${l === cur ? ' on' : ''}" data-clang="${l}">${l.toUpperCase()}</button>`).join('')}</div>`;
  }

  function viewHadith(ctx, [id]) {
    withData(ctx, D => {
      const h = D.hadeeth[id];
      if (!h) return ctx.go(ID);
      let lang = contentLang(ctx);
      const avail = LANGS.filter(l => h[l]);
      const draw = () => {
        ctx.setHeader(hTitle(h, lang, ctx.lang), ID);
        const fav = isFav(ctx, 'h:' + id);
        ctx.view.innerHTML = (ctx.clangChips ? ctx.clangChips(lang) : langChips(ctx, lang, avail)) + hadithCard(ctx, id, h, lang, { full: true, title: false }) +
          `<div class="${ID}-actions">
            <button class="btn ghost" id="ddFav">${SKI(fav ? 'starOn' : 'star')} ${ctx.esc(T(ctx, fav ? 'fav_del' : 'fav_add'))}</button>
            <button class="btn ghost" id="ddCopy">${ctx.esc(T(ctx, 'copy'))}</button></div>`;
        ctx.view.querySelectorAll('[data-clang]').forEach(b => b.onclick = () => { lang = b.dataset.clang; if (ctx.setClang) ctx.setClang(lang); draw(); });
        ctx.view.querySelector('#ddFav').onclick = () => { toggleFav(ctx, 'h:' + id); draw(); };
        ctx.view.querySelector('#ddCopy').onclick = async e => {
          const x = hText(h, lang);
          const txt = `${h.ar ? h.ar.hadeeth + '\n\n' : ''}${x.d.hadeeth}\n(${x.d.attribution || ''}${x.d.grade ? ', ' + x.d.grade : ''}; HadeethEnc.com Nr. ${id})`;
          try { await navigator.clipboard.writeText(txt); e.target.textContent = T(ctx, 'copied'); } catch {}
        };
      };
      draw();
    });
  }

  // ---------- Hisn al-Muslim Kapitel ----------
  function hisnItem(ctx, cid, it) {
    const esc = ctx.esc, showTr = ctx.store.get('translit', true);
    return `<article class="dua ${ID}-card">
      <div class="arabic" lang="ar" dir="rtl">${esc(it.ar)}</div>
      ${showTr && it.tr ? `<p class="translit" dir="ltr">${esc(it.tr)}</p>` : ''}
      ${it.en ? `<p class="tr" lang="en" dir="ltr"><span class="lab">EN</span>${esc(it.en)}</p>` : ''}
      <div class="meta"><span>${esc(T(ctx, 'source'))}: Hisn al-Muslim Nr. ${esc(it.id)}</span>
        ${it.repeat > 1 ? `<span>· ${esc(it.repeat)} ${esc(T(ctx, 'times'))}</span>` : ''}
        <span class="spacer"></span>
        ${it.audio ? `<button class="btn ghost" data-au="${esc(https(it.audio))}" aria-label="${esc(T(ctx, 'listen'))}">${SKI('play')}</button>` : ''}
        <a class="btn ghost" href="#${ID}-z-${esc(it.id)}">${esc(T(ctx, 'count'))}</a></div>
    </article>`;
  }
  function bindAudio(ctx, title) {
    // Nur das angetippte Stück wird gespielt, kein automatisches Weiterspielen.
    ctx.view.querySelectorAll('[data-au]').forEach(b => b.onclick = () => ctx.playUrl(b.dataset.au, title, 'Hisn al-Muslim'));
  }
  function viewHisn(ctx, [cid]) {
    withData(ctx, D => {
      const c = D.hisn[cid];
      if (!c) return ctx.go(ID);
      const title = hisnTitle(c, ctx.lang);
      const draw = () => {
        ctx.setHeader(title, ID);
        const fav = isFav(ctx, 'c:' + cid);
        ctx.view.innerHTML = `${ctx.lang !== 'ar' ? `<p class="${ID}-ar ${ID}-big" lang="ar" dir="rtl">${ctx.esc(c.title_ar)}</p>` : ''}
          ${(c.items || []).map(it => hisnItem(ctx, cid, it)).join('')}
          <div class="${ID}-actions"><button class="btn ghost" id="ddFav">${SKI(fav ? 'starOn' : 'star')} ${ctx.esc(T(ctx, fav ? 'fav_del' : 'fav_add'))}</button></div>
          ${contentLang(ctx) === 'de' || contentLang(ctx) === 'sq' ? `<p class="note">${ctx.esc(T(ctx, 'hisn_note'))}</p>` : ''}`;
        bindAudio(ctx, title);
        ctx.view.querySelector('#ddFav').onclick = () => { toggleFav(ctx, 'c:' + cid); draw(); };
      };
      draw();
    });
  }

  // ---------- Tasbih / Dhikr ----------
  const findHisnItem = (D, itemId) => {
    for (const [cid, c] of Object.entries(D.hisn)) for (const it of c.items || []) if (String(it.id) === String(itemId)) return { cid, c, it };
    return null;
  };
  const counts = ctx => ctx.store.get('counts', {});          // { itemId: Zahl }
  const daily = ctx => { const d = ctx.store.get('daily', {}); return d[today()] || 0; };
  function addDaily(ctx, n) { const d = ctx.store.get('daily', {}); const k = today(); d[k] = (d[k] || 0) + n;
    for (const key of Object.keys(d)) if (key < new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10)) delete d[key];
    ctx.store.set('daily', d); }

  // Dhikr-Formel in der App-Sprache: Aussprache und Bedeutung aus der belegten Quelle dieser Sprache.
  // Fehlt in dieser Sprache die Aussprache, wird die Aussprache einer anderen belegten Sprache gezeigt (mit Kürzel).
  function dhikrLang(e, lang) {
    const order = [lang, 'en', 'de', 'sq'];
    const m = order.map(l => [l, e.l[l]]).find(([, v]) => v && v.mean) || [];
    const t = order.map(l => [l, e.l[l]]).find(([, v]) => v && v.tr) || [];
    return { ml: m[0], mean: m[1] ? m[1].mean : '', msrc: m[1] ? m[1].src : '', tl: t[0], tr: t[1] ? t[1].tr : '', tsrc: t[1] ? t[1].src : '' };
  }
  function dhikrCard(ctx, e, opts = {}) {
    const esc = ctx.esc, lang = contentLang(ctx), x = dhikrLang(e, lang);
    const tag = l => l && l !== lang ? ` <span class="${ID}-tag">${esc(l.toUpperCase())}</span>` : '';
    return `<article class="${ID}-dk" data-dk="${e.n}">
      <div class="${ID}-dk-ar" lang="ar" dir="rtl">${esc(e.ar)}</div>
      ${x.tr ? `<div class="${ID}-dk-tr" dir="ltr">${esc(x.tr)}${tag(x.tl)}</div>` : ''}
      ${x.mean ? `<div class="${ID}-dk-mean" lang="${x.ml}" dir="auto">${esc(x.mean)}${tag(x.ml)}</div>` : ''}
      ${opts.counter === false ? '' : `<div class="${ID}-dk-foot">
        <span class="${ID}-dk-count">${esc(e.count)}×</span><span class="spacer"></span>
        <button class="btn ghost ${ID}-dk-info" data-info="${e.n}" aria-expanded="false">${esc(T(ctx, 'source'))}</button>
        <a class="btn" href="#${ID}-z-d${e.n}">${esc(T(ctx, 'count'))}</a></div>
      <div class="${ID}-dk-src" id="ddSrc${e.n}" hidden>
        <p>${esc(T(ctx, 'meaning'))}: ${esc(x.msrc)}</p>
        ${x.tsrc && x.tsrc !== x.msrc ? `<p>${esc(T(ctx, 'pron'))}: ${esc(x.tsrc)}</p>` : ''}
        <p>${esc(T(ctx, 'arabic'))}: ${esc(e.ar_src)}</p>
        ${(e.related || []).map(id => `<a href="#${ID}-h-${id}">${esc(T(ctx, 'hadith_link'))} ${esc(id)} ›</a>`).join(' ')}
      </div>`}
    </article>`;
  }
  const GROUPS = ['praise', 'istighfar', 'prayer', 'protection', 'dua'];
  function viewTasbih(ctx, [grp]) {
    ctx.setHeader(T(ctx, 'tasbih'));
    withData(ctx, D => {
      const g = GROUPS.includes(grp) ? grp : 'all';
      const list = (D.dhikr || []).filter(e => g === 'all' || e.group === g);
      ctx.view.innerHTML = `
        <div class="chips"><a class="chip" href="#${ID}">${ctx.esc(T(ctx, 'title'))}</a><a class="chip on" href="#${ID}-tasbih">${ctx.esc(T(ctx, 'tasbih'))}</a></div>
        ${clangBar(ctx)}
        <div class="${ID}-today"><span>${ctx.esc(T(ctx, 'today'))}</span><strong>${daily(ctx)}</strong><a class="btn ghost" href="#${ID}-z-free">${ctx.esc(T(ctx, 'free'))}</a></div>
        <div class="chips">${['all', ...GROUPS].map(k => `<a class="chip${k === g ? ' on' : ''}" href="#${ID}-tasbih${k === 'all' ? '' : '-' + k}">${ctx.esc(T(ctx, 'g_' + k))}</a>`).join('')}</div>
        <div class="${ID}-dklist">${list.map(e => dhikrCard(ctx, e)).join('')}</div>
        <h3 class="${ID}-h">${ctx.esc(T(ctx, 'topics'))}</h3>
        <ul class="list">
          ${D.themes.tasbih.map((tp, i) => `<li><a class="row" href="#${ID}-topic-${tp.key}"><span class="num">${i + 1}</span><span class="main">
            <span class="t">${ctx.esc(T(ctx, 'tt_' + tp.key))}</span>
            <span class="s">${(tp.items || []).length + (tp.hadeeth || []).length} ${ctx.esc(T(ctx, 'items'))}</span></span></a></li>`).join('')}
        </ul>`;
      ctx.view.querySelectorAll('[data-info]').forEach(b => b.onclick = () => {
        const box = ctx.view.querySelector('#ddSrc' + b.dataset.info); box.hidden = !box.hidden; b.setAttribute('aria-expanded', String(!box.hidden));
      });
      bindClang(ctx, () => viewTasbih(ctx, [grp]));
    });
  }

  function viewTopic(ctx, [key]) {
    withData(ctx, D => {
      const tp = D.themes.tasbih.find(x => x.key === key);
      if (!tp) return ctx.go(`${ID}-tasbih`);
      ctx.setHeader(T(ctx, 'tt_' + key), `${ID}-tasbih`);
      const items = (tp.items || []).map(i => findHisnItem(D, i)).filter(Boolean);
      const hs = (tp.hadeeth || []).filter(id => D.hadeeth[id]);
      const lang = contentLang(ctx);
      ctx.view.innerHTML = `${clangBar(ctx)}
        ${items.length ? `<h3 class="${ID}-h">${ctx.esc(T(ctx, 'dhikr_items'))}</h3>${items.map(x => hisnItem(ctx, x.cid, x.it)).join('')}` : ''}
        ${hs.length ? `<h3 class="${ID}-h">${ctx.esc(T(ctx, 'hadiths'))}</h3>${hs.map(id => hadithCard(ctx, id, D.hadeeth[id], lang) +
          `<p class="${ID}-more"><a href="#${ID}-h-${id}">${ctx.esc(T(ctx, 'more'))} ›</a></p>`).join('')}` : ''}
        ${items.length && (lang === 'de' || lang === 'sq') ? `<p class="note">${ctx.esc(T(ctx, 'hisn_note'))}</p>` : ''}`;
      bindAudio(ctx, T(ctx, 'tt_' + key));
      bindClang(ctx, () => viewTopic(ctx, [key]));
    });
  }

  function viewCounter(ctx, [itemId]) {
    withData(ctx, D => {
      const free = itemId === 'free';
      const dk = /^d\d+$/.test(itemId || '') ? (D.dhikr || []).find(e => 'd' + e.n === itemId) : null;
      const x = free || dk ? null : findHisnItem(D, itemId);
      if (!free && !x && !dk) return ctx.go(`${ID}-tasbih`);
      ctx.setHeader(free ? T(ctx, 'free') : T(ctx, 'count'), `${ID}-tasbih`);
      const key = free ? 'free' : dk ? 'dk_' + dk.id : String(itemId);
      const targetKey = 'target_' + key;
      let target = ctx.store.get(targetKey, free ? 33 : dk ? (dk.count > 1 ? dk.count : 33) : (+x.it.repeat > 1 ? +x.it.repeat : 33));
      let n = counts(ctx)[key] || 0;
      const esc = ctx.esc;
      ctx.view.innerHTML = `
        ${dk ? dhikrCard(ctx, dk, { counter: false }) : ''}
        ${x ? `<details class="${ID}-det"><summary dir="auto">Hisn al-Muslim Nr. ${esc(x.it.id)} · ${esc(hisnTitle(x.c, ctx.lang))}</summary>${hisnItem(ctx, x.cid, x.it).replace(/<a class="btn ghost" href="#[^"]*-z-[^"]*">[^<]*<\/a>/, '')}</details>` : ''}
        <button class="${ID}-tap" id="ddTap" aria-label="${esc(T(ctx, 'tap'))}">
          <span class="${ID}-n" id="ddN">${n}</span>
          <span class="${ID}-of">${esc(T(ctx, 'target'))}: <span id="ddT">${target}</span></span>
          <span class="${ID}-ring" id="ddRing"></span>
          <span class="${ID}-hint">${esc(T(ctx, 'tap'))}</span>
        </button>
        <div class="chips ${ID}-targets">${[3, 7, 10, 33, 34, 99, 100, 1000].map(v => `<button class="chip${v === target ? ' on' : ''}" data-t="${v}">${v}</button>`).join('')}</div>
        <div class="${ID}-actions"><button class="btn ghost" id="ddUndo">${esc(T(ctx, 'undo'))}</button><button class="btn ghost" id="ddReset">${esc(T(ctx, 'reset'))}</button></div>
        <p class="note">${esc(T(ctx, 'today'))}: <span id="ddDay">${daily(ctx)}</span></p>`;
      if (x) bindAudio(ctx, hisnTitle(x.c, ctx.lang));
      const $ = s => ctx.view.querySelector(s);
      const save = () => { const c = counts(ctx); c[key] = n; ctx.store.set('counts', c); };
      const paint = () => {
        $('#ddN').textContent = n; $('#ddT').textContent = target; $('#ddDay').textContent = daily(ctx);
        const p = target ? Math.min(1, (n % target || (n && n % target === 0 ? target : 0)) / target) : 0;
        $('#ddRing').style.setProperty('--p', p);
        $('#ddTap').classList.toggle(`${ID}-reached`, target > 0 && n > 0 && n % target === 0);
      };
      const vib = ms => { if (ctx.store.get('vibrate', true) && navigator.vibrate) navigator.vibrate(ms); };
      $('#ddTap').onclick = () => {
        n++; addDaily(ctx, 1); save();
        if (target && n % target === 0) vib([60, 60, 120]); else vib(12);
        paint();
      };
      $('#ddUndo').onclick = () => { if (n > 0) { n--; addDaily(ctx, -1); save(); paint(); } };
      $('#ddReset').onclick = () => { n = 0; save(); paint(); };
      ctx.view.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
        target = +b.dataset.t; ctx.store.set(targetKey, target);
        ctx.view.querySelectorAll('[data-t]').forEach(o => o.classList.toggle('on', o === b)); paint();
      });
      paint();
    });
  }

  // ---------- Widgets ----------
  function dayIndex(len) { const d = new Date(); const start = new Date(d.getFullYear(), 0, 0); return Math.floor((d - start) / 864e5) % Math.max(1, len); }
  function widgetDua(el, ctx) {
    el.innerHTML = `<p class="note">${ctx.esc(T(ctx, 'loading'))}</p>`;
    load(ctx).then(D => {
      const ids = (D.themes.dua_of_day || []).filter(id => D.hadeeth[id]);
      if (!ids.length) { el.innerHTML = ''; return; }
      const id = ids[dayIndex(ids.length)];
      el.innerHTML = `<div class="${ID}-w"><div class="cat">${ctx.esc(T(ctx, 'w_dua'))}</div>${hadithCard(ctx, id, D.hadeeth[id], contentLang(ctx), { title: false })}
        <a class="btn ghost" href="#${ID}-h-${id}">${ctx.esc(T(ctx, 'open'))}</a></div>`;
    }).catch(() => { el.innerHTML = `<p class="note">${ctx.esc(T(ctx, 'failed'))}</p>`; });
  }
  function widgetCounter(el, ctx) {
    el.innerHTML = `<div class="${ID}-w"><div class="cat">${ctx.esc(T(ctx, 'w_counter'))}</div>
      <div class="${ID}-wrow"><div><div class="${ID}-n">${daily(ctx)}</div><div class="note">${ctx.esc(T(ctx, 'today'))}</div></div>
      <a class="btn" href="#${ID}-z-free">${ctx.esc(T(ctx, 'count'))}</a><a class="btn ghost" href="#${ID}-tasbih">${ctx.esc(T(ctx, 'tasbih'))}</a></div></div>`;
  }

  // ---------- Einstellungen ----------
  function settings(el, ctx) {
    const esc = ctx.esc;
    el.innerHTML = `<fieldset><legend>${esc(T(ctx, 'set_title'))}</legend>
      <label class="check"><input type="checkbox" id="ddTr" ${ctx.store.get('translit', true) ? 'checked' : ''}> ${esc(T(ctx, 'set_translit'))}</label>
      <label class="check"><input type="checkbox" id="ddVib" ${ctx.store.get('vibrate', true) ? 'checked' : ''}> ${esc(T(ctx, 'set_vibrate'))}</label>
      <details class="${ID}-det"><summary>${esc(T(ctx, 'set_sources'))}</summary>
        <ul class="${ID}-src">
          <li>HadeethEnc.com – Encyclopedia of Translated Prophetic Hadiths (Arabisch, Deutsch, Albanisch, Englisch). Herausgeber: Rowad Translation Center mit IslamHouse.com. Jeder Eintrag nennt die Hadith-Sammlung und den Echtheitsgrad.</li>
          <li>Hisn al-Muslim, Sa'id ibn Ali ibn Wahf al-Qahtani. Arabischer Text, Umschrift, englische Übersetzung und Audio über hisnmuslim.com.</li>
        </ul></details></fieldset>`;
    el.querySelector('#ddTr').onchange = e => ctx.store.set('translit', e.target.checked);
    el.querySelector('#ddVib').onchange = e => ctx.store.set('vibrate', e.target.checked);
  }

  const ICON_DUA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 21c-2-3-3-6-3-10 0-2 1-3 2-3s2 1 2 3v3"/><path d="M17 21c2-3 3-6 3-10 0-2-1-3-2-3s-2 1-2 3v3"/><path d="M12 3v4M10 5h4"/></svg>';
  const ICON_TASBIH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="4" r="1.6"/><circle cx="17.5" cy="6.5" r="1.6"/><circle cx="19.5" cy="12" r="1.6"/><circle cx="17.5" cy="17.5" r="1.6"/><circle cx="6.5" cy="6.5" r="1.6"/><circle cx="4.5" cy="12" r="1.6"/><circle cx="6.5" cy="17.5" r="1.6"/><path d="M12 19v3"/></svg>';

  Sakina.register({
    id: ID,
    i18n: I18N,
    routes: {
      [ID]: viewDuas,
      [`${ID}-theme`]: viewTheme,
      [`${ID}-fav`]: viewFavs,
      [`${ID}-h`]: viewHadith,
      [`${ID}-c`]: viewHisn,
      [`${ID}-tasbih`]: viewTasbih,
      [`${ID}-topic`]: viewTopic,
      [`${ID}-z`]: viewCounter
    },
    menu: [
      { route: ID, icon: ICON_DUA, label: `${ID}_title` },
      { route: `${ID}-tasbih`, icon: ICON_TASBIH, label: `${ID}_tasbih` }
    ],
    widgets: [
      { id: `${ID}-counter`, label: `${ID}_w_counter`, render: widgetCounter },
      { id: `${ID}-dua-day`, label: `${ID}_w_dua`, render: widgetDua }
    ],
    settings
  });
})();
