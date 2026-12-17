# Quellen – Modul «lernen» (Koran lesen lernen)

Grundsatz: Lehrtexte unverändert aus einem veröffentlichten Lehrbuch, alle Hörbeispiele echte Koran-Aufnahmen.
Es wird nichts synthetisch erzeugt (keine Computerstimme). Die Oberflächentexte (Knöpfe, Menüs) sind eigene Formulierungen.

## 1. Lehrbuch (Erklärtexte, Buchstabennamen, Lautbeschreibungen, Reihenfolge der Lektionen)
- **Albanisch (Original):** Osman Abazi & Jusuf Kastrati, «Abetarja kuranore – Mënyrë e lehtë dhe e shpejtë për të mësuar leximin e Kuranit fisnik»,
  Verlag Shembulli, Redaktion Jeton Koqinaj. PDF bei IslamHouse.com:
  https://d1.islamhouse.com/data/sq/ih_books/single/sq-abetarja-kuranore.pdf (abgerufen 17.12.2026)
- **Deutsch:** Jusuf Kastrati & Osman Abazi, «Das quranische Alphabet – Eine leichte Herangehensweise um das Lesen des edlen Qurans zu erlernen»,
  Germa Institute, 2. Ausgabe März 2025, Redaktion Abu Fatima & Drin Balaj. PDF bei IslamHouse.com:
  https://d1.islamhouse.com/data/de/ih_books/single/de-das-quranische-alphabet-pp.pdf (abgerufen 17.12.2026)
  - Die deutschen Lautbeschreibungen der Buchstaben (S. 11–12) verweisen ihrerseits auf «Der edle Quran und die Übersetzung seiner
    Bedeutungen in die deutsche Sprache», König-Fahd-Komplex, S. 616–617.
- **Englisch:** Laut Vorwort gibt es eine englische Ausgabe, sie war aber nicht als Datei auffindbar. Die englischen Lehrtexte sind daher
  eine **KI-Übersetzung der deutschen Ausgabe**; die App kennzeichnet sie bei jedem Text («AI translation from the German edition») und zeigt
  auf Wunsch das deutsche Original. Bei arabischer Oberfläche werden ebenfalls diese englischen Texte gezeigt.
- Übernommen wurden nur die lateinischen Erklärtexte (wörtlich, Rechtschreibung der Quelle, z. B. «ß» in der deutschen Ausgabe).
  Die arabischen Zeichen in Klammern (z. B. «( ـً )») wurden neu als Unicode gesetzt, weil sie im PDF nicht als Text lesbar sind.
- Nutzung: Beide Bücher werden von IslamHouse.com frei zum Herunterladen angeboten; Copyright beim Autor (Jusuf Kastrati, E-Mail im Buch).
  Für die private Familien-App mit Quellenangabe. **Vor einer öffentlichen Verbreitung der App beim Autor nachfragen.**
- Nicht übernommen: die Übungsseiten mit arabischen Silben/Wörtern des Buches (im PDF nicht als Text lesbar, ohne Audio). Stattdessen echte
  Koranwörter mit Aufnahme (siehe 2).

## 2. Koran-Text, Beispielwörter und Audio: Quran.com (Quran Foundation), api.quran.com/api/v4
- `verses/by_chapter/{sure}?words=true&word_fields=text_uthmani` – Uthmani-Text Wort für Wort, Umschrift (Quran.com, englische Konvention),
  Wort-Audio-Pfad. Dieselbe öffentliche API nutzt die Kern-App bereits.
- **Wort-Audio:** `https://audio.qurancdn.com/wbw/SSS_VVV_WWW.mp3` (Ersatz: verses.quran.com) – jedes Koranwort einzeln gesprochen.
  Das ist der «Audio-Guide» für Buchstaben, Silben und Zeichen: Zu jeder Lektion werden passende Koranwörter gezeigt und abgespielt.
- **Rezitationen mit Wort-Zeitmarken:** `chapter_recitations/{id}/{sure}?segments=true` (eine Datei pro Sure, Wort-Zeitmarken für das Mitlesen):
  12 = Mahmoud Khalil al-Husary, **Muallim** (Lehr-Rezitation: liest langsam und lässt nach jeder Aya eine Pause zum Nachsprechen),
  6 = al-Husary, 9 = al-Minshawi (Murattal), 7 = Mishari al-Afasy. Audio-Dateien von download.quranicaudio.com.
- Übersetzungen (nur auf Wunsch eingeblendet, Stufe «Aya für Aya»): `quran/translations/{id}?chapter_number=` mit 27 = Bubenheim & Elyas (DE),
  89 = Sherif Ahmeti (SQ), 20 = Saheeh International (EN) – dieselben belegten Übersetzungen wie in der Kern-App.
- Auswahl der Beispielwörter: automatisch nach festen Regeln aus Al-Fatiha und Juz ʿAmma (Suren 78–114), anhand der Zeichen im Uthmani-Text
  (z. B. «beginnt mit ب + Fatha», «enthält Schadda», «ٱل + Sonnenbuchstabe»). Bei Verbindungsregeln (Wasl, Lam der Sonnenbuchstaben,
  Wegfall der Dehnung, Lam in «Allah») wird der passende Ausschnitt aus der Husary-Muallim-Rezitation gespielt (zwei Wörter verbunden).

## Bewusst nicht verwendet
- Einzelaufnahmen der Buchstaben/Silben (Noorani Qaida u. ä.): keine frei nutzbare, vollständige und belegte Sammlung gefunden
  (Wikimedia Commons hat nur einzelne Buchstaben). Darum hört man die Laute in echten Koranwörtern.
- Keine Text-zu-Sprache, keine selbst erzeugten Silben, keine KI-Übersetzung ins Albanische oder Deutsche.
