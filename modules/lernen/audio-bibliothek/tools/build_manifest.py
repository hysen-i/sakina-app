#!/usr/bin/env python3
"""Erzeugt audio-manifest.json, fehlende-audios.csv, download-liste-manuell.csv und zahlen.json
aus quelldaten.py. Aufruf: python3 tools/build_manifest.py  (im Ordner audio-bibliothek)."""
import csv, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from quelldaten import *

OUT = os.path.join(os.path.dirname(__file__), "..")
QLL_BASE = "https://quranlesenlernen.de/media/"
NQ_BASE = "https://www.nooraniqaida.online/audio/samples/"
WBW = "https://audio.qurancdn.com/wbw/"
AYAH = "https://everyayah.com/data/Husary_Muallim_128kbps/"
SURAH = "https://download.quranicaudio.com/qdc/khalil_al_husary/muallim/"

FREI_QLL = "Private, nicht kommerzielle Nutzung: Erlaubnis laut Nutzer (Ferhat Fidan); Impressum erlaubt Kopien nur zum privaten Gebrauch. Nicht öffentlich bereitstellen."
FREI_NQ = "Telefonische Erlaubnis laut Nutzer; AGB der Seite: Herunterladen ausserhalb der App nur mit Erlaubnis. Schriftliche Bestätigung einholen. Nicht öffentlich bereitstellen."
FREI_QC = "Quran.com / Quran Foundation, quranicaudio.com, everyayah.com: öffentlich abrufbar; Nutzungsbedingungen beachten, Quelle nennen, nicht weiterverbreiten."
FREI_FEHLT = "Erst nach Beschaffung festlegen."

SLUG = {c: s for c, s, q, k in LETTERS}
VOW = [("fatha", "\u064E", "a"), ("kasra", "\u0650", "i"), ("damma", "\u064F", "u")]
TAN = [("fathatan", "\u064B"), ("kasratan", "\u064D"), ("dammatan", "\u064C")]
MADD = {"fatha": "ا", "kasra": "ي", "damma": "و"}

M = []          # Manifest-Einträge
by_id = {}

def add(e):
    assert e["id"] not in by_id, e["id"]
    base = {"arabisch_herkunft": "regel", "sprecher": None, "format": "mp3", "bytes": None, "dauer_s": None,
            "quelle": None, "nutzungsfreigabe": FREI_FEHLT, "download_status": "nicht_heruntergeladen",
            "technischer_pruefstatus": "ungeprueft", "fachlicher_pruefstatus": "ungeprueft",
            "geteilt_mit": None, "ausschnitt": None, "hinweis": None}
    base.update(e)
    if base["verfuegbarkeit"] in ("fehlt",):
        base["download_status"] = "nicht_verfuegbar"
    if base["verfuegbarkeit"] == "geteilt":
        base["download_status"] = "entfaellt"
        base["format"] = None
    M.append(base); by_id[base["id"]] = base
    return base

def qsrc(f):
    b, d, p = QLL_MESS[f]
    return dict(quelle={"webseite": "quranlesenlernen.de", "url": QLL_BASE + f + ".mp3", "original_datei": f + ".mp3"},
                sprecher="quranlesenlernen.de (Ferhat Fidan), Sprecher nicht genannt", nutzungsfreigabe=FREI_QLL,
                bytes=b, dauer_s=d, technischer_pruefstatus="online_geprueft",
                hinweis=("Datei vom Dez. 2026 (andere Kodierung als die 2020er-Aufnahmen): Herkunft und Sprecher beim Anbieter bestätigen lassen."
                         if f.startswith("2026_12") else None))

def path(folder, fid):
    return f"audio/{folder}/{fid}.mp3"

