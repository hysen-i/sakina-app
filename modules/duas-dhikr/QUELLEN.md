# Quellen – Modul duas-dhikr

Alle Inhalte sind unverändert aus den folgenden Quellen übernommen. Es wurde nichts selbst übersetzt oder erzeugt.
Die Einteilung in Themen (Kategorien) und die Oberflächentexte (Menüs, Knöpfe) stammen aus dem Modul, nicht aus den Quellen.

## 1. HadeethEnc.com – Encyclopedia of Translated Prophetic Hadiths
- Daten: `data/hadeeth.json` (161 Hadithe zu Dua und Dhikr), abgerufen am 17.12.2026 über die offizielle API
  `https://hadeethenc.com/api/v1/` (`categories/list`, `hadeeths/list`, `hadeeths/one`).
- Herausgeber: Rowad Translation Center in Zusammenarbeit mit IslamHouse.com (https://hadeethenc.com/en/home/about).
- Inhalt je Eintrag: arabischer Hadith-Text, Übersetzung (Deutsch, Albanisch, Englisch, soweit vorhanden),
  Überlieferer/Sammlung («Überliefert von al-Bukhari», «Transmeton Muslimi» …), Echtheitsgrad (Sahih, Hasan …),
  Erläuterung, Lehren daraus; im Arabischen zusätzlich die Literaturangabe (`reference`).
- Abgedeckt: Deutsch 81, Albanisch 89, Englisch 161 Einträge. Fehlt eine Sprache, zeigt die App den Hinweis
  «keine belegte Übersetzung» und die englische Fassung.
- Verwendete HadeethEnc-Kategorien: 268 (Dua und Dhikr) mit Unterkategorien 299–313, 278, 279, 465.
- Nutzung: Die Enzyklopädie hat das erklärte Ziel, die Übersetzungen «kostenlos über alle verfügbaren Wege»
  bereitzustellen, und bietet dafür eine öffentliche API (CORS offen). Texte werden unverändert und mit Quellenangabe gezeigt.

## 2. Hisn al-Muslim (Festung des Muslims) – Sa'id ibn Ali ibn Wahf al-Qahtani
- Daten: `data/hisn.json` (alle 132 Kapitel, 267 Einträge), abgerufen am 17.12.2026 von der offiziellen API
  `https://www.hisnmuslim.com/api/en/husn_en.json`, `…/api/en/<kapitel>.json`, Kapiteltitel arabisch aus `…/api/ar/husn_ar.json`.
- Inhalt: arabischer Text, Umschrift, englische Übersetzung, Wiederholungszahl, Audio-Link (hisnmuslim.com/audio/…).
- Technische Korrektur: In der Quelldatei von Kapitel 126 fehlte ein Anführungszeichen im JSON (Syntaxfehler).
  Nur dieses Zeichen wurde ergänzt, der Text ist unverändert. Kapitel 132 nutzt in der Quelle das Feld `Text` statt `ARABIC_TEXT`.
- Deutsch und Albanisch: Die API bietet nur Arabisch und Englisch. Gedruckte DE/SQ-Ausgaben gibt es (z. B. bei IslamHouse
  als PDF), aber nicht als prüfbare Daten pro Eintrag. Darum wird hier nichts auf Deutsch/Albanisch gezeigt; die App sagt das offen.

## 3. Dhikr-Liste (`data/dhikr.json`, 18 Formeln): Arabisch, Aussprache, Bedeutung
Jede Formel ist ein **wörtlicher Auszug** aus einer der Quellen unten. `tools/build_dhikr.py` prüft beim Bauen,
dass jeder Auszug Zeichen für Zeichen so in der Quelle steht (nur Zeilenumbrüche/Leerzeichen werden zusammengefasst),
und bricht sonst ab.
- Arabisch: aus dem arabischen Hadith-Text von HadeethEnc.com bzw. Hisn al-Muslim Nr. 260 (La hawla).
- Deutsch, Albanisch, Englisch: Aussprache und Bedeutung aus der Übersetzung desselben Hadiths bei HadeethEnc.com
  (dort stehen Formel und Bedeutung in Klammern, z. B. «>Subhanallah< (Gepriesen sei Allah)», Nr. 5475, Muslim).
- «La hawla wala quwwata illa billah»:
  - Deutsch: «Hisnul Mu`min – Der Schutzwall des Gläubigen», Abdur Rahman Al-Sheha, übersetzt von Ahmed Ateia,
    IslamHouse.com (https://islamhouse.com/260184, PDF https://reader.islamhouse.com/storage/downloads/pdf-mobile/de_260184.pdf).
  - Albanisch: «Mburoja e muslimanit» (Hisn al-Muslim) von Seid el Kahtani, übersetzt von Azem Bardhoshi, IslamHouse.com
    (PDF https://cdn.byenah.com/contents/8746/sq_mburoja_muslimanit.pdf), Albanische Umschrift aus Kap. 130, Bedeutung aus Kap. 25.
  - Englisch: Hisn al-Muslim Nr. 260 (hisnmuslim.com).
- Hat eine Sprache für eine Formel keine Aussprache in der Quelle, zeigt die App die Aussprache einer anderen belegten
  Sprache und markiert sie mit dem Sprachkürzel (z. B. «EN»).
- Die deutsche Hisn-al-Muslim-Ausgabe gibt es bei IslamHouse nicht als Text; die PDFs mit «Hisnul Muslim» im Namen sind
  «Hisnul Mu`min» von Al-Sheha (anderes Buch). Die albanische «Mburoja e muslimanit» ist die echte Hisn-al-Muslim-Übersetzung
  mit albanischer Umschrift und könnte später alle 267 Einträge auf Albanisch liefern (Zuordnung von Hand nötig).

## Audio
- Nur die Audio-Dateien von hisnmuslim.com (Arabisch, pro Eintrag). Abgespielt wird nur, was man antippt, kein Autoplay.

## Nicht verwendet
- Keine KI-Übersetzungen, keine selbst formulierten Duas, keine Inhalte ohne Quellenangabe.
