# Quelldaten der Bestandsaufnahme vom 18.12.2026 (im Browser erhoben, siehe BERICHT.md).
# QLL = quranlesenlernen.de (Ferhat Fidan), NQ = nooraniqaida.online, QC = Quran.com / Quran Foundation.

ERHOBEN = "2026-12-18"

# 28 Buchstaben: Zeichen, stabile ID, Dateiname bei QLL, verbindet nach links?
LETTERS = [
    ("ا", "alif", "alif", False), ("ب", "ba", "ba", True), ("ت", "ta", "ta", True), ("ث", "tha", "thaa", True),
    ("ج", "jim", "jim", True), ("ح", "hha", "ha", True), ("خ", "kha", "kha", True), ("د", "dal", "dal", False),
    ("ذ", "dhal", "dhal", False), ("ر", "ra", "ra", False), ("ز", "zay", "za", False), ("س", "sin", "sin", True),
    ("ش", "shin", "shin", True), ("ص", "sad", "sad", True), ("ض", "dad", "dad", True), ("ط", "tta", "taa", True),
    ("ظ", "zza", "dhaa", True), ("ع", "ain", "ayin", True), ("غ", "ghain", "ghayin", True), ("ف", "fa", "fa", True),
    ("ق", "qaf", "qaf", True), ("ك", "kaf", "kaf", True), ("ل", "lam", "lam", True), ("م", "mim", "mim", True),
    ("ن", "nun", "nun", True), ("ه", "ha", "he", True), ("و", "waw", "waw", False), ("ي", "ya", "ya", True),
]