# ---------- Stufe 1: Alphabet ----------
QLL_LETTER = {c: "2020_03_" + q for c, s, q, k in LETTERS}
NQ_BY_AR = {a: (f, b, d) for f, lz, a, t, b, d in NQ}
for c, s, q, conn in LETTERS:
    f = QLL_LETTER[c]
    add(dict(id=f"{s}-name", arabisch=c, kategorie="alphabet/names", element=f"Buchstabenname {s}", lernstufe=1,
             datei=f"{s}-name.mp3", pfad=path("alphabet/names", f"{s}-name"), verfuegbarkeit="vorhanden", **qsrc(f)))
    if c in NQ_BY_AR and NQ_BY_AR[c][0].startswith("01-"):
        nf, nb, nd = NQ_BY_AR[c]
        add(dict(id=f"{s}-name-nq", arabisch=c, kategorie="alphabet/names", element=f"Buchstabenname {s} (zweite Stimme, Noorani Qaida)",
                 lernstufe=1, datei=f"{s}-name-nq.mp3", pfad=path("alphabet/names", f"{s}-name-nq"), verfuegbarkeit="vorhanden",
                 quelle={"webseite": "nooraniqaida.online", "url": NQ_BASE + nf + ".mp3", "original_datei": nf + ".mp3"},
                 sprecher="Noorani-Qaida-Team (Hafiz, Name nicht genannt)", nutzungsfreigabe=FREI_NQ, bytes=nb, dauer_s=nd,
                 technischer_pruefstatus="online_geprueft", hinweis="Hörprobe der Webseite (Lektion 1)."))
    # Laut = Silbe mit Fatha (Qaida-Konvention), Formen = Buchstabenname
    add(dict(id=f"{s}-laut", arabisch=c + VOW[0][1] if s != "alif" else "أَ", kategorie="alphabet/sounds", element=f"Lautwert {s}",
             lernstufe=1, datei=None, pfad=None, verfuegbarkeit="geteilt", geteilt_mit=f"{s}-fatha",
             hinweis="Ein Konsonant ist allein nicht sprechbar; der Laut wird wie in der Qaida mit Fatha gehört."))
    forms = [("isolated", c)] + ([("initial", c + "\u0640"), ("medial", "\u0640" + c + "\u0640")] if conn else []) + [("final", "\u0640" + c)]
    for fn, txt in forms:
        add(dict(id=f"{s}-{fn}", arabisch=txt, kategorie=f"alphabet/{fn}", element=f"Form {fn} von {s}", lernstufe=1,
                 datei=None, pfad=None, verfuegbarkeit="geteilt", geteilt_mit=f"{s}-name",
                 hinweis=None if conn or fn in ("isolated", "final") else None))
# nicht verbindende Buchstaben: am Wortanfang = isolierte Form, in der Mitte = Endform (keine eigenen Einträge)

# ---------- Silbenreihen QLL (ganze Datei) + daraus geschnittene Silben ----------
rest = [l.split("|") for l in QLL_REST.strip().splitlines()]
for f, kl, folder, fid, ar, herk, bez in rest:
    stufe = {"1": 1, "2": 2, "3": 3}[kl[0]]
    if folder.startswith("harakat/reihen") or folder.startswith("harakat/") or folder in ("words",):
        stufe = 1 if folder.startswith("harakat") else 2
    if folder in ("exercises",):
        stufe = 3
    if folder.startswith("tajwid"):
        stufe = 3
    add(dict(id=fid, arabisch=ar or None, arabisch_herkunft={"bild": "aus Kursbild abgelesen", "text": "aus Kurstext abgeleitet",
             "offen": "noch zu erfassen (nur im Bild)"}[herk], kategorie=folder, element=bez, lernstufe=stufe,
             datei=fid + ".mp3", pfad=path(folder, fid), verfuegbarkeit="vorhanden", lektion=f"QLL Kapitel {kl[0]}, Lektion {kl[2:]}",
             **qsrc(f)))

