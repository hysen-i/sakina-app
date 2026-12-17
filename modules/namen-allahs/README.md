# Modul «namen-allahs» – 99 Namen Allahs
Einbindung nach SCHNITTSTELLE.md: `module.js` + `module.css`, Daten unter `modules/namen-allahs/data/`.
- Routen: `#namen-allahs` (Liste, Suche, Gemerkt, Hadith zu den 99 Namen), `#namen-allahs-name-<1..99>` (Detail).
- Widget `namen-allahs-day` (Name des Tages), Einstellungen: Hadith-Zuordnung neu erstellen, Quellen.
- Beim ersten Öffnen eines Namens wird einmalig (ca. 300 Abrufe bei hadeethenc.com, Fortschritt sichtbar) ein Index Name → Hadith erstellt und mit `ctx.store` gespeichert (Version `IDX_VERSION`).
- Nutzt `ctx.quran.verse(key)`, falls vorhanden, sonst direkt api.quran.com.
- Hinweis zum Namen: Ordner/ID heisst `namen-allahs`, nicht `99-namen`, weil IDs laut Schnittstelle nur a-z und Bindestrich haben dürfen und CSS-Klassen nicht mit einer Ziffer beginnen können.
- Vorschau: `data/preview.json` enthält die Namensliste; Koran und Hadithe sind in der Vorschau deaktiviert.
- Test lokal: jsdom-Test mit gemockten APIs bestanden (Liste 99, Suche, Detail, Index, Widget, Einstellungen).
- Erklärung des Namens: `data/ghazali.json` (ca. 800 KB, wird erst beim Öffnen eines Namens einmal geladen). Al-Ghazali, al-Maqsad al-asna, arabisches Original + maschinelle Übersetzung DE/SQ/EN, gekennzeichnet; Schalter «Arabisches Original anzeigen» (gespeichert als `gz_ar`). Fehlt die Datei, erscheint der alte Hinweis.
- Test Ghazali-Teil: jsdom in DE/SQ/EN/AR bestanden (Absätze, Schalter, gemeinsam erklärte Namen, Quellenzeile).
