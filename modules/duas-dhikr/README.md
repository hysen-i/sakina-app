# Modul duas-dhikr – Hinweise zum Einbinden

- Ordner nach `modules/duas-dhikr/` kopieren, `module.css` und `module.js` nach `app.js` laden.
- Routen (Modul-ID enthält einen Bindestrich): `duas-dhikr`, `duas-dhikr-theme-<key>`, `duas-dhikr-fav`, `duas-dhikr-h-<hadithId>`,
  `duas-dhikr-c-<hisnKapitel>`, `duas-dhikr-tasbih`, `duas-dhikr-topic-<key>`, `duas-dhikr-z-<hisnEintrag|free>`.
  Der Router muss den **längsten** passenden Routennamen zuerst nehmen (sonst landet `#duas-dhikr-tasbih` bei `duas-dhikr` mit args ['tasbih']).
- Die alte Duas-Ansicht der Kern-App (`#duas`, `#dua-<id>`) kann durch `#duas-dhikr` ersetzt werden; der Tab «Duas» sollte auf `#duas-dhikr` zeigen.
- Daten: `data/hadeeth.json` (1,4 MB, gzip ca. 0,35 MB), `data/hisn.json` (250 KB), `data/themes.json`. Alles lokal, keine API nötig, offline nach erstem Laden.
- Vorschau (Artifact): `data/preview.json` mit kleiner Auswahl; das Modul fällt automatisch darauf zurück, wenn die grossen Dateien fehlen.
- Audio: nur per Antippen über `ctx.playUrl`, kein Autoplay.
- Widgets: `duas-dhikr-counter` (Dhikr-Zähler, heute gezählt), `duas-dhikr-dua-day` (Dua des Tages aus 22 Einträgen mit DE+SQ+EN).
- Einstellungen: Umschrift an/aus, Vibration an/aus, Quellen/Übersetzer (nur dort, nicht im Fliesstext).
- Getestet mit einem Stub von `Sakina.register`/`ctx` in Chrome (390 px breit): alle Routen, Suche, Favoriten, Zähler, Widgets, DE/SQ/EN/AR ohne JS-Fehler.

## Update 17.12.2026: Dhikr-Liste
- Neue Datei `data/dhikr.json` (18 Formeln, je Arabisch, Aussprache, Bedeutung in DE/SQ/EN, Quelle). Wird mit den anderen Daten geladen.
- `#duas-dhikr-tasbih` zeigt jetzt oben die Dhikr-Karten mit Filter (`#duas-dhikr-tasbih-praise|istighfar|prayer|protection|dua`),
  darunter die Themen mit Hadithen. Zähler pro Formel: `#duas-dhikr-z-d<n>`.
- Neu bauen: `python3 tools/build_dhikr.py data <de_hisnul_mumin.txt> <sq_mburoja.txt>` (Texte per `pdftotext` aus den PDFs in QUELLEN.md).
