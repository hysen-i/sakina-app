# Quellen – Modul «hadith»

## Hadith-Texte (Arabisch und Englisch)
- **Datensatz:** hadith-api von Fawaz Ahmed – https://github.com/fawazahmed0/hadith-api (Branch `1`)
  - Ausgaben: `ara-bukhari`, `eng-bukhari`, `ara-muslim`, `eng-muslim` (Dateien `editions/<name>.min.json`)
  - Lizenz des Datensatzes: The Unlicense (gemeinfrei), siehe https://github.com/fawazahmed0/hadith-api/blob/1/LICENSE
  - Abgerufen: 17.12.2026 über raw.githubusercontent.com
- **Englische Übersetzungen** (wie auf sunnah.com):
  - Sahih al-Bukhari: Muhammad Muhsin Khan
  - Sahih Muslim: Abdul Hamid Siddiqui
  - Hinweis: Die Rechte an den Übersetzungen liegen bei den Übersetzern bzw. Verlagen. Der Datensatz ist gemeinfrei
    gestellt, das ändert aber nichts an möglichen Rechten der Übersetzer. Für die private Nutzung unbedenklich; vor einer
    öffentlichen oder kommerziellen Veröffentlichung prüfen.
- **Nummerierung:** Bukhari nach Fath al-Bari (wie sunnah.com), Muslim nach Abd al-Baqi mit Buchstaben-Varianten
  (z. B. 8a, 8b), wie sunnah.com. Jeder Eintrag verlinkt auf sunnah.com zum Gegenprüfen.
- **Bewertung:** Beide Sammlungen gelten als «Sahihain» (Sahih). Es wurden keine anderen Sammlungen aufgenommen.

## Was unverändert übernommen wurde
Texte wurden nicht verändert, nur leere Einträge weggelassen (Muslim-Einleitung ohne Text). Bei rund 300 Bukhari-
und einigen Muslim-Einträgen fehlt im Datensatz die Buchzuordnung; sie wurden anhand der Hadith-Nummer dem Buch
zugeordnet, in dessen Nummernbereich sie fallen (die Nummer innerhalb des Buches wird dann nicht angezeigt).

## Hadith des Tages
`data/daily.json`: 366 Hadithe, zufällig (fester Seed) gezogen aus kürzeren Hadithen (80–380 Zeichen Englisch)
folgender Bücher: Bukhari 2, 3, 61, 66, 75, 78, 79, 80, 81, 97; Muslim 1, 38, 39, 43, 45, 47, 48, 49, 50, 55
(Glaube, Wissen, Benehmen, Bittgebete, Herzenserweichendes, Reue, Zuhd u. ä.). Auswahl pro Tag: Tage seit 1970 modulo 366.

## Hadithe nach Themen (Deutsch, Albanisch, Englisch, Arabisch)
- **Quelle:** HadeethEnc.com – Enzyklopädie der übersetzten prophetischen Hadithe (Herausgeber: Rowad Translation Center
  mit IslamHouse), https://hadeethenc.com
- **Abruf:** live aus der App über die öffentliche API https://hadeethenc.com/api/v1/ (CORS: `Access-Control-Allow-Origin: *`,
  geprüft 17.12.2026), Endpunkte `categories/list`, `hadeeths/list`, `hadeeths/one`. Es werden keine Texte mitgeliefert;
  die App zeigt immer die aktuelle Version der Quelle (entspricht der Bedingung «Übersetzungen aktuell halten»).
- **Nutzungsbedingungen** (Startseite, Abschnitt Downloads): keine Änderung, Ergänzung oder Kürzung des Inhalts; HadeethEnc.com
  klar als Herausgeber und Quelle nennen; Versionsangabe bei Wiederveröffentlichung; Hinweise zur Übersetzung an die Quelle
  melden; aktuelle Version verwenden; keine unpassende Werbung. Die App zeigt Texte unverändert, nennt bei jedem Hadith
  HadeethEnc.com mit Link und zeigt keine Werbung.
- **Filter «nur authentisch»:** Angezeigt wird nur, wenn das arabische Grading der Quelle (`grade_ar`) mit «صحيح» beginnt.
  Hasan und andere Stufen werden ausgeblendet. Optionaler Filter «nur Bukhari und Muslim» prüft die arabische Quellenangabe
  (`attribution_ar` enthält البخاري, مسلم oder متفق عليه).
- **Umfang:** kuratierte Auswahl (Deutsch rund 760 Einträge in 7 Hauptthemen, Stand 17.12.2026), nicht die vollständigen
  Sammlungen. Bewertung, Quellenangabe, Erläuterung und Lehren stammen von HadeethEnc.
- **Hadith des Tages auf Deutsch/Albanisch:** aus dem Thema «Guter Charakter und Benehmen» (Kategorie 5), Auswahl pro Tag
  nach Tageszahl, erster Sahih-Eintrag ab dieser Stelle. Bei Englisch/Arabisch: `data/daily.json` (siehe oben).

## Nicht enthalten (offen)
- **Bukhari und Muslim vollständig auf Deutsch oder Albanisch:** keine frei verfügbare, belegte Ausgabe gefunden.
- **Hanafitische Sammlung** (Kitab al-Athar, Muwatta Imam Muhammad): keine frei lizenzierte, belegte Ausgabe mit
  Übersetzung gefunden. Englische Ausgaben (z. B. Turath Publishing) sind urheberrechtlich geschützt.
