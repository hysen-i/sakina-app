# Sakina Audio-Bibliothek – Bestandsaufnahme und Vollständigkeitsbericht

Stand: 18.12.2026. Erhoben im Browser (die Werkbank hatte keinen direkten Zugang zu den Quellen).
Alle Zahlen stammen aus `audio-manifest.json` und `zahlen.json`, die `tools/build_manifest.py` aus `tools/quelldaten.py` erzeugt.

**Ergebnis in einem Satz:** Der Lernkurs ist nicht vollständig vertont. Es fehlen 441 Grundsilben (Tanwin, Sukun, Schadda, lange und ein Teil der kurzen Vokale). Für alle gibt es jetzt benannte Ersatzquellen (Abschnitt 2b), aber keine davon ist ohne Anfrage frei herunterladbar und vollständig. Alle Koran-Aufnahmen (Wörter, Ayat, Suren) sind abrufbar.

## 1. Bestandsaufnahme

### Sakina-App (hysen-i/sakina-app, Commit 5720a63)
- Modul `lernen` mit 6 Stufen (Buchstaben, Zeichen, Wörter verbinden, Wort für Wort, Aya für Aya, Fliessend lesen) und dem Kurs von quranlesenlernen.de.
- Audio heute: eigener Player mit Tempo 0,5–1,5, Wiederholen, Pause zwischen Wörtern, Abschnitten und Wort-Hervorhebung; Offline-Speicher auf dem Gerät.
- Pro Buchstabe 16 Kacheln (Name, 3 kurze Vokale, 3 Tanwin, 3 lange Vokale, 3 Sukun, 3 Schadda), Alif 7 Kacheln: zusammen 439 Kacheln. Tonquelle je Kachel: eigene Aufnahme → mitgelieferte Aufnahme → Silbe aus einer QLL-Silbenreihe → Ersatz durch ein Koranwort mit dieser Silbe.
- Im Repository liegen keine Audiodateien. Das Repository ist **öffentlich**.
- Ein Dokument «Lernkurs-Konzept V2.1» ist im Repository und in den Projektnotizen nicht zu finden. Die Bibliothek folgt deshalb der Stufen- und Kachelstruktur, die im Code umgesetzt ist.

### quranlesenlernen.de (Ferhat Fidan)
- 3 Kapitel, 23 Lektionen, **139 Aufnahmen** (8,5 MB). Alle 139 am 18.12.2026 abgerufen: HTTP 200, dekodierbar, Dauer 1,1–5,4 s, keine stumme Datei.
- Inhalt: 28 Buchstabennamen + Lam-Alif, Zeichen-Erklärungen, 11 Silbenreihen (je Fatha/Kasra/Damma), 12 Silben mit langem Vokal, 32 Leseübungen, Beispiele zu Hamza, Wasla, Alif Maqsura, Madd, kleinem Alif, Ta Marbuta, Sonnen-/Mondbuchstaben, Pause/Verbindung von Versen.
- 57 Dateien tragen das Datum Dezember 2026 und sind anders kodiert als die Aufnahmen von 2020. Herkunft und Sprecher bitte beim Anbieter bestätigen lassen (keine computererzeugten Stimmen im Kurs).
- 16 Aufnahmen zeigen ihren arabischen Inhalt nur im Bild; er ist im Manifest als «noch zu erfassen» markiert.

### nooraniqaida.online
- Die Webseite ist die Startseite einer Handy-App. Die **1'065 Aufnahmen** der 17 Lektionen sind laut Seite in die App eingebaut («licensed Noorani Qaida audio set»).
- Im Web abrufbar sind nur **20 Hörproben** (Lektion 1: 8 Buchstaben, Lektion 4: 8 Silben, Lektion 17: 4 Übungen). Alle 20 geprüft wie oben.
- Die AGB der Seite verbieten das Zerlegen der App und verlangen für jedes Herunterladen ausserhalb der App eine Erlaubnis. Die Aufnahmen aus der App wurden deshalb **nicht** herausgelöst. Weg: das Team direkt um die Dateien bitten (siehe `NUTZUNGSRECHTE.md`).

### Quran.com / Quran Foundation
- Wort-Audio: **77'429 Wörter** einzeln (`audio.qurancdn.com/wbw/SSS_VVV_WWW.mp3`), Stichprobe geprüft.
- Ayat: **6'236** einzeln, Husary Muallim (`everyayah.com/data/Husary_Muallim_128kbps/SSSVVV.mp3`, so von api.quran.com verlinkt).
- Suren: **114** einzeln, Husary Muallim mit Wort-Zeitmarken (`download.quranicaudio.com/qdc/khalil_al_husary/muallim/N.mp3`).

## 2. Vollständigkeitsbericht