# Noorani-Hörproben aus Lektion 17 (Schlussübungen mit Koranwörtern)
for nf, lz, ar, tr, nb, nd in NQ:
    if lz == "17":
        fid = f"nq-uebung-{nf}"
        add(dict(id=fid, arabisch=ar, arabisch_herkunft="Webseite nooraniqaida.online", kategorie="exercises",
                 element="Noorani Qaida Lektion 17 (Schlussübung)", lernstufe=3, datei=fid + ".mp3", pfad=path("exercises", fid),
                 verfuegbarkeit="vorhanden", lektion="Noorani Qaida Lektion 17",
                 quelle={"webseite": "nooraniqaida.online", "url": NQ_BASE + nf + ".mp3", "original_datei": nf + ".mp3"},
                 sprecher="Noorani-Qaida-Team (Hafiz)", nutzungsfreigabe=FREI_NQ, bytes=nb, dauer_s=nd,
                 technischer_pruefstatus="online_geprueft",
                 hinweis="Dauer passt nicht sicher zum gezeigten Text (evtl. ganze Zeile/Aya): fachlich prüfen." if nd > 6 else None))

# ---------- Kurze Vokale, Tanwin, Sukun, Schadda, Madd: Raster 28 Buchstaben ----------
for c, s, q, conn in LETTERS:
    alif = s == "alif"
    for i, (vn, vm, vl) in enumerate(VOW):
        txt = ["أ", "إ", "أ"][i] + vm if alif else c + vm
        e = dict(id=f"{s}-{vn}", arabisch=txt, kategorie=f"harakat/{vn}", element=f"{s} mit {vn}", lernstufe=1,
                 datei=f"{s}-{vn}.mp3", pfad=path(f"harakat/{vn}", f"{s}-{vn}"), verfuegbarkeit="fehlt",
                 quelle={"webseite": "Noorani Qaida (App, Lektion 4)", "url": None, "original_datei": None})
        reihe = next((k for k, v in REIHEN.items() if v == c), None)
        if reihe:
            e.update(verfuegbarkeit="vorhanden_ausschnitt", datei=None, pfad=None,
                     ausschnitt={"quelle_id": reihe, "silbe": i + 1, "von": 3, "methode": "Stille-Erkennung in der App (findSegments)"},
                     quelle=by_id[reihe]["quelle"], nutzungsfreigabe=FREI_QLL, sprecher=by_id[reihe]["sprecher"],
                     hinweis="Abschnitt aus der Silbenreihe; Schnittstellen fachlich prüfen.")
        nq = NQ_BY_AR.get(txt)
        if nq and nq[0].startswith("04-"):
            nf, nb, nd = nq
            e.update(verfuegbarkeit="vorhanden", datei=f"{s}-{vn}.mp3", pfad=path(f"harakat/{vn}", f"{s}-{vn}"), ausschnitt=None,
                     quelle={"webseite": "nooraniqaida.online", "url": NQ_BASE + nf + ".mp3", "original_datei": nf + ".mp3"},
                     sprecher="Noorani-Qaida-Team (Hafiz)", nutzungsfreigabe=FREI_NQ, bytes=nb, dauer_s=nd,
                     technischer_pruefstatus="online_geprueft", hinweis="Hörprobe der Webseite (Lektion 4).")
        add(e)
    if alif:
        for i, (vn, vm, vl) in enumerate(VOW):
            txt = ["آ", "إِي", "أُو"][i]
            add(dict(id=f"alif-madd-{vl}", arabisch=txt, kategorie="madd", element=f"Alif/Hamza lang {vl}", lernstufe=2,
                     datei=f"alif-madd-{vl}.mp3", pfad=path("madd", f"alif-madd-{vl}"), verfuegbarkeit="fehlt",
                     quelle={"webseite": "Noorani Qaida (App, Lektion 6)", "url": None, "original_datei": None}))
        continue
    for i, (tn, tm) in enumerate(TAN):
        txt = c + tm + ("ا" if i == 0 and c not in "ة" else "")
        add(dict(id=f"{s}-{tn}", arabisch=txt, kategorie="tanwin", element=f"{s} mit {tn}", lernstufe=2,
                 datei=f"{s}-{tn}.mp3", pfad=path("tanwin", f"{s}-{tn}"), verfuegbarkeit="fehlt",
                 quelle={"webseite": "Noorani Qaida (App, Lektion 5)", "url": None, "original_datei": None}))
    for i, (vn, vm, vl) in enumerate(VOW):
        txt = ["أ", "إ", "أ"][i] + vm + c + "\u0652"
        add(dict(id=f"{s}-sukun-{vl}", arabisch=txt, kategorie="sukun", element=f"{s} mit Sukun nach {vn}", lernstufe=2,
                 datei=f"{s}-sukun-{vl}.mp3", pfad=path("sukun", f"{s}-sukun-{vl}"), verfuegbarkeit="fehlt",
                 quelle={"webseite": "Noorani Qaida (App, Lektion 8)", "url": None, "original_datei": None}))
    for i, (vn, vm, vl) in enumerate(VOW):
        txt = "أَ" + c + "\u0651" + vm
        add(dict(id=f"{s}-shadda-{vn}", arabisch=txt, kategorie="shadda", element=f"{s} mit Schadda und {vn}", lernstufe=2,
                 datei=f"{s}-shadda-{vn}.mp3", pfad=path("shadda", f"{s}-shadda-{vn}"), verfuegbarkeit="fehlt",
                 quelle={"webseite": "Noorani Qaida (App, Lektion 10)", "url": None, "original_datei": None}))
    for i, (tn, tm) in enumerate(TAN):
        txt = "أَ" + c + "\u0651" + tm + ("ا" if i == 0 else "")
        add(dict(id=f"{s}-shadda-{tn}", arabisch=txt, kategorie="shadda", element=f"{s} mit Schadda und {tn}", lernstufe=2,
                 datei=f"{s}-shadda-{tn}.mp3", pfad=path("shadda", f"{s}-shadda-{tn}"), verfuegbarkeit="fehlt",
                 quelle={"webseite": "Noorani Qaida (App, Lektion 11)", "url": None, "original_datei": None}))
    for i, (vn, vm, vl) in enumerate(VOW):
        mid = f"{s}-madd-{vl}"
        txt = c + vm + MADD[vn]
        qid = {"a": f"{s}-madd-alif", "i": f"{s}-madd-ya", "u": f"{s}-madd-waw"}[vl]
        if qid in by_id:   # QLL hat genau diese Silbe als eigene Datei
            add(dict(id=mid, arabisch=txt, kategorie="madd", element=f"{s} lang {vl}", lernstufe=2, datei=None, pfad=None,
                     verfuegbarkeit="geteilt", geteilt_mit=qid))
        else:
            add(dict(id=mid, arabisch=txt, kategorie="madd", element=f"{s} lang {vl}", lernstufe=2,
                     datei=f"{mid}.mp3", pfad=path("madd", mid), verfuegbarkeit="fehlt",
                     quelle={"webseite": "Noorani Qaida (App, Lektion 6)", "url": None, "original_datei": None}))

