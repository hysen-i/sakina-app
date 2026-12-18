# Tests

- `node tests/sw-range.test.mjs sw.js` – Byte-Bereiche und Cache-Regeln des Service Workers (Audit B04, T11).
- `python3 -I tests/hadith-ids.test.py modules/hadith/data` – eindeutige Hadith-IDs, Suchindex, Tageshadith (H01, T12).
- `node tests/run.mjs <url-neu> [<url-alt>]` – Browser-Tests mit Playwright und künstlichen api.quran.com-Daten (T06, T07, T12, T18).
  Braucht `info.json` aus github.com/fawazahmed0/quran-api (Pfad in `QURAN_INFO`). Mit `<url-alt>` wird der Ganzseiten-Modus
  (Lernen → Fliessend lesen) und «nur Arabisch» gegen die alte Version verglichen (muss identisch sein).
- Lernkurs V2 (T03 Reihenfolge/Abhängigkeiten, T05 fehlender Ton): in `run.mjs` enthalten. Playwright-Pfad bei Bedarf über `PLAYWRIGHT_PATH` setzen.

Nicht automatisch getestet: echte iPhone-/Android-Geräte, Mikrofon, Kompass, GPS, echte Netzabbrüche, Audioinhalt.