| | Anzahl |
|---|---:|
| Benötigte eigene Aufnahmen Lernkurs (ohne geteilte) | 652 |
| davon vorhanden als ganze Datei | 159 |
| davon vorhanden als Ausschnitt (Silbe aus Silbenreihe, Tajwid-Abschnitt aus Rezitation) | 52 |
| **davon fehlend** | **441** |
| Geteilte Einträge (keine eigene Datei, z. B. Schreibformen → Buchstabenname) | 165 |
| Koran: Wörter + Ayat + Suren | 77'429 + 6'236 + 114 = 83'779, alle vorhanden |
| Heruntergeladen (in dieser Sitzung) | 0 – siehe Abschnitt 4 |
| Technisch geprüft | 159 (online abgerufen, dekodiert, nicht stumm) |
| Fachlich geprüft | 0 |

Lernkurs: 211 von 652 Aufnahmen haben eine Quelle (32 %). **Der Kurs ist nicht vollständig.** Fachlich geprüft ist noch keine Aufnahme.

### Nach Bereich (Lernkurs)

| Bereich | benötigt | vorhanden | Ausschnitt | fehlt | geteilt |
|---|---:|---:|---:|---:|---:|
| Buchstabennamen (QLL 28, Noorani 8 als zweite Stimme) | 36 | 36 | | | |
| Laut, isolierte/Anfangs-/Mittel-/Endform | | | | | 128 |
| Kurze Vokale (28 × 3) + 3 Zeichen + 11 Reihen | 98 | 22 | 31 | 45 | |
| Tanwin (27 × 3) + 3 Zeichen | 84 | 3 | | 81 | |
| Sukun (27 × 3) + 1 Zeichen | 82 | 1 | | 81 | |
| Schadda mit Vokal und mit Tanwin (27 × 6) + 1 Zeichen | 163 | 1 | | 162 | |
| Lange Vokale (28 × 3) | 84 | 12 | | 72 | 12 |
| Sonderzeichen (Hamza, Wasla, Alif Maqsura, Ta Marbuta, Lam-Alif, kleines Alif, Madd) | 39 | 39 | | | |
| Übungen und Wörter | 35 | 35 | | | |
| Tajwid (Regeln mit Koranbeispielen) | 31 | 10 | 21 | 0 | 25 |

Nicht als eigene Aufnahmen gezählt: Artikulationsorte und Eigenschaften der Buchstaben (Hörlisten aus den Sukun-Silben, sobald vorhanden), Vergleich kurz/lang und ähnliche Buchstaben (Hörlisten aus vorhandenen Einträgen).

### 2b. Ersatzquellen für die 441 fehlenden Silben (Recherche 18.12.2026)