# Lam-Alif-Name ist da (QLL); weitere Sonderzeichen-Beispiele aus QLL sind oben aufgenommen.
# Hamza/Wasla/Alif Maqsura/Ta Marbuta/kleines Alif/Madd: je ein Zeichen + Beispiele vorhanden (QLL Kapitel 3).

# ---------- Tajwid-Hörbeispiele (Koran) ----------
REGELN_OHNE_EIGENE_DATEI = [
    ("makharij", "Artikulationsorte: Hörliste der Sukun-Silben nach Ort (Kehle, Zunge, Lippen, Nase, Mundhöhle)"),
    ("sifat", "Eigenschaften (Hams, Jahr, Isti'la, Istifal usw.): Hörliste der Sukun-Silben nach Eigenschaft"),
]
for rid, bez in REGELN_OHNE_EIGENE_DATEI:
    add(dict(id=f"tajwid-{rid}", arabisch=None, kategorie=f"tajwid/{rid}", element=bez, lernstufe=3, datei=None, pfad=None,
             verfuegbarkeit="geteilt", geteilt_mit="sukun/*",
             hinweis="Keine eigene Aufnahme: Wiedergabeliste aus den Sukun-Silben (sobald diese vorhanden sind). Einteilung fachlich festlegen."))
n = {}
for rid, bez, typ, loc, ar in TAJWID:
    n[rid] = n.get(rid, 0) + 1
    fid = f"tajwid-{rid}-{n[rid]:02d}"
    if not loc:
        add(dict(id=fid, arabisch=None, kategorie=f"tajwid/{rid}", element=bez, lernstufe=3, datei=f"{fid}.mp3",
                 pfad=path(f"tajwid/{rid}", fid), verfuegbarkeit="fehlt", hinweis="Beispielstelle im Koran fachlich bestimmen.",
                 quelle={"webseite": "Quran.com (Husary Muallim)", "url": None, "original_datei": None}))
        continue
    if typ == "w":
        s_, a_, w_ = map(int, loc.split(":"))
        q = {"webseite": "Quran.com (Wort-Audio)", "url": f"{WBW}{s_:03d}_{a_:03d}_{w_:03d}.mp3", "original_datei": f"{s_:03d}_{a_:03d}_{w_:03d}.mp3"}
        add(dict(id=fid, arabisch=ar, arabisch_herkunft="api.quran.com (Uthmani)", kategorie=f"tajwid/{rid}", element=bez, lernstufe=3,
                 datei=None, pfad=None, verfuegbarkeit="geteilt", geteilt_mit=f"surah-{s_:03d}-ayah-{a_:03d}-word-{w_:03d}",
                 quelle=q, nutzungsfreigabe=FREI_QC, sprecher="Quran.com Wort-für-Wort-Audio",
                 hinweis="Wort einzeln gesprochen (mit Pause am Ende). Beispiel fachlich bestätigen lassen."))
    else:
        s_, a_ = map(int, loc.split(":")[:2])
        rng = loc.split(":")[2] if typ == "s" else None
        q = {"webseite": "Quran.com (Husary Muallim, Surendatei mit Wort-Zeitmarken)", "url": f"{SURAH}{s_}.mp3",
             "original_datei": f"{s_}.mp3", "zeitmarken": f"https://api.quran.com/api/v4/chapter_recitations/12/{s_}?segments=true"}
        add(dict(id=fid, arabisch=ar, arabisch_herkunft="api.quran.com (Uthmani)", kategorie=f"tajwid/{rid}", element=bez, lernstufe=3,
                 datei=None, pfad=None, verfuegbarkeit="vorhanden_ausschnitt",
                 ausschnitt={"sure": s_, "aya": a_, "woerter": rng, "methode": "Wort-Zeitmarken von Quran.com (wie Stufe 6 der App)"}
                 if typ == "s" else {"sure": s_, "aya": a_, "woerter": "ganze Aya", "methode": "Aya-Datei"},
                 geteilt_mit=f"surah-{s_:03d}-ayah-{a_:03d}" if typ == "a" else None,
                 quelle=q, nutzungsfreigabe=FREI_QC, sprecher="Mahmoud Khalil al-Husary (Muallim)",
                 hinweis="Echte Rezitation, Ausschnitt über Zeitmarken; Schnittstellen und Beispiel fachlich prüfen."))

