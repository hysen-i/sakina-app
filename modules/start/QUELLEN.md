# Quellen – Modul start

- **Aya des Tages:** Arabischer Text (Uthmani) und Übersetzung über `ctx.quran.verse()` der Kern-App, also Quran.com / Quran Foundation (api.quran.com/api/v4) mit den vom Nutzer gewählten, veröffentlichten Übersetzungen. Rückfall, falls `ctx.quran` fehlt: dieselbe API mit Übersetzungs-ID 27 (DE, Bubenheim & Elyas), 89 (SQ, Sherif Ahmeti), 20 (EN, Saheeh International). Das Modul liefert nur eine Liste von Versstellen (z. B. 2:255), der Text wird nicht verändert. Übersetzernamen erscheinen nicht im Widget.
- **Tasbih nach dem Gebet:** Wortlaut und Anzahl (je 33-mal Subhanallah, Alhamdulillah, Allahu akbar, dann zur Vervollständigung der 100 das Tahlil) nach Sahih Muslim, Nr. 597 (Kitab al-Masajid), Überlieferer Abu Huraira; siehe https://sunnah.com/muslim:597. Nur arabischer Wortlaut, keine eigene Übersetzung.
- **Gebetszeiten:** aus der Kern-App (`ctx.prayer`, eigener Rechner in prayer.js, Hanafi-Asr als Voreinstellung).
- **Gebets-Tracker, Tasbih-Stand, Widget-Auswahl:** nur lokal im Browser gespeichert (localStorage).
