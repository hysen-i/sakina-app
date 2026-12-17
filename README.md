# Sakina – Koran, Duas & Gebetszeiten (Prototyp)

Private Web-App (PWA) für Familie und Freunde. Läuft im Browser auf iPhone und Android und lässt sich wie eine App auf den Home-Bildschirm legen. Kein App Store nötig.

## Funktionen
- **Lesen:** 114 Suren, pro Vers arabischer Uthmani-Text, Umschrift (Quran.com) und wählbare belegte Übersetzungen: Deutsch (Bubenheim & Elyas, Abu Rida), Albanisch (Sherif Ahmeti, Hasan Efendi Nahi), Englisch (Saheeh International, Abdel Haleem, Yusuf Ali). Übersetzer steht bei jedem Vers.
- **Wort antippen:** Umschrift, Bedeutung (Englisch), Wort anhören.
- **Mitlesen:** Vers für Vers abspielen, das gerade rezitierte Wort wird hervorgehoben, automatisches Mitscrollen. Beides in den Einstellungen abschaltbar. 12 Rezitatoren mit Wort-Zeitmarken (Quran.com).
- **Hören:** alle Rezitatoren von mp3quran.net, ganze Suren, Tempo, automatisch nächste Sure. Eigene MP3s hinzufügen (bleiben auf dem Gerät).
- **Duas:** alle 132 Kapitel aus Hisn al-Muslim (hisnmuslim.com), unverändert: Arabisch, Umschrift, offizielle englische Übersetzung, Audio.
- **Gebetszeiten:** Stadt-Liste (CH, Kosovo, Albanien, Nordmazedonien u. a.), GPS oder Koordinaten, Methoden (MWL, Diyanet, Karachi, ISNA, Ägypten, Umm al-Qura, UOIF, eigene Winkel), Asr Hanafi (Standard) oder Schafii, Regel für hohe Breitengrade, Korrektur pro Gebet in Minuten. Rechnet offline.
- **Sprachen der Oberfläche:** Deutsch, English, Shqip, العربية (rechts-nach-links).
- **Offline:** einmal gelesene Suren bleiben gespeichert.

## Grenzen (ehrlich)
- Wort-für-Wort-Bedeutungen gibt es als offene, geprüfte Daten nur auf Englisch (u. a.), nicht auf Deutsch oder Albanisch.
- Grundsatz: Es wird nichts selbst übersetzt oder erzeugt. Alle Texte kommen aus veröffentlichten Quellen.
- Eine belegte albanische Umschrift gibt es noch nicht als Daten; angezeigt wird die Umschrift von Quran.com.
- Hisn al-Muslim ist bisher nur auf Arabisch/Englisch eingebunden; deutsche und albanische Ausgaben (z. B. von IslamHouse) fehlen noch als Daten.
- Die Texte der Oberfläche (Menüs, Knöpfe) in SQ/AR sind von mir formuliert und sollten von der Familie gegengelesen werden.
- Wort-Hervorhebung nur bei den 12 Mitlese-Rezitatoren; die übrigen Rezitatoren spielen ganze Suren ohne Zeitmarken.

## Online stellen
Die App besteht nur aus statischen Dateien. Jeder statische Hoster geht (GitHub Pages, Netlify, Cloudflare Pages). HTTPS ist nötig, damit Offline-Modus und Installation funktionieren.

## Quellen
- api.quran.com (Quran Foundation): Text, Übersetzungen, Wort-für-Wort, Wort- und Vers-Audio mit Zeitmarken
- mp3quran.net API v3: Rezitatoren und Suren-Audio
- Duas: Hisn al-Muslim (Sa'id al-Qahtani), hisnmuslim.com API