# ---------- Koran: Suren und Ayat (Wörter erzeugt tools/download-audio.mjs aus der API) ----------
for s_, vc in enumerate(VERSES, 1):
    add(dict(id=f"surah-{s_:03d}", arabisch=None, arabisch_herkunft="api.quran.com", kategorie="surahs", element=f"Sure {s_}", lernstufe=6,
             datei=f"surah-{s_:03d}.mp3", pfad=path("surahs", f"surah-{s_:03d}"), verfuegbarkeit="vorhanden",
             quelle={"webseite": "Quran.com / quranicaudio.com", "url": f"{SURAH}{s_}.mp3", "original_datei": f"{s_}.mp3"},
             sprecher="Mahmoud Khalil al-Husary (Muallim)", nutzungsfreigabe=FREI_QC, paket="suren"))
    for a_ in range(1, vc + 1):
        add(dict(id=f"surah-{s_:03d}-ayah-{a_:03d}", arabisch=None, arabisch_herkunft="api.quran.com (wird beim Download eingetragen)",
                 kategorie="ayat", element=f"{s_}:{a_}", lernstufe=5, datei=f"surah-{s_:03d}-ayah-{a_:03d}.mp3",
                 pfad=f"audio/ayat/{s_:03d}/surah-{s_:03d}-ayah-{a_:03d}.mp3", verfuegbarkeit="vorhanden",
                 quelle={"webseite": "everyayah.com (über Quran.com verlinkt)", "url": f"{AYAH}{s_:03d}{a_:03d}.mp3",
                         "original_datei": f"{s_:03d}{a_:03d}.mp3"},
                 sprecher="Mahmoud Khalil al-Husary (Muallim)", nutzungsfreigabe=FREI_QC, paket="ayat"))