# Gemessen im Browser: HTTP-Status 200 bei allen 139 Dateien; [Bytes, Dauer s, Spitzenpegel 0..1]
QLL_MESS = {
"2020_03_waw":[59602,1.43,0.32],"2020_03_ta":[53332,1.28,0.281],"2020_03_lam":[59622,1.42,0.29],"2020_03_fa":[57512,1.37,0.338],
"2020_03_he":[55422,1.33,0.283],"2020_03_ba":[50198,1.2,0.219],"2020_03_ghayin":[58557,1.4,0.318],"2020_03_ayin":[62737,1.51,0.456],
"2020_04_fatha":[57512,1.37,0.379],"2020_03_ha":[53332,1.28,0.371],"2020_04_damma":[55422,1.33,0.435],"2020_03_ra":[55422,1.31,0.357],
"2020_03_dal":[52288,1.23,0.243],"2020_04_in":[90949,2.22,0.267],"2020_03_dhaa":[52288,1.25,0.326],"2020_03_qaf":[53332,1.27,0.355],
"2020_04_k2-a10":[57512,1.38,0.31],"2020_04_k3-sonnenbuchstabe":[99372,2.42,0.402],"2020_03_mim":[61692,1.48,0.274],
"2020_04_k2-a1-1":[136924,3.36,0.579],"2020_04_an":[125430,3.08,0.217],"2020_03_kaf":[55422,1.33,0.26],"2020_03_alif":[52288,1.24,0.33],
"2020_04_sukun":[70051,1.69,0.252],"2026_12_k2l1b":[32958,1.59,0.356],"2020_04_kasra":[64826,1.56,0.221],"2020_04_k2-a9":[132745,3.26,0.472],
"2026_12_k2l4r14":[34003,1.64,0.37],"2026_12_k2l3b":[30346,1.46,0.318],"2020_04_k2-a3":[131700,3.22,0.378],"2026_12_k3l3b":[38705,1.87,0.349],
"2020_03_nun":[63781,1.53,0.287],"2026_12_k2l2c":[37137,1.8,0.359],"2020_03_taa":[48108,1.13,0.316],"2020_04_k2-a23":[70051,1.69,0.446],
"2020_04_k2-a20":[65871,1.57,0.487],"2026_12_k3l4c":[32435,1.56,0.382],"2020_04_madd":[59602,1.42,0.259],"2020_03_dhal":[58557,1.4,0.346],
"2020_04_k2-a7":[129610,3.17,0.586],"2020_03_sad":[62737,1.49,0.332],"2020_04_k3-t4":[64826,1.56,0.442],"2020_04_k2-a5":[131700,3.23,0.603],
"2026_12_k3l7c":[82591,4.07,0.541],"2026_12_k3l7a":[87815,4.33,0.433],"2026_12_k2l4r06":[32435,1.56,0.407],"2020_03_lamalif":[74230,1.78,0.28],
"2026_12_k2l4r02":[40795,1.98,0.32],"2026_12_k3l5a":[35048,1.69,0.3],"2026_12_k3l3c":[40795,1.98,0.345],"2026_12_k2l2r01":[32958,1.59,0.326],
"2026_12_k2l2r06":[32958,1.59,0.616],"2020_04_k3-t12":[58557,1.39,0.453],"2026_12_k3l1c":[38705,1.87,0.259],"2026_12_k2l1c":[32435,1.56,0.284],
"2020_04_un":[91994,2.24,0.338],"2020_04_musa":[75275,1.81,0.305],"2020_03_kha":[55422,1.33,0.343],"2020_04_k2-a21":[70051,1.69,0.759],
"2026_12_k2l4r05":[34003,1.64,0.372],"2026_12_k2l4r01":[37137,1.8,0.518],"2026_12_k2l4r09":[32958,1.59,0.4],"2020_04_k2-a2":[125430,3.06,0.481],
"2020_03_thaa":[58557,1.39,0.43],"2026_12_k3l4b":[32435,1.56,0.357],"2020_03_ya":[57532,1.37,0.226],"2020_04_k3-t18":[70051,1.69,0.446],
"2020_04_shadda":[62737,1.51,0.317],"2020_04_k2-a6":[143194,3.5,0.497],"2026_12_k2l4r08":[34003,1.64,0.351],"2020_04_k3-t5":[64826,1.57,0.44],
"2020_04_k3-wasla":[55422,1.31,0.192],"2026_12_k2l2r02":[35048,1.69,0.3],"2026_12_k2l2r04":[36093,1.74,0.407],"2020_04_k3-mondbuchstabe":[89968,2.19,0.291],
"2026_12_k3l6b":[37137,1.8,0.432],"2020_04_k3-t20":[189169,4.67,0.417],"2026_12_k2l4r15":[34003,1.64,0.622],"2020_03_shin":[61692,1.46,0.217],
"2020_03_dad":[53332,1.28,0.321],"2026_12_k2l1a":[31391,1.51,0.298],"2026_12_k2l4c":[36093,1.74,0.351],"2020_04_k3-t11":[61692,1.48,0.361],
"2026_12_k3l2b":[32958,1.59,0.221],"2020_04_k3-t7":[64826,1.56,0.383],"2026_12_k2l4r03":[37660,1.82,0.29],"2020_04_k3-t3":[53332,1.28,0.558],
"2026_12_k2l4r10":[32435,1.56,0.533],"2026_12_k2l2a":[42362,2.06,0.364],"2026_12_k2l2r07":[35048,1.69,0.421],"2020_04_hamza":[59602,1.42,0.438],
"2020_03_za":[58557,1.39,0.304],"2026_12_k2l4r07":[34003,1.64,0.337],"2026_12_k3l2a":[32435,1.56,0.339],"2020_03_jim":[59602,1.42,0.366],
"2026_12_k2l2r08":[31391,1.51,0.557],"2020_04_k3-t2":[57512,1.37,0.367],"2020_04_k3-t6":[64826,1.54,0.65],"2026_12_k2l2b":[38705,1.87,0.453],
"2026_12_k2l4b":[34003,1.64,0.311],"2020_04_k3-t16":[95128,2.3,0.456],"2026_12_k3l6a":[32435,1.56,0.355],"2020_04_alifmaqsura":[91994,2.24,0.271],
"2026_12_k2l4r12":[32958,1.59,0.271],"2020_04_k2-a25":[66916,1.6,0.444],"2026_12_k3l2c":[32435,1.56,0.301],"2026_12_k3l5c":[32958,1.59,0.449],
"2020_04_k2-a8":[134835,3.31,0.513],"2020_04_k3-t15":[85724,2.09,0.437],"2020_04_k2-a27":[69006,1.65,0.401],"2020_03_sin":[63781,1.52,0.165],
"2026_12_k3l6c":[32958,1.59,0.332],"2020_04_k3-basmala":[126475,3.1,0.11],"2026_12_k3l5b":[35048,1.69,0.36],"2026_12_k3l4a":[34003,1.64,0.339],
"2026_12_k2l4r13":[34003,1.64,0.408],"2026_12_k2l3a":[29301,1.4,0.243],"2026_12_k3l4madd_e":[94607,4.67,0.417],"2026_12_k2l4r04":[35048,1.69,0.303],
"2026_12_k2l2r05":[35048,1.69,0.405],"2020_04_k2-a24":[74230,1.79,0.316],"2020_04_k2-a26":[61692,1.47,0.45],"2020_04_k3-t10":[56467,1.34,0.531],
"2026_12_k2l3c":[30346,1.46,0.435],"2026_12_k3l1a":[37137,1.8,0.34],"2020_04_k2-a4":[135879,3.34,0.461],"2026_12_k2l4r11":[37137,1.8,0.328],
"2020_04_k2-a19":[66916,1.6,0.479],"2020_04_k3-t1":[55422,1.31,0.473],"2026_12_k3l1b":[39750,1.93,0.33],"2026_12_k2l2r03":[30346,1.46,0.352],
"2020_04_k3-t8":[67961,1.62,0.347],"2020_04_k2-a22":[63781,1.54,0.425],"2026_12_k3l3a":[42362,2.06,0.436],"2020_04_k3-t17":[63781,1.52,0.442],
"2020_04_k3-t9":[63781,1.53,0.339],"2020_04_k3-t19":[217381,5.37,0.45],"2026_12_k3l7b":[90950,4.49,0.591],"2026_12_k2l4a":[37137,1.8,0.434],
}

