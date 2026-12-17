# Quellen – Modul kalender

- **Hijri-Datum:** Im Browser eingebauter Kalender (ECMAScript `Intl.DateTimeFormat`, Kalender `islamic-umalqura`, `islamic-civil`, `islamic-tbla`, Daten aus Unicode CLDR / ICU). Umm al-Qura ist der offizielle Kalender Saudi-Arabiens. Rückfall ohne Intl: tabellarische Berechnung (zivil). Lizenz: Teil des Browsers, keine Daten eingebettet.
- **Feiertage und grosse Nächte:** feste Hijri-Daten (1. Muharram, 10. Muharram, 12. Rabi al-Awwal, Nacht zum ersten Freitag im Radschab, 27. Radschab, 15. Schaban, 1. und 27. Ramadan, 1. Schawwal, 9. und 10. Dhu l-Hiddscha), wie sie auch in den Kalendern von Diyanet (Türkei) und der Islamischen Gemeinschaft Kosovo (BIK) geführt werden. Es werden keine Texte übernommen, nur Datum und Name.
- **Hinweis:** Die Daten sind berechnet. Wegen der Mondsichtung kann die eigene Moschee/Gemeinschaft um einen Tag abweichen; dafür gibt es in den Einstellungen eine Korrektur von −2 bis +2 Tagen.
- **Fasten-Tracker:** speichert nur lokal im Browser (localStorage), keine Übertragung.
- Monats- und Feiertagsnamen in DE/SQ/EN/AR sind Oberflächentexte (übliche Eigennamen), keine übersetzten Inhalte.
