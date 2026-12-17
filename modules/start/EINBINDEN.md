# Einbinden der Module start, kalender, qibla

Drei Ordner nach SCHNITTSTELLE.md: `start/`, `kalender/`, `qibla/` (je module.js, module.css, QUELLEN.md).
Reihenfolge im HTML egal; alle rufen `Sakina.register` genau einmal auf.

## Was die Kern-App dafür bereitstellen muss
1. **`ctx.widgets()`**: alle registrierten Widgets aller Module als Array `[{id, label, render, module}]`.
   Die Startseite liest daraus die Auswahl (Rückfall: `Sakina.widgets`).
2. **Standard-Route `#start`** bei leerem Hash, erster Tab «Start».
3. `ctx.prayer.settings` (lat, lng, tz, …) und `ctx.prayer.today()` mit Date-Werten wie `Prayer.compute`.
   Für «morgen» nutzt das Modul `window.Prayer` direkt, sonst `ctx.prayer.compute(Date)`.
4. `ctx.quran.verse('2:255')` → Objekt im Format von api.quran.com (`text_uthmani`, `translations[]`).
   Übersetzungen der App-Sprache werden über `lang`/`language_name` erkannt; bei AR keine Übersetzung.
   Fehlt `ctx.quran`, lädt das Modul selbst von api.quran.com.
5. Optional: In der Gebetsansicht `window.SakinaPrayerTracker.render(el, ctx)` aufrufen (Häkchen für heute).
6. Routen: `#start`, `#start-tracker`, `#start-edit`, `#kalender` (optional `#kalender-<hijriJahr>-<monat>`), `#qibla`.
   Die Routen-Auflösung muss den längsten passenden Namen nehmen (`start-tracker` vor `start`).

## Widgets
| id | Inhalt |
|---|---|
| kalender-heute | Hijri- und gregorianisches Datum, heute Abend heilige Nacht, nächster Feiertag mit Countdown |
| start-gebet | Nächstes Gebet mit Countdown, alle Zeiten, Häkchen pro Gebet (Tracker) |
| start-aya | Aya des Tages (Vers wechselt täglich, Text via ctx.quran.verse) |
| kalender-fasten | Im Ramadan: «Heute gefastet?» + Fortschritt; sonst Countdown bis Ramadan und offene Kaza-Tage |
| start-tasbih | Tasbih-Zähler nach dem Gebet (33/33/33 + 1, Sahih Muslim 597, nur Arabisch) |
| qibla-mini | Qibla-Richtung in Grad, Link zum Kompass |
Hadith- und Dhikr-Widgets anderer Module werden automatisch angeboten und eingeordnet (id beginnt mit hadith/dhikr).

## Hinweise
- Albanisch: Chrome kennt `sq` in Intl nicht (Datum erscheint sonst Englisch). Die Module haben dafür eigene Monats-/Wochentagsnamen. Die Kern-App hat dasselbe Problem bei Datumsangaben.
- Qibla iOS: `DeviceOrientationEvent.requestPermission()` wird beim Tippen auf «Kompass starten» aufgerufen (nur über HTTPS).
- Alle Tracker-Daten nur lokal (ctx.store).
- Getestet mit einem Stub der Schnittstelle in Chrome (390 px, DE/SQ/EN/AR, Ramadan-Datum simuliert, Kompass-Ereignisse simuliert), ohne Konsolenfehler.