# Übrige QLL-Aufnahmen (nicht Buchstabennamen): Datei | Kapitel.Lektion | Ordner | ID | Arabisch | Herkunft des Arabisch | Bezeichnung
# Herkunft: bild = aus dem Kursbild abgelesen, text = aus dem Kurstext abgeleitet, offen = noch zu erfassen
QLL_REST = """
2020_03_lamalif|1.8|special-signs|lam-alif|لا|bild|Lâmalif (Buchstabenverbindung Lam + Alif)
2020_04_fatha|2.1|harakat/fatha|zeichen-fatha|ـَ|bild|Erklärung Fatha (Zeichen über «Buchstabe»)
2020_04_kasra|2.1|harakat/kasra|zeichen-kasra|ـِ|bild|Erklärung Kasra
2020_04_damma|2.1|harakat/damma|zeichen-damma|ـُ|bild|Erklärung Damma
2020_04_sukun|2.1|sukun|zeichen-sukun|ـْ|bild|Erklärung Sukun
2020_04_shadda|2.1|shadda|zeichen-shadda|ـّ|bild|Erklärung Schadda
2020_04_an|2.1|tanwin|zeichen-fathatan|ـً|bild|Erklärung Tanwin «an»
2020_04_in|2.1|tanwin|zeichen-kasratan|ـٍ|bild|Erklärung Tanwin «in»
2020_04_un|2.1|tanwin|zeichen-dammatan|ـٌ|bild|Erklärung Tanwin «un»
2026_12_k2l1a|2.1|words|qll-man|مَنْ|text|Beispiel Sukun «man» (wer)
2026_12_k2l1b|2.1|words|qll-rabbu|رَبُّ|text|Beispiel Schadda «rabbu» (Herr)
2026_12_k2l1c|2.1|words|qll-qalamun|قَلَمٌ|text|Beispiel Tanwin «qalamun» (Stift)
2020_04_k2-a1-1|2.2|harakat/reihen|ba-reihe|بَ بِ بُ|bild|Silbenreihe Ba mit Fatha, Kasra, Damma
2020_04_k2-a2|2.2|harakat/reihen|ta-reihe|تَ تِ تُ|bild|Silbenreihe Ta
2020_04_k2-a3|2.2|harakat/reihen|waw-reihe|وَ وِ وُ|bild|Silbenreihe Waw
2020_04_k2-a4|2.2|harakat/reihen|ra-reihe|رَ رِ رُ|bild|Silbenreihe Ra
2020_04_k2-a5|2.2|harakat/reihen|ain-reihe|عَ عِ عُ|bild|Silbenreihe Ain
2020_04_k2-a6|2.2|harakat/reihen|zza-reihe|ظَ ظِ ظُ|bild|Silbenreihe Zza
2020_04_k2-a7|2.2|harakat/reihen|qaf-reihe|قَ قِ قُ|bild|Silbenreihe Qaf
2020_04_k2-a8|2.2|harakat/reihen|sad-reihe|صَ صِ صُ|bild|Silbenreihe Sad
2020_04_k2-a9|2.2|harakat/reihen|nun-reihe|نَ نِ نُ|bild|Silbenreihe Nun
2026_12_k2l2a|2.2|harakat/reihen|mim-reihe|مَ مِ مُ|bild|Silbenreihe Mim
2026_12_k2l2b|2.2|harakat/reihen|hha-reihe|حَ حِ حُ|bild|Silbenreihe Hha
2020_04_k2-a10|2.2|exercises|qll-k2l2-alfi|اَلْفِ|bild|Leseübung
2026_12_k2l2r01|2.2|exercises|qll-k2l2-r01|حَجَّ|bild|Leseübung
2026_12_k2l2r02|2.2|exercises|qll-k2l2-r02|حِلُّ|bild|Leseübung
2026_12_k2l2r03|2.2|exercises|qll-k2l2-r03|لَمْ|bild|Leseübung
2026_12_k2l2r04|2.2|exercises|qll-k2l2-r04|مُلْكُ|bild|Leseübung
2026_12_k2l2r05|2.2|exercises|qll-k2l2-r05|حَقُّ|bild|Leseübung
2026_12_k2l2r06|2.2|exercises|qll-k2l2-r06|نَصْرُ|bild|Leseübung
2026_12_k2l2r07|2.2|exercises|qll-k2l2-r07|عِلْمٍ|bild|Leseübung
2026_12_k2l2r08|2.2|exercises|qll-k2l2-r08|حَيُّ|bild|Leseübung
2026_12_k2l2c|2.2|exercises|qll-k2l2-qalbun|قَلْبٌ|bild|Leseübung
2020_04_k2-a19|2.3|madd|ha-madd-alif|هَا|bild|Madd Alif, Beispiel 1
2020_04_k2-a20|2.3|madd|ra-madd-alif|رَا|bild|Madd Alif, Beispiel 2
2020_04_k2-a21|2.3|madd|jim-madd-alif|جَا|bild|Madd Alif, Beispiel 3
2026_12_k2l3a|2.3|madd|mim-madd-alif|مَا|text|Madd Alif, Beispiel 4
2020_04_k2-a22|2.3|madd|waw-madd-ya|وِي|bild|Madd Ya, Beispiel 1
2020_04_k2-a23|2.3|madd|lam-madd-ya|لِي|bild|Madd Ya, Beispiel 2
2020_04_k2-a24|2.3|madd|shin-madd-ya|شِي|bild|Madd Ya, Beispiel 3
2026_12_k2l3b|2.3|madd|fa-madd-ya|فِي|text|Madd Ya, Beispiel 4
2020_04_k2-a25|2.3|madd|hha-madd-waw|حُو|bild|Madd Waw, Beispiel 1
2020_04_k2-a26|2.3|madd|dal-madd-waw|دُو|bild|Madd Waw, Beispiel 2
2020_04_k2-a27|2.3|madd|ra-madd-waw|رُو|bild|Madd Waw, Beispiel 3
2026_12_k2l3c|2.3|madd|nun-madd-waw|نُو|text|Madd Waw, Beispiel 4
2026_12_k2l4r01|2.4|exercises|qll-k2l4-r01|يَدْعُو|bild|Leseübung
2026_12_k2l4r02|2.4|exercises|qll-k2l4-r02|يُهَاجِرْ|bild|Leseübung
2026_12_k2l4r03|2.4|exercises|qll-k2l4-r03|مِيثَاقَ|bild|Leseübung
2026_12_k2l4r04|2.4|exercises|qll-k2l4-r04|تَضِلَّ|bild|Leseübung
2026_12_k2l4r05|2.4|exercises|qll-k2l4-r05|لَهُمَا|bild|Leseübung
2026_12_k2l4r06|2.4|exercises|qll-k2l4-r06|اِبْنِي|bild|Leseübung
2026_12_k2l4r07|2.4|exercises|qll-k2l4-r07|قُولُوا|bild|Leseübung
2026_12_k2l4r08|2.4|exercises|qll-k2l4-r08|صَدْرِي|bild|Leseübung
2026_12_k2l4r09|2.4|exercises|qll-k2l4-r09|هَارُونْ|bild|Leseübung
2026_12_k2l4r10|2.4|exercises|qll-k2l4-r10|فَانٍ|bild|Leseübung
2026_12_k2l4r11|2.4|exercises|qll-k2l4-r11|نُوحِيهْ|bild|Leseübung
2026_12_k2l4r12|2.4|exercises|qll-k2l4-r12|رِيحٌ|bild|Leseübung
2026_12_k2l4r13|2.4|exercises|qll-k2l4-r13|تُكِنُّ|bild|Leseübung
2026_12_k2l4r14|2.4|exercises|qll-k2l4-r14|بَنُو|bild|Leseübung
2026_12_k2l4r15|2.4|exercises|qll-k2l4-r15|دُخَانٍ|bild|Leseübung
2026_12_k2l4a|2.4|exercises|qll-k2l4-kitabun|كِتَابٌ|bild|Leseübung
2026_12_k2l4b|2.4|exercises|qll-k2l4-rasulun|رَسُولٌ|bild|Leseübung
2026_12_k2l4c|2.4|exercises|qll-k2l4-karimun|كَرِيمٌ|bild|Leseübung
2020_04_k3-sonnenbuchstabe|3.1|tajwid/sonnen-mond|qll-sonne-shin||offen|Sonnenbuchstabe Shin (Beispielwort im Bild)
2020_04_k3-mondbuchstabe|3.1|tajwid/sonnen-mond|qll-mond-qaf||offen|Mondbuchstabe Qaf (Beispielwort im Bild)
2026_12_k3l1a|3.1|tajwid/sonnen-mond|qll-sonne-an-nur|النُّور|text|Sonnenbuchstabe Nun «an-nur»
2026_12_k3l1b|3.1|tajwid/sonnen-mond|qll-sonne-as-salam|السَّلَام|text|Sonnenbuchstabe Sin «as-salam»
2026_12_k3l1c|3.1|tajwid/sonnen-mond|qll-mond-al-kitab|الْكِتَاب|text|Mondbuchstabe Kaf «al-kitab»
2020_04_hamza|3.2|special-signs/hamza|hamza-zeichen|ء|bild|Das Zeichen Hamza
2020_04_k3-t1|3.2|special-signs/hamza|qll-hamza-t1||offen|Bâ mit Fatha + Hamza (Bild)
2020_04_k3-t2|3.2|special-signs/hamza|qll-hamza-t2||offen|Bâ mit Kasra + Hamza (Bild)
2020_04_k3-t3|3.2|special-signs/hamza|qll-hamza-t3||offen|Bâ mit Damma + Hamza (Bild)
2020_04_k3-t4|3.2|special-signs/hamza|qll-hamza-t4||offen|Bâ Fatha + Hamza + Sîn Fatha (Bild)
2020_04_k3-t5|3.2|special-signs/hamza|qll-hamza-t5||offen|Bâ Kasra + Hamza + Sîn Fatha (Bild)
2020_04_k3-t6|3.2|special-signs/hamza|qll-hamza-t6||offen|Bâ Damma + Hamza + Sîn Fatha (Bild)
2020_04_k3-t7|3.2|special-signs/hamza|qll-hamza-fuad|فُؤَاد|text|Vorname Fouad
2020_04_k3-t8|3.2|special-signs/hamza|qll-hamza-weil||offen|Wort «weil» (Bild)
2020_04_k3-t9|3.2|special-signs/hamza|qll-hamza-frage||offen|Wort «Frage» (Bild)
2020_04_k3-t10|3.2|special-signs/hamza|qll-hamza-perle||offen|Wort «Perle» (Bild)
2020_04_k3-t11|3.2|special-signs/hamza|qll-hamza-glaeubiger||offen|Wort «Gläubiger» (Bild)
2020_04_k3-t12|3.2|special-signs/hamza|qll-hamza-ansicht||offen|Wort «Ansicht» (Bild)
2026_12_k3l2a|3.2|special-signs/hamza|qll-hamza-saala|سَأَلَ|text|Wort «er fragte»
2026_12_k3l2b|3.2|special-signs/hamza|qll-hamza-bir|بِئْر|text|Wort «Brunnen»
2026_12_k3l2c|3.2|special-signs/hamza|qll-hamza-ras|رَأْس|text|Wort «Kopf»
2020_04_k3-wasla|3.3|special-signs/hamzat-al-wasl|wasla-zeichen|ٱ|bild|Das Zeichen Wasla
2020_04_k3-basmala|3.3|special-signs/hamzat-al-wasl|qll-basmala|بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ|text|Basmala (ganzer Vers 1:1)
2026_12_k3l3a|3.3|special-signs/hamzat-al-wasl|qll-wasla-abdullah|عَبْدُ ٱللَّه|text|ʿAbdullâh
2026_12_k3l3b|3.3|special-signs/hamzat-al-wasl|qll-wasla-wal-asr|وَٱلْعَصْرِ|text|Sure 103, Vers 1
2026_12_k3l3c|3.3|special-signs/hamzat-al-wasl|qll-wasla-wal-fajr|وَٱلْفَجْرِ|text|Sure 89, Vers 1
2020_04_alifmaqsura|3.4|special-signs/alif-maqsura|alif-maqsura-zeichen|ى|bild|Das Zeichen Alif Maqsura
2020_04_musa|3.4|special-signs/alif-maqsura|qll-musa|مُوسَى|text|Mûsâ
2026_12_k3l4a|3.4|special-signs/alif-maqsura|qll-isa|عِيسَى|text|ʿÎsâ
2026_12_k3l4b|3.4|special-signs/alif-maqsura|qll-ala|عَلَى|text|«auf»
2020_04_madd|3.4|special-signs/madd-zeichen|madd-zeichen|ـٓ|bild|Das Madd-Zeichen
2026_12_k3l4madd_e|3.4|special-signs/madd-zeichen|qll-madd-wa-la-ddallin|وَلَا ٱلضَّآلِّينَ|bild|Madd-Beispiel aus 1:7
2026_12_k3l4c|3.4|special-signs/madd-zeichen|qll-madd-jaa|جَآءَ|text|«er kam»
2020_04_k3-t15|3.5|special-signs/kleines-alif|qll-ar-rahman|ٱلرَّحْمَٰن|bild|Kleines Alif: Ar-Rahman
2026_12_k3l5a|3.5|special-signs/kleines-alif|qll-hadha|هَٰذَا|text|«dies»
2026_12_k3l5b|3.5|special-signs/kleines-alif|qll-dhalika|ذَٰلِكَ|text|«jenes»
2026_12_k3l5c|3.5|special-signs/kleines-alif|qll-lakin|لَٰكِنْ|text|«aber»
2020_04_k3-t16|3.6|special-signs/ta-marbuta|ta-marbuta-zeichen|ة|bild|Das Zeichen Ta Marbuta
2020_04_k3-t17|3.6|special-signs/ta-marbuta|qll-al-kura|أَلْكُرَة|bild|«der Ball»
2020_04_k3-t18|3.6|special-signs/ta-marbuta|qll-al-janna||offen|«das Paradies» (Bild)
2026_12_k3l6a|3.6|special-signs/ta-marbuta|qll-rahma|رَحْمَة|text|«Barmherzigkeit»
2026_12_k3l6b|3.6|special-signs/ta-marbuta|qll-madrasa|مَدْرَسَة|text|«Schule»
2026_12_k3l6c|3.6|special-signs/ta-marbuta|qll-salah|صَلَاة|text|«Gebet»
2020_04_k3-t19|3.7|tajwid/waqf-ibtida|qll-waqf-pause||offen|Pause am Versende, dann nächster Vers (Bild)
2020_04_k3-t20|3.7|tajwid/waqf-ibtida|qll-waqf-verbunden||offen|Ohne Pause, Verse verbunden (Bild)
2026_12_k3l7a|3.7|tajwid/waqf-ibtida|qll-fatiha-2-3-pause|ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ ۝ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ|text|Al-Fatiha 2–3, Methode 1 (Pause)
2026_12_k3l7b|3.7|tajwid/waqf-ibtida|qll-fatiha-2-3-verbunden|ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ|text|Al-Fatiha 2–3, Methode 2 (verbunden)
2026_12_k3l7c|3.7|tajwid/waqf-ibtida|qll-nas-1-2-verbunden|قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ مَلِكِ ٱلنَّاسِ|text|An-Nas 1–2, Methode 2 (verbunden)
"""

