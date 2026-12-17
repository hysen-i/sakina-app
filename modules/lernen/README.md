# Modul lernen – Hinweise zum Einbinden

- Ordner nach `modules/lernen/` kopieren, `module.css` und `module.js` laden (build.sh macht das automatisch; `tools/` wird nicht ausgeliefert).
- Quelle der Logik: `tools/*.part.js`, zusammensetzen mit `bash tools/make.sh` (erzeugt `module.js`).
- Routen (längster Routenname zuerst): `lernen`, `lernen-stufe-<1..5>`, `lernen-l-<lektion>`, `lernen-wort-<sure>`, `lernen-aya-<sure>`, `lernen-fluss-<sure>[-<wortindex>]` (Stufe 6, fliessend lesen; optional ab Wort), `lernen-quellen`.
  Lektionen: `intro`, `vowels`, `L0`…`L27` (Buchstaben in Buchreihenfolge), `similar`, `tanwin`, `sukun`, `shadda`, `hamza`, `madd_a`, `madd_i`, `madd_u`,
  `join`, `dropmadd`, `allah`, `wasl`, `tips`.
- Menü: «Koran lesen lernen» (`lernen_title`). Widget für die Startseite: `lernen-continue` (Fortschritt + «Weiterlernen»).
- Einstellungen: Link zu Quellen, Fortschritt zurücksetzen.
- Audio: eigener `Audio`-Player im Modul (nicht `ctx.playUrl`), weil Tempo 0,5–1,5 (in 0,1-Schritten, Tonhöhe bleibt), Wiederholen (1/2/3/5/∞),
  Pause zwischen Wörtern (0–5 s), Abschnitte aus Surendateien und Wort-Hervorhebung nötig sind. Spielt nur nach Antippen.
  «Danach automatisch weiter» (nächste Aya) ist aus, bis man es einschaltet. Beim Verlassen von `#lernen…` stoppt der Ton.
- Daten live von api.quran.com über `ctx.getJSON` (der Service Worker speichert sie in `sakina-data`). Beim ersten Öffnen einer Lektion werden
  Al-Fatiha + Suren 78–114 geladen (38 kleine Abrufe, einmalig).
- Offline: Knopf «Für offline speichern» legt die Wort-Audios bzw. die Surendatei in den Cache `sakina-audio`, den `sw.js` schon ausliefert.
  Für zentrale Downloads: Daten-URLs `…/verses/by_chapter/{s}?words=true&word_fields=text_uthmani&per_page=50&page=1&language=en` für s = 1, 78–114,
  `…/chapter_recitations/12/{s}?segments=true` und Wort-Audio `https://audio.qurancdn.com/wbw/…`.
- Vorschau (Artifact): Nur Suren aus den Vorschaudaten des Kerns funktionieren; das Modul zeigt dann weniger Beispiele.
- Fortschritt in `ctx.store` (`done`, `last`, `pos`, `rate`, `rep`, `gap`, `translit`, `showTr`, `auto`, `rec`).
- Bitte gegenlesen lassen: albanische Oberflächentexte (eigene Formulierungen).
- Stufe 6 «Fliessend lesen»: ganze Sure als Fliesstext nach Mushaf-Seiten (page_number von Quran.com). Einheit wählbar: Wort, Satz
  (bis zum Pausenzeichen ۖ ۗ ۚ ۛ ۘ ۙ ۜ im Uthmani-Text oder Aya-Ende), Aya, Seite, ganze Sure. Spielt den Ausschnitt aus der Surendatei
  (Standard al-Husary, Rezitation 6) mit Wort-Hervorhebung; ‹ › springt zur vorherigen/nächsten Einheit; «automatisch weiter» optional.
- Stufe 6 Übersicht: Weiterlesen (lastF), Hatme-Tracker (store `khatm` = {read:{seite:zeit}, days, start, n}; 604 Seiten; Seite gilt als gelesen, wenn das letzte Wort beim Vorlesen erreicht ist, oder per Knopf im Seitentitel), Lesezeichen (store `bm`), alle Suren in Koran-Reihenfolge, kurze Suren darunter. Antippen eines Wortes liest ab diesem Wort bis zum Ende der gewählten Einheit. Achtung: Attribut `data-bm` ist im Kern belegt, Modul nutzt `data-lbm`.
- Keine Emojis im Modul (Nutzerwunsch): Abspielen/Stopp/Haken als kleine SVG-Icons, sonst Text.
