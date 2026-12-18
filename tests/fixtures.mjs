// Künstliche Testdaten für api.quran.com (nur für automatische Tests, kein Koran-Text)
import fs from 'node:fs';
const info = JSON.parse(fs.readFileSync(process.env.QURAN_INFO || '/tmp/fx/info.json', 'utf8'));
export const chapters = info.chapters.map(c => ({ id: c.chapter, name_simple: c.name, name_arabic: 'س' + c.chapter, verses_count: c.verses.length,
  revelation_place: c.revelation === 'Mecca' ? 'makkah' : 'madinah', translated_name: { name: c.englishname }, pages: [c.verses[0].page, c.verses.at(-1).page] }));
const AR = ['بِ', 'سْمِ', 'ٱللَّهِ', 'قُلْ', 'هُوَ', 'أَحَدٌ'];
export function verses(n, page, per = 50) {
  const c = info.chapters[n - 1], all = c.verses; const from = (page - 1) * per, sl = all.slice(from, from + per);
  return { verses: sl.map(v => ({ id: n * 1000 + v.verse, verse_key: `${n}:${v.verse}`, verse_number: v.verse, page_number: v.page, juz_number: v.juz,
    text_uthmani: AR.slice(0, 3).join(' '),
    words: [0, 1, 2].map(i => ({ id: i + 1, position: i + 1, char_type_name: 'word', text_uthmani: AR[(v.verse + i) % 6], page_number: v.page, line_number: 1,
      audio_url: `wbw/${String(n).padStart(3, '0')}_${String(v.verse).padStart(3, '0')}_${String(i + 1).padStart(3, '0')}.mp3`, transliteration: { text: 'w' + i }, translation: { text: 'm' + i } }))
      .concat([{ id: 4, position: 4, char_type_name: 'end', text_uthmani: String(v.verse), page_number: v.page, line_number: 1 }]),
    translations: [27, 89, 20].map(id => ({ resource_id: id, text: `T${id} ${n}:${v.verse}` })) })),
    pagination: { current_page: page, next_page: from + per < all.length ? page + 1 : null, total_records: all.length } };
}
export function recitation(n) {
  const c = info.chapters[n - 1]; let t = 0;
  return { audio_file: { audio_url: `https://download.quranicaudio.com/test/${n}.mp3`, timestamps: c.verses.map(v => { const s = t; t += 3000;
    return { verse_key: `${n}:${v.verse}`, timestamp_from: s, timestamp_to: t, segments: [[1, s, s + 1000], [2, s + 1000, s + 2000], [3, s + 2000, s + 3000]] }; }) } };
}
export async function routeApi(page, opts = {}) {
  const log = []; page.__apiLog = log;
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, async route => {
    const u = new URL(route.request().url()); log.push(u.href);
    if (opts.hook) { const r = await opts.hook(u, route); if (r) return; }
    if (u.host === 'api.quran.com') {
      let m;
      if (u.pathname.endsWith('/chapters')) return route.fulfill({ json: { chapters } });
      if ((m = u.pathname.match(/verses\/by_chapter\/(\d+)/))) return route.fulfill({ json: verses(+m[1], +(u.searchParams.get('page') || 1), +(u.searchParams.get('per_page') || 50)) });
      if ((m = u.pathname.match(/chapter_recitations\/\d+\/(\d+)/))) return route.fulfill({ json: recitation(+m[1]) });
    }
    return route.abort();
  });
}