# Silbenreihen → einzelne Silben (Abschnitt aus der Reihe, in der App per Stille-Erkennung getrennt)
REIHEN = {"ba-reihe": "ب", "ta-reihe": "ت", "waw-reihe": "و", "ra-reihe": "ر", "ain-reihe": "ع", "zza-reihe": "ظ",
          "qaf-reihe": "ق", "sad-reihe": "ص", "nun-reihe": "ن", "mim-reihe": "م", "hha-reihe": "ح"}

# Noorani Qaida: die 20 Hörproben der Webseite (die 1'065 Aufnahmen der App sind nur in der App)
NQ = [  # Datei, Lektion, Arabisch, Umschrift, Bytes, Dauer
    ("01-002", "01", "ب", "ba", 3883, 0.84), ("01-003", "01", "ت", "ta", 3674, 0.79), ("01-004", "01", "ث", "tha", 3570, 0.76),
    ("01-005", "01", "ج", "jeem", 4197, 0.92), ("01-008", "01", "د", "dal", 4197, 0.92), ("01-009", "01", "ذ", "dhal", 4510, 1.0),
    ("01-010", "01", "ر", "ra", 3883, 0.84), ("01-011", "01", "ز", "zay", 4510, 1.0),
    ("04-001", "04", "أَ", "a", 5868, 1.34), ("04-002", "04", "إِ", "i", 7331, 1.7), ("04-003", "04", "أُ", "u", 7331, 1.7),
    ("04-004", "04", "هَ", "ha", 7854, 1.83), ("04-005", "04", "هِ", "hi", 7331, 1.7), ("04-006", "04", "هُ", "hu", 7331, 1.7),
    ("04-007", "04", "عَ", "a", 7018, 1.62), ("04-008", "04", "عِ", "i", 7018, 1.62),
    ("17-001", "17", "جَزَآءً", "", 18616, 4.52), ("17-002", "17", "الْمَلَٰٓئِكَةُ", "", 25304, 6.2),
    ("17-003", "17", "إِنَّآ أَعْطَيْنَٰكَ", "", 26557, 6.51), ("17-005", "17", "خَيْرًا يَرَهُۥ", "", 44739, 11.05),
]

