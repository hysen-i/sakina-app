# Quellen – Modul «namen-allahs» (99 Namen Allahs)

Grundsatz: nichts selbst übersetzt, nichts erfunden. Alle Inhalte kommen unverändert aus den folgenden Quellen.

## 1. Liste der 99 Namen (Arabisch, Umschrift, englische Bedeutung) – `data/names.json`
- **Jami` at-Tirmidhi 3507** (Kitab ad-Da'awat, Bab 82/83), Überlieferer Abu Hurairah.
- URL: https://sunnah.com/tirmidhi:3507 (abgerufen 17.12.2026)
- Arabischer Text: sunnah.com. Englische Übersetzung inkl. Umschrift und Bedeutung in Klammern: **Darussalam**, Jami` at-Tirmidhi, English translation Vol. 6, Book 45, Hadith 3507 (wie auf sunnah.com wiedergegeben).
- Einstufung laut sunnah.com: **Da’if (Darussalam)**. at-Tirmidhi selbst: «هذا حديث غريب». Die Einstufung wird in der App angezeigt.
- Nr. 1 «Allah» = «He is Allah, the one whom there is none worthy of worship except for Him (Allāhu Lā Ilāha Illā Huwa)» aus demselben Hadith; danach die 98 Namen in der Reihenfolge der Überlieferung (zusammen 99).
- Nutzung: sunnah.com stellt die Texte öffentlich bereit; die Darussalam-Übersetzung ist urheberrechtlich geschützt. Für eine private Familien-App übernommen, bei öffentlicher Verbreitung Nutzungsbedingungen von sunnah.com/Darussalam prüfen.

## 2. Koranstellen – live, `https://api.quran.com/api/v4/search` und `/verses/by_key`
- Quran Foundation / Quran.com. Arabischer Uthmani-Text und die in der App gewählten belegten Übersetzungen (Fallback: DE Bubenheim & Elyas [27], SQ Sherif Ahmeti [89], EN Saheeh International [20]).
- Zuordnung: Volltextsuche nach der arabischen Wortform des Namens (mit Artikel; wenn keine Stelle gefunden wird, ohne Artikel, entsprechend gekennzeichnet). Bei Wörtern mit gleichen Konsonanten (z. B. al-Malik / al-Mulk) wird zusätzlich die Vokalisierung verglichen.

## 3. Hadithe, Duas, Erklärung, «Lehren für den Alltag», Wortbedeutungen – live, `https://hadeethenc.com/api/v1/`
- **HadeethEnc.com – Encyclopedia of Translated Prophetic Hadiths**. Arabischer Text, Übersetzungen DE/SQ/EN, Erklärung (`explanation`), Lehren (`hints`), Quelle (`attribution`) und Einstufung (`grade`), unverändert angezeigt, mit Link auf die jeweilige Seite (z. B. https://hadeethenc.com/sq/browse/hadith/3636).
- API: https://hadeethenc.com/api-docs/ – CORS offen (geprüft 17.12.2026). Nutzungsbedingungen vor öffentlicher Verbreitung prüfen.
- Fehlt eine Übersetzung in der App-Sprache, wird die englische Fassung gezeigt und das wird angezeigt.
- **Zuordnung Name → Hadith ist eine automatische Wortsuche** (keine eigene Auswahl): Durchsucht werden die Kategorien 72, 73, 74, 211, 271, 278, 279, 299–308, 311–313, 321, 465, 484 (Glaube an Allah, Namen und Eigenschaften, Dhikr, Duas, Reue, Nachtgebet). Ein Hadith wird einem Namen zugeordnet, wenn der Name im arabischen Text vorkommt: eindeutige Namen (z. B. ar-Rahman, al-Ghaffar) direkt; mehrdeutige Wörter (z. B. as-Salam, al-Haqq, al-Mu'min) nur im Zusammenhang mit «Allah», «Du bist / Er ist», Anrede «Ya …» oder in einer Namenkette. «Duas und Dhikr» = Hadithe aus Dua-/Dhikr-Kategorien von HadeethEnc.
- Hadithe zu den 99 Namen allgemein: HadeethEnc #10416 und #64673.

## 4. Erklärung jedes Namens – `data/ghazali.json` (AUSNAHME: maschinelle Übersetzung, vom Nutzer freigegeben)
- Werk: Abu Hamid al-Ghazali (gest. 505 H / 1111), «al-Maqsad al-asna fi sharh ma'ani asma' Allah al-husna» (المقصد الأسنى في شرح معاني أسماء الله الحسنى). Klassisches, breit anerkanntes Erklärwerk.
- Textausgabe: Hrsg. Bassam Abd al-Wahhab al-Jabi, al-Jaffan wa-l-Jabi, Zypern 1407/1987 (Text nach al-Maktaba ash-Shamila).
- Digitaler Text: OpenITI, `0505Ghazali.MaqsadAsna.Shamela0006465-ara1`, https://github.com/OpenITI/0525AH/blob/master/data/0505Ghazali/0505Ghazali.MaqsadAsna/0505Ghazali.MaqsadAsna.Shamela0006465-ara1 (OpenITI-Korpus, nicht-kommerzielle Nutzung; die App ist privat).
- Abgedeckt: Teil 2 des Werks, die Erklärung aller 99 Namen (84 Abschnitte; manche Namen erklärt al-Ghazali paarweise oder zu dritt, z. B. al-Khaliq/al-Bari'/al-Musawwir – die App zeigt dann «gemeinsam erklärt mit …»).
- **Übersetzung DE/SQ/EN ist maschinell (KI) aus dem Arabischen**, 1:1 absatzweise, ohne Kürzungen oder Zusätze. Das ist eine ausdrückliche Ausnahme des Nutzers vom Grundsatz «nichts selbst übersetzen» (17.12.2026), nur für diesen Bereich. Bedingungen: Kennzeichnung «Maschinell übersetzt aus dem Arabischen» in der App, arabisches Original pro Absatz gespeichert und per Schalter einblendbar, auf Arabisch nur Original.
- Zwischenüberschriften al-Ghazalis (فائدة / دقيقة / تنبيه) erscheinen als kleine Marken (Nutzen / Feinheit / Hinweis).
- Kleine technische Bereinigung: Wörter, die die digitale Vorlage als eigene Absätze abtrennt (z. B. «القهار», «ف…»), wurden mit dem Folgeabsatz verbunden; der Text selbst ist unverändert. Neu-Erzeugung: `tools/ghazali/` (ghazali_ar.json = Originalabschnitte, tr/b00–b14.py = Übersetzungen, chk.py = Absatzzahl-Prüfung, build_gz.py = baut data/ghazali.json).

## Offen gemeldet (nicht eingebunden, weil keine belegte Quelle als Daten verfügbar)
- **Deutsche und albanische Kurzbedeutung** jedes Namens: keine belegte, zugängliche Liste gefunden. Die App zeigt die englische Bedeutung (Darussalam) und einen Hinweis.
- Oberflächentexte (Knöpfe, Hinweise) in SQ/AR sind vom Entwickler formuliert, keine Inhalte; bitte gegenlesen lassen.
