# Modul «hadith»
Routen: `#hadith` (Übersicht, Suche, Hadith des Tages), `#hadith-col-<sammlung>`, `#hadith-book-<sammlung>-<buch>[-<nr>]`,
`#hadith-h-<sammlung>-<buch>-<nr>` (einzelner Hadith), `#hadith-search`, `#hadith-fav` (Favoriten),
`#hadith-enc` (Themen von HadeethEnc, DE/SQ/EN/AR live), `#hadith-enccat-<kategorie>`, `#hadith-ench-<id>`.
Widget: `hadith-day`. Einstellungen: Arabisch/Englisch ein/aus, Übersetzer und Quellen.
Global: `window.SakinaHadith.ofDay(ctx[, date])` liefert `{c, n, b, bn, en, ar}` (Bukhari/Muslim),
`window.SakinaHadith.encOfDay(ctx[, date])` liefert `{h, lang}` (HadeethEnc, App-Sprache). Das Widget nimmt bei DE/SQ HadeethEnc.
Netz: braucht hadeethenc.com (CORS offen); ctx.getJSON muss absolute URLs erlauben.

Daten (`data/`, ca. 31 MB unkomprimiert, wird nur bei Bedarf geladen):
- `index.json` Sammlungen und Bücher
- `<sammlung>/<buch>.json` Zeilen `[nummer, nr_im_buch, englisch, arabisch]`
- `search-<sammlung>.json` Zeilen `[nummer, buch, englisch]` (erst bei der ersten Suche geladen)
- `daily.json` 366 Hadithe für das Widget, `preview.json` kleine Auswahl für die Vorschau (Fallback, wenn Laden scheitert)

Neu erzeugen: hadith-api-Ausgaben `eng-/ara-bukhari|muslim.min.json` als `<name>.json` in einen Ordner laden, dann
`python3 tools/build_data.py <ordner> data`.