# Tajwid-Hörbeispiele aus dem Koran (Vorschlag, Text am 18.12.2026 über api.quran.com geprüft).
# typ w = einzelnes Wort (Wort-Audio), s = Abschnitt aus der Husary-Muallim-Rezitation (Wort von–bis)
TAJWID = [
    ("qalqala", "Qalqala kubra (am Wortende)", "w", "112:3:2", "يَلِدْ"),
    ("qalqala", "Qalqala kubra (am Wortende)", "w", "113:1:4", "ٱلْفَلَقِ"),
    ("qalqala", "Qalqala kubra mit Schadda", "w", "111:1:5", "وَتَبَّ"),
    ("qalqala", "Qalqala sughra (Wortmitte)", "w", "96:19:4", "وَٱسْجُدْ"),
    ("qalqala", "Qalqala sughra (Wortmitte)", "w", "96:19:5", "وَٱقْتَرِب"),
    ("ghunnah", "Nun mit Schadda", "w", "108:1:1", "إِنَّآ"),
    ("ghunnah", "Nun mit Schadda", "w", "114:1:4", "ٱلنَّاسِ"),
    ("ghunnah", "Mim mit Schadda", "w", "102:4:1", "ثُمَّ"),
    ("izhar", "Izhar (Nun sakinah vor Kehllaut, im Wort)", "w", "1:7:3", "أَنْعَمْتَ"),
    ("izhar", "Izhar (Nun sakinah vor Ha, im Wort)", "w", "111:2:3", "عَنْهُ"),
    ("izhar", "Izhar (Nun sakinah vor Kha, über Wortgrenze)", "s", "106:4:6-7", "مِّنْ خَوْفٍۭ"),
    ("ikhfa", "Ikhfa (über Wortgrenze, Jim)", "s", "106:4:3-4", "مِّن جُوعٍۢ"),
    ("ikhfa", "Ikhfa (im Wort, Sin)", "w", "103:2:2", "ٱلْإِنسَـٰنَ"),
    ("ikhfa", "Ikhfa (über Wortgrenze, Shin)", "s", "113:3:1-2", "وَمِن شَرِّ"),
    ("iqlab", "Iqlab (im Wort)", "w", "104:4:2", "لَيُنۢبَذَنَّ"),
    ("iqlab", "Iqlab (über Wortgrenze)", "s", "98:4:7-8", "مِنۢ بَعْدِ"),
    ("idgham", "Idgham mit Ghunnah (Nun + Ya)", "s", "99:7:1-2", "فَمَن يَعْمَلْ"),
    ("idgham", "Idgham mit Ghunnah (Tanwin + Ya)", "s", "88:2:1-2", "وُجُوهٌۭ يَوْمَئِذٍ"),
    ("idgham", "Idgham ohne Ghunnah (Tanwin + Lam)", "s", "104:1:1-2", "وَيْلٌۭ لِّكُلِّ"),
    ("idgham", "Idgham ohne Ghunnah (Nun + Ra)", "s", "2:5:4-5", "مِّن رَّبِّهِمْ"),
    ("mim-sakinah", "Ikhfa shafawi (Mim + Ba)", "s", "105:4:1-2", "تَرْمِيهِم بِحِجَارَةٍۢ"),
    ("mim-sakinah", "Idgham mithlayn (Mim + Mim)", "s", "106:4:2-3", "أَطْعَمَهُم مِّن"),
    ("mim-sakinah", "Izhar shafawi (Mim + Ghain)", "s", "1:7:4-5", "عَلَيْهِمْ غَيْرِ"),
    ("madd", "Madd tabi'i", "w", "1:4:1", "مَـٰلِكِ"),
    ("madd", "Madd muttasil", "w", "110:1:2", "جَآءَ"),
    ("madd", "Madd munfasil", "s", "108:1:1-2", "إِنَّآ أَعْطَيْنَـٰكَ"),
    ("madd", "Madd lazim", "w", "1:7:9", "ٱلضَّآلِّينَ"),
    ("madd", "Madd 'arid lissukun", "w", "1:2:4", "ٱلْعَـٰلَمِينَ"),
    ("madd", "Madd lin", "w", "106:1:2", "قُرَيْشٍ"),
    ("tafkhim-tarqiq", "Lam in «Allah» schwer (nach u)", "s", "112:1:2-3", "هُوَ ٱللَّهُ"),
    ("tafkhim-tarqiq", "Lam in «Allah» leicht (nach i)", "s", "1:1:1-2", "بِسْمِ ٱللَّهِ"),
    ("tafkhim-tarqiq", "Ra schwer", "w", "1:2:3", "رَبِّ"),
    ("tafkhim-tarqiq", "Ra leicht (Sukun nach Kasra)", "w", "85:18:1", "فِرْعَوْنَ"),
    ("tafkhim-tarqiq", "Schwerer Buchstabe Sad", "w", "1:6:2", "ٱلصِّرَٰطَ"),
    ("sonnen-mond", "Sonnenbuchstabe (Nun)", "w", "114:1:4", "ٱلنَّاسِ"),
    ("sonnen-mond", "Mondbuchstabe (Fa)", "w", "113:1:4", "ٱلْفَلَقِ"),
    ("sonnen-mond", "Mondbuchstabe (Ha)", "w", "1:2:1", "ٱلْحَمْدُ"),
    ("waqf-zeichen", "Pausenzeichen ۛ (Mu'anaqa)", "a", "2:2", "لَا رَيْبَ ۛ فِيهِ ۛ"),
    ("waqf-zeichen", "Pausenzeichen ۖ (Sila, besser weiterlesen)", "a", "2:5", "مِّن رَّبِّهِمْ ۖ"),
    ("waqf-zeichen", "Pausenzeichen ۚ (Jaiz, beides erlaubt)", "a", "2:26", "فَمَا فَوْقَهَا ۚ"),
    ("waqf-zeichen", "Pausenzeichen ۘ (Lazim, Pause nötig)", "a", "2:253", "عَلَىٰ بَعْضٍ ۘ"),
    ("waqf-zeichen", "Saktah ۜ (kurzes Innehalten ohne Atem)", "a", "83:14", "بَلْ ۜ رَانَ"),
    ("waqf-zeichen", "Pausenzeichen ۗ (Qila)", "a", "2:120", "مِلَّتَهُمْ ۗ"),
    ("waqf-zeichen", "Pausenzeichen ۙ (La, nicht anhalten)", "a", "2:25", "رِّزْقًۭا ۙ قَالُوا۟"),
]