# Zuordnung Dateiname → Kachel der App (Buchstabe für Buchstabe). Nur Metadaten, keine Audiodaten.
import unicodedata
TILE_KATS = ("harakat/fatha", "harakat/kasra", "harakat/damma", "tanwin", "sukun", "shadda", "madd")
kacheln = {}
for c, s_, q_, k_ in LETTERS:
    kacheln[f"{s_}-name.mp3"] = AR_NAME[c]
for e in M:
    if e["kategorie"] in TILE_KATS and e["arabisch"] and not e["id"].startswith(("zeichen-",)) and "-shadda-" not in e["id"] or (
            e["kategorie"] == "shadda" and e["id"].split("-shadda-")[-1] in ("fatha", "kasra", "damma")):
        if e["verfuegbarkeit"] == "geteilt":
            continue
        name = (e["datei"] or f"{e['id']}.mp3")
        kacheln[name] = unicodedata.normalize("NFC", e["arabisch"])
        e["app_kachel"] = kacheln[name]
for e in M:
    if e["id"].endswith("-name") and e["kategorie"] == "alphabet/names":
        e["app_kachel"] = AR_NAME[e["arabisch"]]
json.dump(dict(sorted(kacheln.items())), open(os.path.join(OUT, "kacheln.json"), "w"), ensure_ascii=False, indent=0)

for e in M:
    e.setdefault("paket", {1: "grundkurs", 2: "grundkurs", 3: "grundkurs"}.get(e["lernstufe"], "grundkurs"))
    e.setdefault("lektion", None)

manifest = {
    "version": 1, "erstellt": ERHOBEN, "app": "Sakina, Modul lernen",
    "hinweise": [
        "Status-Werte: verfuegbarkeit = vorhanden | vorhanden_ausschnitt | geteilt | fehlt; download_status = nicht_heruntergeladen | heruntergeladen | entfaellt | nicht_verfuegbar; technischer_pruefstatus = ungeprueft | online_geprueft | lokal_geprueft | fehlerhaft; fachlicher_pruefstatus = ungeprueft | geprueft | abgelehnt.",
        "online_geprueft = Datei am 18.12.2026 im Browser abgerufen (HTTP 200), dekodiert, Dauer gemessen, nicht stumm. Kein Ersatz für die fachliche Prüfung.",
        "geteilt = keine eigene Datei; spielt die Aufnahme aus geteilt_mit (z. B. alle Schreibformen eines Buchstabens = Buchstabenname).",
        "Quran-Wörter (77'429) stehen nicht einzeln in dieser Datei: tools/download-audio.mjs --paket woerter erzeugt audio-manifest-woerter.json mit Text und Position aus api.quran.com.",
        "Audiodateien gehören NICHT ins öffentliche GitHub-Repository (siehe NUTZUNGSRECHTE.md und .gitignore).",
    ],
    "ersatzquellen": ALTERNATIVEN,
    "pakete": {
        "grundkurs": "Stufen 1–3: Buchstaben, Zeichen, Übungen, Tajwid (Kursaufnahmen, wenige MB)",
        "woerter-kurs": "Quran-Wörter der Kurs-Suren 1 und 78–114 (Wort-Audio)",
        "woerter": "alle 77'429 Quran-Wörter (Wort-Audio, etwa 2 GB)",
        "ayat": "alle 6'236 Ayat einzeln, Husary Muallim (mehrere GB)",
        "suren": "alle 114 Suren, Husary Muallim (mehrere GB) = vollständige Rezitation",
    },
    "eintraege": M,
}
json.dump(manifest, open(os.path.join(OUT, "audio-manifest.json"), "w"), ensure_ascii=False, indent=1)