| Rang | Quelle | Lizenz | Deckt ab | Weg |
|---|---|---|---|---|
| 1 | Qamar Apps, «Al Qaida Al Nooraniya» (17 Lektionen, Rezitation Mufti Mohammed Ghiyas Mohiuddin, von Gelehrten geprüft) | laut App-Beschreibung CC BY-SA 4.0 | kurze Vokale, Tanwin, lange Vokale, Sukun, Schadda (Lektionen der Qaida) | Dateien bei support@qamarapps.com anfragen; nur als iOS-App erhältlich |
| 2 | Noorani Qaida (nooraniqaida.online, 1'065 Aufnahmen) | Erlaubnis laut Nutzer, schriftlich einholen | dito | nooraniqaida.platform@gmail.com |
| 3 | Furqan Group, Rechteinhaber «Qaidah Nuraniah®» (offizielle App, CDs bei Darussalam) | kommerziell, Lizenz anfragen | dito, offizielle Fassung | App-Anbieter bzw. CDs; CDs haben ganze Lektionen, Schnitt nötig |
| 4 | Mendeley Data, «Hijaiyah Letter Pronunciation Audio Dataset» | CC BY 4.0 | nur kurze Vokale (28 × 3), Ordner «Data Benar» | frei; Sprecher ohne Qualifikationsangabe, nur nach fachlicher Prüfung |
| 5 | Lehrperson im Aufnahme-Modus der App | eigene Aufnahme | alles | Dateinamen aus der CSV |

Ob eine Qaida-Quelle wirklich jede der 441 Silben einzeln enthält (z. B. Sukun nach allen drei Vokalen, Schadda mit Tanwin), lässt sich erst mit den Dateien prüfen. In `fehlende-audios.csv` stehen pro Zeile die passenden Quellen in dieser Reihenfolge.

Nicht verwendet: Koranwörter als Ersatz für Silben, computererzeugte Stimmen, aus Apps herausgelöste Dateien, Datensätze ohne klare Lizenz.

### Vorgehen
1. Qamar Apps und Noorani-Team anschreiben (Entwürfe in `NUTZUNGSRECHTE.md`). Mit den Dateien einer der beiden Quellen ist der Grundkurs voraussichtlich vollständig.
2. Die erhaltenen Dateien nach den Namen in `fehlende-audios.csv` umbenennen und in der App unter «Eigene Audio-Bibliothek» importieren.
3. Was dann noch fehlt: Lehrperson im Aufnahme-Modus.
4. Alle 21 Tajwid-Beispiele, die 31 Silben-Ausschnitte und die neuen Dateien fachlich anhören und freigeben.

Keine künstlich erzeugten Stimmen, keine ganzen Wörter als Ersatz für Silben (die App zeigt den Koranwort-Ersatz nur als gekennzeichneten Behelf, bis die Silbe da ist).

## 3. Ordnerstruktur und Dateinamen

Die Bibliothek liegt **ausserhalb des Repositorys** im Ordner `sakina-audio/` (neben `sakina-app/`):

```
sakina-audio/
  audio/
    alphabet/names/         ba-name.mp3, ba-name-nq.mp3
    harakat/fatha|kasra|damma/   ba-fatha.mp3 …   harakat/reihen/ba-reihe.mp3
    tanwin/  sukun/  shadda/  madd/        ba-fathatan.mp3, ba-sukun-a.mp3, ba-shadda-fatha.mp3, ba-madd-a.mp3
    special-signs/<zeichen>/   exercises/   words/   tajwid/<regel>/
    words/001/surah-001-ayah-001-word-001.mp3
    ayat/001/surah-001-ayah-001.mp3
    surahs/surah-001.mp3
    quellen/husary-muallim/   (Surendateien für Tajwid-Abschnitte)
  audio-manifest.lokal.json      (Stand nach dem Download)
  audio-manifest-woerter.json    (77'429 Wörter mit Text und Position)
```

Buchstaben-IDs: alif ba ta tha jim hha(ح) kha dal dhal ra zay sin shin sad dad tta(ط) zza(ظ) ain ghain fa qaf kaf lam mim nun ha(ه) waw ya.
Geteilte Aufnahmen sind im Manifest mit `verfuegbarkeit: geteilt` und `geteilt_mit` dokumentiert.

## 4. Herunterladen

Automatisch (Node 18+, ffmpeg empfohlen), im Ordner `sakina-app`:

```
node modules/lernen/audio-bibliothek/tools/download-audio.mjs --paket grundkurs --schneiden
node modules/lernen/audio-bibliothek/tools/download-audio.mjs --paket woerter-kurs
node modules/lernen/audio-bibliothek/tools/download-audio.mjs --paket ayat        (mehrere GB)
node modules/lernen/audio-bibliothek/tools/download-audio.mjs --paket suren       (mehrere GB)
node modules/lernen/audio-bibliothek/tools/download-audio.mjs --paket woerter     (ca. 2 GB)
```

Das Skript lädt nur direkt abrufbare Dateien, überspringt vorhandene, prüft jede Datei (MP3-Kennung, Grösse, Dauer, Stille) und schreibt den Stand in `audio-manifest.lokal.json`. Mit `--schneiden` schneidet es die Silben aus den Silbenreihen und die Tajwid-Abschnitte über die Zeitmarken von Quran.com; diese bleiben «fachlich ungeprüft». Getestet am 18.12.2026 mit einem lokalen Testserver (159 Dateien, eine absichtlich defekte Datei wurde erkannt, 31 Silben geschnitten); gegen die echten Server konnte es hier nicht laufen.

Manuell (falls das Skript eine Datei nicht laden kann): `download-liste-manuell.csv` listet alle 159 Kursdateien mit Webseite, Lektion, Arabisch, URL, Dateiname, Zielordner und Status.
1. Seite in Chrome öffnen, F12, Reiter «Network», «Preserve log» an, Filter «Media».
2. Aufnahme abspielen, Eintrag anklicken, URL mit der Liste vergleichen.
3. URL in neuem Tab öffnen, mit Rechtsklick «Speichern unter» unter dem Dateinamen aus der Liste in den Zielordner speichern.
4. Am Ende `--paket grundkurs --nur-pruefen` laufen lassen: das trägt Status, Grösse und Dauer ein.

## 5. In der App

- Neu unter Lernen → Aufnahmen: **«Eigene Audio-Bibliothek»**. Dort die Audiodateien aus `sakina-audio/audio/…` auswählen (iPhone: in der Dateien-App mehrere markieren). Die App ordnet sie über `kacheln.json` (Dateiname → Kachel, 439 Einträge) zu und speichert sie nur auf dem Gerät, offline nutzbar. Eigene Aufnahmen werden nicht überschrieben.
- Tempo, Wiederholen, Alles abspielen und Offline gelten automatisch, weil die Dateien wie eigene Aufnahmen behandelt werden.
- Der Ganzseiten-Lesemodus (Stufe 6) ist unverändert.