# Verse pro Sure (Quran.com, 6'236 total) und Wörter total (77'429, char_type «word»), am 18.12.2026 abgefragt
VERSES = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,
          34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,
          30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,
          4,7,3,6,3,5,4,5,6]
WORDS_TOTAL = 77429

# Kacheltexte der Buchstabennamen in der App (modules/lernen/module.js, AR_NAME)
AR_NAME = {'ا': 'أَلِف', 'ب': 'بَاء', 'ت': 'تَاء', 'ث': 'ثَاء', 'ج': 'جِيم', 'ح': 'حَاء', 'خ': 'خَاء', 'د': 'دَال', 'ذ': 'ذَال', 'ر': 'رَاء',
    'ز': 'زَاي', 'س': 'سِين', 'ش': 'شِين', 'ص': 'صَاد', 'ض': 'ضَاد', 'ط': 'طَاء', 'ظ': 'ظَاء', 'ع': 'عَين', 'غ': 'غَين', 'ف': 'فَاء',
    'ق': 'قَاف', 'ك': 'كَاف', 'ل': 'لَام', 'م': 'مِيم', 'ن': 'نُون', 'ه': 'هَاء', 'و': 'وَاو', 'ي': 'يَاء'}

# Ersatzquellen für fehlende Silben (Recherche 18.12.2026), in Reihenfolge der Empfehlung
ALTERNATIVEN = [
    {"id": "qamar", "name": "Qamar Apps – «Al Qaida Al Nooraniya» (17 Lektionen)",
     "lizenz": "laut App-Beschreibung Creative Commons BY-SA 4.0 (Namensnennung, Weitergabe unter gleicher Lizenz)",
     "sprecher": "Mufti Mohammed Ghiyas Mohiuddin (Madrasa Arabia Hifzul Quraan, Indien), geprüft u. a. von Maulana Muhammad Sulaiman Patel",
     "weg": "Dateien bei support@qamarapps.com anfragen (nur iOS-App, Dateien nicht frei im Web)",
     "deckt": ["harakat", "tanwin", "sukun", "shadda", "madd"]},
    {"id": "nq", "name": "Noorani Qaida (nooraniqaida.online, 1'065 Aufnahmen)", "lizenz": "telefonische Erlaubnis laut Nutzer, schriftlich einholen",
     "sprecher": "Hafiz (Name nicht genannt)", "weg": "nooraniqaida.platform@gmail.com", "deckt": ["harakat", "tanwin", "sukun", "shadda", "madd"]},
    {"id": "furqan", "name": "Furqan Group (Rechteinhaber «Qaidah Nuraniah®», Familie des Verfassers)",
     "lizenz": "kommerziell; Lizenz oder Erlaubnis anfragen (App, CDs bei Darussalam)", "sprecher": "offizielle Aufnahmen",
     "weg": "über App-Anbieter «الفرقان – القاعدة النورانية» bzw. Darussalam-CDs; CDs enthalten ganze Lektionen (schneiden nötig)",
     "deckt": ["harakat", "tanwin", "sukun", "shadda", "madd"]},
    {"id": "mendeley", "name": "Mendeley Data «Hijaiyah Letter Pronunciation Audio Dataset» (DOI 10.17632/r5fy2dd98g.1)",
     "lizenz": "CC BY 4.0", "sprecher": "20 Personen, Qualifikation nicht angegeben; nur Ordner «Data Benar» (korrekt) verwenden",
     "weg": "frei herunterladbar; nur nach fachlicher Prüfung, nur kurze Vokale", "deckt": ["harakat"]},
    {"id": "lehrer", "name": "Lehrperson im Aufnahme-Modus der App", "lizenz": "eigene Aufnahme", "sprecher": "qualifizierte Lehrperson",
     "weg": "Lernen → Aufnahmen; Dateinamen aus fehlende-audios.csv", "deckt": ["harakat", "tanwin", "sukun", "shadda", "madd"]},
]