# ---------- Listen ----------
def zeile(e):
    q = e.get("quelle") or {}
    return [e["id"], e["kategorie"], e["arabisch"] or "", e["element"], e["lernstufe"], e.get("lektion") or "",
            q.get("webseite") or "", q.get("url") or "", e["datei"] or "", os.path.dirname(e["pfad"]) if e["pfad"] else "",
            e["verfuegbarkeit"], e["download_status"], e["technischer_pruefstatus"], e["fachlicher_pruefstatus"], e["hinweis"] or ""]
KOPF = ["id", "kategorie", "arabisch", "bezeichnung", "lernstufe", "lektion", "webseite", "audio_url", "dateiname", "zielordner",
        "verfuegbarkeit", "downloadstatus", "technisch", "fachlich", "hinweis"]

for e in M:
    if e["verfuegbarkeit"] == "fehlt":
        k = e["kategorie"].split("/")[0]
        e["alternative_quellen"] = [a["id"] for a in ALTERNATIVEN if k in a["deckt"]]
with open(os.path.join(OUT, "fehlende-audios.csv"), "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f, delimiter=";"); w.writerow(KOPF + ["quelle_1", "quelle_2", "quelle_3", "quelle_4", "quelle_5"])
    for e in M:
        if e["verfuegbarkeit"] == "fehlt":
            alts = [f"{a['name']} – {a['weg']}" for a in ALTERNATIVEN if a["id"] in e["alternative_quellen"]]
            w.writerow(zeile(e) + (alts + [""] * 5)[:5])

with open(os.path.join(OUT, "download-liste-manuell.csv"), "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f, delimiter=";"); w.writerow(KOPF)
    for e in M:
        q = e.get("quelle") or {}
        if e["verfuegbarkeit"] == "vorhanden" and q.get("webseite") in ("quranlesenlernen.de", "nooraniqaida.online"):
            w.writerow(zeile(e))

with open(os.path.join(OUT, "inventar.csv"), "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f, delimiter=";"); w.writerow(KOPF)
    for e in M:
        if e["kategorie"] != "ayat":
            w.writerow(zeile(e))

# ---------- Zahlen ----------
from collections import Counter, defaultdict
z = defaultdict(Counter)
for e in M:
    z[e["kategorie"].split("/")[0] if not e["kategorie"].startswith("alphabet") else e["kategorie"]][e["verfuegbarkeit"]] += 1
tot = Counter(e["verfuegbarkeit"] for e in M)
dl = sum(1 for e in M if e["download_status"] == "heruntergeladen")
tech = sum(1 for e in M if e["technischer_pruefstatus"] in ("online_geprueft", "lokal_geprueft"))
fach = sum(1 for e in M if e["fachlicher_pruefstatus"] == "geprueft")
eigene = [e for e in M if e["verfuegbarkeit"] != "geteilt"]
json.dump({"kategorien": {k: dict(v) for k, v in sorted(z.items())}, "total": dict(tot), "eintraege": len(M),
           "eigene_dateien_benoetigt": len(eigene), "heruntergeladen": dl, "technisch_geprueft": tech, "fachlich_geprueft": fach,
           "quran_woerter_zusaetzlich": WORDS_TOTAL, "qll_dateien": len(QLL_MESS), "nq_proben": len(NQ),
           "qll_bytes": sum(v[0] for v in QLL_MESS.values())},
          open(os.path.join(OUT, "zahlen.json"), "w"), ensure_ascii=False, indent=1)
print(json.dumps({"eintraege": len(M), "total": dict(tot)}, ensure_ascii=False))
