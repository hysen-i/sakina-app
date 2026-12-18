// Sakina-Modul «lernen»: Koran lesen lernen für erwachsene Anfänger (Albanisch zuerst, dazu Deutsch, Englisch, Arabisch).
// Stufen: 1 Buchstaben, 2 Zeichen (Harakat, Tanwin, Sukun, Schadda, Hamza, Madd), 3 Wörter verbinden,
//         4 Wort für Wort, 5 Aya für Aya. Audio mit Tempo 0,5–1,5, Wiederholen, Pause, Mitlesen, Fortschritt.
// Lehrtexte unverändert aus dem Lehrbuch «Abetarja kuranore» / «Das quranische Alphabet» (siehe QUELLEN.md),
// Englisch als gekennzeichnete KI-Übersetzung der deutschen Ausgabe. Alle Hörbeispiele sind echte Koran-Aufnahmen
// (Quran.com Wort-Audio und Rezitationen mit Wort-Zeitmarken). Nichts wird synthetisch erzeugt.
(function () {
  'use strict';
  const ID = 'lernen';
  // ---------- Lehrinhalte ----------
  // Erklärtexte wörtlich aus dem Lehrbuch von Osman Abazi & Jusuf Kastrati (siehe QUELLEN.md):
  //   sq: «Abetarja kuranore» (Originalausgabe, Albanisch)   de: «Das quranische Alphabet» (2. Ausgabe 2025)
  //   en: KI-Übersetzung der deutschen Ausgabe, in der App als solche gekennzeichnet (Original aufklappbar).
  // Arabische Beispielwörter und Audio kommen nicht aus dem Buch, sondern aus dem Koran (Quran.com), siehe unten.
  const BOOK = {
    sq: { t: 'Abetarja kuranore', a: 'Osman Abazi & Jusuf Kastrati', u: 'https://d1.islamhouse.com/data/sq/ih_books/single/sq-abetarja-kuranore.pdf' },
    de: { t: 'Das quranische Alphabet', a: 'Jusuf Kastrati & Osman Abazi', u: 'https://d1.islamhouse.com/data/de/ih_books/single/de-das-quranische-alphabet-pp.pdf' }
  };

  // Buchstaben in der Reihenfolge des Buches. sq/de: [Name, Lautzeichen/Hinweis] aus dem Buch.
  // de_d: Erläuterung zur Lautumschrift (Buch, S. 11–12, nach: Der edle Quran … deutsche Sprache, König-Fahd-Komplex, S. 616–617).
  // en_d: KI-Übersetzung von de_d. h: «starker/schwerer Buchstabe» laut Buch. r: verbindet nur nach rechts.
  const LETTERS = [
    { c: 'ب', sq: ["Bã'", 'B'], de: ['Baa‘', 'B'], ipa: 'b', de_d: 'wie deutsches b, im Auslaut jedoch nicht hart, sondern weich wie im Englischen', en_d: 'like a German b, but at the end of a word not hard, rather soft as in English' },
    { c: 'ت', sq: ["Tã'", 'T'], de: ['Taa‘', 'T'], ipa: 't', de_d: 'helles, vorn in der Mundhöhle gesprochenes t', en_d: 'a clear t, spoken at the front of the mouth' },
    { c: 'ث', sq: ["Thã'", 'Th'], de: ['Thaa‘', 'Th'], ipa: 'θ', de_d: 'stimmloser Lispellaut wie engl. th in „thing“', en_d: 'voiceless lisping sound like English th in “thing”' },
    { c: 'ج', sq: ['Xhĩm', 'Xh'], de: ['Ğiim', 'Dsch'], ipa: 'ʤ', de_d: 'stimmhaftes dsch wie in „Dschungel“', en_d: 'voiced j as in “jungle”' },
    { c: 'ح', h: 1, sq: ["Ḥã'", 'Ḥ e rëndë e fytit'], de: ['Ḥaa‘', 'Ḥ (starker Buchstabe)'], ipa: 'ħ', de_d: 'scharfes, ganz hinten in der Kehle gesprochenes h, etwa wie das Fauchen eines Tieres', en_d: 'a sharp h spoken far back in the throat, somewhat like the hiss of an animal' },
    { c: 'خ', h: 1, sq: ["Ḣẫ'", 'Ḣ e rëndë, me grithje'], de: ['Ḣaa‘', 'Ḣ (starker Buchstabe)'], ipa: 'x', de_d: 'wie rauhes deutsches ch im Wort „Bach“ vor und nach allen Vokalen', en_d: 'like the rough German ch in “Bach”, before and after all vowels' },
    { c: 'ا', r: 1, alif: 1, sq: ['Elif', 'E, I ose U'], de: ['Alif', 'Ä, I oder U'], ipa: 'ʔ', de_d: 'kurzes ä, u oder i', en_d: 'short a, u or i', sq_n: 'Elifi lexohet varësisht nga zanorja që mban (e, i ose u).' },
    { c: 'د', r: 1, sq: ['Dãl', 'D'], de: ['Daal', 'D'], ipa: 'd', de_d: 'wie deutsches d, im Auslaut jedoch nicht hart, sondern weich wie im Englischen', en_d: 'like a German d, but at the end of a word not hard, rather soft as in English' },
    { c: 'ذ', r: 1, sq: ['Dhãl', 'Dh'], de: ['Dhaal', 'Dh'], ipa: 'ð', de_d: 'stimmhafter Lispellaut wie engl. th in „there“', en_d: 'voiced lisping sound like English th in “there”' },
    { c: 'ر', r: 1, ra: 1, sq: ["Rẫ'", 'R'], de: ['Raa‘', 'R'], ipa: 'r', de_d: 'rollendes Zungenspitzen-r', en_d: 'a rolled r made with the tip of the tongue',
      sq_n: 'Zanorja "e" shqiptohet "a" edhe pas shkronjës Rẫ\', edhe pse kjo shkronjë nuk bën pjesë në shkronjat e rënda.',
      de_n: 'Der Kurzvokal (Fatḥa) wird als "a" ausgesprochen, auch wenn er nach dem Buchstaben Rẫ\' steht, obwohl er nicht zu den starken Buchstaben gehört.',
      en_n: 'The short vowel (fatḥa) is pronounced “a” after the letter Rāʾ as well, although it is not one of the strong letters.' },
    { c: 'ز', r: 1, sq: ['Zãj', 'Z'], de: ['Zaay', 'Z'], ipa: 'z', de_d: 'weiches stimmhaftes s, wie deutsches s am Silbenanfang oder engl. z', en_d: 'a soft voiced s, like German s at the start of a syllable or English z' },
    { c: 'و', r: 1, sq: ['Wãw', 'W (lexohet si në anglisht)'], de: ['Waaw', 'W (wie in Englisch)'], ipa: 'w', de_d: 'rundes Lippen-w wie in engl. „wife“', en_d: 'a rounded lip w as in English “wife”',
      sq_n: 'Kësaj shkronje nga germat e shqipes më së shumti i përgjigjet germa “v”.' },
    { c: 'س', sq: ['Sĩn', 'S'], de: ['Siin', 'S'], ipa: 's', de_d: 'hartes stimmloses s wie deutsches ß, auch im Anlaut', en_d: 'a hard voiceless s, also at the start of a word' },
    { c: 'ش', sq: ['Shĩn', 'Sh'], de: ['Shiin', 'Sh'], ipa: 'ʃ', de_d: 'wie deutsches sch', en_d: 'like English sh' },
    { c: 'ص', h: 1, sq: ['Ṣẫd', 'Ṣ e rëndë'], de: ['Ṣaad', 'Ṣ (starker Buchstabe)'], ipa: 'sˤ', de_d: 'dumpfes stimmloses s, durch Pressen der Zunge an den Obergaumen gebildet', en_d: 'a dull voiceless s, made by pressing the tongue against the roof of the mouth' },
    { c: 'ض', h: 1, sq: ['Ḍẫd', 'Ḍ e rëndë'], de: ['Ḍaad', 'Ḍ (starker Buchstabe)'], ipa: 'dˤ', de_d: 'dumpfes stimmhaftes d, durch Pressen der Zunge an den Obergaumen gebildet', en_d: 'a dull voiced d, made by pressing the tongue against the roof of the mouth' },
    { c: 'ط', h: 1, sq: ["Ṭẫ'", 'Ṭ e rëndë'], de: ['Ṭaa‘', 'Ṭ (starker Buchstabe)'], ipa: 'tˤ', de_d: 'dumpfes stimmloses t ohne Hauchlaut, durch Pressen der Zunge an den Obergaumen gebildet', en_d: 'a dull voiceless t without aspiration, made by pressing the tongue against the roof of the mouth' },
    { c: 'ظ', h: 1, sq: ["Ḍhẫ'", 'Ḍh e rëndë'], de: ['Ḍhaa‘', 'Ḍh (starker Buchstabe)'], ipa: 'ðˤ', de_d: 'dumpfes stimmhaftes d, durch Pressen der Zungenspitze an den vorderen Obergaumen gebildet', en_d: 'a dull voiced d, made by pressing the tip of the tongue against the front of the roof of the mouth' },
    { c: 'ع', h: 1, sq: ['Ӑjn', 'Ӑ, Ĭ ose Ŭ e rëndë'], de: ['Ӑyn', 'Ӑ, Ĭ oder Ŭ (starker Buchstabe)'], ipa: 'ʕ', de_d: 'ein ganz tief in der Kehle angesetzter, mit zusammengepresster Stimmritze gebildeter Reibelaut', en_d: 'a friction sound set very deep in the throat, made with the glottis pressed together' },
    { c: 'غ', h: 1, sq: ['Ġajn', 'Ġ e rëndë, me grithje'], de: ['Ġayn', 'Ġ (starker Buchstabe)'], ipa: 'ɣ', de_d: 'Gaumenzäpchen-r, wie das g in (norddeutsch) „Wagen“ oder im Berliner Dialekt das g in „sagt er“', en_d: 'a uvular r, like the g in (northern German) “Wagen”, similar to a French r' },
    { c: 'ف', sq: ["Fã'", 'F'], de: ['Faa‘', 'F'], ipa: 'f', de_d: 'wie deutsches f', en_d: 'like f' },
    { c: 'ق', h: 1, sq: ['Ḳẫf', 'Ḳ e rëndë'], de: ['Qaaf', 'Q (starker Buchstabe)'], ipa: 'q', de_d: 'hinten im Gaumensegel gesprochenes hauchloses k', en_d: 'an unaspirated k spoken at the back, at the soft palate' },
    { c: 'ك', sq: ['Kẽf', 'K'], de: ['Kaaf', 'K'], ipa: 'k', de_d: 'helles, vorn in der Mundhöhle gesprochenes k', en_d: 'a clear k, spoken at the front of the mouth' },
    { c: 'ل', sq: ['Lãm', 'L'], de: ['Laam', 'L'], ipa: 'l', de_d: 'wie deutsches l; in dem Wort „Allah“ wird es etwas „dicker“, mit zurückgebogener Zungenspitze gesprochen', en_d: 'like l; in the word “Allah” it becomes somewhat “thicker”, spoken with the tip of the tongue curled back' },
    { c: 'م', sq: ['Mĩm', 'M'], de: ['Miim', 'M'], ipa: 'm', de_d: 'wie deutsches m', en_d: 'like m' },
    { c: 'ن', sq: ['Nũn', 'N'], de: ['Nuun', 'N'], ipa: 'n', de_d: 'wie deutsches n', en_d: 'like n' },
    { c: 'ه', sq: ["Hã'", 'H'], de: ['Haa‘', 'H'], ipa: 'h', de_d: 'wie leichtes deutsches h, auch im Auslaut konsonantisch, also kein Dehnungs-h, sondern gehaucht', en_d: 'like a light h; also at the end of a word it is a breathed consonant, never silent' },
    { c: 'ي', sq: ["Jã'", 'J'], de: ['Yaa‘', 'Y'], ipa: 'j', de_d: 'wie deutsches j', en_d: 'like English y' }
  ];

  // Verwechselbare Buchstaben (Buch: «Ngjashmëria e shkronjave» / «Ähnlichkeiten bei Buchstaben»)
  const PAIRS = [['ا', 'ع'], ['ت', 'ط'], ['س', 'ص'], ['خ', 'غ'], ['د', 'ض'], ['ذ', 'ظ'], ['ح', 'خ'], ['ه', 'ح'], ['ر', 'غ'], ['ك', 'ق']];

  // Erklärtexte je Lektion: sq, de wörtlich aus dem Buch; en = KI-Übersetzung von de.
  // Absätze; ein Absatz, der mit «!» beginnt, wird als Hinweis («Vini re!» / «Hinweis!») gezeigt.
  const TEXT = {
    intro: {
      sq: ['Alfabeti i gjuhës arabe përbëhet nga njëzet e tetë shkronja dhe secila shkronjë e ka emrin e vet.',
        'Të gjitha shkronjat e alfabetit arab janë bashkëtingëllore. Në arabisht ekzistojnë edhe tri zanore të shkurtra ose vokale, mirëpo ato nuk janë pjesë e alfabetit.',
        'Nëntë tinguj të gjuhës arabe nuk ekzistojnë në gjuhën shqipe dhe për këtë arsye këta tinguj i quajmë “shkronja të rënda”.',
        'Drejtshqiptimin e këtyre tingujve medoemos duhet ta mësojmë te ndokush që e njeh mirë shqiptimin e shkronjave arabe.',
        'Leximi në gjuhën arabe, ndryshe nga shqipja, fillon nga ana e djathtë.',
        'Germat e gjuhës arabe nuk ndahen në germa të mëdha dhe të vogla, por gjithnjë shkruhen njëjtë.',
        'Të gjitha shkronjat e Kuranit lidhen me njëra-tjetrën, nga të dyja anët, përveç gjashtë syresh, të cilat lidhen vetëm nga ana e djathtë.',
        'Mbajeni në mend gjithnjë se, Allahu i Lartësuar na shpërblen me nga dhjetë shpërblime për çdo shkronjë të Kuranit që e lexojmë.'],
      de: ['Das arabische Alphabet besteht aus 28 Buchstaben (Konsonanten), von denen jeder seinen eigenen Namen hat.',
        'Neun davon sind starke Buchstaben und existieren nicht in der deutschen Sprache.',
        'Neben den Buchstaben gibt es im Arabischen auch drei kurze Vokale.',
        'Um die korrekte Aussprache dieser Laute zu erlernen, sollten wir von jemandem lernen, der die Aussprache des arabischen Alphabets richtig beherrscht.',
        'Das Lesen auf Arabisch beginnt im Gegensatz zur deutschen Sprache von der rechten Seite.',
        'Arabische Buchstaben werden nicht in Groß- und Kleinbuchstaben unterschieden, sondern immer gleich groß bzw. klein geschrieben.',
        'Alle arabischen Buchstaben werden von beiden Seiten verbunden, außer sechs davon, die nur von der Vorderseite (rechts) aus verbunden werden.',
        'Vergiss nicht, dass Allah, der Allmächtige, für jeden gelesenen Buchstaben im Quran uns zehnfach belohnt.'],
      en: ['The Arabic alphabet consists of 28 letters (consonants), each of which has its own name.',
        'Nine of them are strong letters that do not exist in the German language.',
        'Besides the letters, Arabic also has three short vowels.',
        'To learn the correct pronunciation of these sounds, we should learn from someone who masters the pronunciation of the Arabic alphabet correctly.',
        'Unlike German, reading in Arabic starts from the right-hand side.',
        'Arabic letters are not divided into capital and small letters; they are always written the same size.',
        'All Arabic letters are joined on both sides, except six of them, which are joined only from the front (right).',
        'Do not forget that Allah, the Almighty, rewards us tenfold for every letter of the Quran we read.']
    },
    vowels: {
      sq: ['Alfabeti i gjuhës arabe përbëhet nga njëzet e tetë shkronja. Pos këtyre shkronjave, në gjuhën arabe ekzistojnë edhe tri zanore a vokale. Ato janë: fet’ḥa ( ـَ ) e, ḍamme ( ـُ ) u, kesra ( ـِ ) i.',
        'Për t’i kuptuar më lehtë këto zanore dhe për t’i vendosur në shembuj në mënyrë praktike po e mësojmë shkronjën “B”. Nëse pas shkronjës “B” vjen ndonjëra nga tri zanoret, atëherë i lexojmë siç vijon: بَ Be, بُ Bu, بِ Bi.',
        '!Zanorja "e" në arabisht lexohet sikurse e-ja në fjalën shqipe "tre".',
        '!Zanorja "e" pas shkronjave të rënda shqiptohet "a".'],
      de: ['Das arabische Alphabet besteht aus 28 Buchstaben (Konsonanten). Neben den üblichen Buchstaben gibt es im Arabischen auch drei kurze Vokale: Fatḥa ( ـَ ) ä, Ḍamma ( ـُ ) u, Kassra ( ـِ ) i.',
        'Um diese Vokale besser zu verstehen, lernen wir den Buchstaben Bāʾ. Wenn nach dem Buchstaben Bāʾ einer der drei Vokale kommt, dann wird er wie folgt ausgesprochen: بَ Bä, بُ Bu, بِ Bi.',
        '!Durch den Kurzvokal Fatḥa werden die weichen Buchstaben mit einem „ä“ [æ] und die starken Buchstaben mit einem „a“ gelesen.'],
      en: ['The Arabic alphabet consists of 28 letters (consonants). Besides the usual letters, Arabic also has three short vowels: fatḥa ( ـَ ) a, ḍamma ( ـُ ) u, kasra ( ـِ ) i.',
        'To understand these vowels better, we learn the letter Bāʾ. When one of the three vowels follows the letter Bāʾ, it is pronounced as follows: بَ Ba, بُ Bu, بِ Bi.',
        '!With the short vowel fatḥa, the soft letters are read with an “ä” [æ] and the strong letters with an “a”.']
    },
    forms: {
      sq: ['Siç u përmend më parë, të gjitha shkronjat e Kuranit lidhen me njëra-tjetrën nga të dyja anët, përveç gjashtë prej tyre, të cilat lidhen vetëm nga ana e djathtë.',
        'Nga ky mësim kuptuam sesi shkruhet shkronja “B” kur është e ndarë nga të tjerat, ndërsa në mësimin vijues do të mësojmë sesi shkruhet kur ajo është e lidhur me shkronja të tjera, gjegjësisht kur gjendet në fillim, në mes ose në fund të një fjale dhe pastaj vijojnë shkronjat e tjera.'],
      de: ['Wie bereits erwähnt, werden alle arabischen Buchstaben von beiden Seiten verbunden, außer sechs davon, die nur von der Vorderseite (rechts) aus verbunden werden.',
        'Aus dieser Lektion haben wir gelernt, wie man den Buchstaben Bāʾ schreibt, wenn er von den anderen Buchstaben getrennt ist. In der folgenden Lektion werden wir lernen, wie er geschrieben wird, wenn er mit anderen Buchstaben verbunden wird – sowohl am Anfang, in der Mitte (zwischen zwei Buchstaben) als auch am Ende eines Wortes. Danach folgen die restlichen Buchstaben.'],
      en: ['As mentioned before, all Arabic letters are joined on both sides, except six of them, which are joined only from the front (right).',
        'In this lesson we learned how to write the letter Bāʾ when it stands apart from the other letters. In the following lesson we will learn how it is written when it is joined with other letters – at the beginning, in the middle (between two letters) and at the end of a word. After that the remaining letters follow.']
    },
    heavy: {
      sq: ['!Zanorja "e" pas shkronjave të rënda shqiptohet "a".'],
      de: ['!Durch das Fatḥa werden die starken Buchstaben mit einem „a“ gelesen.'],
      en: ['!With fatḥa, the strong letters are read with an “a”.']
    },
    rightonly: {
      sq: ['Shkronjat që lidhen vetëm nga ana e djathtë: ا د ذ ر ز و'],
      de: ['Buchstaben, die nur von rechts verbunden werden: ا د ذ ر ز و'],
      en: ['Letters that are joined only from the right: ا د ذ ر ز و']
    },
    tanwin: {
      sq: ['Tenvin quhen zanoret e dyfishuara, të cilat lexohen si në vijim:',
        'a) zanorja "e" e dyfishuar ( ـً ) lexohet "en".', 'b) zanorja "u" e dyfishuar ( ـٌ ) lexohet "un".', 'c) zanorja "i" e dyfishuar ( ـٍ ) lexohet "in".',
        '!ة (ـة) – Kjo shkronjë quhet "T e rrumbullakët". Nëse i lexojmë zanoret ose tenvinin që gjendet pas kësaj shkronje, lexohet "T", ndërkaq kur ndalemi në të, gjegjësisht kur nuk i lexojmë zanoret pas kësaj shkronje, lexohet "H" (ه). Të-ja e rrumbullakët vjen vetëm në fund të fjalëve.',
        '!Nëse një fjalë ka tenvinin me "en", atëherë asaj fjale i shtohet një elif, i cili nuk lexohet. Nga kjo rregull bëjnë përjashtim fjalët që mbarojnë me "T të rrumbullakët".'],
      de: ['Die Verdoppelung der Vokalisationszeichen wird als Tanween bezeichnet. Entsprechend den drei Vokalzeichen gibt es auch drei Arten von Tanween:',
        'a) Tenwien Fatḥa ( ـً ), das als "än" gelesen wird.', 'b) Tenwien Ḍamma ( ـٌ ), das als "un" gelesen wird.', 'c) Tenwien Kassra ( ـٍ ), das als "in" gelesen wird.',
        '!ة (ـة) – Dieser Buchstabe wird als "Tāʾ Marbūṭa" bezeichnet, was "gebundenes Tāʾ" bedeutet. Wenn die Vokale nach diesem Buchstaben ausgesprochen werden, wird er als "T" gelesen, wenn die Vokale nicht ausgesprochen werden, liest man das ة (ـة) wie das gewöhnliche "H" (ه). Das gebundene Ta kann nur am Ende eines Wortes auftreten.',
        '!Bei Tanween Fatḥa wird ein Älif hinzugeschrieben, das nicht ausgesprochen wird. Eine Ausnahme bilden die Wörter, die mit einem gebundenen Tã‘ (Tã Märbuta) enden.'],
      en: ['The doubling of the vowel signs is called tanween. Corresponding to the three vowel signs there are three kinds of tanween:',
        'a) Tanween fatḥa ( ـً ), read as "an".', 'b) Tanween ḍamma ( ـٌ ), read as "un".', 'c) Tanween kasra ( ـٍ ), read as "in".',
        '!ة (ـة) – This letter is called "Tāʾ Marbūṭa", meaning "bound Tāʾ". When the vowels after this letter are pronounced, it is read as "T"; when they are not pronounced, ة is read like an ordinary "H" (ه). The bound Ta can only occur at the end of a word.',
        '!With tanween fatḥa an alif is added that is not pronounced. Words ending in a bound Tāʾ (Tāʾ Marbūṭa) are an exception.']
    },
    sukun: {
      sq: ['Kur shkronja nuk e ka ndonjërën nga tri zanoret e shkurtra, bëhet e pavokalizuar dhe merr këtë shenjë ( ـۡ ) që quhet sukun, i cili vihet mbi shkronjë.',
        'Pra, sukuni nënkupton se duhet lexuar vetëm zëri i bashkëtingëllores mbi të cilën gjendet ai.',
        'Sukuni nuk mund të vijë në fillim të fjalës, por vetëm në mes dhe në mbarim të saj.'],
      de: ['Wenn ein Konsonant keinen Vokal trägt, erhält er einen Sukun ( ـۡ ).',
        'Wenn also ein Sukun über einem Buchstaben erscheint, wird nur der Konsonant ausgesprochen. Der Sukun selbst ist betonungslos und steht für Vokallosigkeit.',
        'Sukun kann nicht am Anfang eines Wortes auftreten, sondern nur in der Mitte oder am Ende eines Wortes.'],
      en: ['When a consonant carries no vowel, it receives a sukun ( ـۡ ).',
        'So when a sukun appears above a letter, only the consonant is pronounced. The sukun itself is unstressed and stands for the absence of a vowel.',
        'Sukun cannot occur at the beginning of a word, only in the middle or at the end of a word.']
    },
    shadda: {
      sq: ['Teshdidi ( ـّ ) është një shenjë e vogël, e cila shfaqet mbi shkronja. Ai e dyfishon shkronjën mbi të cilën gjendet, gjegjësisht tregon se aty janë dy shkronja të njëjta, e para me sukun, kurse e dyta me ndonjërën nga tri zanoret (e, u, i), p.sh.: إِنَّ = إِنۡنَ (inne), ثُمَّ = ثُمۡمَ (thumme).'],
      de: ['Das Schadda-Zeichen ( ـّ ) kennzeichnet zwei identische Buchstaben. Der erste Buchstabe trägt ein Sukun als Vokalzeichen, während der zweite Buchstabe ein Haraka trägt, das bedeutet Fatḥa, Ḍamma oder Kassra (ä, u, i). In der Aussprache wird der Buchstabe stark betont.',
        'إِنَّ = إِنۡنَ (innä), ثُمَّ = ثُمۡمَ (thummä)'],
      en: ['The shadda sign ( ـّ ) marks two identical letters. The first letter carries a sukun, while the second carries a vowel, that is fatḥa, ḍamma or kasra (a, u, i). In pronunciation the letter is strongly stressed.',
        'إِنَّ = إِنۡنَ (inna), ثُمَّ = ثُمۡمَ (thumma)']
    },
    hamza: {
      sq: ['Hemzeja është një shenjë e vogël e cila lexohet sipas zanores që ka, pa marrë parasysh se a vjen e vetmuar ( ء ), vjen mbi a nën elif ( أ إ ), mbi waw ( ؤ ) a mbi shkronjën ja ( ئ ).',
        '!Hemzeja që vjen me sukun, lexohet si gjysmë tingulli ( أۡ ؤۡ ئۡ ).'],
      de: ['Hamsa ist ein kleines Schriftzeichen, dass gemäß des Vokals gelesen wird, unabhängig davon, ob es allein ( ء ), auf oder unter einem Alif ( أ إ ), auf einem Waw ( ؤ ), oder auf einem Yaa ( ئ ) erscheint. Wenn Hamsa mit einem Fatḥa vorkommt, wird es als "ä" gelesen. Wenn Hamsa mit einem Ḍamma vorkommt, wird es als "u" gelesen, und wenn Hamsa mit einer Kassra vorkommt, wird es als "i" gelesen.',
        '!Wenn Hamsa mit Sukun vorkommt, wird als ein Halbton gelesen ( أۡ ؤۡ ئۡ ).'],
      en: ['Hamza is a small sign that is read according to its vowel, regardless of whether it appears alone ( ء ), on or under an alif ( أ إ ), on a waw ( ؤ ) or on a yāʾ ( ئ ). With fatḥa, hamza is read as "a"; with ḍamma as "u"; with kasra as "i".',
        '!When hamza carries a sukun, it is read as a half sound ( أۡ ؤۡ ئۡ ).']
    },
    madd: {
      sq: ['Elif-i, waw-i dhe ja-ja zgjasin zanoret (e, i, u) kur këto të fundit shfaqen para tyre, por me kusht që elif-i, waw-i dhe ja-ja të mos kenë kurrfarë shenje.'],
      de: ['Für die Verlängerung eines Vokals sind drei Buchstaben verantwortlich: Alif, Waw und Ya. Diese Buchstaben werden als "Hurûf al-Madd" bezeichnet. Hurûf al-Madd dürfen keine Vokalzeichen oder Sukun haben, da sie sonst keine Buchstaben zur Verlängerung darstellen.'],
      en: ['Three letters are responsible for lengthening a vowel: alif, waw and yāʾ. They are called "Ḥurūf al-Madd". They must not carry any vowel sign or sukun, otherwise they are not letters of lengthening.']
    },
    madd_a: {
      sq: ['Zanorja "e" shndërrohet në "a" të gjatë në katër mënyra:', '– kur zanorja e shfaqet para elif-it ( ـَا );', '– kur zanorja e shfaqet para waw-it ( ـَوٰ );', '– kur zanorja e shfaqet para ja-së ( ـَىٰ );', '– kur ky elif i vogël ( ـٰ ) shfaqet mbi shkronjë ose pas zanores e.',
        '!Nëse waw-i ose ja-ja vijnë për ta shndërruar zanoren "e" në "a" të gjatë, atëherë mbi këto dy shkronja vendoset një elif i vogël.'],
      de: ['Der Vokal Fatḥa (ä) kann in vier Formen verlängert werden und wird als langes "a" ausgesprochen. Diese Formen sind:', '– wenn ein Fatḥa vor einem Alif steht ( ـَا );', '– wenn ein Fatḥa vor einem Waw steht ( ـَوٰ );', '– wenn ein Fatḥa vor einem Ya steht ( ـَىٰ );', '– wenn dieser kleine Alif ( ـٰ ) nach einem Fatḥa oder einem Buchstaben erscheint.',
        '!Wie aus den obigen Beispielen ersichtlich ist, wird ein kleiner Älif auch bei der Verlängerung des Vokals Fatḥa mit Waw und Ya hinzugefügt.'],
      en: ['The vowel fatḥa can be lengthened in four ways and is then pronounced as a long "a":', '– when a fatḥa stands before an alif ( ـَا );', '– when a fatḥa stands before a waw ( ـَوٰ );', '– when a fatḥa stands before a yāʾ ( ـَىٰ );', '– when this small alif ( ـٰ ) appears after a fatḥa or on a letter.',
        '!As the examples show, a small alif is also added when fatḥa is lengthened with waw and yāʾ.']
    },
    madd_i: {
      sq: ['Zanorja "i" shndërrohet në "i" të gjatë atëherë kur kjo zanore shfaqet para shkronjës ja ( ـِى ose ـِي ).'],
      de: ['Der Vokal Kassra (i) wird verlängert, wenn vor einem Ya ( ى ) eine Kassra steht. In diesem Fall wird er als langes "i" ausgesprochen ( ـِى oder ـِي ).'],
      en: ['The vowel kasra (i) is lengthened when a kasra stands before a yāʾ ( ى ). It is then pronounced as a long "i" ( ـِى or ـِي ).']
    },
    madd_u: {
      sq: ['Zanorja "u" shndërrohet në "u" të gjatë atëherë kur kjo zanore shfaqet para shkronjës waw ( ـُو ).'],
      de: ['Der Vokal Ḍamma (u) wird verlängert, wenn vor einem Waw ( و ) eine Ḍamma vorhanden ist. In diesem Fall wird er als langes "u" ausgesprochen ( ـُو ).'],
      en: ['The vowel ḍamma (u) is lengthened when a ḍamma stands before a waw ( و ). It is then pronounced as a long "u" ( ـُو ).']
    },
    join: {
      sq: ['Kur shfaqet kjo shenjë ( ٱ ) ndërmjet dy, tri, katër a pesë fjalësh, nënkupton se të gjitha ato duhet të lidhen sikur të ishin një fjalë e vetme.',
        'Nëse lami vjen pas kësaj shenje ( ٱ ) pa sukun, atëherë nuk lexohet, por tejkalohet duke përforcuar gjithmonë shkronjën vijuese me teshdid ( ٱلـّ ). Ndërkaq, kur vjen me sukun ( ٱلۡ ), atëherë patjetër duhet lexuar, sikurse edhe shkronjat e tjera.',
        'Shkronjat te të cilat lexohet lami, quhen huruf kamerije. Kurse shkronjat te të cilat nuk lexohet lami, quhen huruf shemsije.'],
      de: ['Sobald das Zeichen ( ٱ ) zwischen zwei, drei oder vier Wörtern erscheint, bedeutet dies, dass alle miteinander verbunden werden sollen, so als wären sie ein einziges Wort.',
        'Falls ein Lam nach diesem Zeichen ( ٱ ) ohne Sukun folgt, wird das Lam einfach übersprungen (nicht gelesen), und der nachfolgende Buchstabe mit Schadda wird gelesen ( ٱلـّ ). Die nachfolgenden Buchstaben in diesem Fall werden als äl-Huruf äsh-Shämsiyyäh bezeichnet.',
        'Falls jedoch das Lam mit einem Sukun erscheint ( ٱلۡ ), wird es gelesen. Die nachfolgenden Buchstaben in diesem Fall werden als äl-Huruf äl-Qamäriyyäh bezeichnet.'],
      en: ['When the sign ( ٱ ) appears between two, three or four words, it means that they are all to be joined as if they were a single word.',
        'If a lām without sukun follows this sign ( ٱ ), the lām is simply skipped (not read), and the following letter with shadda is read ( ٱلـّ ). The following letters in this case are called al-Ḥurūf ash-Shamsiyyah (sun letters).',
        'If, however, the lām carries a sukun ( ٱلۡ ), it is read. The following letters in this case are called al-Ḥurūf al-Qamariyyah (moon letters).']
    },
    dropmadd: {
      sq: ['Zgjatimet që gjenden në fund të fjalëve bien vetëm atëherë kur bëhet lidhja e fjalëve ndërmjet njëra-tjetrës, ose, thënë ndryshe, zgjatimet që gjenden para kësaj shenje lidhëse ( ٱ ) bien, pra, nuk lexohen.',
        '!Elifi që vjen në këtë formë ( ا۟ ), pra me këtë zero të vogël mbi të, nuk lexohet fare.'],
      de: ['Die Vokalverlängerung wird unterlassen, wenn die Wörter miteinander verbunden werden, oder um es anders auszudrücken: Alle Verlängerungen werden unterlassen, falls nach ihnen dieses Zeichen ( ٱ ) folgt.',
        '!Falls das Älif in dieser Form auftaucht ( ا۟ ), also mit einer kleinen Null, wird es nicht gelesen.'],
      en: ['The lengthening of a vowel is dropped when words are joined together; in other words, all lengthenings are dropped when this sign ( ٱ ) follows them.',
        '!When the alif appears in this form ( ا۟ ), with a small zero, it is not read.']
    },
    allah: {
      sq: ['Shkronja Lam e përforcuar me teshdid, e cila gjendet në fjalën “Allah”, herë lexohet “L”, herë lexohet “LL”.',
        'Ajo lexohet “L” kur para saj ndodhet zanorja “i”, gjegjësisht kesreja.',
        'Ndërkaq, nëse para saj ndodhet zanorja “e” (fet’ha) ose ajo “u” (dammeja), atëherë lexohet “LL”.'],
      de: ['Der Buchstabe Lam mit Schadda, der beim Wort “Allah” vorkommt, wird gelegentlich mal dunkel und mal hell (weich) betont.',
        'Der Buchstabe Lam wird hell (weich) betont, wenn davor ein Kassra steht.',
        'Jedoch, wenn vor dem Lam ein Fatḥa oder Ḍamma steht, wird es dunkel (hart betont).'],
      en: ['The letter lām with shadda in the word “Allah” is pronounced sometimes dark (heavy) and sometimes light (soft).',
        'The lām is pronounced light (soft) when a kasra comes before it.',
        'But when a fatḥa or ḍamma comes before the lām, it is pronounced dark (heavy).']
    },
    wasl: {
      sq: ['Hemzetul vasli ( ٱ ) është një elif pa hemze, i cili vjen në fillim të fjalëve.',
        '1. Në rast se kemi të bëjmë me emra në trajtën e shquar, të cilët vijnë me nyjën shquese “el”, atëherë këtë shkronjë e lexojmë me fet’ha (e), kur fillojmë leximin nga këta emra. Në këtë rregull bëjnë pjesë edhe përemrat lidhorë.',
        '2. Hemzetul vasli në rastet e tjera lexohet varësisht nga zanorja që mban shkronja e tretë. Në qoftë se shkronja e tretë ka fet’ha ose kesra, atëherë e lexojmë me kesra (i). E, në qoftë se shkronja e tretë ka ḍamme, atëherë e lexojmë me ḍamme (u).',
        '3. Hemzetul vasli kapërcehet dhe nuk lexohet fare në rast se lidhet me fjalën ose shkronjën që gjendet para saj.'],
      de: ['Das Hamsatul-wasl ( ٱ ) ist ein Alif ohne Hamsa, das am Anfang eines Wortes auftreten kann.',
        '1. Bei bestimmten Nomen, die am Alif-Lam ( ٱل ) erkennbar sind, wird dieses Hamsatul-wasl am Anfang mit einem Fatḥa gelesen. Diese Regel gilt ebenfalls für die Pronomen.',
        '2. In den anderen Fällen wird das Hamsatul-wasl abhängig von dem Vokal des dritten Buchstaben gelesen. Falls der dritte Buchstabe ein Fatḥa oder Kassra trägt, wird das Hamsatul-wasl mit einem Kassra gelesen. Und falls der dritte Buchstabe ein Ḍamma trägt, wird das Hamsatul-wasl mit einem Ḍamma gelesen.',
        '3. Das Hamsatul-wasl wird übersprungen und nicht gelesen, wenn es mit dem folgenden Wort verbunden wird.'],
      en: ['Hamzat al-waṣl ( ٱ ) is an alif without hamza that can occur at the beginning of a word.',
        '1. With nouns recognisable by alif-lām ( ٱل ), this hamzat al-waṣl is read with a fatḥa at the beginning. This rule also applies to the (relative) pronouns.',
        '2. In other cases hamzat al-waṣl is read according to the vowel of the third letter. If the third letter carries a fatḥa or kasra, it is read with a kasra. If the third letter carries a ḍamma, it is read with a ḍamma.',
        '3. Hamzat al-waṣl is skipped and not read when it is joined with the preceding word.']
    },
    similar: {
      sq: ['Nganjëherë mund të ngatërrohet një shkronjë me ndonjë tjetër për shkak të vendartikulimit të njëjtë ose afërsisë së tij, për shembull, shkronja Ăjn mund të shqiptohet si Hemze a Elif, ose shkronja Ḥa e rëndë si Ha e lehtë etj. Për këtë arsye, ne po i paraqesim këtu disa krahasime praktike ndërmjet shkronjave që më së shumti mund t’u ngatërrohen lexuesve të rinj të Kuranit. Por, megjithatë, mësuesit i bie barra më e rëndë për largimin e pështjellimeve të tilla nga nxënësit.',
        'Shkronjat arabe që nuk gjenden në alfabetin e gjuhës shqipe janë këto: Ḥã, Ḣẫ\', Ṣẫd, Ḍẫd, Ṭẫ\', Ḍhẫ\', Ӑjn, Ġajn, Ḳẫf, Waw.'],
      de: ['Gelegentlich kommt es vor, dass einige Buchstaben aufgrund ihrer ähnlichen Aussprache oder ihrer räumlichen Nähe zueinander miteinander verwechselt werden. Zum Beispiel wird der Buchstabe Ăyn ( ع ) manchmal aus Versehen wie ein Hamsa ( ء ) ausgesprochen. Ebenso wird das Ḥa ( ح ) gelegentlich fälschlicherweise als leichtes Ha ( ه ) ausgesprochen, und es gibt noch viele weitere Beispiele.',
        'Dennoch ersetzt dies nicht die Rolle des Lehrers, der dafür verantwortlich ist, diese Verwechslungen seiner Schüler aufmerksam wahrzunehmen und zu korrigieren.'],
      en: ['Sometimes letters are confused with one another because of their similar pronunciation or because they are articulated close to each other. For example, the letter ʿayn ( ع ) is sometimes mistakenly pronounced like a hamza ( ء ). Likewise, ḥāʾ ( ح ) is sometimes wrongly pronounced as a light hāʾ ( ه ), and there are many more examples.',
        'Nevertheless, this does not replace the teacher, who is responsible for noticing and correcting such confusions in their students.']
    },
    tips: {
      sq: ['Ta lexosh istiadhen, gjegjësisht ta lutësh Allahun që të të ruajë nga shejtani i mallkuar.',
        'Ta lexosh besmelenë në fillim të çdo sureje, përveç sures Et Teube, e cila fillon pa besmele. Ndërkaq, kur nuk lexon nga fillimi i sureve, atëherë e thua vetëm istiadhen.',
        'Ta lexosh Kuranin duke qenë i përqendruar në të.',
        'Mos të të kalojë asnjë ditë pa lexuar së paku një pjesë të shkurtër nga Libri i Allahut.',
        '#Udhëzime për përmirësimin e leximit të Kuranit për fillestarë',
        'Lexo me zë të lartë.', 'Përpiqu t\'i shqiptosh shkronjat sa më mirë.', 'Lexo sa më shumë që ke mundësi.', 'Lexo duke e përcjellë ndonjë lexues të Kuranit.',
        'Përsëriti fjalët që të vijnë rëndë në shqiptim.', 'Mësoje texhvidin (shkenca që merret me bukurleximin e Kuranit) nga ndokush që e njeh mirë atë.',
        'Kushtoju rëndësi vërejtjeve që të bëhen përkitazi me leximin e Kuranit.',
        'Mos u mundo të lexosh Kuran me melodi që nga dita e parë që i mëson shkronjat, pasi që melodia te fillestarët, zakonisht, ndikon në shtimin e gabimeve gjatë leximit.'],
      de: ['Bevor man mit der Lesung beginnt, sollte man die Isti\'adha rezitieren, um Schutz bei Allah vor dem verfluchten Shaytan zu suchen.',
        'Danach die Basmala am Anfang jeder Surah rezitieren, außer bei Surah At-Taubah, da diese ohne Basmala beginnt. Falls du jedoch nicht am Anfang einer Surah beginnst, sondern von einem Teil aus, rezitiert man lediglich die Isti\'adha.',
        'Lies den Quran konzentriert.',
        'Lass keinen Tag vergehen, an dem du nicht das Buch Allahs liest, selbst wenn es nur ein kleiner Teil davon ist.',
        '#Richtlinien für Anfänger beim Quran-Lesen',
        'Lies mit deutlicher Stimme.', 'Bemühe dich, die Buchstaben korrekt auszusprechen.', 'Lese so viel wie möglich.', 'Rezitiere, während du einem erfahrenen Rezitator folgst.',
        'Wiederhole jene Wörter, bei denen du Schwierigkeiten in der Aussprache hast.', 'Erlerne das Tajweed (die korrekte und schöne Rezitation des Quran) von einer qualifizierten Person.',
        'Beachte die Korrekturen, die dein Lehrer dir während des Quran-Lesens gibt.',
        'Vermeide das Rezitieren mit einer Melodie, da dies bei Anfängern dazu führen kann, dass sie mehr Fehler beim Lesen machen.'],
      en: ['Before starting to read, recite the istiʿādha to seek refuge with Allah from the accursed Shayṭān.',
        'Then recite the basmala at the beginning of every surah, except Surah at-Tawbah, which begins without basmala. If you do not start at the beginning of a surah but somewhere within it, recite only the istiʿādha.',
        'Read the Quran with concentration.',
        'Do not let a day pass without reading the Book of Allah, even if only a small part of it.',
        '#Guidelines for beginners reading the Quran',
        'Read with a clear voice.', 'Strive to pronounce the letters correctly.', 'Read as much as possible.', 'Recite while following an experienced reciter.',
        'Repeat the words you find difficult to pronounce.', 'Learn tajweed (the correct and beautiful recitation of the Quran) from a qualified person.',
        'Pay attention to the corrections your teacher gives you while reading the Quran.',
        'Avoid reciting with a melody, as this can lead beginners to make more mistakes when reading.']
    }
  };
  // ---------- Oberflächentexte (eigene Formulierungen, keine Lehrinhalte) ----------
  const UI = {
    sq: {
      k_title: 'Kursi hap pas hapi', k_home: 'Kursi i plotë nga quranlesenlernen.de: shkronjat, shenjat, leximi, me tinguj dhe ushtrime.', k_sub: 'Puno mësimet me radhë. Çdo tingull mund ta dëgjosh, edhe rrokje për rrokje.', k_de_only: 'Tekstet e këtij kursi ekzistojnë vetëm në gjermanisht. Tingujt dhe figurat vlejnë për të gjitha gjuhët.', k_src: 'Burimi: quranlesenlernen.de (Ferhat Fidan). Vetëm për përdorim privat, ruhet vetëm në këtë pajisje.', k_chapter: 'Kapitulli', k_off: 'Ruaj figurat dhe tingujt për offline (rreth 13 MB)', k_off_part: 'U ruajtën {n} nga {m}. Provo sërish me internet.', k_update: 'Ngarko kursin sërish', k_play: 'Dëgjo', k_single: 'Veç e veç:', k_single_all: 'Një nga një', k_write: 'Ushtro shkrimin', k_solution: 'Trego zgjidhjen', k_quiz: 'Ushtrim dëgjimi', k_quiz_s: 'Dëgjo dhe prek figurën e duhur.', k_quiz_start: 'Fillo ushtrimin', k_q: 'Pyetja {n} nga {m}', k_right: 'Saktë!', k_wrong: 'Jo, kjo nuk është. E sakta është e shënuar.', k_next: 'Vazhdo', k_score: '{n} nga {m} saktë', k_again: 'Edhe një herë',
      lib_title: 'Biblioteka audio', lib_info: 'Zgjidh skedarët audio nga biblioteka private e Sakinës (p. sh. Noorani Qaida, incizime të mësuesit). Skedarët që përputhen u caktohen pllakave dhe ruhen vetëm në këtë pajisje. Incizimet e tua mbeten siç janë.', lib_pick: 'Zgjidh skedarët audio ose paketën ZIP', lib_zip_fail: 'Skedari ZIP nuk mund të lexohej.', lib_done: '{n} skedarë u morën, {s} u kapërcyen (të panjohur ose ka tashmë incizim).', lib_fail: 'Lista e caktimeve nuk u ngarkua.', pack_title: 'Emrat e shkronjave nga quranlesenlernen.de', pack_info: 'Faqja i lejon shkarkimet vetëm për përdorim privat. Prandaj tingujt ruhen vetëm në këtë pajisje.', pack_load: 'Shkarko emrat e shkronjave në këtë pajisje', pack_again: 'Shkarko përsëri', pack_loading: 'Duke shkarkuar {n} / {m} …', pack_done: '{n} emra shkronjash u ruajtën në këtë pajisje.', pack_fail: 'Shkarkimi nuk funksionoi. Kontrollo internetin.', pack_credit: 'Emrat e shkronjave: quranlesenlernen.de (Ferhat Fidan), vetëm për përdorim privat.',
      q_name: 'Emri i shkronjës', q_name_s: 'Prek për ta dëgjuar emrin.',
      q_short: 'Me tri zanoret', q_short_s: 'Fet-ha (e), kesra (i), damme (u).',
      q_tanwin: 'Tenvini', q_tanwin_s: 'Dy shenja: lexohet me «n» në fund.',
      q_long: 'Zgjatimi (medd)', q_long_s: 'Zanorja zgjatet sa dy lëvizje.',
      q_sukun: 'Sukuni', q_sukun_s: 'Shkronja pa zanore lidhet me zanoren para saj.',
      q_shadda: 'Teshdidi', q_shadda_s: 'Shkronja lexohet dy herë: një herë me sukun, një herë me zanore.',
      q_audio_note: 'Ku nuk ka ende incizim të shkronjës, dëgjohet një fjalë nga Kurani me këtë rrokje (Husary). Fjala shkruhet nën pllakë.',
      rec_title: 'Incizimet', rec_intro: 'Këtu mund të incizojë mësuesi çdo rrokje një herë. Ose zgjidhni një skedar zanor nga pajisja. Incizimet mbeten vetëm në këtë pajisje.',
      rec_mode: 'Modaliteti i incizimit (për mësuesin)', rec_count: '{n} nga {m} rrokje të incizuara', rec_missing: 'Sipas shkronjave', rec_left: 'mungojnë {n}',
      rec_start: 'Inçizo', rec_stop: 'Ndalo incizimin', rec_again: 'Inçizo përsëri', rec_del: 'Fshi', rec_file: 'Zgjidh skedar', rec_nomic: 'Mikrofoni nuk u lejua',
      rec_export: 'Ruaj incizimet si skedar', rec_import: 'Ngarko incizimet nga skedari', rec_exported: '{n} incizime u ruajtën.', rec_imported: '{n} incizime u ngarkuan.', rec_bad: 'Skedari nuk mund të lexohej.', rec_unsupported: 'Ky shfletues nuk mund të incizojë.', rec_save_fail: 'Incizimi nuk u ruajt dot (hapësira plot?).', rec_imp_preview: 'Në skedar: {n} incizime të reja, {m} ekzistojnë tashmë në këtë pajisje, {x} u kapërcyen (të panjohura ose jo audio).', rec_imp_add: 'Shto vetëm të rejat', rec_imp_replace: 'Shto dhe zëvendëso ekzistueset', rec_imp_none: 'asnjë incizim i vlefshëm', cancel: 'Anulo',
      v2_title: "Mëso shkronjat", v2_lead: "Fillojmë nga zero. Çdo hap të tregohet dhe të shpjegohet. Së pari mëso, pastaj ushtro.", v2_begin: "Fillo tani", v2_begin_s: "Së pari: si lexohet arabishtja. Pastaj shkronja e parë.", v2_continue: "Vazhdo mësimin", v2_all: "Të gjitha shkronjat", v2_all_s: "28 shkronja, secila veç e veç", v2_path: "Rruga ime e mësimit", v2_path_s: "Nga shkronja e parë deri te sureja e parë", v2_rep: "Përsërit", v2_rep_s: "Vetëm ato që i ke mësuar ({n} shkronja)", v2_page: "Lexo faqe të plota", v2_page_s: "Mënyra e deritanishme e leximit, e pandryshuar", v2_audio_t: "Tingujt dhe kontrolli (për mësuesin)", v2_intro_t: "Hapat e parë", v2_dir_h: "Kështu lexojmë arabisht", v2_dir_p: "Arabishtja lexohet nga e djathta në të majtë. Pra fillojmë djathtas dhe lexojmë majtas, si e tregon shigjeta.", v2_dir_note: "Këto shenja nuk ke nevojë t'i njohësh ende. Do të shpjegohen një nga një.", v2_how_h: "Kështu e mëson çdo shkronjë", v2_how_1: "E sheh shkronjën të madhe dhe dëgjon emrin e saj.", v2_how_2: "E përsërit emrin sa herë të duash.", v2_how_3: "Mëson si ta njohësh dhe si duket në fjalë.", v2_how_4: "Vetëm pasi të mësohet një grup i vogël, i krahasojmë shkronjat.", v2_btn_h: "Butonat", v2_btn_p: "Me «Dëgjo» e dëgjon tingullin. «Edhe një herë» e luan përsëri. Poshtë djathtas vazhdon, poshtë majtas kthehesh. Aplikacioni e mban mend ku je.", v2_first: "Mëso shkronjën e parë", v2_s0: "Njihu me shkronjën", v2_s1: "Shenja dalluese dhe tingulli", v2_s2: "Format e shkrimit", v2_meet: "Kjo është shkronja {name}. Shikoje me qetësi dhe dëgjo emrin e saj.", v2_listen: "Dëgjo", v2_listen_name: "Dëgjo emrin", v2_again: "Edhe një herë", v2_say: "Përsërite emrin. Mund ta dëgjosh dhe ta përsëritësh sa herë të duash.", v2_name_vs_sound_q: "Emri apo tingulli?", v2_name_vs_sound: "Këtu dëgjon emrin e shkronjës. Si tingëllon në fjalë varet nga shenja të vogla mbi ose nën të. Këto shenja i mëson pas alfabetit, hap pas hapi.", v2_alif_note: "Elifi është shkronjë e veçantë: mund të mbajë hemze ose të tregojë një «a» të gjatë. Të dyja shpjegohen më vonë veç e veç.", v2_look: "Si ta njohësh", v2_sound_h: "Si shqiptohet (nga libri)", v2_book_src: "Emri dhe shqiptimi: Abazi & Kastrati, «Abetarja kuranore».", v2_strong: "Kjo është shkronjë e rëndë: shqiptohet fort dhe thellë.", v2_sound_later: "Tingullin e lexuar me zanore e dëgjon në shkallën 2 (zanoret).", v2_dots0: "Nuk ka pikë. Kujdes formën e saj.", v2_dots1u: "Ka një pikë poshtë.", v2_dots1o: "Ka një pikë sipër.", v2_dots2u: "Ka dy pika poshtë.", v2_dots2o: "Ka dy pika sipër.", v2_dots3o: "Ka tri pika sipër.", v2_noleft_short: "Nuk lidhet me shkronjën në të majtë të saj.", v2_forms_p: "Në fjalë një shkronjë duket pak ndryshe, sipas vendit ku qëndron. Këto janë format e saj:", v2_f_iso: "veçmas", v2_f_ini: "në fillim", v2_f_med: "në mes", v2_f_fin: "në fund", v2_stroke: "Viza horizontale tregon ku lidhet shkronja me fqinjën. Ajo nuk është pjesë e shkronjës.", v2_noleft: "Kjo shkronjë lidhet vetëm me shkronjën djathtas para saj, kurrë me të ardhshmen majtas. Prandaj ka vetëm dy forma.", v2_forms_same_name: "Emri mbetet i njëjtë në çdo formë. Prandaj në çdo formë dëgjon të njëjtin emër.", v2_to_s1: "Shenja dalluese dhe tingulli", v2_to_s2: "Shiko format e shkrimit", v2_next_letter: "Shkronja tjetër", v2_to_check: "Krahaso ato që mësove", v2_to_all: "Te pasqyra", v2_back: "Prapa", v2_slow: "Luaj më ngadalë", v2_free_note: "Shikim i lirë: kjo nuk e ndryshon rrugën tënde të mësimit.", v2_check: "Krahasim", v2_checkall: "Përsërit të gjitha shkronjat", v2_check_p: "Këto shkronja i ke mësuar. Shikoji edhe një herë dhe prek secilën për të dëgjuar emrin.", v2_checkall_p: "I ke mësuar të 28 shkronjat. Shikoji edhe një herë. Pastaj vjen një përsëritje e përzier.", v2_check_go: "Jam gati", v2_check_locked: "Këto shkronja nuk i ke mësuar ende. Nuk pyesim për diçka që nuk është shpjeguar.", v2_learn_first: "Së pari mëso", v2_which: "Cila shkronjë është {name}?", v2_right: "Saktë.", v2_next_q: "Vazhdo", v2_wrong: "Kjo ishte {a}. Shiko edhe një herë dhe provo përsëri.", v2_relearn: "Shiko përsëri këtë shkronjë", v2_no_pressure: "Pa ngutje. Gabimet janë normale dhe ndihmojnë në mësim.", v2_check_done: "Të lumtë. E përfundove këtë grup.", v2_weak: "Këto shkronja mund t'i shikosh edhe një herë:", v2_again_check: "Edhe një herë", v2_done_t: "Alfabeti u mësua", v2_done_p: "Tani i njeh të 28 shkronjat, emrat dhe format e tyre.", v2_done_next: "Më pas vijnë zanoret. Kjo shkallë po përgatitet me tinguj të kontrolluar.", v2_all_p: "Prek një shkronjë. Mund ta njohësh me qetësi, edhe nëse nuk e ke parë kurrë.", v2_rep_empty: "Këtu më vonë gjen shkronjat që i ke mësuar.", v2_rep_p: "Ke mësuar {n} shkronja.", v2_rep_weak: "Këto ishin të vështira:", v2_rep_go: "Përsërit shkurt", v2_path_p: "Çdo shkallë ndërtohet mbi të mëparshmen. Fillo me shkallën 1.", v2_p1: "Mëso shkronjat", v2_p1_s: "28 shkronja, emrat dhe format ({n} të mësuara)", v2_p2: "Zanoret e shkurtra", v2_p2_s: "Fet-ha, kesra dhe damme, secila veç", v2_p3: "Rrokjet dhe shenjat", v2_p3_s: "Zanoret e gjata, sukuni, teshdidi, tenvini, hemzja e më shumë", v2_p4: "Lexo fjalë", v2_p4_s: "Fjalë të vërteta nga Kurani, pjesë pas pjese", v2_p5: "Lidh fjalët", v2_p5_s: "Disa fjalë, ajet pas ajeti", v2_p6: "Lexo faqe të plota", v2_p6_s: "Mënyra e deritanishme e leximit", v2_p_after1: "Pas shkallës 1", v2_p_wip: "Në përgatitje: tingujt po kontrollohen", v2_old_course: "Kursi i deritanishëm mbetet në dispozicion:", v2_old_link: "kursi i deritanishëm", v2_no_audio: "Tingulli nuk është ende në dispozicion. Do të shtohet sapo të ketë një incizim të kontrolluar.", v2_audio_offline: "Pa internet ky tingull nuk është ende në dispozicion. Te «Tingujt dhe kontrolli» mund të ngarkohet në pajisje.", v2_audio_fail: "Tingulli nuk u luajt dot. Të lutem prek përsëri.", v2_src_qll: "Tingulli: quranlesenlernen.de (Ferhat Fidan), i lejuar për përdorim privat", v2_src_own: "Tingulli: incizim i yti ose i importuar", v2_src_device: "Tingulli: i ruajtur në këtë pajisje", v2_checked: "i kontrolluar nga mësuesi", v2_unchecked: "ende i pakontrolluar nga mësuesi", v2_audio_p: "Çdo tingull i kursit ka një shenjë të qëndrueshme. Një tingull llogaritet i gatshëm vetëm kur mësuesi e ka dëgjuar dhe e ka konfirmuar.", v2_a_type: "Lloji", v2_a_need: "nevojiten", v2_a_have: "ekzistojnë", v2_a_ok: "të kontrolluar", v2_a_bad: "gabim", v2_a_names: "Emrat e shkronjave (shkalla 1)", v2_audio_rest: "Për shkallët 2 dhe 3 (zanoret, rrokjet, shenjat) mungojnë ende incizime. Burimi i preferuar: Noorani Qaida (i lejuar privatisht), sapo të vijnë skedarët.", v2_review_h: "Dëgjo dhe konfirmo tingujt", v2_review_p: "Për mësuesin: dëgjo çdo emër dhe shëno «në rregull» ose «gabim». Ruhet vetëm në këtë pajisje.", v2_a_fits: "në rregull", v2_a_wrong: "gabim", v2_a_import: "Inçizo, ruaj ose ngarko incizime",
      kh_title: 'Hatmja', kh_pages: '{n} nga {m} faqe të lexuara', kh_today: 'Sot: {n} nga {m} faqe',
      kh_until: 'Synimi deri më {d} · edhe {n} ditë', kh_none: 'Ende pa synim. Zgjidh për sa ditë dëshiron ta lexosh gjithë Kuranin.',
      kh_goal: 'Synimi: gjithë Kurani brenda', kh_days: '{n} ditë', kh_count: 'Hatme të përfunduara: {n}',
      kh_auto: 'Faqja shënohet e lexuar kur recituesi lexon fjalën e fundit të saj. Mund ta shënosh edhe vetë te titulli i faqes.',
      kh_new: 'Fillo hatme të re', kh_new_done: 'Hatmja u përfundua – fillo të renë', kh_new_q: 'Fshi faqet e lexuara dhe fillo nga e para? Prek edhe një herë',
      kh_complete: 'Të gjitha faqet janë lexuar.', pg_read: 'E lexuar', pg_mark: 'Shëno si të lexuar',
      read_on: 'Vazhdo leximin', bm_title: 'Shenjat e leximit', bm_add: 'Vendos shenjë', bm_added: 'Shenja u vendos',
      bm_del: 'Fshi shenjën', bm_none: 'Ende pa shenja. Në tekst prek një fjalë, pastaj «Vendos shenjë».',
      all_order: 'Të gjitha suret (sipas renditjes në Kuran)',
      lv6: 'Lexim i rrjedhshëm', lv6_s: 'Gjithë surja si tekst i plotë: fjalë, fjali, ajet, faqe – lexo bashkë me recituesin',
      unit: 'Sa të lexohet', u_word: 'Fjalë', u_sent: 'Fjali', u_aya: 'Ajet', u_page: 'Faqe', u_surah: 'Surja',
      flow_hint: 'Zgjidh sa të lexohet, pastaj prek cilëndo fjalë në tekst: leximi fillon nga ajo fjalë. Ose prek «Luaj». Fjala që lexohet ndriçohet. Fjali = deri te shenja e pushimit (ۚ ۖ ۗ) ose fundi i ajetit.',
      page: 'Faqja', prev_unit: 'Pjesa e kaluar', next_unit: 'Pjesa tjetër',
      title: 'Mëso leximin e Kuranit', sub: 'Hap pas hapi, me audio',
      lv1: 'Shkronjat', lv1_s: 'Të 28 shkronjat, format dhe shqiptimi',
      lv2: 'Shenjat', lv2_s: 'Zanoret, tenvini, sukuni, teshdidi, hemzeja, zgjatimet',
      lv3: 'Lidhja e fjalëve', lv3_s: 'Shemsije e kamerije, fjala Allah, hemzetul vasl, këshilla',
      lv4: 'Fjalë për fjalë', lv4_s: 'Dëgjo dhe përsërit çdo fjalë veç e veç',
      lv5: 'Ajet për ajet', lv5_s: 'Lexo bashkë me recituesin dhe përsërit',
      step: 'Hapi', continue: 'Vazhdo mësimin', start: 'Fillo', done_n: 'Mësuar {n} nga {m}',
      mark_done: 'E mësova', is_done: 'E mësuar', next: 'Mësimi tjetër', prev: 'Mësimi i kaluar',
      intro: 'Hyrje', vowels: 'Zanoret', tanwin: 'Tenvini', sukun: 'Sukuni', shadda: 'Teshdidi (dyfishuesi)', hamza: 'Hemzeja',
      madd_a: 'Zgjatimi: “e” bëhet “a” e gjatë', madd_i: 'Zgjatimi: “i” e gjatë', madd_u: 'Zgjatimi: “u” e gjatë',
      join: 'Lidhja e fjalëve', dropmadd: 'Rënia e zgjatimeve', allah: 'Shqiptimi i fjalës “Allah”', wasl: 'Hemzetul vasli',
      similar: 'Shkronjat e ngjashme', tips: 'Rregulla dhe udhëzime për leximin',
      forms: 'Si shkruhet', f_iso: 'ndaras', f_ini: 'fillim', f_med: 'mes', f_fin: 'fund',
      with_vowels: 'Me tri zanoret – prek për ta dëgjuar', in_word: 'Në fjalë: në fillim, në mes, në fund',
      examples: 'Shembuj nga Kurani – prek fjalën për ta dëgjuar', play_all: 'Dëgjoji të gjitha', play: 'Luaj', stop: 'Ndalo',
      speed: 'Shpejtësia', repeat: 'Përsërit', gap: 'Pushim', forever: 'pa fund',
      loading_ex: 'Po ngarkohen shembujt nga Kurani (vetëm herën e parë) …', failed: 'Nuk u ngarkua. Kontrollo internetin.', retry: 'Provo sërish',
      ai_note: 'Përkthim automatik (AI) nga botimi gjerman.', show_orig: 'Shfaq origjinalin', source: 'Burimi', book: 'Libri',
      translit: 'Transliterimi', translation: 'Përkthimi', auto_next: 'Pastaj vazhdo automatikisht', reciter: 'Recituesi',
      offline: 'Ruaje për offline', offline_ok: 'U ruajt – punon edhe pa internet', saving: 'Po ruhet …',
      juz_amma: 'Suret e shkurtra (Xhuzi Amme)', all_surahs: 'Të gjitha suret', aya: 'Ajeti',
      word_hint: 'Prek një fjalë për ta dëgjuar. Butoni «Luaj» e lexon ajetin fjalë për fjalë.',
      aya_hint: 'Recituesi-mësues e lexon ajetin ngadalë, pastaj ka pushim që ta përsëritësh.',
      aya_hint2: 'Prek «Luaj» për ta dëgjuar ajetin. Fjala që lexohet ndriçohet.',
      context: 'Dëgjo të lidhur (nga recitimi)', light: 'lexohet “L”', heavy_l: 'lexohet “LL”',
      g_in: 'Tenvini me “in”', g_un: 'Tenvini me “un”', g_an: 'Tenvini me “en”',
      g_qamar: 'Huruf kamerije – lami lexohet', g_shams: 'Huruf shemsije – lami nuk lexohet',
      g_el: 'Me nyjën “el” (ٱل) – lexohet me “e”', g_vi: 'Fjalë të tjera – lexohet me “i”', g_vu: 'Fjalë të tjera – lexohet me “u”',
      g_skip: 'Brenda leximit – nuk lexohet', g_a: 'me fet’ha', g_i: 'me kesra', g_u: 'me ḍamme', g_s: 'me sukun',
      no_ex: 'Nuk u gjetën shembuj në suret e ngarkuara.', heavy_badge: 'shkronjë e rëndë', right_badge: 'lidhet vetëm nga e djathta',
      sound: 'Shqiptimi', letters: 'shkronja', lessons: 'mësime', surahs: 'sure',
      sources: 'Burimet', reset: 'Fshi përparimin', reset_q: 'Ta fshij gjithë përparimin e mësimit?', set_title: 'Mësimi i Kuranit',
      w_title: 'Mëso leximin', ok: 'Mirë', open_book: 'Hape librin (PDF)', surah_done: 'E mësova këtë sure',
      teacher: 'Këshillë nga libri: shqiptimin mësoje edhe te dikush që e njeh mirë.'
    },
    de: {
      k_title: 'Kurs Schritt für Schritt', k_home: 'Der ganze Kurs von quranlesenlernen.de: Buchstaben, Zeichen, Lesen, mit Ton und Übungen.', k_sub: 'Die Lektionen der Reihe nach durcharbeiten. Jeden Ton kannst du anhören, auch Silbe für Silbe.', k_de_only: 'Die Texte dieses Kurses gibt es nur auf Deutsch. Töne und Bilder gelten für alle Sprachen.', k_src: 'Quelle: quranlesenlernen.de (Ferhat Fidan). Nur für den privaten Gebrauch, nur auf diesem Gerät gespeichert.', k_chapter: 'Kapitel', k_off: 'Bilder und Töne für offline speichern (ca. 13 MB)', k_off_part: '{n} von {m} gespeichert. Mit Internet nochmals versuchen.', k_update: 'Kurs neu laden', k_play: 'Anhören', k_single: 'Einzeln:', k_single_all: 'Einzeln nacheinander', k_write: 'Schreiben üben', k_solution: 'Lösung zeigen', k_quiz: 'Hörübung', k_quiz_s: 'Hör zu und tippe das richtige Bild an.', k_quiz_start: 'Übung starten', k_q: 'Frage {n} von {m}', k_right: 'Richtig!', k_wrong: 'Leider falsch. Das richtige Bild ist markiert.', k_next: 'Weiter', k_score: '{n} von {m} richtig', k_again: 'Nochmals',
      lib_title: 'Eigene Audio-Bibliothek', lib_info: 'Audiodateien aus der privaten Sakina-Audio-Bibliothek auswählen (z. B. Noorani Qaida, Aufnahmen einer Lehrerin). Passende Dateien werden den Kacheln zugeordnet und nur auf diesem Gerät gespeichert. Eigene Aufnahmen bleiben unverändert.', lib_pick: 'Audiodateien oder ZIP-Paket auswählen', lib_zip_fail: 'Die ZIP-Datei konnte nicht gelesen werden.', lib_done: '{n} Dateien übernommen, {s} übersprungen (unbekannt oder schon eine eigene Aufnahme).', lib_fail: 'Die Zuordnungsliste konnte nicht geladen werden.', pack_title: 'Buchstabennamen von quranlesenlernen.de', pack_info: 'Die Seite erlaubt Downloads nur für den privaten Gebrauch. Darum werden die Töne nur auf diesem Gerät gespeichert.', pack_load: 'Buchstabennamen auf dieses Gerät laden', pack_again: 'Erneut laden', pack_loading: 'Lade {n} / {m} …', pack_done: '{n} Buchstabennamen auf diesem Gerät gespeichert.', pack_fail: 'Das Laden hat nicht geklappt. Bitte Internet prüfen.', pack_credit: 'Buchstabennamen: quranlesenlernen.de (Ferhat Fidan), nur für den privaten Gebrauch.',
      q_name: 'Name des Buchstabens', q_name_s: 'Antippen, um den Namen zu hören.',
      q_short: 'Mit den drei Vokalen', q_short_s: 'Fatḥa (a), Kasra (i), Ḍamma (u).',
      q_tanwin: 'Tanwīn', q_tanwin_s: 'Doppelte Zeichen: am Ende wird ein «n» gesprochen.',
      q_long: 'Dehnung (Madd)', q_long_s: 'Der Vokal wird zwei Takte lang gezogen.',
      q_sukun: 'Sukūn', q_sukun_s: 'Der Buchstabe ohne Vokal wird an den Vokal davor gebunden.',
      q_shadda: 'Schadda', q_shadda_s: 'Der Buchstabe wird doppelt gelesen: einmal mit Sukūn, einmal mit Vokal.',
      q_audio_note: 'Wo es noch keine Aufnahme der Silbe gibt, hörst du ein Koranwort mit dieser Silbe (Husary). Das Wort steht unter der Kachel.',
      rec_title: 'Aufnahmen', rec_intro: 'Hier kann ein Lehrer jede Silbe einmal einsprechen. Oder ihr wählt eine Tondatei vom Gerät. Die Aufnahmen bleiben nur auf diesem Gerät.',
      rec_mode: 'Aufnahme-Modus (für den Lehrer)', rec_count: '{n} von {m} Silben aufgenommen', rec_missing: 'Nach Buchstaben', rec_left: 'noch {n}',
      rec_start: 'Aufnehmen', rec_stop: 'Aufnahme beenden', rec_again: 'Neu aufnehmen', rec_del: 'Löschen', rec_file: 'Datei wählen', rec_nomic: 'Mikrofon nicht erlaubt',
      rec_export: 'Aufnahmen als Datei sichern', rec_import: 'Aufnahmen aus Datei laden', rec_exported: '{n} Aufnahmen gesichert.', rec_imported: '{n} Aufnahmen geladen.', rec_bad: 'Die Datei konnte nicht gelesen werden.', rec_unsupported: 'Dieser Browser kann nicht aufnehmen.', rec_save_fail: 'Die Aufnahme konnte nicht gespeichert werden (Speicher voll?).', rec_imp_preview: 'In der Datei: {n} neue Aufnahmen, {m} gibt es auf diesem Gerät schon, {x} übersprungen (unbekannt oder kein Audio).', rec_imp_add: 'Nur neue übernehmen', rec_imp_replace: 'Übernehmen und vorhandene ersetzen', rec_imp_none: 'keine gültige Aufnahme', cancel: 'Abbrechen',
      v2_title: "Buchstaben lernen", v2_lead: "Wir beginnen bei null. Jeder Schritt wird dir gezeigt und erklärt. Erst lernen, dann üben.", v2_begin: "Jetzt beginnen", v2_begin_s: "Zuerst: wie man Arabisch liest. Dann der erste Buchstabe.", v2_continue: "Weiterlernen", v2_all: "Alle Buchstaben", v2_all_s: "28 Buchstaben einzeln lernen und nachschlagen", v2_path: "Mein Lernweg", v2_path_s: "Vom ersten Buchstaben bis zur ersten Sure", v2_rep: "Wiederholen", v2_rep_s: "Nur was du schon gelernt hast ({n} Buchstaben)", v2_page: "Ganze Seite lesen", v2_page_s: "Der bisherige Lesemodus, unverändert", v2_audio_t: "Töne und Prüfung (für die Lehrperson)", v2_intro_t: "Erste Schritte", v2_dir_h: "So lesen wir Arabisch", v2_dir_p: "Arabisch liest man von rechts nach links. Wir beginnen also rechts und lesen nach links, wie der Pfeil zeigt.", v2_dir_note: "Du musst die Zeichen hier noch nicht kennen. Sie werden gleich einzeln erklärt.", v2_how_h: "So lernst du jeden Buchstaben", v2_how_1: "Du siehst den Buchstaben gross und hörst seinen Namen.", v2_how_2: "Du sprichst den Namen nach, so oft du willst.", v2_how_3: "Du lernst, woran man ihn erkennt, und siehst, wie er im Wort aussieht.", v2_how_4: "Erst wenn eine kleine Gruppe gelernt ist, vergleichen wir die Buchstaben.", v2_btn_h: "Die Knöpfe", v2_btn_p: "Mit «Anhören» hörst du den Ton. «Noch einmal» spielt ihn wieder. Unten rechts geht es weiter, unten links zurück. Die App merkt sich, wo du bist.", v2_first: "Ersten Buchstaben lernen", v2_s0: "Kennenlernen", v2_s1: "Merkmal und Laut", v2_s2: "Schreibformen", v2_meet: "Das ist der Buchstabe {name}. Schau ihn dir in Ruhe an und hör dir seinen Namen an.", v2_listen: "Anhören", v2_listen_name: "Namen anhören", v2_again: "Noch einmal", v2_say: "Sprich den Namen nach. Du kannst so oft hören und nachsprechen, wie du möchtest.", v2_name_vs_sound_q: "Name oder Laut?", v2_name_vs_sound: "Du hörst hier den Namen des Buchstabens. Wie er im Wort klingt, hängt von kleinen Zeichen über oder unter ihm ab. Diese Zeichen lernst du nach dem Alphabet, Schritt für Schritt.", v2_alif_note: "Alif ist ein besonderer Buchstabe: Er kann ein Hamza tragen oder ein langes a anzeigen. Beides wird später einzeln erklärt.", v2_look: "Woran du ihn erkennst", v2_sound_h: "Wie man ihn ausspricht (aus dem Lehrbuch)", v2_book_src: "Name und Lautbeschreibung: Kastrati & Abazi, «Das quranische Alphabet».", v2_strong: "Dies ist ein starker Buchstabe: Er wird kräftig und tief ausgesprochen.", v2_sound_later: "Den gelesenen Laut mit Vokal hörst du in Stufe 2 (Vokale).", v2_dots0: "Er hat keinen Punkt. Achte auf seine Form.", v2_dots1u: "Er hat einen Punkt unten.", v2_dots1o: "Er hat einen Punkt oben.", v2_dots2u: "Er hat zwei Punkte unten.", v2_dots2o: "Er hat zwei Punkte oben.", v2_dots3o: "Er hat drei Punkte oben.", v2_noleft_short: "Er verbindet sich nicht mit dem Buchstaben links von ihm.", v2_forms_p: "Im Wort sieht ein Buchstabe je nach Stelle etwas anders aus. Hier sind seine Formen:", v2_f_iso: "allein", v2_f_ini: "am Anfang", v2_f_med: "in der Mitte", v2_f_fin: "am Ende", v2_stroke: "Der waagrechte Strich zeigt, wo der Buchstabe mit dem Nachbarn verbunden ist. Er gehört nicht zum Buchstaben.", v2_noleft: "Dieser Buchstabe verbindet sich nur mit dem Buchstaben rechts davor, nie mit dem nächsten links. Darum hat er nur zwei Formen.", v2_forms_same_name: "Der Name bleibt in jeder Form gleich. Darum hörst du bei jeder Form denselben Namen.", v2_to_s1: "Merkmal und Laut", v2_to_s2: "Schreibformen ansehen", v2_next_letter: "Nächster Buchstabe", v2_to_check: "Gelerntes vergleichen", v2_to_all: "Zur Übersicht", v2_back: "Zurück", v2_slow: "Langsamer abspielen", v2_free_note: "Nachschlagen: Das ändert deinen Lernweg nicht.", v2_check: "Vergleich", v2_checkall: "Alle Buchstaben wiederholen", v2_check_p: "Du hast diese Buchstaben gelernt. Schau sie dir noch einmal an und tippe sie an, um den Namen zu hören.", v2_checkall_p: "Du hast alle 28 Buchstaben gelernt. Schau sie dir noch einmal an. Danach kommt eine gemischte Wiederholung.", v2_check_go: "Ich bin bereit", v2_check_locked: "Diese Buchstaben hast du noch nicht gelernt. Wir fragen nichts ab, was noch nicht erklärt wurde.", v2_learn_first: "Zuerst lernen", v2_which: "Welcher Buchstabe ist {name}?", v2_right: "Richtig.", v2_next_q: "Weiter", v2_wrong: "Das war {a}. Schau noch einmal hin und versuche es nochmals.", v2_relearn: "Diesen Buchstaben nochmals ansehen", v2_no_pressure: "Kein Zeitdruck. Fehler sind normal und helfen beim Lernen.", v2_check_done: "Gut gemacht. Diese Gruppe hast du abgeschlossen.", v2_weak: "Diese Buchstaben kannst du dir noch einmal ansehen:", v2_again_check: "Noch einmal", v2_done_t: "Alphabet gelernt", v2_done_p: "Du kennst jetzt alle 28 Buchstaben, ihre Namen und Formen.", v2_done_next: "Als Nächstes kommen die Vokale. Diese Stufe wird gerade mit geprüften Tönen vorbereitet.", v2_all_p: "Tippe auf einen Buchstaben. Du kannst ihn in Ruhe kennenlernen, auch wenn du ihn noch nie gesehen hast.", v2_rep_empty: "Hier findest du später die Buchstaben, die du gelernt hast.", v2_rep_p: "Du hast {n} Buchstaben gelernt.", v2_rep_weak: "Diese waren schwierig:", v2_rep_go: "Kurz wiederholen", v2_path_p: "Jede Stufe baut auf der vorherigen auf. Beginne mit Stufe 1.", v2_p1: "Buchstaben lernen", v2_p1_s: "28 Buchstaben, Namen und Formen ({n} gelernt)", v2_p2: "Kurze Vokale", v2_p2_s: "Fatha, Kasra und Damma, einzeln erklärt", v2_p3: "Silben und Lesezeichen", v2_p3_s: "Lange Vokale, Sukun, Schadda, Tanwin, Hamza und mehr", v2_p4: "Wörter lesen", v2_p4_s: "Echte Koranwörter, Teil für Teil", v2_p5: "Wörter verbinden", v2_p5_s: "Mehrere Wörter, Aya für Aya", v2_p6: "Ganze Seite lesen", v2_p6_s: "Der bisherige Lesemodus", v2_p_after1: "Nach Stufe 1", v2_p_wip: "In Vorbereitung: Töne werden geprüft", v2_old_course: "Der bisherige Kurs bleibt verfügbar:", v2_old_link: "bisheriger Kurs", v2_no_audio: "Ton noch nicht verfügbar. Er wird ergänzt, sobald eine geprüfte Aufnahme vorliegt.", v2_audio_offline: "Ohne Internet ist dieser Ton noch nicht verfügbar. Unter «Töne und Prüfung» kann er aufs Gerät geladen werden.", v2_audio_fail: "Der Ton konnte nicht abgespielt werden. Bitte nochmals tippen.", v2_src_qll: "Ton: quranlesenlernen.de (Ferhat Fidan), privat erlaubt", v2_src_own: "Ton: eigene oder importierte Aufnahme", v2_src_device: "Ton: auf diesem Gerät gespeichert", v2_checked: "von Lehrperson geprüft", v2_unchecked: "noch nicht von einer Lehrperson geprüft", v2_audio_p: "Jeder Ton des Kurses hat eine feste Kennung. Ein Ton zählt erst als fertig, wenn eine Lehrperson ihn angehört und bestätigt hat.", v2_a_type: "Art", v2_a_need: "benötigt", v2_a_have: "vorhanden", v2_a_ok: "geprüft", v2_a_bad: "falsch", v2_a_names: "Buchstabennamen (Stufe 1)", v2_audio_rest: "Für Stufe 2 und 3 (Vokale, Silben, Zeichen) fehlen noch Aufnahmen. Bevorzugte Quelle: Noorani Qaida (privat erlaubt), sobald die Dateien vorliegen.", v2_review_h: "Töne anhören und bestätigen", v2_review_p: "Für die Lehrperson: Jeden Namen anhören und mit «passt» oder «falsch» markieren. Das wird nur auf diesem Gerät gespeichert.", v2_a_fits: "passt", v2_a_wrong: "falsch", v2_a_import: "Aufnahmen aufnehmen, sichern oder laden",
      kh_title: 'Hatme', kh_pages: '{n} von {m} Seiten gelesen', kh_today: 'Heute: {n} von {m} Seiten',
      kh_until: 'Ziel bis {d} · noch {n} Tage', kh_none: 'Noch kein Ziel. Wähle, in wie vielen Tagen du den ganzen Koran lesen möchtest.',
      kh_goal: 'Ziel: ganzer Koran in', kh_days: '{n} Tagen', kh_count: 'Abgeschlossene Hatme: {n}',
      kh_auto: 'Eine Seite gilt als gelesen, wenn der Rezitator ihr letztes Wort gelesen hat. Du kannst sie auch selbst beim Seitentitel abhaken.',
      kh_new: 'Neue Hatme beginnen', kh_new_done: 'Hatme abgeschlossen – neue beginnen', kh_new_q: 'Gelesene Seiten löschen und neu beginnen? Nochmals tippen',
      kh_complete: 'Alle Seiten sind gelesen.', pg_read: 'Gelesen', pg_mark: 'Als gelesen markieren',
      read_on: 'Weiterlesen', bm_title: 'Lesezeichen', bm_add: 'Lesezeichen setzen', bm_added: 'Lesezeichen gesetzt',
      bm_del: 'Lesezeichen löschen', bm_none: 'Noch keine Lesezeichen. Tippe im Text auf ein Wort, dann auf «Lesezeichen setzen».',
      all_order: 'Alle Suren (Reihenfolge im Koran)',
      lv6: 'Fliessend lesen', lv6_s: 'Die ganze Sure als Fliesstext: Wort, Satz, Aya, Seite – begleitet vom Rezitator',
      unit: 'Wie viel lesen', u_word: 'Wort', u_sent: 'Satz', u_aya: 'Aya', u_page: 'Seite', u_surah: 'Sure',
      flow_hint: 'Wähle, wie viel gelesen wird, dann tippe auf ein beliebiges Wort im Text: Ab diesem Wort wird gelesen. Oder tippe auf «Abspielen». Das gelesene Wort wird hervorgehoben. Satz = bis zum Pausenzeichen (ۚ ۖ ۗ) oder Aya-Ende.',
      page: 'Seite', prev_unit: 'Vorheriger Abschnitt', next_unit: 'Nächster Abschnitt',
      title: 'Koran lesen lernen', sub: 'Schritt für Schritt, mit Audio',
      lv1: 'Buchstaben', lv1_s: 'Alle 28 Buchstaben, ihre Formen und Aussprache',
      lv2: 'Zeichen', lv2_s: 'Vokale, Tanwin, Sukun, Schadda, Hamza, Dehnung',
      lv3: 'Wörter verbinden', lv3_s: 'Sonnen- und Mondbuchstaben, «Allah», Hamzatul-Wasl, Tipps',
      lv4: 'Wort für Wort', lv4_s: 'Jedes Wort einzeln hören und nachsprechen',
      lv5: 'Aya für Aya', lv5_s: 'Mit dem Rezitator mitlesen und nachsprechen',
      step: 'Stufe', continue: 'Weiterlernen', start: 'Beginnen', done_n: '{n} von {m} gelernt',
      mark_done: 'Gelernt', is_done: 'Gelernt', next: 'Nächste Lektion', prev: 'Vorherige Lektion',
      intro: 'Einführung', vowels: 'Die drei kurzen Vokale', tanwin: 'Tanwin', sukun: 'Sukun', shadda: 'Schadda (Verdopplung)', hamza: 'Hamza',
      madd_a: 'Dehnung: langes a', madd_i: 'Dehnung: langes i', madd_u: 'Dehnung: langes u',
      join: 'Das Verbinden der Wörter', dropmadd: 'Wegfall der Dehnung', allah: 'Die Aussprache des Wortes «Allah»', wasl: 'Hamzatul-Wasl',
      similar: 'Ähnliche Buchstaben', tips: 'Regeln und Tipps zum Lesen',
      forms: 'So wird er geschrieben', f_iso: 'allein', f_ini: 'Anfang', f_med: 'Mitte', f_fin: 'Ende',
      with_vowels: 'Mit den drei Vokalen – antippen zum Anhören', in_word: 'Im Wort: am Anfang, in der Mitte, am Ende',
      examples: 'Beispiele aus dem Koran – Wort antippen zum Anhören', play_all: 'Alle anhören', play: 'Abspielen', stop: 'Stopp',
      speed: 'Tempo', repeat: 'Wiederholen', gap: 'Pause', forever: 'endlos',
      loading_ex: 'Beispiele aus dem Koran werden geladen (nur beim ersten Mal) …', failed: 'Konnte nicht geladen werden. Internet prüfen.', retry: 'Nochmals',
      ai_note: 'KI-Übersetzung aus der deutschen Ausgabe.', show_orig: 'Original anzeigen', source: 'Quelle', book: 'Buch',
      translit: 'Umschrift', translation: 'Übersetzung', auto_next: 'Danach automatisch weiter', reciter: 'Rezitator',
      offline: 'Für offline speichern', offline_ok: 'Gespeichert – geht jetzt auch ohne Internet', saving: 'Speichere …',
      juz_amma: 'Kurze Suren (Juz ʿAmma)', all_surahs: 'Alle Suren', aya: 'Aya',
      word_hint: 'Tippe auf ein Wort, um es zu hören. Der Knopf «Abspielen» liest die Aya Wort für Wort.',
      aya_hint: 'Der Lehr-Rezitator liest die Aya langsam, danach bleibt eine Pause zum Nachsprechen.',
      aya_hint2: 'Tippe auf «Abspielen», um die Aya zu hören. Das gelesene Wort wird hervorgehoben.',
      context: 'Verbunden anhören (aus der Rezitation)', light: 'hell (L)', heavy_l: 'dunkel (LL)',
      g_in: 'Tanwin mit «in»', g_un: 'Tanwin mit «un»', g_an: 'Tanwin mit «än»',
      g_qamar: 'Mondbuchstaben – Lam wird gelesen', g_shams: 'Sonnenbuchstaben – Lam wird nicht gelesen',
      g_el: 'Mit «al» (ٱل) – gelesen mit «ä»', g_vi: 'Andere Wörter – gelesen mit «i»', g_vu: 'Andere Wörter – gelesen mit «u»',
      g_skip: 'Mitten im Lesen – wird übersprungen', g_a: 'mit Fatḥa', g_i: 'mit Kassra', g_u: 'mit Ḍamma', g_s: 'mit Sukun',
      no_ex: 'Keine passenden Beispiele in den geladenen Suren.', heavy_badge: 'starker Buchstabe', right_badge: 'verbindet nur nach rechts',
      sound: 'Aussprache', letters: 'Buchstaben', lessons: 'Lektionen', surahs: 'Suren',
      sources: 'Quellen', reset: 'Fortschritt zurücksetzen', reset_q: 'Den ganzen Lernfortschritt löschen?', set_title: 'Koran lesen lernen',
      w_title: 'Lesen lernen', ok: 'OK', open_book: 'Buch öffnen (PDF)', surah_done: 'Diese Sure gelernt',
      teacher: 'Tipp aus dem Buch: die Aussprache zusätzlich bei jemandem üben, der sie gut beherrscht.'
    },
    en: {
      k_title: 'Step-by-step course', k_home: 'The full course from quranlesenlernen.de: letters, signs, reading, with audio and exercises.', k_sub: 'Work through the lessons in order. You can listen to every sound, even syllable by syllable.', k_de_only: 'The texts of this course exist in German only. Sounds and pictures work for every language.', k_src: 'Source: quranlesenlernen.de (Ferhat Fidan). Private use only, stored on this device only.', k_chapter: 'Chapter', k_off: 'Save pictures and sounds for offline use (about 13 MB)', k_off_part: '{n} of {m} saved. Try again with internet.', k_update: 'Reload course', k_play: 'Listen', k_single: 'One by one:', k_single_all: 'Each in turn', k_write: 'Practise writing', k_solution: 'Show solution', k_quiz: 'Listening exercise', k_quiz_s: 'Listen and tap the right picture.', k_quiz_start: 'Start exercise', k_q: 'Question {n} of {m}', k_right: 'Correct!', k_wrong: 'Not quite. The right picture is marked.', k_next: 'Next', k_score: '{n} of {m} correct', k_again: 'Again',
      lib_title: 'Own audio library', lib_info: 'Choose audio files from the private Sakina audio library (e.g. Noorani Qaida, a teacher\'s recordings). Matching files are assigned to the tiles and stored on this device only. Your own recordings stay as they are.', lib_pick: 'Choose audio files or a ZIP package', lib_zip_fail: 'The ZIP file could not be read.', lib_done: '{n} files added, {s} skipped (unknown or already recorded).', lib_fail: 'The assignment list could not be loaded.', pack_title: 'Letter names from quranlesenlernen.de', pack_info: 'The site allows downloads for private use only. So the sounds are stored on this device only.', pack_load: 'Load letter names onto this device', pack_again: 'Load again', pack_loading: 'Loading {n} / {m} …', pack_done: '{n} letter names saved on this device.', pack_fail: 'Loading did not work. Please check the internet connection.', pack_credit: 'Letter names: quranlesenlernen.de (Ferhat Fidan), for private use only.',
      q_name: 'Name of the letter', q_name_s: 'Tap to hear the name.',
      q_short: 'With the three vowels', q_short_s: 'Fatḥa (a), kasra (i), ḍamma (u).',
      q_tanwin: 'Tanwīn', q_tanwin_s: 'Double marks: an «n» is spoken at the end.',
      q_long: 'Lengthening (madd)', q_long_s: 'The vowel is held for two counts.',
      q_sukun: 'Sukūn', q_sukun_s: 'The letter without a vowel joins the vowel before it.',
      q_shadda: 'Shadda', q_shadda_s: 'The letter is read twice: once with sukūn, once with a vowel.',
      q_audio_note: 'Where there is no recording of the syllable yet, you hear a Quran word with this syllable (Husary). The word is shown under the tile.',
      rec_title: 'Recordings', rec_intro: 'Here a teacher can record each syllable once. Or choose an audio file from the device. Recordings stay on this device only.',
      rec_mode: 'Recording mode (for the teacher)', rec_count: '{n} of {m} syllables recorded', rec_missing: 'By letter', rec_left: '{n} left',
      rec_start: 'Record', rec_stop: 'Stop recording', rec_again: 'Record again', rec_del: 'Delete', rec_file: 'Choose file', rec_nomic: 'Microphone not allowed',
      rec_export: 'Save recordings as a file', rec_import: 'Load recordings from a file', rec_exported: '{n} recordings saved.', rec_imported: '{n} recordings loaded.', rec_bad: 'The file could not be read.', rec_unsupported: 'This browser cannot record.', rec_save_fail: 'The recording could not be saved (storage full?).', rec_imp_preview: 'In the file: {n} new recordings, {m} already exist on this device, {x} skipped (unknown or not audio).', rec_imp_add: 'Add new ones only', rec_imp_replace: 'Add and replace existing', rec_imp_none: 'no valid recording', cancel: 'Cancel',
      v2_title: "Learn the letters", v2_lead: "We start from zero. Every step is shown and explained. First learn, then practise.", v2_begin: "Start now", v2_begin_s: "First: how Arabic is read. Then the first letter.", v2_continue: "Continue learning", v2_all: "All letters", v2_all_s: "Learn and look up the 28 letters one by one", v2_path: "My learning path", v2_path_s: "From the first letter to the first surah", v2_rep: "Review", v2_rep_s: "Only what you have already learned ({n} letters)", v2_page: "Read whole pages", v2_page_s: "The existing reading mode, unchanged", v2_audio_t: "Sounds and review (for the teacher)", v2_intro_t: "First steps", v2_dir_h: "How we read Arabic", v2_dir_p: "Arabic is read from right to left. So we start on the right and read to the left, as the arrow shows.", v2_dir_note: "You do not need to know these signs yet. They are explained one by one.", v2_how_h: "How you learn each letter", v2_how_1: "You see the letter large and hear its name.", v2_how_2: "You repeat the name as often as you like.", v2_how_3: "You learn how to recognise it and see how it looks in a word.", v2_how_4: "Only after a small group is learned do we compare the letters.", v2_btn_h: "The buttons", v2_btn_p: "«Listen» plays the sound. «Again» plays it once more. Bottom right goes on, bottom left goes back. The app remembers where you are.", v2_first: "Learn the first letter", v2_s0: "Meet the letter", v2_s1: "Feature and sound", v2_s2: "Written forms", v2_meet: "This is the letter {name}. Take your time to look at it and listen to its name.", v2_listen: "Listen", v2_listen_name: "Listen to the name", v2_again: "Again", v2_say: "Say the name after it. You can listen and repeat as often as you like.", v2_name_vs_sound_q: "Name or sound?", v2_name_vs_sound: "Here you hear the name of the letter. How it sounds in a word depends on small signs above or below it. You learn these signs after the alphabet, step by step.", v2_alif_note: "Alif is a special letter: it can carry a hamza or show a long a. Both are explained separately later.", v2_look: "How to recognise it", v2_sound_h: "How it is pronounced (from the textbook)", v2_book_src: "Name and sound description: Kastrati & Abazi, “Das quranische Alphabet” (AI translation from German).", v2_strong: "This is a strong letter: it is pronounced firmly and deep.", v2_sound_later: "You hear the read sound with a vowel in stage 2 (vowels).", v2_dots0: "It has no dot. Pay attention to its shape.", v2_dots1u: "It has one dot below.", v2_dots1o: "It has one dot above.", v2_dots2u: "It has two dots below.", v2_dots2o: "It has two dots above.", v2_dots3o: "It has three dots above.", v2_noleft_short: "It does not connect to the letter on its left.", v2_forms_p: "In a word a letter looks a little different depending on its position. These are its forms:", v2_f_iso: "alone", v2_f_ini: "at the start", v2_f_med: "in the middle", v2_f_fin: "at the end", v2_stroke: "The horizontal line shows where the letter joins its neighbour. It is not part of the letter.", v2_noleft: "This letter only connects to the letter on its right, never to the next one on the left. So it has only two forms.", v2_forms_same_name: "The name stays the same in every form. So you hear the same name for every form.", v2_to_s1: "Feature and sound", v2_to_s2: "See the written forms", v2_next_letter: "Next letter", v2_to_check: "Compare what you learned", v2_to_all: "To the overview", v2_back: "Back", v2_slow: "Play more slowly", v2_free_note: "Looking up: this does not change your learning path.", v2_check: "Comparison", v2_checkall: "Review all letters", v2_check_p: "You have learned these letters. Look at them once more and tap them to hear the name.", v2_checkall_p: "You have learned all 28 letters. Look at them once more. Then comes a mixed review.", v2_check_go: "I am ready", v2_check_locked: "You have not learned these letters yet. We never ask about something that was not explained.", v2_learn_first: "Learn first", v2_which: "Which letter is {name}?", v2_right: "Correct.", v2_next_q: "Next", v2_wrong: "That was {a}. Look again and try once more.", v2_relearn: "Look at this letter again", v2_no_pressure: "No time pressure. Mistakes are normal and help you learn.", v2_check_done: "Well done. You finished this group.", v2_weak: "You can look at these letters once more:", v2_again_check: "Again", v2_done_t: "Alphabet learned", v2_done_p: "You now know all 28 letters, their names and forms.", v2_done_next: "Next come the vowels. This stage is being prepared with reviewed sounds.", v2_all_p: "Tap a letter. You can get to know it calmly, even if you have never seen it.", v2_rep_empty: "Here you will later find the letters you have learned.", v2_rep_p: "You have learned {n} letters.", v2_rep_weak: "These were difficult:", v2_rep_go: "Short review", v2_path_p: "Each stage builds on the one before. Start with stage 1.", v2_p1: "Learn the letters", v2_p1_s: "28 letters, names and forms ({n} learned)", v2_p2: "Short vowels", v2_p2_s: "Fatha, kasra and damma, explained one by one", v2_p3: "Syllables and reading signs", v2_p3_s: "Long vowels, sukun, shadda, tanwin, hamza and more", v2_p4: "Reading words", v2_p4_s: "Real Quran words, part by part", v2_p5: "Joining words", v2_p5_s: "Several words, aya by aya", v2_p6: "Read whole pages", v2_p6_s: "The existing reading mode", v2_p_after1: "After stage 1", v2_p_wip: "In preparation: sounds are being reviewed", v2_old_course: "The previous course stays available:", v2_old_link: "previous course", v2_no_audio: "Sound not available yet. It will be added as soon as a reviewed recording exists.", v2_audio_offline: "Without internet this sound is not available yet. It can be saved to the device under “Sounds and review”.", v2_audio_fail: "The sound could not be played. Please tap again.", v2_src_qll: "Sound: quranlesenlernen.de (Ferhat Fidan), allowed for private use", v2_src_own: "Sound: own or imported recording", v2_src_device: "Sound: saved on this device", v2_checked: "reviewed by a teacher", v2_unchecked: "not yet reviewed by a teacher", v2_audio_p: "Every sound of the course has a fixed ID. A sound only counts as ready once a teacher has listened to it and confirmed it.", v2_a_type: "Type", v2_a_need: "needed", v2_a_have: "present", v2_a_ok: "reviewed", v2_a_bad: "wrong", v2_a_names: "Letter names (stage 1)", v2_audio_rest: "Recordings for stages 2 and 3 (vowels, syllables, signs) are still missing. Preferred source: Noorani Qaida (allowed privately), once the files arrive.", v2_review_h: "Listen to and confirm sounds", v2_review_p: "For the teacher: listen to each name and mark it “fits” or “wrong”. This is saved only on this device.", v2_a_fits: "fits", v2_a_wrong: "wrong", v2_a_import: "Record, back up or load recordings",
      kh_title: 'Khatm', kh_pages: '{n} of {m} pages read', kh_today: 'Today: {n} of {m} pages',
      kh_until: 'Goal by {d} · {n} days left', kh_none: 'No goal yet. Choose in how many days you want to read the whole Quran.',
      kh_goal: 'Goal: whole Quran in', kh_days: '{n} days', kh_count: 'Completed khatms: {n}',
      kh_auto: 'A page counts as read when the reciter has read its last word. You can also tick it yourself at the page title.',
      kh_new: 'Start a new khatm', kh_new_done: 'Khatm completed – start a new one', kh_new_q: 'Clear read pages and start again? Tap once more',
      kh_complete: 'All pages have been read.', pg_read: 'Read', pg_mark: 'Mark as read',
      read_on: 'Continue reading', bm_title: 'Bookmarks', bm_add: 'Set bookmark', bm_added: 'Bookmark set',
      bm_del: 'Delete bookmark', bm_none: 'No bookmarks yet. Tap a word in the text, then «Set bookmark».',
      all_order: 'All surahs (order of the Quran)',
      lv6: 'Fluent reading', lv6_s: 'The whole surah as running text: word, sentence, verse, page – guided by the reciter',
      unit: 'How much to read', u_word: 'Word', u_sent: 'Sentence', u_aya: 'Verse', u_page: 'Page', u_surah: 'Surah',
      flow_hint: 'Choose how much to read, then tap any word in the text: reading starts from that word. Or tap «Play». The word being read is highlighted. Sentence = up to the pause sign (ۚ ۖ ۗ) or the end of the verse.',
      page: 'Page', prev_unit: 'Previous part', next_unit: 'Next part',
      title: 'Learn to read the Quran', sub: 'Step by step, with audio',
      lv1: 'Letters', lv1_s: 'All 28 letters, their forms and pronunciation',
      lv2: 'Signs', lv2_s: 'Vowels, tanween, sukun, shadda, hamza, lengthening',
      lv3: 'Joining words', lv3_s: 'Sun and moon letters, “Allah”, hamzat al-waṣl, tips',
      lv4: 'Word by word', lv4_s: 'Hear and repeat every word on its own',
      lv5: 'Verse by verse', lv5_s: 'Read along with the reciter and repeat',
      step: 'Step', continue: 'Continue learning', start: 'Start', done_n: '{n} of {m} learned',
      mark_done: 'Learned', is_done: 'Learned', next: 'Next lesson', prev: 'Previous lesson',
      intro: 'Introduction', vowels: 'The three short vowels', tanwin: 'Tanween', sukun: 'Sukun', shadda: 'Shadda (doubling)', hamza: 'Hamza',
      madd_a: 'Lengthening: long a', madd_i: 'Lengthening: long i', madd_u: 'Lengthening: long u',
      join: 'Joining words', dropmadd: 'Dropping the lengthening', allah: 'Pronouncing the word “Allah”', wasl: 'Hamzat al-waṣl',
      similar: 'Similar letters', tips: 'Rules and tips for reading',
      forms: 'How it is written', f_iso: 'alone', f_ini: 'start', f_med: 'middle', f_fin: 'end',
      with_vowels: 'With the three vowels – tap to listen', in_word: 'In a word: at the start, middle and end',
      examples: 'Examples from the Quran – tap a word to listen', play_all: 'Play all', play: 'Play', stop: 'Stop',
      speed: 'Speed', repeat: 'Repeat', gap: 'Pause', forever: 'endless',
      loading_ex: 'Loading examples from the Quran (first time only) …', failed: 'Could not load. Please check the internet connection.', retry: 'Retry',
      ai_note: 'AI translation from the German edition, not an official translation.', show_orig: 'Show original (German)', source: 'Source', book: 'Book',
      translit: 'Transliteration', translation: 'Translation', auto_next: 'Then continue automatically', reciter: 'Reciter',
      offline: 'Save for offline', offline_ok: 'Saved – works without internet now', saving: 'Saving …',
      juz_amma: 'Short surahs (Juz ʿAmma)', all_surahs: 'All surahs', aya: 'Verse',
      word_hint: 'Tap a word to hear it. The «Play» button reads the verse word by word.',
      aya_hint: 'The teaching reciter reads the verse slowly, then pauses so you can repeat it.',
      aya_hint2: 'Tap «Play» to hear the verse. The word being read is highlighted.',
      context: 'Hear it joined (from the recitation)', light: 'light (L)', heavy_l: 'heavy (LL)',
      g_in: 'Tanween with “in”', g_un: 'Tanween with “un”', g_an: 'Tanween with “an”',
      g_qamar: 'Moon letters – lām is read', g_shams: 'Sun letters – lām is not read',
      g_el: 'With “al” (ٱل) – read with “a”', g_vi: 'Other words – read with “i”', g_vu: 'Other words – read with “u”',
      g_skip: 'In the middle of reading – skipped', g_a: 'with fatḥa', g_i: 'with kasra', g_u: 'with ḍamma', g_s: 'with sukun',
      no_ex: 'No matching examples in the loaded surahs.', heavy_badge: 'strong letter', right_badge: 'joins only to the right',
      sound: 'Pronunciation', letters: 'letters', lessons: 'lessons', surahs: 'surahs',
      sources: 'Sources', reset: 'Reset progress', reset_q: 'Delete all learning progress?', set_title: 'Learn to read',
      w_title: 'Learn to read', ok: 'OK', open_book: 'Open the book (PDF)', surah_done: 'I learned this surah',
      teacher: 'Tip from the book: also practise the pronunciation with someone who masters it.'
    },
    ar: {
      k_title: 'الدورة خطوة بخطوة', k_home: 'الدورة كاملة من quranlesenlernen.de: الحروف والحركات والقراءة مع الصوت والتمارين.', k_sub: 'اعمل على الدروس بالترتيب. يمكنك سماع كل صوت، حتى مقطعًا مقطعًا.', k_de_only: 'نصوص هذه الدورة بالألمانية فقط. الأصوات والصور صالحة لكل اللغات.', k_src: 'المصدر: quranlesenlernen.de (فرحات فيدان). للاستخدام الخاص فقط، ومحفوظ على هذا الجهاز فقط.', k_chapter: 'الفصل', k_off: 'احفظ الصور والأصوات للاستخدام دون إنترنت (نحو 13 م.ب)', k_off_part: 'حُفظ {n} من {m}. حاول مرة أخرى مع الإنترنت.', k_update: 'أعد تحميل الدورة', k_play: 'استمع', k_single: 'مقطعًا مقطعًا:', k_single_all: 'واحدًا بعد واحد', k_write: 'تمرّن على الكتابة', k_solution: 'أظهر الحل', k_quiz: 'تمرين استماع', k_quiz_s: 'استمع ثم اختر الصورة الصحيحة.', k_quiz_start: 'ابدأ التمرين', k_q: 'السؤال {n} من {m}', k_right: 'صحيح!', k_wrong: 'ليس صحيحًا. الصورة الصحيحة معلَّمة.', k_next: 'التالي', k_score: '{n} من {m} صحيح', k_again: 'مرة أخرى',
      lib_title: 'مكتبة الصوت الخاصة', lib_info: 'اختر ملفات صوتية من مكتبة سكينة الخاصة (مثل القاعدة النورانية أو تسجيلات المعلّم). تُربط الملفات المطابقة بالبطاقات وتُحفظ على هذا الجهاز فقط. تبقى تسجيلاتك كما هي.', lib_pick: 'اختر الملفات الصوتية أو حزمة ZIP', lib_zip_fail: 'تعذّرت قراءة ملف ZIP.', lib_done: 'أُضيف {n} ملفًا، وتُخطّي {s} (غير معروف أو مسجَّل مسبقًا).', lib_fail: 'تعذّر تحميل قائمة الربط.', pack_title: 'أسماء الحروف من quranlesenlernen.de', pack_info: 'يسمح الموقع بالتنزيل للاستخدام الخاص فقط، لذلك تُحفظ الأصوات على هذا الجهاز فقط.', pack_load: 'نزّل أسماء الحروف على هذا الجهاز', pack_again: 'نزّل من جديد', pack_loading: 'جارٍ التنزيل {n} / {m} …', pack_done: 'حُفظ {n} من أسماء الحروف على هذا الجهاز.', pack_fail: 'لم ينجح التنزيل. تحقق من الإنترنت.', pack_credit: 'أسماء الحروف: quranlesenlernen.de (فرحات فيدان)، للاستخدام الخاص فقط.',
      q_name: 'اسم الحرف', q_name_s: 'اضغط لسماع الاسم.',
      q_short: 'بالحركات الثلاث', q_short_s: 'الفتحة والكسرة والضمة.',
      q_tanwin: 'التنوين', q_tanwin_s: 'علامتان: يُنطق نون في الآخر.',
      q_long: 'المد', q_long_s: 'تُمد الحركة حركتين.',
      q_sukun: 'السكون', q_sukun_s: 'الحرف الساكن يُوصل بالحركة قبله.',
      q_shadda: 'الشدة', q_shadda_s: 'يُقرأ الحرف مرتين: ساكنًا ثم متحركًا.',
      q_audio_note: 'إذا لم يوجد تسجيل للمقطع بعد، تسمع كلمة من القرآن فيها هذا المقطع (الحصري). الكلمة مكتوبة تحت البطاقة.',
      rec_title: 'التسجيلات', rec_intro: 'هنا يمكن للمعلم أن يسجل كل مقطع مرة واحدة، فتشغّل كل بطاقة هذا المقطع بعينه.',
      rec_mode: 'وضع التسجيل (للمعلم)', rec_count: 'سُجّل {n} من {m} مقطعًا', rec_missing: 'حسب الحروف', rec_left: 'بقي {n}',
      rec_start: 'سجّل', rec_stop: 'أوقف التسجيل', rec_again: 'سجّل من جديد', rec_del: 'احذف', rec_file: 'اختر ملفًا', rec_nomic: 'الميكروفون غير مسموح',
      rec_export: 'احفظ التسجيلات في ملف', rec_import: 'حمّل التسجيلات من ملف', rec_exported: 'حُفظ {n} تسجيلًا.', rec_imported: 'حُمّل {n} تسجيلًا.', rec_bad: 'تعذّرت قراءة الملف.', rec_unsupported: 'لا يستطيع هذا المتصفح التسجيل.', rec_save_fail: 'تعذّر حفظ التسجيل (الذاكرة ممتلئة؟).', rec_imp_preview: 'في الملف: {n} تسجيلات جديدة، {m} موجودة على هذا الجهاز، {x} تم تخطيها (غير معروفة أو ليست صوتًا).', rec_imp_add: 'أضف الجديدة فقط', rec_imp_replace: 'أضف واستبدل الموجودة', rec_imp_none: 'لا يوجد تسجيل صالح', cancel: 'إلغاء',
      kh_title: 'الختمة', kh_pages: 'قُرئت {n} من {m} صفحة', kh_today: 'اليوم: {n} من {m} صفحات',
      kh_until: 'الهدف حتى {d} · بقي {n} يومًا', kh_none: 'لا هدف بعد. اختر في كم يومًا تريد قراءة القرآن كاملًا.',
      kh_goal: 'الهدف: القرآن كاملًا في', kh_days: '{n} يومًا', kh_count: 'الختمات المكتملة: {n}',
      kh_auto: 'تُحسب الصفحة مقروءة عندما يقرأ القارئ آخر كلمة فيها. ويمكنك تعليمها بنفسك عند عنوان الصفحة.',
      kh_new: 'ابدأ ختمة جديدة', kh_new_done: 'اكتملت الختمة – ابدأ ختمة جديدة', kh_new_q: 'حذف الصفحات المقروءة والبدء من جديد؟ اضغط مرة أخرى',
      kh_complete: 'قُرئت كل الصفحات.', pg_read: 'مقروءة', pg_mark: 'علّمها مقروءة',
      read_on: 'تابع القراءة', bm_title: 'العلامات', bm_add: 'ضع علامة', bm_added: 'وُضعت العلامة',
      bm_del: 'احذف العلامة', bm_none: 'لا علامات بعد. اضغط على كلمة في النص ثم «ضع علامة».',
      all_order: 'كل السور (بترتيب المصحف)',
      lv6: 'القراءة المتصلة', lv6_s: 'السورة كاملة نصاً متصلاً: كلمة، جملة، آية، صفحة – مع القارئ',
      unit: 'مقدار القراءة', u_word: 'كلمة', u_sent: 'جملة', u_aya: 'آية', u_page: 'صفحة', u_surah: 'سورة',
      flow_hint: 'اختر مقدار القراءة ثم اضغط على أي كلمة في النص لتبدأ القراءة منها، أو اضغط «تشغيل». تُظلَّل الكلمة المقروءة. الجملة = حتى علامة الوقف أو نهاية الآية.',
      page: 'صفحة', prev_unit: 'المقطع السابق', next_unit: 'المقطع التالي',
      title: 'تعلّم قراءة القرآن', sub: 'خطوة بخطوة مع الصوت',
      lv1: 'الحروف', lv1_s: 'الحروف الثمانية والعشرون وأشكالها ونطقها',
      lv2: 'الحركات والعلامات', lv2_s: 'الحركات، التنوين، السكون، الشدة، الهمزة، المد',
      lv3: 'وصل الكلمات', lv3_s: 'اللام الشمسية والقمرية، لفظ الجلالة، همزة الوصل، توجيهات',
      lv4: 'كلمة كلمة', lv4_s: 'استمع إلى كل كلمة وكرّرها',
      lv5: 'آية آية', lv5_s: 'اقرأ مع القارئ وكرّر',
      step: 'المرحلة', continue: 'تابع التعلّم', start: 'ابدأ', done_n: '{n} من {m}',
      mark_done: 'تعلّمته', is_done: 'تم', next: 'الدرس التالي', prev: 'الدرس السابق',
      intro: 'مقدمة', vowels: 'الحركات القصيرة', tanwin: 'التنوين', sukun: 'السكون', shadda: 'الشدة', hamza: 'الهمزة',
      madd_a: 'مد الفتحة', madd_i: 'مد الكسرة', madd_u: 'مد الضمة',
      join: 'وصل الكلمات', dropmadd: 'حذف المد عند الوصل', allah: 'لفظ الجلالة', wasl: 'همزة الوصل',
      similar: 'الحروف المتشابهة', tips: 'آداب وتوجيهات للقراءة',
      forms: 'أشكال الحرف', f_iso: 'منفصل', f_ini: 'أول', f_med: 'وسط', f_fin: 'آخر',
      with_vowels: 'مع الحركات – اضغط للاستماع', in_word: 'في الكلمة: أولها ووسطها وآخرها',
      examples: 'أمثلة من القرآن – اضغط على الكلمة للاستماع', play_all: 'استمع للكل', play: 'تشغيل', stop: 'إيقاف',
      speed: 'السرعة', repeat: 'التكرار', gap: 'وقفة', forever: 'بلا نهاية',
      loading_ex: 'جارٍ تحميل الأمثلة من القرآن (أول مرة فقط) …', failed: 'تعذّر التحميل. تحقق من الإنترنت.', retry: 'إعادة',
      ai_note: 'ترجمة آلية إلى الإنجليزية من الطبعة الألمانية.', show_orig: 'عرض الأصل', source: 'المصدر', book: 'الكتاب',
      translit: 'الكتابة اللاتينية', translation: 'الترجمة', auto_next: 'ثم تابع تلقائياً', reciter: 'القارئ',
      offline: 'حفظ للاستخدام دون إنترنت', offline_ok: 'تم الحفظ', saving: 'جارٍ الحفظ …',
      juz_amma: 'جزء عمّ', all_surahs: 'كل السور', aya: 'آية',
      word_hint: 'اضغط على كلمة لتسمعها. زر «تشغيل» يقرأ الآية كلمة كلمة.',
      aya_hint: 'يقرأ القارئ المعلّم الآية ببطء ثم يترك وقفة للتكرار.',
      aya_hint2: 'اضغط «تشغيل» لسماع الآية. تُظلَّل الكلمة المقروءة.',
      context: 'استمع موصولاً (من التلاوة)', light: 'ترقيق', heavy_l: 'تفخيم',
      g_in: 'تنوين الكسر', g_un: 'تنوين الضم', g_an: 'تنوين الفتح',
      g_qamar: 'الحروف القمرية – تُقرأ اللام', g_shams: 'الحروف الشمسية – لا تُقرأ اللام',
      g_el: 'مع «ال» – تُقرأ بالفتح', g_vi: 'كلمات أخرى – تُقرأ بالكسر', g_vu: 'كلمات أخرى – تُقرأ بالضم',
      g_skip: 'في وسط الكلام – تسقط', g_a: 'بالفتحة', g_i: 'بالكسرة', g_u: 'بالضمة', g_s: 'بالسكون',
      no_ex: 'لا توجد أمثلة مناسبة.', heavy_badge: 'حرف مفخّم', right_badge: 'لا يتصل بما بعده',
      sound: 'النطق', letters: 'حروف', lessons: 'دروس', surahs: 'سور',
      sources: 'المصادر', reset: 'إعادة ضبط التقدم', reset_q: 'حذف كل التقدم؟', set_title: 'تعلّم القراءة',
      w_title: 'تعلّم القراءة', ok: 'حسناً', open_book: 'فتح الكتاب (PDF)', surah_done: 'تعلّمت هذه السورة',
      teacher: 'نصيحة من الكتاب: تعلّم النطق أيضاً عند من يتقنه.'
    }
  };
  const i18n = {};
  for (const l of Object.keys(UI)) { i18n[l] = {}; for (const [k, v] of Object.entries(UI[l])) i18n[l][ID + '_' + k] = v; }
  // ---------- Hilfen ----------
  let C = null; // aktueller ctx
  const T = k => C.t(ID + '_' + k);
  const E = s => C.esc(s == null ? '' : String(s));
  const L = () => (['sq', 'de', 'en'].includes(C.lang) ? C.lang : 'en');
  const pad3 = n => String(n).padStart(3, '0');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const st = (k, d) => C.store.get(k, d);
  const sv = (k, v) => C.store.set(k, v);

  // Buchtext in App-Sprache: sq/de original, en (und ar) = KI-Übersetzung der deutschen Ausgabe
  function bookHTML(key, extra) {
    const t = TEXT[key]; if (!t) return '';
    const lang = L();
    const para = list => list.map(p => p.startsWith('!') ? `<p class="lernen-note">${E(p.slice(1))}</p>`
      : p.startsWith('#') ? `<h3>${E(p.slice(1))}</h3>` : `<p dir="auto">${E(p)}</p>`).join('');
    const src = lang === 'sq' ? BOOK.sq : BOOK.de;
    let h = `<div class="lernen-text">${para(t[lang] || t.de)}${extra || ''}`;
    if (lang === 'en') h += `<p class="lernen-src">${E(T('ai_note'))} <button class="lernen-link" data-orig="${E(key)}">${E(T('show_orig'))}</button></p><div class="lernen-orig" hidden lang="de">${para(t.de)}</div>`;
    h += `<p class="lernen-src">${E(T('source'))}: ${E(src.a)}, «${E(src.t)}»</p></div>`;
    return h;
  }

  // ---------- Lektionen ----------
  const LESSONS = [];
  const add = (lv, id, extra) => LESSONS.push(Object.assign({ lv, id }, extra));
  add(1, 'intro', { kind: 'text' });
  add(1, 'vowels', { kind: 'vowels' });
  LETTERS.forEach((x, i) => add(1, 'L' + i, { kind: 'letter', li: i }));
  add(1, 'similar', { kind: 'similar' });
  ['tanwin', 'sukun', 'shadda', 'hamza', 'madd_a', 'madd_i', 'madd_u'].forEach(id => add(2, id, { kind: 'sign' }));
  ['join', 'dropmadd', 'allah', 'wasl'].forEach(id => add(3, id, { kind: 'rule' }));
  add(3, 'tips', { kind: 'text' });
  const lessonById = id => LESSONS.find(x => x.id === id);
  const lessonTitle = x => x.kind === 'letter' ? `${LETTERS[x.li].c}  ${letterName(LETTERS[x.li])}` : T(x.id);
  const SHORT = [1, ...Array.from({ length: 37 }, (_, i) => 114 - i)]; // Fatiha, dann An-Nas rückwärts bis An-Naba

  function letterName(x) { const l = L(); return (l === 'sq' ? x.sq : x.de)[0]; }
  function letterSound(x) { const l = L(); return l === 'sq' ? x.sq[1] : l === 'de' ? x.de[1] : (x.c === 'ج' ? 'J' : x.de[1].replace('(starker Buchstabe)', '(strong letter)').replace('(wie in Englisch)', '').replace(' oder ', ' or ')); }
  // Silben wie im Buch (sq: Be Bu Bi, nach starken Buchstaben und Rã: a; de: Bä/Ba)
  function syllables(x) {
    const l = L();
    if (x.alif) return l === 'sq' ? ['E', 'I', 'U'] : l === 'de' ? ['Ä', 'I', 'U'] : ['A', 'I', 'U'];
    if (x.c === 'ع') return ['Ӑ', 'Ĭ', 'Ŭ'];
    let base = (l === 'sq' ? x.sq[1] : x.de[1]).split(/[\s(]/)[0];
    if (l === 'en' && x.c === 'ج') base = 'J';
    if (l === 'en' && base === 'Dsch') base = 'J';
    const a = (x.h || x.ra) ? 'a' : (l === 'sq' ? 'e' : l === 'de' ? 'ä' : 'a');
    return [base + a, base + 'i', base + 'u'];
  }

  // ---------- Fortschritt ----------
  const doneMap = () => st('done', {});
  const isDone = id => !!doneMap()[id];
  function setDone(id, v) { const d = doneMap(); if (v) d[id] = Date.now(); else delete d[id]; sv('done', d); }
  function remember(hash, label) { sv('last', { hash, label }); }
  function levelStats(lv) {
    if (lv <= 3) { const ls = LESSONS.filter(x => x.lv === lv); return [ls.filter(x => isDone(x.id)).length, ls.length]; }
    const p = { 4: 'w', 5: 'a', 6: 'f' }[lv];
    if (lv === 6) { let d = 0; for (let s = 1; s <= 114; s++) if (isDone(p + s)) d++; return [d, 114]; }
    return [SHORT.filter(s => isDone(p + s)).length, SHORT.length];
  }

  // ---------- Hatme (ganzer Koran) und Lesezeichen ----------
  const PAGES = 604; // Seiten im Madina-Mushaf (Seitenzahlen von quran.com)
  const kh = () => { const k = st('khatm', null) || {}; k.read = k.read || {}; k.n = k.n || 0; return k; };
  const dayKey = t => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  const fmtDate = t => { const d = new Date(t), z = n => String(n).padStart(2, '0'); return `${z(d.getDate())}.${z(d.getMonth() + 1)}.${d.getFullYear()}`; };
  function pageRead(pg, on) {
    if (!pg) return; const k = kh();
    if (on) { if (!k.read[pg]) k.read[pg] = Date.now(); } else delete k.read[pg];
    if (!k.start) k.start = Date.now();
    sv('khatm', k);
  }
  function khStats() {
    const k = kh(), now = Date.now(), vals = Object.values(k.read);
    const read = vals.length, today = vals.filter(t => dayKey(t) === dayKey(now)).length;
    let perDay = 0, until = null, daysLeft = 0;
    if (k.days) {
      until = (k.start || now) + k.days * 864e5;
      daysLeft = Math.max(1, Math.ceil((until - now) / 864e5));
      perDay = Math.ceil(Math.max(0, PAGES - read + today) / daysLeft);
    }
    return { k, read, today, perDay, until, daysLeft };
  }
  const bms = () => st('bm', []);

  // ---------- Audio (eigener Player: Tempo, Wiederholen, Abschnitte) ----------
  const WBW = ['https://audio.qurancdn.com/', 'https://verses.quran.com/'];
  const A = new Audio(); A.preload = 'auto';
  if ('preservesPitch' in A) A.preservesPitch = true; if ('webkitPreservesPitch' in A) A.webkitPreservesPitch = true;
  let RUN = 0, onStopUI = null;
  const rate = () => Math.min(1.5, Math.max(0.5, +st('rate', 1) || 1));
  const reps = () => st('rep', 1); // 1,2,3,5,0(=endlos)
  const gap = () => st('gap', 1);
  A.addEventListener('play', () => { A.playbackRate = rate(); });
  A.addEventListener('loadedmetadata', () => { A.playbackRate = rate(); });
  function stopAudio() { RUN++; try { A.pause(); } catch {} if (onStopUI) { const f = onStopUI; onStopUI = null; f(); } }

  // spielt src (ab from bis to in ms); löst auf, wenn fertig oder abgebrochen
  function playOnce(src, from, to, run, alt) {
    return new Promise(resolve => {
      let finished = false, raf = 0;
      const end = ok => { if (finished) return; finished = true; cancelAnimationFrame(raf); A.onended = A.onerror = null; resolve(ok); };
      const watch = () => {
        if (run !== RUN) { return end(false); }
        if (to != null && A.currentTime * 1000 >= to) { A.pause(); return end(true); }
        raf = requestAnimationFrame(watch);
      };
      const same = A.src === src;
      if (!same) A.src = src;
      A.defaultPlaybackRate = rate(); A.playbackRate = rate();
      const seek = () => { if (from != null) { try { A.currentTime = from / 1000; } catch {} } };
      if (from != null) { if (A.readyState >= 1) seek(); else A.addEventListener('loadedmetadata', seek, { once: true }); }
      else if (same) { try { A.currentTime = 0; } catch {} }
      A.onended = () => end(true);
      A.onerror = () => { if (alt && A.src !== alt) { A.src = alt; A.play().catch(() => end(false)); } else end(false); };
      const p = A.play(); if (p) p.catch(() => end(false));
      raf = requestAnimationFrame(watch);
    });
  }

  // Wiedergabe-Elemente: {w} = Einzelwort (Wort-Audio), {seg:{s,v,p1,p2}} = Abschnitt aus der Rezitation
  async function playItem(it, run) {
    if (it.url) return playOnce(it.url, it.from != null ? it.from : null, it.to != null ? it.to : null, run);
    if (it.w) return playOnce(WBW[0] + it.w.a, null, null, run, WBW[1] + it.w.a);
    const { s, v, p1, p2, rec } = it.seg;
    const tl = await timeline(rec || 12, s);
    const vv = tl.v[v]; if (!vv || run !== RUN) return false;
    const a = vv.segs.find(g => g[0] === p1), b = vv.segs.find(g => g[0] === p2);
    const from = a ? a[1] : vv.from, to = b ? b[2] + 150 : vv.to;
    return playOnce(tl.url, Math.max(0, from - 60), to, run);
  }
  // Folge abspielen mit Wiederholen und Pause; mark(i) hebt hervor
  async function runSeq(items, mark, opts = {}) {
    stopAudio(); const run = RUN;
    if (opts.onStop) onStopUI = opts.onStop;
    const n = opts.single ? 1 : reps();
    for (let i = 0; i < items.length; i++) {
      for (let r = 0; n === 0 || r < n; r++) {
        if (run !== RUN) return;
        mark && mark(i);
        await playItem(items[i], run);
        if (run !== RUN) return;
        if (gap() && (r < n - 1 || n === 0 || i < items.length - 1)) await sleep(gap() * 1000);
      }
    }
    if (run === RUN) { mark && mark(-1); if (onStopUI) { const f = onStopUI; onStopUI = null; f(); } }
  }
  window.addEventListener('hashchange', () => { if (!/^#lernen/.test(location.hash)) stopAudio(); });

  // ---------- Daten von Quran.com ----------
  const API = 'https://api.quran.com/api/v4';
  const versesCache = new Map();
  function verses(s) {
    if (!versesCache.has(s)) versesCache.set(s, (async () => {
      const out = []; let page = 1;
      for (;;) {
        const d = await C.getJSON(`${API}/verses/by_chapter/${s}?words=true&word_fields=text_uthmani&per_page=50&page=${page}&language=en`);
        out.push(...(d.verses || []));
        const nx = d.pagination && d.pagination.next_page; if (!nx || nx === page) break; page = nx;
      }
      return out;
    })().catch(e => { versesCache.delete(s); throw e; }));
    return versesCache.get(s);
  }
  const wordsOf = v => (v.words || []).filter(w => w.char_type_name === 'word');
  const tlCache = new Map();
  function timeline(rec, s) {
    const k = rec + ':' + s;
    if (!tlCache.has(k)) tlCache.set(k, C.getJSON(`${API}/chapter_recitations/${rec}/${s}?segments=true`).then(d => {
      const f = d.audio_file, v = {};
      for (const x of f.timestamps || []) v[+x.verse_key.split(':')[1]] = { from: x.timestamp_from, to: x.timestamp_to,
        segs: (x.segments || []).filter(g => g.length >= 3).map(g => [g[g.length - 3], g[g.length - 2], g[g.length - 1]]) };
      return { url: f.audio_url, v };
    }).catch(e => { tlCache.delete(k); throw e; }));
    return tlCache.get(k);
  }

  // Wörter-Korpus: Al-Fatiha und Juz ʿAmma (78–114). Beispiele werden daraus nach festen Regeln ausgewählt.
  let corpusP = null, corpusProg = () => {};
  function corpus() {
    if (!corpusP) corpusP = (async () => {
      const W = []; let ok = 0, n = 0;
      const list = [...SHORT].sort((a, b) => a - b);
      const res = {};
      let idx = 0;
      await Promise.all(Array.from({ length: 4 }, async () => {
        while (idx < list.length) {
          const s = list[idx++];
          try { res[s] = await verses(s); ok++; } catch {}
          corpusProg(++n, list.length);
        }
      }));
      if (!ok) throw new Error('corpus');
      for (const s of list) for (const v of res[s] || []) {
        let prev = null;
        for (const w of wordsOf(v)) {
          const o = { t: w.text_uthmani || w.text, a: w.audio_url, tr: w.transliteration && w.transliteration.text, s, v: v.verse_number, p: w.position, prev };
          o.u = units(o.t); o.sk = o.u.map(x => x.b).join('');
          if (o.a) W.push(o);
          prev = o;
        }
      }
      return W;
    })().catch(e => { corpusP = null; throw e; });
    return corpusP;
  }

  // ---------- Schrift-Analyse (Unicode-Zeichen des Uthmani-Textes) ----------
  const MARK = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/;
  function units(w) {
    const u = [];
    for (const ch of String(w).replace(/\u0640/g, '')) {
      if (MARK.test(ch) && u.length) u[u.length - 1].m += ch; else u.push({ b: ch, m: '' });
    }
    return u;
  }
  const vow = x => /\u064E/.test(x.m) ? 'a' : /\u0650/.test(x.m) ? 'i' : /\u064F/.test(x.m) ? 'u' : null;
  const tanw = x => /[\u064B\u08F0]/.test(x.m) ? 'an' : /[\u064C\u08F1]/.test(x.m) ? 'un' : /[\u064D\u08F2]/.test(x.m) ? 'in' : null;
  const suk = x => /[\u0652\u06E1]/.test(x.m);
  const shad = x => /\u0651/.test(x.m);
  const voiced = x => !!(vow(x) || tanw(x) || suk(x) || shad(x));
  const NORM = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ت' };
  const nb = x => NORM[x.b] || x.b;
  const isHamzaUnit = x => /[ءأإؤئ]/.test(x.b) || /[\u0654\u0655]/.test(x.m);

  // Einfachheit für Anfänger: kurze Wörter ohne seltene Zusatzzeichen des Uthmani-Textes zuerst
  const RARE = /[\u06D6-\u06E0\u06E2-\u06ED\u08F0-\u08FF\u0653]/g;
  const cx = w => w.cx != null ? w.cx : (w.cx = w.u.length + 3 * ((w.t.match(RARE) || []).length) + (w.u.length < 2 ? 4 : 0));
  function pick(W, test, n, seen) {
    const out = [];
    const cand = W.filter(w => !seen.has(w.t) && test(w)).sort((a, b) => cx(a) - cx(b));
    for (const w of cand) { if (out.length >= n) break; if (seen.has(w.t)) continue; seen.add(w.t); out.push(w); }
    return out;
  }
  // Paare (Vorwort + Wort) in derselben Aya, für Verbindungsregeln aus der Rezitation
  const pair = w => ({ seg: { s: w.s, v: w.v, p1: w.prev.p, p2: w.p }, words: [w.prev, w] });

  function letterExamples(W, x) {
    const seen = new Set(), c = x.c;
    const first = w => w.u[0];
    const syl = ['a', 'i', 'u'].map(v => pick(W, w => {
      const f = first(w); if (vow(f) !== v) return false;
      if (x.alif) return /[أإ]/.test(f.b);
      return nb(f) === c && f.b !== 'ٱ';
    }, 1, seen)[0] || null);
    const pos = [
      pick(W, w => x.alif ? /[أإ]/.test(first(w).b) : (nb(first(w)) === c && voiced(first(w))), 2, seen),
      pick(W, w => w.u.length > 2 && w.u.slice(1, -1).some(y => x.alif ? y.b === 'ا' : (nb(y) === c && voiced(y))), 2, seen),
      pick(W, w => { const y = w.u[w.u.length - 1]; return w.u.length > 1 && (x.alif ? y.b === 'ا' : (nb(y) === c && (voiced(y) || y.b === 'ة'))); }, 2, seen)
    ];
    return { syl, pos };
  }

  function signGroups(W, id) {
    const seen = new Set();
    const short = n => w => w.u.length <= n;
    const G = (label, test, n) => ({ label, items: pick(W, test, n, seen).map(w => ({ w })) });
    switch (id) {
      case 'vowels': return [G('', w => w.u.length >= 2 && w.u.length <= 4 && w.u.every(y => vow(y) && !shad(y) && !tanw(y) && !/[\u0670\u06E5\u06E6\u0653]/.test(y.m) && y.b !== 'ٱ'), 6)];
      case 'tanwin': {
        const tw = w => { for (let i = w.u.length - 1; i >= 0; i--) { const t = tanw(w.u[i]); if (t) return t; if (voiced(w.u[i])) return null; } return null; };
        return [G(T('g_in'), w => tw(w) === 'in' && short(5)(w), 2), G(T('g_un'), w => tw(w) === 'un' && short(5)(w), 2), G(T('g_an'), w => tw(w) === 'an' && short(5)(w), 2)];
      }
      case 'sukun': return [G('', w => w.u.some(suk) && !w.u.some(shad) && !w.u.some(tanw) && w.u[0].b !== 'ٱ' && short(5)(w), 6)];
      case 'shadda': return [G('', w => w.u.some(shad) && w.u[0].b !== 'ٱ' && short(5)(w), 6)];
      case 'hamza': {
        const hz = w => w.u.find(isHamzaUnit);
        return [['a', 'g_a'], ['i', 'g_i'], ['u', 'g_u']].map(([v, k]) => G(T(k), w => { const y = hz(w); return y && vow(y) === v && short(5)(w); }, 2))
          .concat([G(T('g_s'), w => { const y = hz(w); return y && suk(y) && short(5)(w); }, 2)]);
      }
      case 'madd_a': return [G('', w => w.u[0].b !== 'ٱ' && short(5)(w) && w.u.some((y, i) => (vow(y) === 'a' && w.u[i + 1] && w.u[i + 1].b === 'ا' && !voiced(w.u[i + 1])) || /\u0670/.test(y.m)), 6)];
      case 'madd_i': return [G('', w => w.u[0].b !== 'ٱ' && short(5)(w) && w.u.some((y, i) => vow(y) === 'i' && w.u[i + 1] && /[يى]/.test(w.u[i + 1].b) && !voiced(w.u[i + 1])), 6)];
      case 'madd_u': return [G('', w => w.u[0].b !== 'ٱ' && short(5)(w) && w.u.some((y, i) => vow(y) === 'u' && w.u[i + 1] && w.u[i + 1].b === 'و' && !voiced(w.u[i + 1])), 6)];
      case 'join': {
        const al = w => w.u.length > 2 && w.u[0].b === 'ٱ' && w.u[1].b === 'ل';
        const qam = w => al(w) && suk(w.u[1]); const sha = w => al(w) && !w.u[1].m && shad(w.u[2]) && w.u[2].b !== 'ل';
        const groups = [G(T('g_qamar'), w => qam(w) && short(6)(w), 3), G(T('g_shams'), w => sha(w) && short(6)(w), 3)];
        const ctx = pick(W, w => w.prev && (qam(w) || sha(w)) && w.prev.u.length <= 4, 3, new Set()).map(pair);
        return groups.concat([{ label: T('context'), items: ctx }]);
      }
      case 'dropmadd': {
        const endsMadd = w => { const u = w.u, y = u[u.length - 1]; return u.length > 1 && /[اوىي]/.test(y.b) && !voiced(y) && !!vow(u[u.length - 2]); };
        return [{ label: T('context'), items: pick(W, w => w.prev && w.u[0].b === 'ٱ' && endsMadd(w.prev) && w.prev.u.length <= 5, 6, seen).map(pair) }];
      }
      case 'allah': {
        const sk = w => w.sk;
        const light1 = w => /^(لله|بٱلله)$/.test(sk(w)), heavy1 = w => /^(وٱلله|فٱلله|تٱلله)$/.test(sk(w));
        const alone = w => sk(w) === 'ٱلله' && w.prev;
        const pv = w => { const u = w.prev.u, y = u[u.length - 1]; return voiced(y) ? vow(y) : null; };
        const light = pick(W, light1, 2, seen).map(w => ({ w })).concat(pick(W, w => alone(w) && pv(w) === 'i', 2, seen).map(pair));
        const heavy = pick(W, heavy1, 2, seen).map(w => ({ w })).concat(pick(W, w => alone(w) && (pv(w) === 'a' || pv(w) === 'u'), 2, seen).map(pair));
        return [{ label: T('light'), items: light }, { label: T('heavy_l'), items: heavy }];
      }
      case 'wasl': {
        const third = w => shad(w.u[1]) ? w.u[1] : w.u[2];
        const other = w => w.u.length > 2 && w.u[0].b === 'ٱ' && w.u[1].b !== 'ل';
        return [G(T('g_el'), w => w.u.length > 2 && w.u[0].b === 'ٱ' && w.u[1].b === 'ل' && short(5)(w), 3),
          G(T('g_vi'), w => other(w) && vow(third(w)) !== 'u', 3), G(T('g_vu'), w => other(w) && vow(third(w)) === 'u', 3),
          { label: T('g_skip'), items: pick(W, w => w.prev && w.u[0].b === 'ٱ' && w.prev.u.length <= 4, 3, new Set()).map(pair) }];
      }
    }
    return [];
  }

  // ---------- Bausteine der Oberfläche ----------
  let ITEMS = [];
  function itemHTML(it, big) {
    const i = ITEMS.push(it) - 1;
    const words = it.words || [it.w];
    const ar = words.map(w => E(w.t)).join(' ');
    const tr = st('translit', true) ? words.map(w => w.tr).filter(Boolean).join(' ') : '';
    return `<button class="lernen-w${big ? ' big' : ''}${it.seg ? ' seg' : ''}" data-it="${i}"><span class="lernen-ar" lang="ar" dir="rtl">${ar}</span>` +
      (tr ? `<span class="lernen-tr" dir="ltr">${E(tr)}</span>` : '') + (it.seg ? `<span class="lernen-ref">${it.seg.s}:${it.seg.v}</span>` : `<span class="lernen-ref">${words[0].s}:${words[0].v}</span>`) + `</button>`;
  }
  function controlsHTML(withAll) {
    const r = reps();
    return `<div class="lernen-bar" role="group">
      ${withAll ? `<button class="lernen-big lernen-play" data-act="all">${IC_PLAY} ${E(T('play_all'))}</button>` : ''}
      <div class="lernen-ctl"><span>${E(T('speed'))}</span><div><button data-act="slower" aria-label="${E(T('speed'))} −">−</button><b class="lernen-rate">${rate().toFixed(1)}×</b><button data-act="faster" aria-label="${E(T('speed'))} +">+</button></div></div>
      <div class="lernen-ctl"><span>${E(T('repeat'))}</span><div><button data-act="rep" class="lernen-rep">${r === 0 ? '∞' : r + '×'}</button></div></div>
      <div class="lernen-ctl"><span>${E(T('gap'))}</span><div><button data-act="gap" class="lernen-gap">${gap()} s</button></div></div>
    </div>`;
  }
  function bindControls(root, playAll) {
    const setRate = d => { const v = Math.round(Math.min(1.5, Math.max(0.5, rate() + d)) * 10) / 10; sv('rate', v); A.playbackRate = v; root.querySelectorAll('.lernen-rate').forEach(b => b.textContent = v.toFixed(1) + '×'); };
    root.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
      const a = b.dataset.act;
      if (a === 'slower') setRate(-0.1);
      else if (a === 'faster') setRate(0.1);
      else if (a === 'rep') { const seq = [1, 2, 3, 5, 0]; const n = seq[(seq.indexOf(reps()) + 1) % seq.length]; sv('rep', n); b.textContent = n === 0 ? '∞' : n + '×'; }
      else if (a === 'gap') { const seq = [0, 1, 2, 3, 5]; const n = seq[(seq.indexOf(gap()) + 1) % seq.length]; sv('gap', n); b.textContent = n + ' s'; }
      else if (a === 'all' && playAll) playAll(b);
    });
  }
  const coreIcon = n => { try { const h = window.Sakina && typeof Sakina.icon === 'function' && Sakina.icon(n); return h ? String(h).replace('<svg', '<svg class="lernen-ico" aria-hidden="true"') : ''; } catch { return ''; } };
  const IC_PLAY = coreIcon('play') || '<svg class="lernen-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>';
  const IC_STOP = coreIcon('stop') || '<svg class="lernen-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/></svg>';
  const IC_CHECK = coreIcon('check') || '<svg class="lernen-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const label = (b, playing) => { b.classList.toggle('on', playing); b.innerHTML = playing ? `${IC_STOP} ${E(T('stop'))}` : `${IC_PLAY} ${E(T('play_all'))}`; };
  // Seite: Regler, «Alle anhören», Original-Text; Wörter werden nach dem Laden mit bindItems verbunden
  function bindPage(root) {
    const btns = () => [...root.querySelectorAll('.lernen-w[data-it]')];
    root.querySelectorAll('[data-orig]').forEach(b => b.onclick = () => { const d = b.closest('.lernen-text').querySelector('.lernen-orig'); d.hidden = !d.hidden; });
    bindDone(root);
    bindControls(root, allBtn => {
      if (allBtn.classList.contains('on')) { stopAudio(); return; }
      const seq = btns().map(b => ({ it: ITEMS[+b.dataset.it], b }));
      if (!seq.length) return;
      label(allBtn, true);
      runSeq(seq.map(x => x.it), i => markBtn(root, i < 0 ? null : seq[i].b), { onStop: () => label(allBtn, false) });
    });
  }
  function markBtn(root, el) {
    root.querySelectorAll('.lernen-w.on').forEach(b => b.classList.remove('on'));
    if (el) { el.classList.add('on'); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }
  function bindItems(root) {
    root.querySelectorAll('.lernen-w[data-it]').forEach(b => b.onclick = () => {
      runSeq([ITEMS[+b.dataset.it]], i => markBtn(root, i < 0 ? null : b));
    });
    root.querySelectorAll('[data-say]').forEach(b => b.onclick = () => {
      const t = root.querySelector(`.lernen-w[data-it="${b.dataset.say}"]`);
      if (t) t.click();
    });
  }
  function lessonNav(x) {
    const i = LESSONS.indexOf(x), nx = LESSONS[i + 1];
    return `<div class="lernen-foot">
      <button class="lernen-big lernen-done${isDone(x.id) ? ' on' : ''}" data-done="${E(x.id)}">${isDone(x.id) ? IC_CHECK : ''}${E(T(isDone(x.id) ? 'is_done' : 'mark_done'))}</button>
      ${nx ? `<a class="lernen-big lernen-next" href="#lernen-l-${E(nx.id)}">${E(T('next'))} ›</a>` : `<a class="lernen-big lernen-next" href="#lernen-stufe-${x.lv + 1}">${E(T('step'))} ${x.lv + 1} ›</a>`}
    </div>`;
  }
  function bindDone(root) {
    root.querySelectorAll('[data-done]').forEach(b => b.onclick = () => {
      const id = b.dataset.done, v = !isDone(id); setDone(id, v);
      b.classList.toggle('on', v); b.innerHTML = (v ? IC_CHECK : '') + E(T(v ? 'is_done' : 'mark_done'));
    });
  }
  function loadingHTML() { return `<div class="lernen-loading"><div class="lernen-spin"></div><p>${E(T('loading_ex'))}</p><p class="lernen-prog"></p></div>`; }
  function failedHTML() { return `<div class="lernen-loading"><p>${E(T('failed'))}</p><button class="btn" data-retry>${E(T('retry'))}</button></div>`; }
  async function withCorpus(box, fn) {
    box.innerHTML = loadingHTML();
    corpusProg = (n, m) => { const p = box.querySelector('.lernen-prog'); if (p) p.textContent = `${n} / ${m}`; };
    try { const W = await corpus(); fn(W); }
    catch { box.innerHTML = failedHTML(); box.querySelector('[data-retry]').onclick = () => withCorpus(box, fn); }
  }
  function offlineBtn() { return `<button class="btn ghost lernen-off" data-off>${E(T('offline'))}</button>`; }
  async function saveOffline(btn, urls) {
    btn.disabled = true; let n = 0;
    try {
      const c = await caches.open('sakina-audio');
      for (const u of urls) {
        btn.textContent = `${T('saving')} ${++n}/${urls.length}`;
        if (await c.match(u)) continue;
        try { const r = await fetch(u, { mode: 'cors' }); if (!r.ok) throw 0; await c.put(u, r); }
        catch { try { await c.put(u, await fetch(u, { mode: 'no-cors' })); } catch {} }
      }
      btn.textContent = T('offline_ok');
    } catch { btn.textContent = T('failed'); btn.disabled = false; }
  }
  const itemUrls = async its => {
    const out = new Set();
    for (const it of its) {
      if (it.w) out.add(WBW[0] + it.w.a);
      else try { out.add((await timeline(it.seg.rec || 12, it.seg.s)).url); } catch {}
    }
    return [...out];
  };

  // ---------- Seiten ----------
  const LV_ICON = ['', 'ا ب ت', 'بَ بِ بُ', 'ٱلـ', 'كَلِمَة', 'آيَة', 'سُورَة'];
  function viewHome(ctx) {
    C = ctx; stopAudio();
    ctx.setHeader(T('title'));
    const last = st('last', null);
    ctx.view.innerHTML = `<div class="lernen">
      <p class="lernen-sub">${E(T('sub'))}</p>
      <a class="lv2-hero" href="#lernen-v2"><span class="lv2-hero-ar" lang="ar">ب</span><span><b>${E(T('v2_title'))}</b><small>${E(T('v2_lead'))}</small></span></a>
      ${last ? `<a class="lernen-big lernen-cont" href="${E(last.hash)}">${IC_PLAY} ${E(T('continue'))}<small dir="auto">${E(last.label || '')}</small></a>` : ''}
      <a class="lernen-level lernen-kursbtn" href="#lernen-kurs"><span class="lernen-lvnum">${IC_PLAY}</span><span class="lernen-lvmain"><b>${E(T('k_title'))}</b><small>${E(T('k_home'))}</small></span><span class="lernen-chev">›</span></a>
      <div class="lernen-levels">${[1, 2, 3, 4, 5, 6].map(lv => {
        const [d, m] = levelStats(lv);
        return `<a class="lernen-level" href="#lernen-stufe-${lv}">
          <span class="lernen-lvnum">${lv}</span>
          <span class="lernen-lvmain"><b>${E(T('lv' + lv))}</b><small>${E(T('lv' + lv + '_s'))}</small>
          <span class="lernen-progress"><i style="width:${m ? Math.round(d / m * 100) : 0}%"></i></span><small>${E(T('done_n').replace('{n}', d).replace('{m}', m))}</small></span>
          <span class="lernen-lvar" lang="ar" dir="rtl">${LV_ICON[lv]}</span></a>`;
      }).join('')}</div>
      <p class="lernen-tip">${E(T('teacher'))}</p>
      <p class="lernen-links"><a href="#lernen-quellen">${E(T('sources'))}</a></p>
    </div>`;
  }

  function viewLevel(ctx, args) {
    C = ctx; stopAudio();
    const lv = Math.min(6, Math.max(1, +args[0] || 1));
    ctx.setHeader(`${T('step')} ${lv}: ${T('lv' + lv)}`, 'lernen');
    if (lv >= 4) return viewSurahList(ctx, lv);
    const ls = LESSONS.filter(x => x.lv === lv);
    ctx.view.innerHTML = `<div class="lernen"><p class="lernen-sub">${E(T('lv' + lv + '_s'))}</p>
      <div class="${lv === 1 ? 'lernen-grid' : 'lernen-list'}">${ls.map(x => x.kind === 'letter'
        ? `<a class="lernen-tile${isDone(x.id) ? ' done' : ''}" href="#lernen-l-${x.id}"><span lang="ar">${LETTERS[x.li].c}</span><small>${E(letterName(LETTERS[x.li]))}</small></a>`
        : `<a class="lernen-row${isDone(x.id) ? ' done' : ''}" href="#lernen-l-${x.id}"><span class="lernen-check">${isDone(x.id) ? IC_CHECK : ''}</span><b>${E(T(x.id))}</b><span class="lernen-chev">›</span></a>`).join('')}</div>
      ${lv === 1 ? `<p class="lernen-links"><a href="#lernen-aufnahmen">${E(T('rec_title'))}</a></p>` : ''}</div>`;
  }

  async function viewSurahList(ctx, lv) {
    const mode = { 4: 'wort', 5: 'aya', 6: 'fluss' }[lv], p = { 4: 'w', 5: 'a', 6: 'f' }[lv];
    let chs = [];
    try { chs = await ctx.quran.chapters(); } catch {}
    const name = s => { const c = chs.find(x => x.id === s); return c ? c.name_simple : ''; };
    const arn = s => { const c = chs.find(x => x.id === s); return c ? c.name_arabic : ''; };
    const row = s => `<a class="lernen-row${isDone(p + s) ? ' done' : ''}" href="#lernen-${mode}-${s}"><span class="lernen-check">${isDone(p + s) ? IC_CHECK : s}</span><b>${E(name(s))}</b><span class="lernen-arn" lang="ar">${E(arn(s))}</span><span class="lernen-chev">›</span></a>`;
    if (lv === 6) return viewFlowHome(ctx, row, name);
    const rest = Array.from({ length: 114 }, (_, i) => i + 1).filter(s => !SHORT.includes(s));
    ctx.view.innerHTML = `<div class="lernen"><p class="lernen-sub">${E(T('lv' + lv + '_s'))}</p>
      <h3>${E(T('juz_amma'))}</h3><div class="lernen-list">${SHORT.map(row).join('')}</div>
      <details class="lernen-more"><summary>${E(T('all_surahs'))}</summary><div class="lernen-list">${rest.map(row).join('')}</div></details></div>`;
  }

  // Stufe 6: Hatme-Ziel, Weiterlesen, Lesezeichen, alle Suren in Koran-Reihenfolge, kurze Suren weiter unten
  function viewFlowHome(ctx, row, name) {
    const IC_DEL = coreIcon('trash') || '<svg class="lernen-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const ar = n => String(n);
    const render = () => {
      const S = khStats(), k = S.k, lastF = st('lastF', null), list = bms();
      const pct = Math.round(S.read / PAGES * 100), complete = S.read >= PAGES;
      const goal = k.days ? `
        <p class="lernen-khbig">${E(T('kh_today').replace('{n}', S.today).replace('{m}', S.perDay))}</p>
        <span class="lernen-progress lernen-khday"><i style="width:${S.perDay ? Math.min(100, Math.round(S.today / S.perDay * 100)) : 100}%"></i></span>
        <p class="lernen-khsmall">${E(T('kh_until').replace('{d}', fmtDate(S.until)).replace('{n}', S.daysLeft))}</p>`
        : `<p class="lernen-khsmall">${E(T('kh_none'))}</p>`;
      ctx.view.innerHTML = `<div class="lernen lernen-fhome"><p class="lernen-sub">${E(T('lv6_s'))}</p>
        ${lastF ? `<a class="lernen-big lernen-cont" href="#lernen-fluss-${lastF.s}-${lastF.i}">${IC_PLAY} ${E(T('read_on'))}<small>${E(lastF.s + '. ' + name(lastF.s))} · ${E(T('aya'))} ${E(lastF.v)}</small></a>` : ''}
        <section class="lernen-khatm">
          <h3>${E(T('kh_title'))}</h3>
          <p class="lernen-khbig">${E(T('kh_pages').replace('{n}', S.read).replace('{m}', PAGES))} <small>(${pct} %)</small></p>
          <span class="lernen-progress"><i style="width:${pct}%"></i></span>
          ${complete ? `<p class="lernen-khbig">${E(T('kh_complete'))}</p>` : ''}
          ${goal}
          <p class="lernen-khlabel">${E(T('kh_goal'))}</p>
          <div class="lernen-chips">${[30, 60, 90, 180, 365].map(d => `<button class="lernen-unit${k.days === d ? ' on' : ''}" data-kd="${d}">${E(T('kh_days').replace('{n}', d))}</button>`).join('')}</div>
          <p class="lernen-khsmall">${E(T('kh_auto'))}</p>
          <p class="lernen-khsmall">${E(T('kh_count').replace('{n}', k.n))}</p>
          <button class="lernen-btn" data-knew>${E(T(complete ? 'kh_new_done' : 'kh_new'))}</button>
        </section>
        <h3>${E(T('bm_title'))}</h3>
        ${list.length ? `<div class="lernen-list">${list.map((b, j) => `<div class="lernen-bmrow"><a class="lernen-row" href="#lernen-fluss-${b.s}-${b.i}"><span class="lernen-check">${b.s}</span><b>${E(name(b.s))}<small>${E(T('aya'))} ${E(b.v)} · ${E(fmtDate(b.d))}</small></b><span class="lernen-arn" lang="ar" dir="rtl">${E(b.w)}</span></a>
          <button class="lernen-nav" data-lbmdel="${j}" aria-label="${E(T('bm_del'))}">${IC_DEL}</button></div>`).join('')}</div>`
          : `<p class="lernen-khsmall">${E(T('bm_none'))}</p>`}
        <h3>${E(T('all_order'))}</h3>
        <div class="lernen-list">${Array.from({ length: 114 }, (_, i) => row(i + 1)).join('')}</div>
        <h3>${E(T('juz_amma'))}</h3>
        <div class="lernen-list">${SHORT.map(row).join('')}</div></div>`;
      const v = ctx.view;
      v.querySelectorAll('[data-kd]').forEach(b => b.onclick = () => { const k2 = kh(); k2.days = +b.dataset.kd; k2.start = Date.now(); sv('khatm', k2); render(); });
      const nb = v.querySelector('[data-knew]');
      nb.onclick = () => {
        if (!nb.dataset.sure) { nb.dataset.sure = 1; nb.textContent = T('kh_new_q'); nb.classList.add('warn'); return; }
        const k2 = kh(); if (Object.keys(k2.read).length >= PAGES) k2.n++;
        k2.read = {}; k2.start = Date.now(); sv('khatm', k2); sv('lastF', null); render();
      };
      v.querySelectorAll('[data-lbmdel]').forEach(b => b.onclick = () => { const l = bms(); l.splice(+b.dataset.lbmdel, 1); sv('bm', l); render(); });
    };
    render();
  }

  function viewLesson(ctx, args) {
    C = ctx; stopAudio(); ITEMS = [];
    const x = lessonById(args.join('-')) || LESSONS[0];
    ctx.setHeader(x.kind === 'letter' ? letterName(LETTERS[x.li]) : T(x.id), `lernen-stufe-${x.lv}`);
    remember('#lernen-l-' + x.id, lessonTitle(x));
    const v = ctx.view;
    if (x.kind === 'text') {
      v.innerHTML = `<div class="lernen">${bookHTML(x.id)}${lessonNav(x)}</div>`;
      bindPage(v); return;
    }
    if (x.kind === 'letter') return viewLetter(ctx, x);
    if (x.kind === 'similar') return viewSimilar(ctx, x);
    // Zeichen / Regeln / Vokale
    const textKey = x.id === 'madd_a' ? null : x.id;
    v.innerHTML = `<div class="lernen">
      ${x.id === 'madd_a' ? bookHTML('madd') + bookHTML('madd_a') : bookHTML(textKey)}
      ${x.id === 'vowels' ? `<div class="lernen-syl" dir="rtl">${['بَ', 'بُ', 'بِ'].map((s, i) => `<div class="lernen-sylbox"><span lang="ar">${s}</span><small dir="ltr">${E(syllables(LETTERS[0])[[0, 2, 1][i]])}</small></div>`).join('')}</div>` : ''}
      <h3>${E(T('examples'))}</h3><div class="lernen-ex"></div>
      ${controlsHTML(true)}
      <p>${offlineBtn()}</p>
      ${lessonNav(x)}</div>`;
    bindPage(v);
    const box = v.querySelector('.lernen-ex');
    withCorpus(box, W => {
      const groups = signGroups(W, x.id === 'vowels' ? 'vowels' : x.id);
      const all = [];
      box.innerHTML = groups.map(g => { all.push(...g.items); return `${g.label ? `<h4>${E(g.label)}</h4>` : ''}<div class="lernen-words">${g.items.length ? g.items.map(it => itemHTML(it)).join('') : `<p class="lernen-src">${E(T('no_ex'))}</p>`}</div>`; }).join('');
      bindItems(v);
      v.querySelector('[data-off]').onclick = async e => saveOffline(e.currentTarget, await itemUrls(all));
    });
  }

  const ZWJ = '\u200D';
  function formsOf(c, rightOnly) {
    return [c, rightOnly ? c : c + ZWJ, rightOnly ? ZWJ + c : ZWJ + c + ZWJ, ZWJ + c];
  }
  function viewSimilar(ctx, x) {
    const v = ctx.view;
    v.innerHTML = `<div class="lernen">${bookHTML('similar')}<div class="lernen-ex"></div>${controlsHTML(true)}<p>${offlineBtn()}</p>${lessonNav(x)}</div>`;
    bindPage(v);
    const box = v.querySelector('.lernen-ex');
    withCorpus(box, W => {
      const all = [];
      box.innerHTML = PAIRS.map(pr => {
        const cells = pr.map(c => {
          const l = LETTERS.find(y => y.c === c);
          const ex = letterExamples(W, l);
          const ws = [ex.syl[0], ex.syl[1]].filter(Boolean).concat(ex.pos[0]).slice(0, 2);
          return `<div class="lernen-paircell"><span class="lernen-mid" lang="ar">${c}</span><b>${E(letterName(l))}</b><div class="lernen-words">${ws.map(w => (all.push({ w }), itemHTML({ w }))).join('')}</div></div>`;
        });
        return `<div class="lernen-pair" dir="rtl">${cells.join('')}</div>`;
      }).join('');
      bindItems(v);
      v.querySelector('[data-off]').onclick = async e => saveOffline(e.currentTarget, await itemUrls(all));
    });
  }

  // ---------- Wort für Wort / Aya für Aya ----------
  const RECITERS = { 12: 'Mahmoud Khalil al-Husary (Muallim)', 6: 'Mahmoud Khalil al-Husary', 9: 'Muhammad Siddiq al-Minshawi (Murattal)', 7: 'Mishari Rashid al-Afasy' };
  const TR_ID = { de: 27, sq: 89, en: 20 };
  async function translation(s) {
    const id = TR_ID[L()]; if (!id) return {};
    const d = await C.getJSON(`${API}/quran/translations/${id}?chapter_number=${s}`);
    const out = {}; (d.translations || []).forEach((t, i) => { out[i + 1] = String(t.text || '').replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<[^>]+>/g, ''); });
    return out;
  }

  async function viewRead(ctx, args, mode) {
    C = ctx; stopAudio(); ITEMS = [];
    const s = Math.min(114, Math.max(1, +args[0] || 1));
    const lv = mode === 'wort' ? 4 : 5, p = mode === 'wort' ? 'w' : 'a';
    let ch = null; try { ch = await ctx.quran.surahName(s); } catch {}
    const title = ch ? `${s}. ${ch.name_simple}` : String(s);
    ctx.setHeader(title, `lernen-stufe-${lv}`);
    remember(`#lernen-${mode}-${s}`, `${T('lv' + lv)} · ${title}`);
    const v = ctx.view;
    v.innerHTML = `<div class="lernen">${loadingHTML()}</div>`;
    let vs;
    try { vs = await verses(s); } catch { v.innerHTML = `<div class="lernen">${failedHTML()}</div>`; v.querySelector('[data-retry]').onclick = () => viewRead(ctx, args, mode); return; }
    const pos = st('pos', {}); let cur = Math.min(vs.length, Math.max(1, (pos[p + s] || 1)));
    const rec = +st('rec', 12) || 12;
    const showTr = st('showTr', false), showTl = st('translit', true);
    v.innerHTML = `<div class="lernen lernen-reader">
      <p class="lernen-hint">${E(mode === 'wort' ? T('word_hint') : (rec === 12 ? T('aya_hint') : T('aya_hint2')))}</p>
      ${mode === 'aya' ? `<label class="lernen-sel">${E(T('reciter'))} <select data-rec>${Object.entries(RECITERS).map(([k, n]) => `<option value="${k}"${+k === rec ? ' selected' : ''}>${E(n)}</option>`).join('')}</select></label>` : ''}
      <div class="lernen-toggles">
        <label class="check"><input type="checkbox" data-tl${showTl ? ' checked' : ''}> ${E(T('translit'))}</label>
        ${TR_ID[L()] ? `<label class="check"><input type="checkbox" data-trn${showTr ? ' checked' : ''}> ${E(T('translation'))}</label>` : ''}
        <label class="check"><input type="checkbox" data-auto${st('auto', false) ? ' checked' : ''}> ${E(T('auto_next'))}</label>
      </div>
      <div class="lernen-ayanav"><button class="lernen-nav" data-nav="-1" aria-label="${E(T('prev'))}">‹</button><b class="lernen-ayanum"></b><button class="lernen-nav" data-nav="1" aria-label="${E(T('next'))}">›</button></div>
      <div class="lernen-aya" dir="rtl" lang="ar"></div>
      <p class="lernen-trn" dir="auto"></p>
      <div class="lernen-bar"><button class="lernen-big lernen-play" data-go aria-label="${E(T('play'))}">${IC_PLAY}</button>${controlsHTML(false).replace('<div class="lernen-bar" role="group">', '').replace(/<\/div>\s*$/, '')}</div>
      <p>${offlineBtn()}</p>
      <div class="lernen-foot"><button class="lernen-big lernen-done${isDone(p + s) ? ' on' : ''}" data-done="${p + s}">${isDone(p + s) ? IC_CHECK : ''}${E(T(isDone(p + s) ? 'is_done' : 'surah_done'))}</button>
      ${s < 114 ? `<a class="lernen-big lernen-next" href="#lernen-${mode}-${SHORT.includes(s) && SHORT.indexOf(s) < SHORT.length - 1 ? SHORT[SHORT.indexOf(s) + 1] : s + 1}">›</a>` : ''}</div>
    </div>`;
    bindControls(v);
    v.querySelector('[data-done]').onclick = e => { const b = e.currentTarget, id = b.dataset.done, val = !isDone(id); setDone(id, val); b.classList.toggle('on', val); b.innerHTML = (val ? IC_CHECK : '') + E(T(val ? 'is_done' : 'surah_done')); };
    const ayaBox = v.querySelector('.lernen-aya'), numBox = v.querySelector('.lernen-ayanum'), trnBox = v.querySelector('.lernen-trn');
    const goBtn = v.querySelector('[data-go]');
    let trs = null;
    const setPlaying = on => { goBtn.classList.toggle('on', on); goBtn.innerHTML = on ? IC_STOP : IC_PLAY; };
    const render = () => {
      const vv = vs[cur - 1], ws = wordsOf(vv);
      const tl = v.querySelector('[data-tl]').checked;
      numBox.textContent = `${T('aya')} ${cur} / ${vs.length}`;
      ayaBox.innerHTML = ws.map(w => `<button class="lernen-rw" data-p="${w.position}"><span>${E(w.text_uthmani || w.text)}</span>${tl && w.transliteration && w.transliteration.text ? `<small dir="ltr">${E(w.transliteration.text)}</small>` : ''}</button>`).join('') +
        `<span class="lernen-end">${E(String(cur).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]))}</span>`;
      trnBox.textContent = (v.querySelector('[data-trn]') && v.querySelector('[data-trn]').checked && trs) ? (trs[cur] || '') : '';
      ayaBox.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
        setPlaying(false);
        const w = ws.find(x => x.position === +b.dataset.p);
        if (w && w.audio_url) runSeq([{ w: { a: w.audio_url } }], i => mark(i < 0 ? 0 : w.position), { single: true });
      });
      const pp = st('pos', {}); pp[p + s] = cur; sv('pos', pp);
    };
    const mark = pos => ayaBox.querySelectorAll('[data-p]').forEach(b => { const on = +b.dataset.p === pos; b.classList.toggle('on', on); if (on) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    const loadTr = async () => { if (trs || !v.querySelector('[data-trn]')) return; try { trs = await translation(s); } catch { trs = {}; } render(); };
    if (showTr) loadTr();
    v.querySelector('[data-tl]').onchange = e => { sv('translit', e.target.checked); render(); };
    const trn = v.querySelector('[data-trn]'); if (trn) trn.onchange = e => { sv('showTr', e.target.checked); if (e.target.checked) loadTr(); render(); };
    v.querySelector('[data-auto]').onchange = e => sv('auto', e.target.checked);
    const recSel = v.querySelector('[data-rec]'); if (recSel) recSel.onchange = e => { sv('rec', +e.target.value); stopAudio(); viewRead(ctx, args, mode); };
    v.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => { stopAudio(); setPlaying(false); cur = Math.min(vs.length, Math.max(1, cur + +b.dataset.nav)); render(); });

    // Abspielen der aktuellen Aya: Wort-Modus = Wort-Audio nacheinander, Aya-Modus = Abschnitt aus der Surendatei mit Zeitmarken
    async function playAya() {
      let myRun = -1;
      const vv = vs[cur - 1], ws = wordsOf(vv).filter(w => w.audio_url);
      if (mode === 'wort') {
        setPlaying(true);
        const pr = runSeq(ws.map(w => ({ w: { a: w.audio_url } })), i => mark(i < 0 ? 0 : ws[i].position), { onStop: () => setPlaying(false) });
        myRun = RUN; await pr;
      } else {
        stopAudio(); const run = RUN; myRun = run; onStopUI = () => setPlaying(false); setPlaying(true);
        let tl; try { tl = await timeline(rec, s); } catch { setPlaying(false); return; }
        const seg = tl.v[cur]; if (!seg || run !== RUN) { setPlaying(false); return; }
        const n = reps();
        for (let r = 0; n === 0 || r < n; r++) {
          if (run !== RUN) return;
          let raf = 0;
          const hl = () => { const ms = A.currentTime * 1000; const g = seg.segs.find(x => ms >= x[1] && ms < x[2]); mark(g ? g[0] : 0); raf = requestAnimationFrame(hl); };
          raf = requestAnimationFrame(hl);
          const ok = await playOnce(tl.url, seg.from, seg.to, run);
          cancelAnimationFrame(raf); mark(0);
          if (!ok || run !== RUN) { if (run === RUN) stopAudio(); return; }
          if (gap() && (n === 0 || r < n - 1)) await sleep(gap() * 1000);
        }
      }
      if (RUN !== myRun) return; // gestoppt
      if (onStopUI) { const f = onStopUI; onStopUI = null; f(); }
      if (st('auto', false) && cur < vs.length && goBtn.isConnected) {
        await sleep(gap() * 1000);
        if (RUN !== myRun || !goBtn.isConnected) return;
        cur++; render(); playAya();
      }
    }
    goBtn.onclick = () => { if (goBtn.classList.contains('on')) { stopAudio(); setPlaying(false); return; } playAya(); };
    v.querySelector('[data-off]').onclick = async e => {
      const urls = [];
      if (mode === 'wort') vs.forEach(vv => wordsOf(vv).forEach(w => w.audio_url && urls.push(WBW[0] + w.audio_url)));
      else try { urls.push((await timeline(rec, s)).url); } catch {}
      saveOffline(e.currentTarget, urls);
    };
    render();
  }

  function viewSources(ctx) {
    C = ctx; stopAudio();
    ctx.setHeader(T('sources'), 'lernen');
    ctx.view.innerHTML = `<div class="lernen lernen-text">
      <h3>${E(T('book'))}</h3>
      <p>Osman Abazi &amp; Jusuf Kastrati: <a href="${BOOK.sq.u}" target="_blank" rel="noopener">«Abetarja kuranore»</a> (shqip, IslamHouse.com)</p>
      <p>Jusuf Kastrati &amp; Osman Abazi: <a href="${BOOK.de.u}" target="_blank" rel="noopener">«Das quranische Alphabet»</a> (Deutsch, Germa Institute, 2. Ausgabe 2025, IslamHouse.com)</p>
      <p>English: AI translation of the German edition (marked in the app).</p>
      <h3>Audio</h3>
      <p>Quran.com (Quran Foundation): Wort-für-Wort-Audio (audio.qurancdn.com), Rezitationen mit Wort-Zeitmarken: ${Object.values(RECITERS).map(E).join(', ')}.</p>
      <h3>Text</h3>
      <p>Uthmani-Text, Umschrift und Übersetzungen (Bubenheim &amp; Elyas, Sherif Ahmeti, Saheeh International): api.quran.com.</p>
      <p class="lernen-src">Die Beispielwörter werden automatisch aus Al-Fatiha und Juz ʿAmma ausgewählt (Regeln nach den Zeichen im Uthmani-Text).</p>
    </div>`;
  }

  function settings(el, ctx) {
    C = ctx;
    el.innerHTML = `<fieldset><legend>${E(T('set_title'))}</legend>
      <p><a href="#lernen-quellen">${E(T('sources'))}</a></p>
      <p><a href="#lernen-aufnahmen">${E(T('rec_title'))}</a></p>
      <button class="btn ghost" data-reset>${E(T('reset'))}</button></fieldset>`;
    el.querySelector('[data-reset]').onclick = () => { if (confirm(T('reset_q'))) { sv('done', {}); sv('last', null); sv('pos', {}); } };
  }

  function widget(el, ctx) {
    C = ctx;
    const last = st('last', null);
    const tot = [1, 2, 3].map(levelStats).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
    el.innerHTML = `<div class="lernen-widget"><b>${E(T('title'))}</b>
      <span class="lernen-progress"><i style="width:${Math.round(tot[0] / tot[1] * 100)}%"></i></span>
      <small>${E(T('done_n').replace('{n}', tot[0]).replace('{m}', tot[1]))}</small>
      <a class="btn" href="${E(last ? last.hash : '#lernen')}">${IC_PLAY} ${E(T(last ? 'continue' : 'start'))}</a></div>`;
  }

  // ---------- Stufe 6: Fliessend lesen (ganze Sure als Fliesstext, begleitet) ----------
  // Einheiten: Wort, Satz (bis zum Pausenzeichen im Uthmani-Text oder Aya-Ende), Aya, Mushaf-Seite, ganze Sure.
  // Abgespielt wird der passende Ausschnitt der Surendatei (Quran.com, Wort-Zeitmarken), das gelesene Wort leuchtet.
  const STOP_RE = /[\u06D6-\u06DC]/;
  const UNITS = ['word', 'sent', 'aya', 'page', 'surah'];
  async function viewFlow(ctx, args) {
    C = ctx; stopAudio();
    const s = Math.min(114, Math.max(1, +args[0] || 1));
    let ch = null; try { ch = await ctx.quran.surahName(s); } catch {}
    const title = ch ? `${s}. ${ch.name_simple}` : String(s);
    ctx.setHeader(title, 'lernen-stufe-6');
    remember(`#lernen-fluss-${s}`, `${T('lv6')} · ${title}`);
    const v = ctx.view;
    v.innerHTML = `<div class="lernen">${loadingHTML()}</div>`;
    let vs;
    try { vs = await verses(s); } catch { v.innerHTML = `<div class="lernen">${failedHTML()}</div>`; v.querySelector('[data-retry]').onclick = () => viewFlow(ctx, args); return; }
    // flache Wortliste
    const F = [];
    vs.forEach(vv => { const ws = wordsOf(vv); ws.forEach((w, k) => F.push({ v: vv.verse_number, p: w.position, t: w.text_uthmani || w.text,
      tr: w.transliteration && w.transliteration.text, pg: w.page_number || vv.page_number, stop: k === ws.length - 1 || STOP_RE.test(w.text_uthmani || ''), last: k === ws.length - 1 })); });
    let unit = st('unit', 'aya'); if (!UNITS.includes(unit)) unit = 'aya';
    const recF = +st('recF', 6) || 6;
    const posK = 'f' + s; let sel = null; // [a, b] Indizes in F
    const lastOnPage = i => !!F[i].pg && (i === F.length - 1 || F[i + 1].pg !== F[i].pg);
    const KS = khStats();
    const range = i => {
      const w = F[i]; let a = i, b = i;
      if (unit === 'sent') { while (a > 0 && !F[a - 1].stop) a--; while (b < F.length - 1 && !F[b].stop) b++; }
      else if (unit === 'aya') { while (a > 0 && F[a - 1].v === w.v) a--; while (b < F.length - 1 && F[b + 1].v === w.v) b++; }
      else if (unit === 'page') { while (a > 0 && F[a - 1].pg === w.pg) a--; while (b < F.length - 1 && F[b + 1].pg === w.pg) b++; }
      else if (unit === 'surah') { a = 0; b = F.length - 1; }
      return [a, b];
    };
    const pgBtn = (n, on) => `<button class="lernen-pgread${on ? ' on' : ''}" data-pg="${n}">${on ? IC_CHECK : ''}${E(T(on ? 'pg_read' : 'pg_mark'))}</button>`;
    let html = '', pg = null;
    F.forEach((w, i) => {
      if (w.pg !== pg) { if (pg !== null) html += '</div>'; pg = w.pg; html += `<div class="lernen-page"><div class="lernen-pghead"><span>${E(T('page'))} ${E(w.pg || '')}</span>${w.pg ? pgBtn(w.pg, !!KS.k.read[w.pg]) : ''}</div>`; }
      html += `<span class="lernen-fw" data-i="${i}">${E(w.t)}${w.tr && st('translitF', false) ? `<small dir="ltr">${E(w.tr)}</small>` : ''}</span> `;
      if (w.last) html += `<span class="lernen-end">${E(String(w.v).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]))}</span> `;
    });
    html += '</div>';
    v.innerHTML = `<div class="lernen lernen-flow">
      <a class="lernen-khline" href="#lernen-stufe-6"><b>${E(T('kh_title'))}</b> ${E((KS.k.days ? T('kh_today').replace('{n}', KS.today).replace('{m}', KS.perDay) + ' · ' : '') + T('kh_pages').replace('{n}', KS.read).replace('{m}', PAGES))}</a>
      <p class="lernen-hint">${E(T('flow_hint'))}</p>
      <div class="lernen-units" role="group" aria-label="${E(T('unit'))}">${UNITS.map(u => `<button class="lernen-unit${u === unit ? ' on' : ''}" data-u="${u}">${E(T('u_' + u))}</button>`).join('')}</div>
      <div class="lernen-toggles">
        <label class="lernen-sel">${E(T('reciter'))} <select data-recf>${Object.entries(RECITERS).map(([k, n]) => `<option value="${k}"${+k === recF ? ' selected' : ''}>${E(n)}</option>`).join('')}</select></label>
        <label class="check"><input type="checkbox" data-tlf${st('translitF', false) ? ' checked' : ''}> ${E(T('translit'))}</label>
        <label class="check"><input type="checkbox" data-autof${st('autoF', false) ? ' checked' : ''}> ${E(T('auto_next'))}</label>
        <button class="lernen-btn lernen-bmbtn" data-lbm>${coreIcon('pin')}${E(T('bm_add'))}</button>
      </div>
      <div class="lernen-text-ar" dir="rtl" lang="ar">${html}</div>
      <div class="lernen-bar lernen-flowbar">
        <div class="lernen-flownav"><button class="lernen-nav" data-mv="-1" aria-label="${E(T('prev_unit'))}">‹</button>
        <button class="lernen-big lernen-play" data-go aria-label="${E(T('play'))}">${IC_PLAY}</button>
        <button class="lernen-nav" data-mv="1" aria-label="${E(T('next_unit'))}">›</button></div>
        ${controlsHTML(false).replace('<div class="lernen-bar" role="group">', '').replace(/<\/div>\s*$/, '')}
      </div>
      <p>${offlineBtn()}</p>
      <div class="lernen-foot"><button class="lernen-big lernen-done${isDone(posK) ? ' on' : ''}" data-done="${posK}">${isDone(posK) ? IC_CHECK : ''}${E(T(isDone(posK) ? 'is_done' : 'surah_done'))}</button>
      ${s < 114 ? `<a class="lernen-big lernen-next" href="#lernen-fluss-${s + 1}">›</a>` : ''}</div>
    </div>`;
    bindControls(v);
    const spans = [...v.querySelectorAll('.lernen-fw')];
    const goBtn = v.querySelector('[data-go]');
    const setPlaying = on => { goBtn.classList.toggle('on', on); goBtn.innerHTML = on ? IC_STOP : IC_PLAY; };
    const paintSel = () => {
      spans.forEach((sp, i) => sp.classList.toggle('sel', !!sel && i >= sel[0] && i <= sel[1]));
      if (sel) { const pp = st('pos', {}); pp[posK] = sel[0]; sv('pos', pp); sv('lastF', { s, i: sel[0], v: F[sel[0]].v }); }
    };
    const setPg = (n, on) => { pageRead(n, on); v.querySelectorAll(`[data-pg="${n}"]`).forEach(b => b.outerHTML = pgBtn(n, on)); bindPg(); };
    const bindPg = () => v.querySelectorAll('[data-pg]').forEach(b => b.onclick = e => { e.stopPropagation(); setPg(+b.dataset.pg, !b.classList.contains('on')); });
    let curOn = -1;
    const mark = i => {
      if (curOn >= 0 && spans[curOn]) spans[curOn].classList.remove('on');
      // Seite gilt als gelesen, wenn das letzte Wort der Seite vorgelesen wurde
      if (curOn >= 0 && i !== curOn && lastOnPage(curOn) && !kh().read[F[curOn].pg]) setPg(F[curOn].pg, true);
      curOn = i; if (i >= 0 && spans[i]) { spans[i].classList.add('on'); spans[i].scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    };
    const select = i => { sel = range(Math.max(0, Math.min(F.length - 1, i))); paintSel(); };
    // ab einem beliebigen Wort einsteigen: von diesem Wort bis zum Ende der gewählten Einheit
    const selectFrom = i => { i = Math.max(0, Math.min(F.length - 1, i)); sel = [i, range(i)[1]]; paintSel(); };
    const argI = args[1] !== undefined && args[1] !== '' && !isNaN(+args[1]) ? +args[1] : null;
    if (argI !== null) selectFrom(argI); else select((st('pos', {})[posK]) || 0);
    bindPg();
    if (spans[sel[0]] && sel[0] > 0) spans[sel[0]].scrollIntoView({ block: 'center' });

    async function playSel() {
      stopAudio(); const run = RUN; setPlaying(true); onStopUI = () => { setPlaying(false); mark(-1); };
      let tl; try { tl = await timeline(recF, s); } catch { stopAudio(); return; }
      if (run !== RUN) return;
      const [a, b] = sel;
      const segOf = i => { const w = F[i], vv = tl.v[w.v]; return vv && vv.segs.find(g => g[0] === w.p); };
      const ga = segOf(a), gb = segOf(b);
      const whole = F[b].last && unit !== 'word' && unit !== 'sent';
      const from = ga ? ga[1] : (tl.v[F[a].v] || {}).from || 0;
      const to = whole ? (tl.v[F[b].v] || {}).to : (gb ? gb[2] + 200 : (tl.v[F[b].v] || {}).to);
      const marks = []; for (let i = a; i <= b; i++) { const g = segOf(i); if (g) marks.push([i, g[1], g[2]]); }
      const n = reps();
      for (let r = 0; n === 0 || r < n; r++) {
        if (run !== RUN) return;
        let raf = 0;
        const hl = () => { const ms = A.currentTime * 1000; const g = marks.find(x => ms >= x[1] && ms < x[2]); if (g && g[0] !== curOn) mark(g[0]); raf = requestAnimationFrame(hl); };
        raf = requestAnimationFrame(hl);
        const ok = await playOnce(tl.url, Math.max(0, from - 40), to, run);
        cancelAnimationFrame(raf); mark(-1);
        if (!ok || run !== RUN) { if (run === RUN) stopAudio(); return; }
        if (gap() && (n === 0 || r < n - 1)) await sleep(gap() * 1000);
      }
      if (run !== RUN) return;
      if (st('autoF', false) && sel[1] < F.length - 1 && goBtn.isConnected) {
        if (gap()) await sleep(gap() * 1000);
        if (run !== RUN || !goBtn.isConnected) return;
        select(sel[1] + 1); playSel(); return;
      }
      stopAudio();
    }
    spans.forEach((sp, i) => sp.onclick = () => { selectFrom(i); playSel(); });
    v.querySelector('[data-lbm]').onclick = e => {
      const b = e.currentTarget, i = sel ? sel[0] : 0, l = bms();
      if (!l.some(x => x.s === s && x.i === i)) { l.unshift({ s, i, v: F[i].v, w: F[i].t, d: Date.now() }); sv('bm', l.slice(0, 100)); }
      b.classList.add('on'); b.innerHTML = IC_CHECK + E(T('bm_added'));
      setTimeout(() => { if (b.isConnected) { b.classList.remove('on'); b.innerHTML = coreIcon('pin') + E(T('bm_add')); } }, 2500);
    };
    goBtn.onclick = () => { if (goBtn.classList.contains('on')) { stopAudio(); return; } playSel(); };
    v.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => {
      stopAudio();
      const i = +b.dataset.mv > 0 ? Math.min(F.length - 1, sel[1] + 1) : Math.max(0, sel[0] - 1);
      select(i); if (spans[sel[0]]) spans[sel[0]].scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    v.querySelectorAll('[data-u]').forEach(b => b.onclick = () => {
      stopAudio(); unit = b.dataset.u; sv('unit', unit);
      v.querySelectorAll('[data-u]').forEach(x => x.classList.toggle('on', x === b));
      select(sel ? sel[0] : 0);
    });
    v.querySelector('[data-recf]').onchange = e => { sv('recF', +e.target.value); stopAudio(); viewFlow(ctx, args); };
    v.querySelector('[data-tlf]').onchange = e => { sv('translitF', e.target.checked); stopAudio(); viewFlow(ctx, args); };
    v.querySelector('[data-autof]').onchange = e => sv('autoF', e.target.checked);
    v.querySelector('[data-done]').onclick = e => { const b = e.currentTarget, val = !isDone(posK); setDone(posK, val); b.classList.toggle('on', val); b.innerHTML = (val ? IC_CHECK : '') + E(T(val ? 'is_done' : 'surah_done')); };
    v.querySelector('[data-off]').onclick = async e => { const urls = []; try { urls.push((await timeline(recF, s)).url); } catch {} saveOffline(e.currentTarget, urls); };
  }

  // ---------- Buchstabe für Buchstabe mit allen Varianten (Aufbau wie eine Qaida) ----------
  // Jede Kachel hat einen Ton. Reihenfolge der Tonquellen:
  //   1. eigene Aufnahme auf diesem Gerät (Aufnahme-Modus, IndexedDB)
  //   2. mitgelieferte Aufnahme (modules/lernen/audio/index.json, z. B. vom Lehrer eingesprochen)
  //   3. ein echtes Koranwort mit dieser Silbe (Quran.com Wort-Audio, Husary), das Wort steht dann unter der Kachel.
  const AR_NAME = { 'ا': 'أَلِف', 'ب': 'بَاء', 'ت': 'تَاء', 'ث': 'ثَاء', 'ج': 'جِيم', 'ح': 'حَاء', 'خ': 'خَاء', 'د': 'دَال', 'ذ': 'ذَال', 'ر': 'رَاء',
    'ز': 'زَاي', 'س': 'سِين', 'ش': 'شِين', 'ص': 'صَاد', 'ض': 'ضَاد', 'ط': 'طَاء', 'ظ': 'ظَاء', 'ع': 'عَين', 'غ': 'غَين', 'ف': 'فَاء',
    'ق': 'قَاف', 'ك': 'كَاف', 'ل': 'لَام', 'م': 'مِيم', 'ن': 'نُون', 'ه': 'هَاء', 'و': 'وَاو', 'ي': 'يَاء' };
  const FA = '\u064E', KA = '\u0650', DA = '\u064F', SU = '\u0652', SH = '\u0651', FT = '\u064B', KT = '\u064D', DT = '\u064C';
  const MAC = { a: 'ā', e: 'ē', 'ä': 'ǟ', i: 'ī', u: 'ū', 'Ӑ': 'Ā', 'Ĭ': 'Ī', 'Ŭ': 'Ū', A: 'Ā', E: 'Ē', 'Ä': 'Ǟ', I: 'Ī', U: 'Ū' };
  const SECS = ['name', 'short', 'tanwin', 'long', 'sukun', 'shadda'];

  // Kacheln eines Buchstabens: Text (Arabisch), Lesehilfe (Umschrift wie im Buch), Art (für das Koranwort-Beispiel)
  function variants(l) {
    const c = l.c, syl = syllables(l);
    let cons = l.alif ? '' : syl[1].slice(0, -1);
    let vw = syl.map(s => s.slice(cons.length)); // [a, i, u] in der Schreibweise des Buches
    if (c === 'ع') { cons = 'ʿ'; vw = ['a', 'i', 'u']; }
    const low = s => s.toLowerCase();
    const S = [{ id: 'name', tiles: [{ t: AR_NAME[c], lab: letterName(l), k: { kind: 'name' } }] }];
    if (l.alif) {
      S.push({ id: 'short', tiles: [['أ' + FA, 'a'], ['إ' + KA, 'i'], ['أ' + DA, 'u']].map(([t, v], i) => ({ t, lab: syl[i], k: { kind: 'short', v } })) });
      S.push({ id: 'long', tiles: [['آ', 'a'], ['إ' + KA + 'ي', 'i'], ['أ' + DA + 'و', 'u']].map(([t, v], i) => ({ t, lab: MAC[vw[i]] || vw[i], k: { kind: 'long', v } })) });
      return S;
    }
    const VV = ['a', 'i', 'u'];
    S.push({ id: 'short', tiles: [FA, KA, DA].map((m, i) => ({ t: c + m, lab: syl[i], k: { kind: 'short', v: VV[i] } })) });
    S.push({ id: 'tanwin', tiles: [[c + FT + (c === 'ة' ? '' : 'ا'), 'an'], [c + KT, 'in'], [c + DT, 'un']].map(([t, v], i) => ({ t, lab: syl[i] + 'n', k: { kind: 'tanwin', v } })) });
    S.push({ id: 'long', tiles: [[c + FA + 'ا'], [c + KA + 'ي'], [c + DA + 'و']].map(([t], i) => ({ t, lab: cons + (MAC[vw[i]] || vw[i]), k: { kind: 'long', v: VV[i] } })) });
    S.push({ id: 'sukun', tiles: [['أ' + FA], ['إ' + KA], ['أ' + DA]].map(([h], i) => ({ t: h + c + SU, lab: vw[i].toUpperCase() + low(cons), k: { kind: 'sukun', v: VV[i] } })) });
    S.push({ id: 'shadda', tiles: [FA, KA, DA].map((m, i) => ({ t: 'أ' + FA + c + SH + m, lab: vw[0].toUpperCase() + low(cons) + low(cons) + vw[i], k: { kind: 'shadda', v: VV[i] } })) });
    return S;
  }

  // passendes Koranwort für eine Kachel (aus den kurzen Suren)
  function tileWord(W, l, k, seen) {
    const c = l.c, is = y => (l.alif ? /[أإآا]/.test(y.b) : nb(y) === c) && y.b !== 'ٱ';
    const MADD = { a: 'ا', i: /[يى]/, u: 'و' };
    const test = {
      short: w => is(w.u[0]) && vow(w.u[0]) === k.v && !shad(w.u[0]) && !tanw(w.u[0]),
      tanwin: w => { for (let i = w.u.length - 1; i >= 0; i--) { const y = w.u[i]; if (tanw(y)) return is(y) && tanw(y) === k.v; if (voiced(y)) return false; } return false; },
      long: w => l.alif ? (k.v === 'a' ? w.u.some(y => y.b === 'آ') : w.u.some((y, i) => /[أإ]/.test(y.b) && vow(y) === k.v && w.u[i + 1] && (k.v === 'i' ? /[يى]/.test(w.u[i + 1].b) : w.u[i + 1].b === 'و') && !voiced(w.u[i + 1])))
        : w.u.some((y, i) => is(y) && vow(y) === k.v && !shad(y) && w.u[i + 1] && !voiced(w.u[i + 1]) && (k.v === 'i' ? MADD.i.test(w.u[i + 1].b) : w.u[i + 1].b === MADD[k.v])),
      sukun: w => w.u.some((y, i) => i > 0 && is(y) && suk(y) && vow(w.u[i - 1]) === k.v),
      shadda: w => w.u.some(y => is(y) && shad(y) && vow(y) === k.v)
    }[k.kind];
    return test ? (pick(W, test, 1, seen)[0] || null) : null;
  }

  // --- eigene Aufnahmen (IndexedDB) ---
  const recKey = t => String(t).normalize('NFC');
  let dbP = null;
  function db() {
    if (!dbP) dbP = new Promise((res, rej) => { const r = indexedDB.open('sakina-lernen', 2); r.onupgradeneeded = () => { const d = r.result; ['rec', 'qll'].forEach(n => { if (!d.objectStoreNames.contains(n)) d.createObjectStore(n); }); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }).catch(e => { dbP = null; throw e; });
    return dbP;
  }
  async function idb(mode, fn, store = 'rec') { const d = await db(); return new Promise((res, rej) => { const tx = d.transaction(store, mode); const st = tx.objectStore(store); const r = fn(st); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); }); }
  const recGet = k => idb('readonly', s => s.get(recKey(k))).catch(() => null);
  const recPut = (k, blob) => idb('readwrite', s => s.put(blob, recKey(k)));
  const recDel = k => idb('readwrite', s => s.delete(recKey(k)));
  const recKeys = () => idb('readonly', s => s.getAllKeys()).catch(() => []);
  let bundledP = null; // mitgelieferte Aufnahmen
  const bundled = () => bundledP || (bundledP = fetch(`modules/${ID}/audio/index.json`).then(r => r.ok ? r.json() : {}).catch(() => ({})));
  const urlCache = new Map();
  async function tileUrl(t) {
    const b = await recGet(t);
    if (b) { const old = urlCache.get(t); if (old && old.b === b.size) return old.u; const u = URL.createObjectURL(b); urlCache.set(t, { b: b.size, u }); return u; }
    const m = await bundled(); const f = m[recKey(t)];
    return f ? `modules/${ID}/audio/${f}` : null;
  }
  const recMode = () => !!st('recMode', false);
  // Töne von quranlesenlernen.de (Ferhat Fidan): laut Impressum Downloads und Kopien nur für privaten, nicht kommerziellen Gebrauch.
  // Darum keine Dateien im Repo: das Gerät lädt sie auf Knopfdruck selbst und speichert sie nur lokal (wie eine eigene Aufnahme).
  const QLL = { base: 'https://quranlesenlernen.de/media/', site: 'quranlesenlernen.de', author: 'Ferhat Fidan',
    names: { 'ا': 'alif', 'ب': 'ba', 'ت': 'ta', 'ث': 'thaa', 'ج': 'jim', 'ح': 'ha', 'خ': 'kha', 'د': 'dal', 'ذ': 'dhal', 'ر': 'ra', 'ز': 'za', 'س': 'sin', 'ش': 'shin', 'ص': 'sad',
      'ض': 'dad', 'ط': 'taa', 'ظ': 'dhaa', 'ع': 'ayin', 'غ': 'ghayin', 'ف': 'fa', 'ق': 'qaf', 'ك': 'kaf', 'ل': 'lam', 'م': 'mim', 'ن': 'nun', 'ه': 'he', 'و': 'waw', 'ي': 'ya' } };
  async function loadQLL(msg) {
    let n = 0; const all = Object.entries(QLL.names);
    for (const [c, f] of all) {
      msg.textContent = T('pack_loading').replace('{n}', n).replace('{m}', all.length);
      try { const r = await fetch(QLL.base + '2020_03_' + f + '.mp3'); if (!r.ok) continue; await recPut(AR_NAME[c], await r.blob()); n++; } catch {}
    }
    if (n) sv('packs', Object.assign(st('packs', {}), { qll: Date.now() }));
    return n;
  }


  // Eigene Audio-Bibliothek (audio-bibliothek/README.md): Dateien vom Gerät den Kacheln zuordnen, gespeichert wie eigene Aufnahmen.
  // Die Zuordnung Dateiname → Kachel steht in kacheln.json (nur Metadaten). Vorhandene eigene Aufnahmen werden nicht überschrieben.
  // ZIP-Paket (z. B. sakina-audio.zip mit allen Kacheldateien) im Browser entpacken: «stored» und «deflate», ohne Fremdbibliothek.
  // Nur der Dateiname zählt (Ordner im ZIP werden ignoriert), macOS-Beifang (__MACOSX, ._) wird übersprungen.
  async function unzipAudio(zf) {
    const buf = await zf.arrayBuffer(), dv = new DataView(buf), u8 = new Uint8Array(buf), out = [];
    let e = -1; for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('zip');
    const cnt = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
    const dec = new TextDecoder();
    for (let j = 0; j < cnt; j++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('zip');
      const meth = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      const full = dec.decode(u8.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
      const name = full.split('/').pop();
      if (!name || full.startsWith('__MACOSX/') || name.startsWith('._') || !/\.(mp3|m4a|wav|ogg)$/i.test(name)) continue;
      const d0 = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), raw = u8.slice(d0, d0 + csz);
      let blob;
      if (meth === 0) blob = new Blob([raw]);
      else if (meth === 8 && typeof DecompressionStream !== 'undefined') blob = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
      else continue;
      const type = /\.m4a$/i.test(name) ? 'audio/mp4' : /\.wav$/i.test(name) ? 'audio/wav' : /\.ogg$/i.test(name) ? 'audio/ogg' : 'audio/mpeg';
      out.push(new File([blob], name, { type }));
    }
    return out;
  }

  async function importLib(files, msg) {
    let map; try { map = await (await fetch(`modules/${ID}/audio-bibliothek/kacheln.json`)).json(); } catch { msg.textContent = T('lib_fail'); return null; }
    const list = [];
    for (const f of files) {
      if (!/\.zip$/i.test(f.name) && f.type !== 'application/zip') { list.push(f); continue; }
      try { list.push(...await unzipAudio(f)); } catch { msg.textContent = T('lib_zip_fail'); return null; }
    }
    files = list;
    let n = 0, s = 0, i = 0;
    for (const f of files) {
      msg.textContent = T('pack_loading').replace('{n}', ++i).replace('{m}', files.length);
      const k = map[f.name];
      if (!k || f.size < 500 || await recGet(k)) { s++; continue; }
      try { await recPut(k, f); n++; } catch { s++; }
    }
    return { n, s };
  }

  // Aufnahme starten/stoppen (MediaRecorder, iPhone: audio/mp4)
  // Mikrofon nur nach Antippen; beim Verlassen der Seite, im Hintergrund oder bei Fehlern wird es sofort geschlossen
  // (die Aufnahme wird dann verworfen, nichts wird gespeichert oder hochgeladen).
  let REC = null;
  function killRec() {
    const r = REC; REC = null; if (!r) return;
    r.discard = true;
    try { if (r.mr.state !== 'inactive') r.mr.stop(); } catch {}
    r.stream.getTracks().forEach(x => x.stop());
    r.btn.classList.remove('on'); r.btn.textContent = T('rec_start');
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) killRec(); });
  addEventListener('hashchange', killRec);
  async function toggleRecord(btn, t, done) {
    if (REC) { const r = REC; REC = null; try { r.mr.stop(); } catch { r.stream.getTracks().forEach(x => x.stop()); } return; }
    stopAudio();
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { btn.textContent = T('rec_unsupported'); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { btn.textContent = T('rec_nomic'); return; }
    if (C && C.isActive && !C.isActive()) { stream.getTracks().forEach(x => x.stop()); return; } // Seite schon verlassen
    const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(x => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
    let mr;
    try { mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined); } catch { stream.getTracks().forEach(x => x.stop()); btn.textContent = T('rec_unsupported'); return; }
    const parts = [], rec = { mr, stream, btn, discard: false };
    mr.ondataavailable = e => e.data && e.data.size && parts.push(e.data);
    mr.onerror = () => killRec();
    mr.onstop = async () => {
      stream.getTracks().forEach(x => x.stop()); btn.classList.remove('on');
      if (rec.discard) return;
      const blob = new Blob(parts, { type: mr.mimeType || type || 'audio/mp4' });
      if (blob.size > 800) { try { await recPut(t, blob); } catch { btn.textContent = T('rec_save_fail'); return; } }
      done && done();
    };
    REC = rec;
    try { mr.start(); } catch { killRec(); btn.textContent = T('rec_unsupported'); return; }
    btn.classList.add('on'); btn.textContent = T('rec_stop');
  }

  // Prüft eine Export-Datei vollständig, bevor etwas gespeichert wird (rein, ohne Netz). Wirft {why} bei Fehlern.
  const IMP_MAX = 200 * 1024 * 1024, ITEM_MAX = 15 * 1024 * 1024;
  function parseImport(text, size, known, have) {
    const bad = why => { const e = new Error(why); e.why = why; return e; };
    if (size > IMP_MAX) throw bad('> 200 MB');
    let d; try { d = JSON.parse(text); } catch { throw bad('JSON'); }
    if (!d || d.sakina !== 'lernen-aufnahmen' || d.v !== 1 || !d.items || typeof d.items !== 'object' || Array.isArray(d.items)) throw bad('Format');
    const fresh = [], clash = []; let skipped = 0;
    for (const [k0, u] of Object.entries(d.items)) {
      const k = recKey(k0);
      const m = typeof u === 'string' && /^data:(audio\/[a-z0-9.+-]+)(;[a-z0-9=.-]+)*;base64,([A-Za-z0-9+/=\s]+)$/i.exec(u);
      if (!known.has(k) || !m) { skipped++; continue; }
      let bin; try { bin = atob(m[3].replace(/\s/g, '')); } catch { skipped++; continue; }
      if (bin.length < 800 || bin.length > ITEM_MAX) { skipped++; continue; }
      const arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      (have.has(k) ? clash : fresh).push([k, new Blob([arr], { type: m[1] })]);
    }
    if (!fresh.length && !clash.length) throw bad(T('rec_imp_none'));
    return { fresh, clash, skipped };
  }
  window.__sakinaLernenTest = Object.assign(window.__sakinaLernenTest || {}, { parseImport });

  function tileHTML(tile, i) {
    return `<div class="lernen-qt" data-qi="${i}"><button class="lernen-qbtn" data-qp="${i}"><span lang="ar" dir="rtl">${E(tile.t)}</span><small dir="ltr">${E(tile.lab)}</small><em class="lernen-qsrc" lang="ar" dir="rtl"></em></button>${recMode() ? `<div class="lernen-qrec"><button class="lernen-btn sm" data-qr="${i}">${E(T('rec_start'))}</button><label class="lernen-btn sm ghost">${E(T('rec_file'))}<input type="file" accept="audio/*" data-qf="${i}" hidden></label><button class="lernen-btn sm ghost" data-qd="${i}" hidden>${E(T('rec_del'))}</button></div>` : ''}</div>`;
  }

  function viewLetter(ctx, x) {
    const v = ctx.view, l = LETTERS[x.li], lang = L();
    const fm = formsOf(l.c, l.r);
    const desc = lang === 'sq' ? (l.sq_n || '') : lang === 'de' ? l.de_d + (l.de_n ? ' ' + l.de_n : '') : l.en_d + (l.en_n ? ' ' + l.en_n : '');
    const extra = [];
    if (x.li === 0) extra.push('forms');
    if (l.r && l.alif) extra.push('rightonly');
    if (l.h) extra.push('heavy');
    const secs = variants(l), tiles = [];
    secs.forEach(s => s.tiles.forEach(t => { t.sec = s.id; tiles.push(t); }));
    v.innerHTML = `<div class="lernen">
      <div class="lernen-letter"><span class="lernen-huge" lang="ar">${l.c}</span>
        <div><b class="lernen-lname">${E(letterName(l))}</b><span class="lernen-lsound">${E(letterSound(l))}</span>
        ${lang !== 'sq' ? `<span class="lernen-ipa">[${E(l.ipa)}]</span>` : ''}
        ${l.h ? `<span class="lernen-badge">${E(T('heavy_badge'))}</span>` : ''}${l.r ? `<span class="lernen-badge alt">${E(T('right_badge'))}</span>` : ''}</div></div>
      ${desc ? `<div class="lernen-text"><p dir="auto"><b>${E(T('sound'))}:</b> ${E(desc)}</p>${lang === 'en' ? `<p class="lernen-src">${E(T('ai_note'))}</p>` : ''}<p class="lernen-src">${E(T('source'))}: ${E((lang === 'sq' ? BOOK.sq : BOOK.de).a)}, «${E((lang === 'sq' ? BOOK.sq : BOOK.de).t)}»</p></div>` : ''}
      <h3>${E(T('forms'))}</h3>
      <div class="lernen-forms" dir="rtl">${fm.map((f, i) => `<div class="lernen-form"><span lang="ar">${f}</span><small>${E(T(['f_iso', 'f_ini', 'f_med', 'f_fin'][i]))}</small></div>`).join('')}</div>
      ${secs.map(s => `<section class="lernen-qsec" data-sec="${s.id}"><h3>${E(T('q_' + s.id))}</h3><p class="lernen-qhint">${E(T('q_' + s.id + '_s'))}</p>
        <div class="lernen-qgrid${s.tiles.length === 1 ? ' one' : ''}" dir="rtl">${s.tiles.map(t => tileHTML(t, tiles.indexOf(t))).join('')}</div></section>`).join('')}
      <div class="lernen-ex"></div>
      <p class="lernen-qnote">${E(T('q_audio_note'))}${st('packs', {}).qll ? ' ' + E(T('pack_credit')) : ''}</p>
      ${extra.map(k => bookHTML(k)).join('')}
      ${controlsHTML(true)}
      <p>${offlineBtn()}</p>
      ${lessonNav(x)}</div>`;
    bindDone(v);
    const els = i => v.querySelector(`[data-qi="${i}"]`);
    // Tonquelle je Kachel bestimmen
    const src = tiles.map(() => null);
    const refresh = async i => {
      const t = tiles[i], u = await tileUrl(t.t), q = u ? null : await qllTile(t.t), box = els(i); if (!box) return;
      src[i] = u ? { url: u } : q ? q : (t.word ? { w: t.word } : null);
      box.classList.toggle('own', !!(u || q)); box.classList.toggle('mute', !src[i]);
      box.querySelector('.lernen-qsrc').textContent = !u && !q && t.word ? t.word.t : '';
      const d = box.querySelector('[data-qd]'); if (d) d.hidden = !(await recGet(t.t));
      const r = box.querySelector('[data-qr]'); if (r && !REC) r.textContent = T(d && !d.hidden ? 'rec_again' : 'rec_start');
    };
    const refreshAll = () => Promise.all(tiles.map((_, i) => refresh(i)));
    refreshAll();
    const box = v.querySelector('.lernen-ex');
    withCorpus(box, W => {
      box.innerHTML = '';
      const seen = new Set();
      tiles.forEach(t => { if (t.k.kind !== 'name') t.word = tileWord(W, l, t.k, seen); });
      refreshAll();
      v.querySelector('[data-off]').onclick = async e => saveOffline(e.currentTarget, await itemUrls(tiles.filter(t => t.word).map(t => ({ w: t.word }))));
    });
    const mark = el => { v.querySelectorAll('.lernen-qt.on').forEach(b => b.classList.remove('on')); if (el) { el.classList.add('on'); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
    const item = i => src[i] && (src[i].url ? src[i] : { w: src[i].w });
    v.querySelectorAll('[data-qp]').forEach(b => b.onclick = () => { const i = +b.dataset.qp, it = item(i); if (it) runSeq([it], k => mark(k < 0 ? null : els(i))); });
    bindControls(v, allBtn => {
      if (allBtn.classList.contains('on')) { stopAudio(); return; }
      const seq = tiles.map((_, i) => i).filter(i => item(i));
      if (!seq.length) return;
      label(allBtn, true);
      runSeq(seq.map(item), k => mark(k < 0 ? null : els(seq[k])), { onStop: () => label(allBtn, false) });
    });
    v.querySelectorAll('[data-qr]').forEach(b => b.onclick = () => { const i = +b.dataset.qr; toggleRecord(b, tiles[i].t, () => refresh(i)); });
    v.querySelectorAll('[data-qf]').forEach(inp => inp.onchange = async () => { const i = +inp.dataset.qf, f = inp.files[0]; if (f) { await recPut(tiles[i].t, f); refresh(i); } });
    v.querySelectorAll('[data-qd]').forEach(b => b.onclick = async () => { const i = +b.dataset.qd; await recDel(tiles[i].t); refresh(i); });
  }

  // Übersicht aller Aufnahmen: Fortschritt, Export und Import (Aufnahmen vom Lehrer-Handy auf das iPad bringen)
  const ALL_TILES = () => LETTERS.flatMap(l => variants(l).flatMap(s => s.tiles.map(t => ({ t: t.t, l }))));
  async function viewRec(ctx) {
    C = ctx; stopAudio();
    ctx.setHeader(T('rec_title'), 'lernen');
    const v = ctx.view, all = ALL_TILES(), have = new Set((await recKeys()).map(String));
    const missing = all.filter(x => !have.has(recKey(x.t)));
    v.innerHTML = `<div class="lernen"><p class="lernen-sub">${E(T('rec_intro'))}</p>
      <label class="check lernen-recmode"><input type="checkbox" data-rm${recMode() ? ' checked' : ''}> ${E(T('rec_mode'))}</label>
      <p class="lernen-khbig">${E(T('rec_count').replace('{n}', all.length - missing.length).replace('{m}', all.length))}</p>
      <span class="lernen-progress"><i style="width:${Math.round((all.length - missing.length) / all.length * 100)}%"></i></span>
      <div class="lernen-recact"><button class="lernen-btn" data-exp>${E(T('rec_export'))}</button>
        <label class="lernen-btn">${E(T('rec_import'))}<input type="file" accept="application/json,.json" data-imp hidden></label></div>
      <h3>${E(T('pack_title'))}</h3><p class="lernen-khsmall">${E(T('pack_info'))}</p>
      <button class="lernen-btn" data-pack>${E(T(st('packs', {}).qll ? 'pack_again' : 'pack_load'))}</button>
      <h3>${E(T('lib_title'))}</h3><p class="lernen-khsmall">${E(T('lib_info'))}</p>
      <label class="lernen-btn">${E(T('lib_pick'))}<input type="file" multiple accept="audio/*,.mp3,.m4a,.wav,.ogg,.zip,application/zip" data-lib hidden></label>
      <p class="lernen-khsmall" data-msg></p>
      <h3>${E(T('rec_missing'))}</h3>
      <div class="lernen-list">${LETTERS.map((l, li) => { const n = missing.filter(x => x.l === l).length; return `<a class="lernen-row${n ? '' : ' done'}" href="#lernen-l-L${li}"><span class="lernen-check" lang="ar">${n ? l.c : IC_CHECK}</span><b>${E(letterName(l))}</b><small>${n ? E(T('rec_left').replace('{n}', n)) : ''}</small><span class="lernen-chev">›</span></a>`; }).join('')}</div></div>`;
    const msg = v.querySelector('[data-msg]');
    v.querySelector('[data-pack]').onclick = async e => { e.currentTarget.disabled = true; const n = await loadQLL(msg); msg.textContent = n ? T('pack_done').replace('{n}', n) : T('pack_fail'); setTimeout(() => viewRec(ctx), 1500); };
    v.querySelector('[data-lib]').onchange = async e => { const r = await importLib([...e.target.files], msg); if (r) { msg.textContent = T('lib_done').replace('{n}', r.n).replace('{s}', r.s); setTimeout(() => { if (!ctx.isActive || ctx.isActive()) viewRec(ctx); }, 2500); } };
    v.querySelector('[data-rm]').onchange = e => sv('recMode', e.target.checked);
    v.querySelector('[data-exp]').onclick = async () => {
      const keys = await recKeys(), out = {};
      for (const k of keys) { const b = await recGet(k); if (b) out[k] = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); }
      const blob = new Blob([JSON.stringify({ sakina: 'lernen-aufnahmen', v: 1, items: out })], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sakina-lernen-aufnahmen.json'; document.body.appendChild(a); a.click(); a.remove();
      msg.textContent = T('rec_exported').replace('{n}', keys.length);
    };
    // Import: nur eine lokale Sakina-Datei; alles wird zuerst geprüft (Format, bekannte Kacheln, echte Audiodaten, Grösse),
    // keine Abrufe fremder Adressen. Vorhandene Aufnahmen bleiben, ausser man wählt ausdrücklich «ersetzen». Gespeichert wird in einem Schritt.
    v.querySelector('[data-imp]').onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      let plan;
      try { plan = parseImport(await f.text(), f.size, new Set(all.map(x => recKey(x.t))), have); }
      catch (err) { msg.textContent = T('rec_bad') + (err && err.why ? ' (' + err.why + ')' : ''); return; }
      msg.innerHTML = `${E(T('rec_imp_preview').replace('{n}', plan.fresh.length).replace('{m}', plan.clash.length).replace('{x}', plan.skipped))}
        <span class="lernen-recact"><button class="lernen-btn" data-impok>${E(T('rec_imp_add'))}</button>${plan.clash.length ? `<button class="lernen-btn ghost" data-imprep>${E(T('rec_imp_replace'))}</button>` : ''}<button class="lernen-btn ghost" data-impno>${E(T('cancel'))}</button></span>`;
      const go = async (replace) => {
        const items = replace ? plan.fresh.concat(plan.clash) : plan.fresh;
        try { await idb('readwrite', st => { items.forEach(([k, b]) => st.put(b, recKey(k))); }); }
        catch { msg.textContent = T('rec_save_fail'); return; }
        msg.textContent = T('rec_imported').replace('{n}', items.length); setTimeout(() => { if (!ctx.isActive || ctx.isActive()) viewRec(ctx); }, 1200);
      };
      msg.querySelector('[data-impok]').onclick = () => go(false);
      const rp = msg.querySelector('[data-imprep]'); if (rp) rp.onclick = () => go(true);
      msg.querySelector('[data-impno]').onclick = () => { msg.textContent = ''; };
    };
  }
  // ---------- Kurs von quranlesenlernen.de (Ferhat Fidan) ----------
  // Der Nutzer hat die Erlaubnis des Betreibers für den privaten Gebrauch. Darum steht KEIN Kursinhalt im Repo:
  // Das Gerät lädt den Kurs (Texte, Bilder, Töne) selbst von quranlesenlernen.de und speichert ihn nur lokal.
  // Die Kursdaten stecken in der Webseite als JSON.parse('{"t":[…]}'); daraus lesen wir Kapitel, Lektionen und Karten.
  const KURS = { site: 'https://quranlesenlernen.de', page: 'https://quranlesenlernen.de/kurs' };
  // nur Vorschau (Artifact ohne Internetzugriff): Kopie im Vorschau-Ordner
  if (window.PREVIEW_QLL) KURS.site = window.PREVIEW_QLL;
  const qGet = k => idb('readonly', s => s.get(k), 'qll').catch(() => null);
  const qPut = (k, v) => idb('readwrite', s => s.put(v, k), 'qll');

  // JS-Zeichenkette in einfachen Anführungszeichen auflösen (ohne eval)
  function jsUnquote(s) {
    return s.replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|u\{[0-9a-fA-F]+\}|[\s\S])/g, (m, e) => {
      if (e[0] === 'x' && e.length === 3) return String.fromCharCode(parseInt(e.slice(1), 16));
      if (e[0] === 'u' && e[1] === '{') return String.fromCodePoint(parseInt(e.slice(2, -1), 16));
      if (e[0] === 'u' && e.length === 5) return String.fromCharCode(parseInt(e.slice(1), 16));
      return { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0' }[e] || e;
    });
  }
  async function fetchCourse() {
    if (window.PREVIEW_QLL) { const c = { t: (await (await fetch(KURS.site + '/course.json')).json()).t, at: Date.now() }; await qPut('course', c).catch(() => {}); return c; }
    const html = await (await fetch(KURS.page, { cache: 'no-store' })).text();
    const m = html.match(/\/static\/js\/main\.[0-9a-f]+\.js/);
    if (!m) throw new Error('kein Skript');
    const js = await (await fetch(KURS.site + m[0])).text();
    const a = js.indexOf("JSON.parse('{\"t\":[");
    if (a < 0) throw new Error('keine Kursdaten');
    const b = js.indexOf("}')", a);
    const d = JSON.parse(jsUnquote(js.slice(a + 12, b + 1)));
    if (!d || !Array.isArray(d.t) || !d.t.length) throw new Error('leer');
    const c = { t: d.t, at: Date.now(), js: m[0] };
    await qPut('course', c);
    return c;
  }
  let courseMem = null;
  async function getCourse(force) {
    if (courseMem && !force) return courseMem;
    if (!force) { const c = await qGet('course'); if (c) return (courseMem = c); }
    return (courseMem = await fetchCourse());
  }
  const courseMedia = c => { const s = new Set(); const walk = o => { if (typeof o === 'string') { if (o.startsWith('/media/')) s.add(o); } else if (o && typeof o === 'object') for (const k in o) walk(o[k]); }; walk(c.t); return [...s]; };

  // Medien: zuerst vom Gerät (offline gespeichert), sonst direkt von der Seite
  const mBlobUrl = new Map();
  async function mediaUrl(src) {
    if (mBlobUrl.has(src)) return mBlobUrl.get(src);
    const b = await qGet('m:' + src);
    if (b) { const u = URL.createObjectURL(b); mBlobUrl.set(src, u); return u; }
    return KURS.site + src;
  }
  async function mediaBuf(src) {
    const b = await qGet('m:' + src);
    if (b) return b.arrayBuffer();
    const r = await fetch(KURS.site + src); if (!r.ok) throw new Error(r.status);
    return r.arrayBuffer();
  }

  // ---------- Silben automatisch trennen ----------
  // Die Aufnahme wird auf dem Gerät analysiert: Wo es still ist, endet eine Silbe. Ergebnis = Start/Ende in ms.
  let AC = null;
  const decode = buf => new Promise((res, rej) => {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const p = AC.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej);
  });
  function findSegments(ab) {
    const d = ab.getChannelData(0), sr = ab.sampleRate, win = Math.round(sr * 0.01), n = Math.floor(d.length / win), rms = new Float32Array(n);
    let peak = 0;
    for (let i = 0; i < n; i++) { let s = 0; for (let j = i * win, e = j + win; j < e; j++) s += d[j] * d[j]; rms[i] = Math.sqrt(s / win); if (rms[i] > peak) peak = rms[i]; }
    if (!peak) return [];
    const thr = Math.max(peak * 0.05, 0.003); // etwa 26 dB unter dem lautesten Teil
    let runs = [], st0 = -1;
    for (let i = 0; i <= n; i++) { const on = i < n && rms[i] > thr; if (on && st0 < 0) st0 = i; if (!on && st0 >= 0) { runs.push([st0, i]); st0 = -1; } }
    const merged = [];
    for (const r of runs) { const p = merged[merged.length - 1]; if (p && r[0] - p[1] < 15) p[1] = r[1]; else merged.push(r.slice()); } // Pausen unter 150 ms gehören zur Silbe
    const segs = merged.filter(r => r[1] - r[0] >= 7);
    const total = n * 10;
    return segs.map((r, i) => {
      const prevEnd = i ? segs[i - 1][1] * 10 : 0, nextStart = i < segs.length - 1 ? segs[i + 1][0] * 10 : total;
      return [Math.max(prevEnd + (r[0] * 10 - prevEnd) / 2, r[0] * 10 - 60), Math.min(r[1] * 10 + 90, r[1] * 10 + (nextStart - r[1] * 10) / 2)].map(Math.round);
    });
  }
  const segMem = new Map();
  function segmentsOf(src) {
    if (!segMem.has(src)) segMem.set(src, (async () => {
      const k = 'seg2:' + src, c = await qGet(k); if (c) return c;
      const segs = findSegments(await decode(await mediaBuf(src)));
      await qPut(k, segs).catch(() => {});
      return segs;
    })().catch(e => { segMem.delete(src); throw e; }));
    return segMem.get(src);
  }

  // Übungsaufnahmen mit bekannten Silben (aus den Bildern des Kurses abgelesen): Datei → Silben in Reihenfolge der Aufnahme
  const SYL = (() => {
    const m = {};
    [['2020_04_k2-a1-1', 'ب'], ['2020_04_k2-a2', 'ت'], ['2020_04_k2-a3', 'و'], ['2020_04_k2-a4', 'ر'], ['2020_04_k2-a5', 'ع'],
      ['2020_04_k2-a6', 'ظ'], ['2020_04_k2-a7', 'ق'], ['2020_04_k2-a8', 'ص'], ['2020_04_k2-a9', 'ن']]
      .forEach(([f, c]) => { m['/media/' + f + '.mp3'] = [c + FA, c + KA, c + DA]; });
    [['2020_04_k2-a19', 'ه', 0], ['2020_04_k2-a20', 'ر', 0], ['2020_04_k2-a21', 'ج', 0], ['2026_12_k2l3a', 'م', 0],
      ['2020_04_k2-a22', 'و', 1], ['2020_04_k2-a23', 'ل', 1], ['2020_04_k2-a24', 'ش', 1], ['2026_12_k2l3b', 'ف', 1],
      ['2020_04_k2-a25', 'ح', 2], ['2020_04_k2-a26', 'د', 2], ['2020_04_k2-a27', 'ر', 2], ['2026_12_k2l3c', 'ن', 2]]
      .forEach(([f, c, v]) => { m['/media/' + f + '.mp3'] = [[c + FA + 'ا', c + KA + 'ي', c + DA + 'و'][v]]; });
    return m;
  })();
  // Kachel-Text → {src, i, n}: welche Silbe welcher Aufnahme
  const SYL_TILE = (() => { const m = {}; for (const [src, list] of Object.entries(SYL)) list.forEach((t, i) => { m[recKey(t)] = { src, i, n: list.length }; }); return m; })();
  async function qllTile(t) {
    const x = SYL_TILE[recKey(t)]; if (!x) return null;
    try {
      const url = await mediaUrl(x.src);
      if (x.n === 1) return { url };
      const segs = await segmentsOf(x.src);
      if (segs.length !== x.n) return null;
      return { url, from: segs[x.i][0], to: segs[x.i][1] };
    } catch { return null; }
  }

  // ---------- Ansichten ----------
  const kDoneId = l => 'k:' + l.slug;
  const kAll = c => c.t.flatMap((ch, ci) => ch.lessons.map((l, li) => ({ ch, l, ci, li })));
  const kNote = () => L() === 'de' ? '' : `<p class="lernen-kde">${E(T('k_de_only'))}</p>`;
  const kCredit = () => `<p class="lernen-src">${E(T('k_src'))}</p>`;

  async function viewKurs(ctx, args) {
    C = ctx; stopAudio();
    const v = ctx.view;
    ctx.setHeader(T('k_title'), args && args.length ? 'lernen-kurs' : 'lernen');
    v.innerHTML = `<div class="lernen">${loadingHTML()}</div>`;
    let c;
    try { c = await getCourse(); }
    catch { v.innerHTML = `<div class="lernen">${failedHTML()}${kCredit()}</div>`; v.querySelector('[data-retry]').onclick = () => viewKurs(ctx, args); return; }
    if (args && args.length >= 2) return viewKursLesson(ctx, c, +args[0], +args[1]);
    const all = kAll(c), done = all.filter(x => isDone(kDoneId(x.l))).length;
    const next = all.find(x => !isDone(kDoneId(x.l)));
    v.innerHTML = `<div class="lernen"><p class="lernen-sub">${E(T('k_sub'))}</p>${kNote()}
      <span class="lernen-progress"><i style="width:${Math.round(done / all.length * 100)}%"></i></span>
      <p class="lernen-khsmall">${E(T('done_n').replace('{n}', done).replace('{m}', all.length))}</p>
      ${next ? `<a class="lernen-big lernen-cont" href="#lernen-kurs-${next.ci}-${next.li}">${IC_PLAY} ${E(T('continue'))}<small dir="auto">${E(next.l.title)}</small></a>` : ''}
      ${c.t.map((ch, ci) => `<section class="lernen-kch"><h3 dir="auto">${E(T('k_chapter'))} ${E(ch.number)}: ${E(ch.title)}</h3>
        ${ch.intro ? `<p class="lernen-khsmall" dir="auto">${E(ch.intro)}</p>` : ''}
        <div class="lernen-list">${ch.lessons.map((l, li) => { const d = isDone(kDoneId(l)); return `<a class="lernen-row${d ? ' done' : ''}" href="#lernen-kurs-${ci}-${li}"><span class="lernen-check">${d ? IC_CHECK : li + 1}</span><b dir="auto">${E(l.title)}</b><span class="lernen-chev">›</span></a>`; }).join('')}</div></section>`).join('')}
      <div class="lernen-recact"><button class="lernen-btn" data-koff>${E(T('k_off'))}</button><button class="lernen-btn ghost" data-kupd>${E(T('k_update'))}</button></div>
      <p class="lernen-khsmall" data-kmsg></p>
      ${kCredit()}</div>`;
    const msg = v.querySelector('[data-kmsg]');
    v.querySelector('[data-kupd]').onclick = async e => { e.currentTarget.disabled = true; try { await getCourse(true); viewKurs(ctx, []); } catch { msg.textContent = T('failed'); } };
    v.querySelector('[data-koff]').onclick = async e => {
      const b = e.currentTarget; b.disabled = true; const list = courseMedia(c); let n = 0, ok = 0;
      for (const src of list) {
        msg.textContent = `${T('saving')} ${++n}/${list.length}`;
        if (await qGet('m:' + src)) { ok++; continue; }
        try { const r = await fetch(KURS.site + src); if (r.ok) { await qPut('m:' + src, await r.blob()); ok++; } } catch {}
      }
      msg.textContent = ok === list.length ? T('offline_ok') : T('k_off_part').replace('{n}', ok).replace('{m}', list.length);
      b.disabled = false;
    };
  }

  function kCardHTML(n, i) {
    const imgs = n.images || [], audio = n.audio, write = n.write || [];
    const syl = audio && SYL[audio];
    return `<div class="lernen-kcard${audio ? ' au' : ''}" data-kc="${i}">
      ${n.title ? `<h4 dir="auto">${E(n.title)}</h4>` : ''}
      ${imgs.length ? `<div class="lernen-kimgs${imgs.length > 1 ? ' many' : ''}">${imgs.map(im => `<figure><img data-ksrc="${E(im.src)}" alt="" loading="lazy">${im.caption ? `<figcaption dir="auto">${E(im.caption)}</figcaption>` : ''}</figure>`).join('')}</div>` : ''}
      ${audio ? `<div class="lernen-kplay"><button class="lernen-btn" data-kp="${i}">${IC_PLAY} ${E(T('k_play'))}</button>
        <div class="lernen-ksegs" dir="rtl" data-ks="${i}"${syl ? ` data-syl="${E(JSON.stringify(syl))}"` : ''}></div></div>` : ''}
      ${(n.text || []).map(t => String(t).split(' | ').map(p => `<p dir="auto">${E(p)}</p>`).join('')).join('')}
      ${n.note ? `<p class="lernen-knote" dir="auto">${E(n.note)}</p>` : ''}
      ${write.length ? `<div class="lernen-kwrite"><small>${E(T('k_write'))}</small><div dir="rtl">${write.map(w => `<span lang="ar">${E(w)}</span>`).join('')}</div>
        ${write.length > 1 ? `<button class="lernen-btn sm ghost" data-ksol>${E(T('k_solution'))}</button><span class="lernen-ksol" lang="ar" dir="rtl" hidden>${E(write.join(''))}</span>` : ''}</div>` : ''}
    </div>`;
  }

  async function viewKursLesson(ctx, c, ci, li) {
    const v = ctx.view, ch = c.t[ci], l = ch && ch.lessons[li];
    if (!l) { ctx.go('lernen-kurs'); return; }
    ctx.setHeader(`${T('k_chapter')} ${ch.number}`, 'lernen-kurs');
    remember(`#lernen-kurs-${ci}-${li}`, l.title);
    const all = kAll(c), pos = all.findIndex(x => x.l === l), nx = all[pos + 1], pv = all[pos - 1];
    const cards = [];
    const body = l.nodes.map(n => {
      if (n.type === 'p') return String(n.text || '').split(' | ').map(t => `<p class="lernen-kp" dir="auto">${E(t)}</p>`).join('');
      if (n.type === 'h') return `<h3 dir="auto">${E(n.text)}</h3>`;
      if (n.type === 'list') return `<ul class="lernen-kul" dir="auto">${(n.items || []).map(x => `<li>${E(x)}</li>`).join('')}</ul>`;
      if (n.type === 'img') return `<figure class="lernen-kfig"><img data-ksrc="${E(n.src)}" alt="" loading="lazy">${n.caption ? `<figcaption dir="auto">${E(n.caption)}</figcaption>` : ''}</figure>`;
      if (n.type === 'card') { cards.push(n); return kCardHTML(n, cards.length - 1); }
      return '';
    }).join('');
    const quizCards = cards.filter(n => n.audio && (n.images || []).length);
    const id = kDoneId(l), dn = isDone(id);
    v.innerHTML = `<div class="lernen lernen-kurs">
      <h2 class="lernen-ktitle" dir="auto">${E(l.title)}</h2>${kNote()}
      ${cards.some(n => n.audio) ? controlsHTML(true) : ''}
      ${body}
      ${quizCards.length >= 2 ? `<section class="lernen-kquiz"><h3>${E(T('k_quiz'))}</h3><p class="lernen-khsmall">${E(T('k_quiz_s'))}</p><div data-quiz><button class="lernen-btn" data-qstart>${E(T('k_quiz_start'))}</button></div></section>` : ''}
      <div class="lernen-foot">
        <button class="lernen-big lernen-done${dn ? ' on' : ''}" data-done="${E(id)}">${dn ? IC_CHECK : ''}${E(T(dn ? 'is_done' : 'mark_done'))}</button>
        ${nx ? `<a class="lernen-big lernen-next" href="#lernen-kurs-${nx.ci}-${nx.li}">${E(T('next'))} ›</a>` : `<a class="lernen-big lernen-next" href="#lernen-kurs">${E(T('k_title'))} ›</a>`}
      </div>
      ${pv ? `<p class="lernen-links"><a href="#lernen-kurs-${pv.ci}-${pv.li}">‹ ${E(pv.l.title)}</a></p>` : ''}
      ${kCredit()}</div>`;
    bindDone(v);
    // Bilder (vom Gerät, falls gespeichert)
    v.querySelectorAll('img[data-ksrc]').forEach(async im => { im.src = await mediaUrl(im.dataset.ksrc); });
    v.querySelectorAll('[data-ksol]').forEach(b => b.onclick = () => { const s = b.nextElementSibling; s.hidden = !s.hidden; });
    const cardEl = i => v.querySelector(`[data-kc="${i}"]`);
    const mark = el => { v.querySelectorAll('.lernen-kcard.on, .lernen-kseg.on').forEach(b => b.classList.remove('on')); if (el) { el.classList.add('on'); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
    const urlOf = async i => ({ url: await mediaUrl(cards[i].audio) });
    v.querySelectorAll('[data-kp]').forEach(b => b.onclick = async () => { const i = +b.dataset.kp; runSeq([await urlOf(i)], k => mark(k < 0 ? null : cardEl(i))); });
    // einzelne Silben: Tasten unter jeder Karte, sobald die Aufnahme getrennt ist
    v.querySelectorAll('[data-ks]').forEach(async box => {
      const i = +box.dataset.ks, src = cards[i].audio;
      let segs; try { segs = await segmentsOf(src); } catch { return; }
      if (segs.length < 2 || segs.length > 12) return;
      let syl = null; try { syl = box.dataset.syl ? JSON.parse(box.dataset.syl) : null; } catch {}
      if (syl && syl.length !== segs.length) syl = null;
      const url = await mediaUrl(src);
      box.innerHTML = `<small dir="auto">${E(T('k_single'))}</small>` + segs.map((s, k) => `<button class="lernen-kseg" data-k="${k}">${syl ? `<span lang="ar">${E(syl[k])}</span>` : k + 1}</button>`).join('') +
        `<button class="lernen-btn sm ghost" data-kall>${E(T('k_single_all'))}</button>`;
      const btn = k => box.querySelector(`.lernen-kseg[data-k="${k}"]`);
      const items = segs.map(s => ({ url, from: s[0], to: s[1] }));
      box.querySelectorAll('.lernen-kseg').forEach(b => b.onclick = () => { const k = +b.dataset.k; runSeq([items[k]], j => mark(j < 0 ? null : btn(k))); });
      box.querySelector('[data-kall]').onclick = () => runSeq(items, j => mark(j < 0 ? null : btn(j)));
    });
    bindControls(v, async allBtn => {
      if (allBtn.classList.contains('on')) { stopAudio(); return; }
      const seq = cards.map((n, i) => i).filter(i => cards[i].audio);
      if (!seq.length) return;
      const items = await Promise.all(seq.map(urlOf));
      label(allBtn, true);
      runSeq(items, k => mark(k < 0 ? null : cardEl(seq[k])), { onStop: () => label(allBtn, false) });
    });
    const qz = v.querySelector('[data-quiz]');
    if (qz) qz.querySelector('[data-qstart]').onclick = () => runQuiz(qz, quizCards, ch);
  }

  // Hörübung: Aufnahme hören, richtiges Bild antippen (falsche Antworten aus dem gleichen Kapitel)
  const shuffle = a => { const t = a.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const answerImg = n => n.images[n.answer != null ? n.answer : 0].src;
  function runQuiz(box, cards, ch) {
    const pool = [...new Set(ch.lessons.flatMap(l => l.nodes).filter(n => n.type === 'card' && n.audio && (n.images || []).length).map(answerImg))];
    const qs = shuffle(cards).slice(0, 8);
    let qi = 0, right = 0;
    const show = async () => {
      if (qi >= qs.length) {
        box.innerHTML = `<p class="lernen-khbig">${E(T('k_score').replace('{n}', right).replace('{m}', qs.length))}</p><button class="lernen-btn" data-qstart>${E(T('k_again'))}</button>`;
        box.querySelector('[data-qstart]').onclick = () => runQuiz(box, cards, ch); return;
      }
      const n = qs[qi], ok = answerImg(n);
      const opts = shuffle([ok, ...shuffle(pool.filter(s => s !== ok)).slice(0, 3)]);
      box.innerHTML = `<p class="lernen-khsmall">${E(T('k_q').replace('{n}', qi + 1).replace('{m}', qs.length))}</p>
        <button class="lernen-btn" data-qplay>${IC_PLAY} ${E(T('k_play'))}</button>
        <div class="lernen-kopts">${opts.map((s, k) => `<button class="lernen-kopt" data-o="${k}"><img data-ksrc="${E(s)}" alt=""></button>`).join('')}</div>
        <p class="lernen-kres" data-res></p>`;
      box.querySelectorAll('img[data-ksrc]').forEach(async im => { im.src = await mediaUrl(im.dataset.ksrc); });
      const play = async () => runSeq([{ url: await mediaUrl(n.audio) }], null, { single: true });
      box.querySelector('[data-qplay]').onclick = play; play();
      box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        if (box.querySelector('.lernen-kopt.ok')) return;
        const good = opts[+b.dataset.o] === ok; if (good) right++;
        box.querySelectorAll('[data-o]').forEach(x => { if (opts[+x.dataset.o] === ok) x.classList.add('ok'); });
        if (!good) b.classList.add('bad');
        const res = box.querySelector('[data-res]');
        res.innerHTML = `${E(T(good ? 'k_right' : 'k_wrong'))} <button class="lernen-btn sm" data-qnext>${E(T('k_next'))} ›</button>`;
        res.querySelector('[data-qnext]').onclick = () => { qi++; show(); };
      });
    };
    show();
  }

  // ---------- Lernkurs V2, Stufe 1: Buchstaben lernen (Konzept «Sakina-Lernkurs V2», 18.12.2026) ----------
  // Grundregel: Nichts wird abgefragt, bevor es einzeln erklärt, gezeigt und vorgespielt wurde.
  // Reihenfolge im geführten Weg: Formfamilien (Konzept §3, fachlich noch freizugeben). Übersicht: Alphabet-Reihenfolge.
  // Texte: Buchstabenname und Lautbeschreibung aus dem Lehrbuch (LETTERS, siehe QUELLEN.md). Punkte/Form und Bedienung sind
  // eigene Formulierungen der Oberfläche (keine Übersetzung religiöser Inhalte).
  // Ton: nur echte Aufnahmen. Reihenfolge: eigene/importierte Aufnahme (Lehrperson, Noorani-Import) → quranlesenlernen.de
  // (Ferhat Fidan, privat erlaubt, nur auf dem Gerät). Fehlt ein Ton, sagt die App das. Kein Ersatzton, keine Computerstimme.
  const V2 = (() => {
    const KEY = { 'ا': 'alif', 'ب': 'ba', 'ت': 'ta', 'ث': 'tha', 'ج': 'jim', 'ح': 'ha', 'خ': 'kha', 'د': 'dal', 'ذ': 'dhal', 'ر': 'ra', 'ز': 'zay', 'س': 'sin',
      'ش': 'shin', 'ص': 'sad', 'ض': 'dad', 'ط': 'taa', 'ظ': 'zaa', 'ع': 'ayn', 'غ': 'ghayn', 'ف': 'fa', 'ق': 'qaf', 'ك': 'kaf', 'ل': 'lam', 'م': 'mim',
      'ن': 'nun', 'ه': 'he', 'و': 'waw', 'ي': 'ya' };
    const TRAD = [...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'];
    const GROUPS = [['ب', 'ت', 'ث'], ['ن', 'ي'], ['ج', 'ح', 'خ'], ['د', 'ذ', 'ر', 'ز'], ['س', 'ش', 'ص', 'ض'], ['ط', 'ظ', 'ع', 'غ'], ['ف', 'ق', 'ك'], ['ل', 'م', 'ه'], ['و', 'ا']];
    // Punkte: Anzahl und Lage (sichtbares Merkmal der Schrift)
    const DOTS = { 'ب': [1, 'u'], 'ت': [2, 'o'], 'ث': [3, 'o'], 'ج': [1, 'u'], 'ح': [0], 'خ': [1, 'o'], 'د': [0], 'ذ': [1, 'o'], 'ر': [0], 'ز': [1, 'o'], 'س': [0], 'ش': [3, 'o'],
      'ص': [0], 'ض': [1, 'o'], 'ط': [0], 'ظ': [1, 'o'], 'ع': [0], 'غ': [1, 'o'], 'ف': [1, 'o'], 'ق': [2, 'o'], 'ك': [0], 'ل': [0], 'م': [0], 'ن': [1, 'o'], 'ه': [0],
      'و': [0], 'ي': [2, 'u'], 'ا': [0] };
    const NOLEFT = new Set(['ا', 'د', 'ذ', 'ر', 'ز', 'و']);
    const TW = '\u0640';
    const forms = c => NOLEFT.has(c) ? [['iso', c], ['fin', TW + c]] : [['iso', c], ['ini', c + TW], ['med', TW + c + TW], ['fin', TW + c]];
    // Geführter Weg: Einführung → je Buchstabe Kennenlernen (0), Merkmal & Laut (1), Schreibformen (2) → Gruppenvergleich → Alphabet-Wiederholung
    const PATH = ['intro'];
    GROUPS.forEach((g, gi) => { g.forEach(c => { for (let s = 0; s < 3; s++) PATH.push(`b-${KEY[c]}-${s}`); }); PATH.push(`check-${gi + 1}`); });
    PATH.push('check-all', 'fertig');
    const byKey = Object.fromEntries(Object.entries(KEY).map(([c, k]) => [k, c]));
    const groupOf = c => GROUPS.findIndex(g => g.includes(c)) + 1;
    // Abhängigkeitstest (Abnahme 1/6): jede Abfrage nur mit vorher eingeführten Buchstaben und Formen
    function validate() {
      const seen = new Set(), errs = [];
      for (const step of PATH) {
        const p = step.split('-');
        if (p[0] === 'b') { if (p[2] === '2' && !seen.has('l:' + p[1])) errs.push(step + ': Formen vor Buchstabe'); seen.add((p[2] === '2' ? 'f:' : 'l:') + p[1]); }
        if (p[0] === 'check') {
          const need = p[1] === 'all' ? TRAD : GROUPS[+p[1] - 1];
          for (const c of need) if (!seen.has('l:' + KEY[c]) || !seen.has('f:' + KEY[c])) errs.push(step + ': ' + c + ' noch nicht eingeführt');
        }
      }
      if (new Set(Object.values(KEY)).size !== 28 || TRAD.length !== 28 || GROUPS.flat().length !== 28) errs.push('28 Buchstaben');
      return errs;
    }
    return { KEY, TRAD, GROUPS, DOTS, NOLEFT, forms, PATH, byKey, groupOf, validate };
  })();
  window.__sakinaLernenTest = Object.assign(window.__sakinaLernenTest || {}, { v2: V2 });

  const LBY = Object.fromEntries(LETTERS.map(l => [l.c, l]));
  const v2st = () => Object.assign({ ver: 1, pos: null, intro: 0, l: {}, f: {}, chk: {}, miss: {}, slow: false }, st('v2', {}));
  const v2sv = p => sv('v2', p);
  const v2name = c => letterName(LBY[c]);

  // --- Ton: Name des Buchstabens (Audio-ID name.<key>) ---
  const V2A = new Audio(); V2A.preload = 'auto';
  let v2url = null;
  function v2stop() { try { V2A.pause(); } catch {} }
  addEventListener('hashchange', v2stop);
  async function nameAudio(c) {
    // 1. eigene oder importierte Aufnahme unter der neuen ID, 2. ältere Aufnahme unter dem arabischen Namen (Gerät),
    // 3. quranlesenlernen.de direkt (nur mit Internet). Ergebnis mit Herkunft, damit die App sie ehrlich nennt.
    const id = 'v2:name.' + V2.KEY[c];
    let b = await recGet(id); if (b) return { blob: b, src: 'own' };
    b = await recGet(AR_NAME[c]); if (b) return { blob: b, src: 'device' };
    const f = QLL.names[c]; if (f) return { url: QLL.base + '2020_03_' + f + '.mp3', src: 'qll' };
    return null;
  }
  const v2audit = () => st('v2audit', {});
  async function playName(c, btn) {
    v2stop();
    const box = btn && btn.closest('[data-v2audio]'), note = box && box.querySelector('.lv2-anote');
    const a = await nameAudio(c).catch(() => null);
    if (!a) { if (note) note.textContent = T('v2_no_audio'); return; }
    if (v2url) { URL.revokeObjectURL(v2url); v2url = null; }
    V2A.src = a.blob ? (v2url = URL.createObjectURL(a.blob)) : a.url;
    V2A.preservesPitch = true; V2A.playbackRate = v2st().slow ? 0.75 : 1;
    btn && btn.classList.add('on');
    V2A.onended = V2A.onpause = () => btn && btn.classList.remove('on');
    try { await V2A.play(); if (note) note.textContent = srcNote(c, a.src); }
    catch (e) { btn && btn.classList.remove('on'); if (note) note.textContent = T(navigator.onLine === false ? 'v2_audio_offline' : 'v2_audio_fail'); }
  }
  function srcNote(c, src) {
    const ok = v2audit()['name.' + V2.KEY[c]] === 'ok';
    const s = src === 'qll' ? T('v2_src_qll') : src === 'own' ? T('v2_src_own') : T('v2_src_device');
    return s + ' · ' + T(ok ? 'v2_checked' : 'v2_unchecked');
  }
  const audioBtn = (c, label) => `<div class="lv2-audio" data-v2audio><button class="lv2-play" data-v2play="${E(c)}">${IC_PLAY}<span>${E(label || T('v2_listen'))}</span></button>
    <button class="lv2-again" data-v2play="${E(c)}">${E(T('v2_again'))}</button><p class="lv2-anote" aria-live="polite"></p></div>`;
  function bindAudio(root) {
    // Knöpfe ausserhalb eines Hörblocks (Formen, Karten) melden über den ersten Hörblock der Seite
    root.querySelectorAll('[data-v2play]').forEach(b => b.onclick = () => { const box = b.closest('[data-v2audio]') || root.querySelector('[data-v2audio]'); playName(b.dataset.v2play, box && box.querySelector('.lv2-play')); });
    const sl = root.querySelector('[data-v2slow]');
    if (sl) sl.onchange = () => { const p = v2st(); p.slow = sl.checked; v2sv(p); };
  }
  const slowBox = () => `<label class="check lv2-slow"><input type="checkbox" data-v2slow${v2st().slow ? ' checked' : ''}> ${E(T('v2_slow'))}</label>`;

  // --- Bausteine ---
  const nav = (back, next, nextLabel) => `<div class="lv2-nav">${back ? `<a class="lv2-back" href="${back}">‹ ${E(T('v2_back'))}</a>` : '<span></span>'}
    ${next ? `<a class="lv2-main" href="${next}">${E(nextLabel)} ›</a>` : ''}</div>`;
  const big = c => `<div class="lv2-big" lang="ar" dir="rtl">${E(c)}</div>`;
  function dotsText(c) {
    const [n, pos] = V2.DOTS[c];
    if (!n) return T('v2_dots0');
    return T('v2_dots' + n + (pos === 'u' ? 'u' : 'o'));
  }
  const stepHref = s => '#lernen-v2-' + s;
  function nextOf(step) { const i = V2.PATH.indexOf(step); return i >= 0 && i < V2.PATH.length - 1 ? V2.PATH[i + 1] : null; }
  function prevOf(step) { const i = V2.PATH.indexOf(step); return i > 0 ? V2.PATH[i - 1] : null; }
  function stepLabel(step) {
    const p = step.split('-');
    if (p[0] === 'b') { const c = V2.byKey[p[1]]; return `${v2name(c)} · ${T(['v2_s0', 'v2_s1', 'v2_s2'][+p[2]])}`; }
    if (p[0] === 'check') return p[1] === 'all' ? T('v2_checkall') : T('v2_check') + ' ' + p[1];
    return T(step === 'intro' ? 'v2_intro_t' : 'v2_done_t');
  }
  function setPos(step, free) {
    const p = v2st();
    if (!free && V2.PATH.includes(step)) {
      // Weiterlernen zeigt immer den weitesten erreichten Schritt des geführten Wegs
      if (!p.pos || V2.PATH.indexOf(step) >= V2.PATH.indexOf(p.pos)) p.pos = step;
    }
    p.last = step; v2sv(p);
    remember('#lernen-v2-' + step, stepLabel(step));
  }
  const learnedList = () => { const p = v2st(); return V2.TRAD.filter(c => p.l[V2.KEY[c]] && p.f[V2.KEY[c]]); };

  // --- Ansichten ---
  function vStart(ctx) {
    const p = v2st();
    ctx.setHeader(T('v2_title'), 'lernen');
    const cont = p.pos && p.pos !== 'intro';
    ctx.view.innerHTML = `<div class="lernen lv2">
      <p class="lv2-lead">${E(T('v2_lead'))}</p>
      <a class="lv2-hero" href="${stepHref(p.pos || 'intro')}"><span class="lv2-hero-ar" lang="ar">ب</span>
        <span><b>${E(T(cont ? 'v2_continue' : 'v2_begin'))}</b><small>${E(cont ? stepLabel(p.pos) : T('v2_begin_s'))}</small></span></a>
      <div class="lv2-menu">
        <a class="lernen-level" href="#lernen-v2-alle"><span class="lernen-lvnum" lang="ar">أ</span><span class="lernen-lvmain"><b>${E(T('v2_all'))}</b><small>${E(T('v2_all_s'))}</small></span><span class="lernen-chev">›</span></a>
        <a class="lernen-level" href="#lernen-v2-weg"><span class="lernen-lvnum">1–6</span><span class="lernen-lvmain"><b>${E(T('v2_path'))}</b><small>${E(T('v2_path_s'))}</small></span><span class="lernen-chev">›</span></a>
        <a class="lernen-level" href="#lernen-v2-wdh"><span class="lernen-lvnum">↻</span><span class="lernen-lvmain"><b>${E(T('v2_rep'))}</b><small>${E(T('v2_rep_s').replace('{n}', learnedList().length))}</small></span><span class="lernen-chev">›</span></a>
        <a class="lernen-level" href="#lernen-stufe-6"><span class="lernen-lvnum">▤</span><span class="lernen-lvmain"><b>${E(T('v2_page'))}</b><small>${E(T('v2_page_s'))}</small></span><span class="lernen-chev">›</span></a>
      </div>
      <p class="lernen-links"><a href="#lernen-v2-audio">${E(T('v2_audio_t'))}</a> · <a href="#lernen-quellen">${E(T('sources'))}</a></p>
    </div>`;
  }
  function vIntro(ctx) {
    ctx.setHeader(T('v2_intro_t'), 'lernen-v2');
    setPos('intro');
    const p = v2st(); p.intro = Date.now(); v2sv(p);
    ctx.view.innerHTML = `<div class="lernen lv2">
      <h2 class="lv2-h">${E(T('v2_dir_h'))}</h2><p class="lv2-p">${E(T('v2_dir_p'))}</p>
      <div class="lv2-dir" aria-hidden="true"><span class="lv2-arrow">←</span><span lang="ar" dir="rtl">ث ت ب</span></div>
      <p class="lv2-small">${E(T('v2_dir_note'))}</p>
      <h2 class="lv2-h">${E(T('v2_how_h'))}</h2>
      <ol class="lv2-steps"><li>${E(T('v2_how_1'))}</li><li>${E(T('v2_how_2'))}</li><li>${E(T('v2_how_3'))}</li><li>${E(T('v2_how_4'))}</li></ol>
      <h2 class="lv2-h">${E(T('v2_btn_h'))}</h2><p class="lv2-p">${E(T('v2_btn_p'))}</p>
      ${nav('#lernen-v2', stepHref(nextOf('intro')), T('v2_first'))}</div>`;
  }
  function vLetter(ctx, key, s, free) {
    const c = V2.byKey[key]; if (!c) return ctx.go('#lernen-v2');
    const l = LBY[c], step = `b-${key}-${s}`;
    ctx.setHeader(v2name(c), free ? 'lernen-v2-alle' : 'lernen-v2');
    setPos(step, free);
    const p = v2st();
    const nxt = free ? (s < 2 ? `#lernen-v2-b-${key}-${s + 1}-frei` : '#lernen-v2-alle') : stepHref(nextOf(step));
    const prv = free ? (s > 0 ? `#lernen-v2-b-${key}-${s - 1}-frei` : '#lernen-v2-alle') : stepHref(prevOf(step));
    const nextLabel = free ? (s < 2 ? T(['v2_to_s1', 'v2_to_s2'][s]) : T('v2_to_all')) : (() => {
      const n = nextOf(step), q = n.split('-');
      return q[0] === 'b' ? (q[2] === '0' ? T('v2_next_letter') : T(['', 'v2_to_s1', 'v2_to_s2'][+q[2]])) : q[0] === 'check' ? T('v2_to_check') : T('v2_continue'); })();
    let body = '';
    if (s === 0) {
      body = `${big(c)}<p class="lv2-name">${E(v2name(c))}</p>
        <p class="lv2-p">${E(T('v2_meet').replace('{name}', v2name(c)))}</p>
        ${audioBtn(c, T('v2_listen_name'))}
        <p class="lv2-say">${E(T('v2_say'))}</p>
        <details class="lv2-why"><summary>${E(T('v2_name_vs_sound_q'))}</summary><p>${E(T('v2_name_vs_sound'))}</p></details>
        ${l.alif ? `<p class="lv2-note">${E(T('v2_alif_note'))}</p>` : ''}`;
      if (!free) { p.l[key] = p.l[key] || Date.now(); v2sv(p); }
    } else if (s === 1) {
      const snd = L() === 'sq' ? l.sq[1] : L() === 'de' ? l.de[1] : letterSound(l);
      const desc = L() === 'de' ? l.de_d : L() === 'sq' ? '' : l.en_d;
      const note = L() === 'sq' ? l.sq_n : L() === 'de' ? l.de_n : l.en_n;
      body = `${big(c)}<p class="lv2-name">${E(v2name(c))}</p>
        <h2 class="lv2-h">${E(T('v2_look'))}</h2><p class="lv2-p">${E(dotsText(c))}${V2.NOLEFT.has(c) ? ' ' + E(T('v2_noleft_short')) : ''}</p>
        <h2 class="lv2-h">${E(T('v2_sound_h'))}</h2>
        <p class="lv2-p"><b>${E(snd)}</b>${desc ? ' – ' + E(desc) : ''}</p>
        ${note ? `<p class="lv2-p">${E(note)}</p>` : ''}
        ${L() === 'en' || C.lang === 'ar' ? `<p class="lv2-small">${E(T('ai_note'))}</p>` : ''}
        <p class="lv2-src">${E(T('v2_book_src'))}</p>
        ${l.h ? `<p class="lv2-note">${E(T('v2_strong'))}</p>` : ''}
        ${audioBtn(c, T('v2_listen_name'))}<p class="lv2-say">${E(T('v2_say'))}</p>
        <p class="lv2-small">${E(T('v2_sound_later'))}</p>`;
    } else {
      const fs = V2.forms(c);
      body = `<p class="lv2-p">${E(T('v2_forms_p'))}</p>
        <div class="lv2-forms">${fs.map(([k, t]) => `<div class="lv2-form"><span class="lv2-fchar" lang="ar" dir="rtl">${E(t)}</span><small>${E(T('v2_f_' + k))}</small>
          <button class="lv2-fplay" data-v2play="${E(c)}" aria-label="${E(T('v2_listen_name') + ': ' + T('v2_f_' + k))}">${IC_PLAY}</button></div>`).join('')}</div>
        <div data-v2audio class="lv2-audio lv2-audio-sm"><span class="lv2-play" hidden></span><p class="lv2-anote" aria-live="polite"></p></div>
        <p class="lv2-p">${E(T('v2_stroke'))}</p>
        ${V2.NOLEFT.has(c) ? `<p class="lv2-note">${E(T('v2_noleft'))}</p>` : ''}
        <p class="lv2-small">${E(T('v2_forms_same_name'))}</p>`;
      if (!free) { p.f[key] = p.f[key] || Date.now(); v2sv(p); }
    }
    const pct = free ? null : Math.round(V2.PATH.indexOf(step) / (V2.PATH.length - 1) * 100);
    ctx.view.innerHTML = `<div class="lernen lv2">
      ${pct != null ? `<div class="lv2-prog" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>` : `<p class="lv2-small">${E(T('v2_free_note'))}</p>`}
      <p class="lv2-kicker">${E(T(['v2_s0', 'v2_s1', 'v2_s2'][s]))}</p>
      ${body}${slowBox()}
      ${nav(prv, nxt, nextLabel)}</div>`;
    bindAudio(ctx.view);
  }
  // Vergleich: zuerst alle gelernten Buchstaben der Gruppe noch einmal ansehen, dann «Welcher ist …?»
  function vCheck(ctx, g) {
    const all = g === 'all';
    const letters = all ? V2.TRAD : V2.GROUPS[+g - 1];
    if (!letters) return ctx.go('#lernen-v2');
    const step = 'check-' + g;
    ctx.setHeader(all ? T('v2_checkall') : T('v2_check'), 'lernen-v2');
    const p = v2st();
    const missing = letters.filter(c => !p.l[V2.KEY[c]] || !p.f[V2.KEY[c]]);
    if (missing.length) {
      // Nicht abfragen, was noch nicht gelernt wurde: zurück zum ersten fehlenden Schritt
      ctx.view.innerHTML = `<div class="lernen lv2"><p class="lv2-p">${E(T('v2_check_locked'))}</p>
        <div class="lv2-cards">${missing.map(c => `<a class="lv2-card" href="#lernen-v2-b-${V2.KEY[c]}-0"><span lang="ar">${E(c)}</span><small>${E(v2name(c))}</small></a>`).join('')}</div>
        ${nav('#lernen-v2', '#lernen-v2-b-' + V2.KEY[missing[0]] + '-0', T('v2_learn_first'))}</div>`;
      return;
    }
    setPos(step);
    ctx.view.innerHTML = `<div class="lernen lv2">
      <p class="lv2-p">${E(T(all ? 'v2_checkall_p' : 'v2_check_p'))}</p>
      <div class="lv2-cards">${letters.map(c => `<button class="lv2-card" data-v2play="${E(c)}"><span lang="ar">${E(c)}</span><small>${E(v2name(c))}</small></button>`).join('')}</div>
      <div data-v2audio class="lv2-audio lv2-audio-sm"><span class="lv2-play" hidden></span><p class="lv2-anote" aria-live="polite"></p></div>
      <button class="lv2-main lv2-startq">${E(T('v2_check_go'))}</button></div>`;
    bindAudio(ctx.view);
    ctx.view.querySelector('.lv2-startq').onclick = () => quiz(ctx, letters, step, all ? 12 : Math.max(4, letters.length * 2));
  }
  // Kleine Lernkontrolle ohne Zeitdruck und ohne Punkte. Antworten nur aus der gezeigten, schon gelernten Auswahl.
  function quiz(ctx, letters, step, n) {
    const order = []; while (order.length < n) order.push(...shuffle(letters)); order.length = n;
    let i = 0, wrong = 0;
    const p0 = v2st();
    const ask = () => {
      if (ctx.isActive && !ctx.isActive()) return;
      if (i >= order.length) return finish();
      const target = order[i];
      const opts = letters.length <= 4 ? shuffle(letters) : shuffle([target, ...shuffle(letters.filter(x => x !== target)).slice(0, 3)]);
      ctx.view.innerHTML = `<div class="lernen lv2">
        <div class="lv2-prog"><i style="width:${Math.round(i / order.length * 100)}%"></i></div>
        <p class="lv2-q">${E(T('v2_which').replace('{name}', v2name(target)))}</p>
        ${audioBtn(target, T('v2_listen_name'))}
        <div class="lv2-opts">${opts.map(c => `<button class="lv2-opt" data-c="${E(c)}" lang="ar">${E(c)}</button>`).join('')}</div>
        <div class="lv2-fb" aria-live="polite"></div>
        <p class="lv2-small">${E(T('v2_no_pressure'))}</p></div>`;
      bindAudio(ctx.view);
      ctx.view.querySelectorAll('.lv2-opt').forEach(b => b.onclick = () => {
        const fb = ctx.view.querySelector('.lv2-fb');
        if (b.dataset.c === target) {
          b.classList.add('ok'); ctx.view.querySelectorAll('.lv2-opt').forEach(x => x.disabled = true);
          fb.innerHTML = `<p class="lv2-good">${E(T('v2_right'))}</p><button class="lv2-main" data-n>${E(T('v2_next_q'))}</button>`;
          fb.querySelector('[data-n]').onclick = () => { i++; ask(); };
        } else {
          wrong++; b.classList.add('no'); b.disabled = true;
          const p = v2st(); p.miss[V2.KEY[target]] = (p.miss[V2.KEY[target]] || 0) + 1; v2sv(p);
          // Freundlich erklären: richtigen Buchstaben gross zeigen, Merkmal nennen, Name hörbar, neuer Versuch
          fb.innerHTML = `<div class="lv2-help">${big(target)}<p class="lv2-name">${E(v2name(target))}</p>
            <p class="lv2-p">${E(dotsText(target))}</p><p class="lv2-p">${E(T('v2_wrong').replace('{a}', v2name(b.dataset.c)))}</p>
            <a class="lv2-back" href="#lernen-v2-b-${V2.KEY[target]}-1">${E(T('v2_relearn'))}</a></div>`;
        }
      });
    };
    const finish = () => {
      const p = v2st(); p.chk[step.slice(6)] = Date.now(); v2sv(p);
      const nx = nextOf(step);
      const weak = letters.filter(c => v2st().miss[V2.KEY[c]] > (p0.miss[V2.KEY[c]] || 0));
      ctx.view.innerHTML = `<div class="lernen lv2"><p class="lv2-good">${E(T('v2_check_done'))}</p>
        ${weak.length ? `<p class="lv2-p">${E(T('v2_weak'))}</p><div class="lv2-cards">${weak.map(c => `<a class="lv2-card" href="#lernen-v2-b-${V2.KEY[c]}-1"><span lang="ar">${E(c)}</span><small>${E(v2name(c))}</small></a>`).join('')}</div>` : ''}
        <div class="lv2-nav"><button class="lv2-back" data-again>↻ ${E(T('v2_again_check'))}</button>${nx ? `<a class="lv2-main" href="${stepHref(nx)}">${E(T('v2_continue'))} ›</a>` : ''}</div></div>`;
      ctx.view.querySelector('[data-again]').onclick = () => quiz(ctx, letters, step, n);
      setPos(nx || step);
    };
    ask();
  }
  function vDone(ctx) {
    ctx.setHeader(T('v2_done_t'), 'lernen-v2'); setPos('fertig');
    ctx.view.innerHTML = `<div class="lernen lv2"><p class="lv2-good">${E(T('v2_done_p'))}</p><p class="lv2-p">${E(T('v2_done_next'))}</p>
      ${nav('#lernen-v2', '#lernen-v2-weg', T('v2_path'))}</div>`;
  }
  function vAll(ctx) {
    ctx.setHeader(T('v2_all'), 'lernen-v2');
    const p = v2st();
    ctx.view.innerHTML = `<div class="lernen lv2"><p class="lv2-p">${E(T('v2_all_p'))}</p>
      <div class="lv2-cards lv2-alpha">${V2.TRAD.map(c => { const k = V2.KEY[c], d = p.l[k] && p.f[k];
        return `<a class="lv2-card${d ? ' done' : ''}" href="#lernen-v2-b-${k}-0-frei"><span lang="ar">${E(c)}</span><small>${E(v2name(c))}</small>${d ? IC_CHECK : ''}</a>`; }).join('')}</div>
      ${nav('#lernen-v2', stepHref(p.pos || 'intro'), T(p.pos ? 'v2_continue' : 'v2_begin'))}</div>`;
  }
  function vRepeat(ctx) {
    ctx.setHeader(T('v2_rep'), 'lernen-v2');
    const L2 = learnedList();
    if (L2.length < 2) { ctx.view.innerHTML = `<div class="lernen lv2"><p class="lv2-p">${E(T('v2_rep_empty'))}</p>${nav('#lernen-v2', stepHref(v2st().pos || 'intro'), T('v2_continue'))}</div>`; return; }
    const p = v2st();
    const weak = L2.filter(c => p.miss[V2.KEY[c]]).sort((a, b) => p.miss[V2.KEY[b]] - p.miss[V2.KEY[a]]);
    ctx.view.innerHTML = `<div class="lernen lv2"><p class="lv2-p">${E(T('v2_rep_p').replace('{n}', L2.length))}</p>
      <div class="lv2-cards">${L2.map(c => `<a class="lv2-card" href="#lernen-v2-b-${V2.KEY[c]}-0-frei"><span lang="ar">${E(c)}</span><small>${E(v2name(c))}</small></a>`).join('')}</div>
      ${weak.length ? `<p class="lv2-small">${E(T('v2_rep_weak'))} <span lang="ar">${weak.map(E).join(' ')}</span></p>` : ''}
      <button class="lv2-main lv2-startq">${E(T('v2_rep_go'))}</button></div>`;
    ctx.view.querySelector('.lv2-startq').onclick = () => quiz(ctx, weak.length >= 2 ? [...new Set([...weak, ...shuffle(L2)])].slice(0, 6) : shuffle(L2).slice(0, 6), 'check-wdh', 8);
  }
  function vPath(ctx) {
    ctx.setHeader(T('v2_path'), 'lernen-v2');
    const p = v2st(), done1 = !!p.chk.all;
    const L2 = learnedList().length;
    const rows = [1, 2, 3, 4, 5, 6].map(n => {
      const href = n === 1 ? stepHref(p.pos || 'intro') : n === 6 ? '#lernen-stufe-6' : null;
      const s = n === 1 ? T('v2_p1_s').replace('{n}', L2) : T('v2_p' + n + '_s');
      return `<${href ? `a href="${href}"` : 'div'} class="lernen-level${href ? '' : ' lv2-later'}"><span class="lernen-lvnum">${n}</span><span class="lernen-lvmain"><b>${E(T('v2_p' + n))}</b><small>${E(s)}</small>
        ${n > 1 && n < 6 ? `<small class="lv2-state">${E(T(done1 ? 'v2_p_wip' : 'v2_p_after1'))}</small>` : ''}</span>${href ? '<span class="lernen-chev">›</span>' : ''}</${href ? 'a' : 'div'}>`;
    }).join('');
    ctx.view.innerHTML = `<div class="lernen lv2"><p class="lv2-p">${E(T('v2_path_p'))}</p><div class="lv2-menu">${rows}</div>
      <p class="lv2-small">${E(T('v2_old_course'))} <a href="#lernen-stufe-1">${E(T('v2_old_link'))}</a></p></div>`;
  }
  // Audio-Übersicht und Prüfmodus für die Lehrperson: benötigt / vorhanden / geprüft (Abnahme 2, Audit A02)
  async function vAudio(ctx) {
    ctx.setHeader(T('v2_audio_t'), 'lernen-v2');
    const au = v2audit();
    const rows = [];
    for (const c of V2.TRAD) { const a = await nameAudio(c).catch(() => null); rows.push({ c, a, id: 'name.' + V2.KEY[c] }); }
    if (ctx.isActive && !ctx.isActive()) return;
    const n = rows.length, have = rows.filter(r => r.a).length, ok = rows.filter(r => au[r.id] === 'ok').length, bad = rows.filter(r => au[r.id] === 'bad').length;
    ctx.view.innerHTML = `<div class="lernen lv2"><p class="lv2-p">${E(T('v2_audio_p'))}</p>
      <table class="lv2-table"><thead><tr><th>${E(T('v2_a_type'))}</th><th>${E(T('v2_a_need'))}</th><th>${E(T('v2_a_have'))}</th><th>${E(T('v2_a_ok'))}</th><th>${E(T('v2_a_bad'))}</th></tr></thead>
      <tbody><tr><td>${E(T('v2_a_names'))}</td><td>${n}</td><td>${have}</td><td>${ok}</td><td>${bad}</td></tr></tbody></table>
      <p class="lv2-small">${E(T('v2_audio_rest'))}</p>
      <h2 class="lv2-h">${E(T('v2_review_h'))}</h2><p class="lv2-small">${E(T('v2_review_p'))}</p>
      <div class="lv2-review">${rows.map(r => `<div class="lv2-rrow" data-v2audio><span lang="ar" class="lv2-rc">${E(r.c)}</span><span class="lv2-rn">${E(v2name(r.c))}<small>${E(r.a ? (r.a.src === 'qll' ? T('v2_src_qll') : r.a.src === 'own' ? T('v2_src_own') : T('v2_src_device')) : T('v2_no_audio'))}</small><small class="lv2-anote"></small></span>
        ${r.a ? `<button class="lv2-fplay lv2-play" data-v2play="${E(r.c)}" aria-label="${E(T('v2_listen'))}">${IC_PLAY}</button>
        <button class="lv2-ok${au[r.id] === 'ok' ? ' on' : ''}" data-rv="${r.id}" data-v="ok">${E(T('v2_a_fits'))}</button><button class="lv2-ok${au[r.id] === 'bad' ? ' on' : ''}" data-rv="${r.id}" data-v="bad">${E(T('v2_a_wrong'))}</button>` : ''}</div>`).join('')}</div>
      <p class="lernen-links"><a href="#lernen-aufnahmen">${E(T('v2_a_import'))}</a></p></div>`;
    bindAudio(ctx.view);
    ctx.view.querySelectorAll('[data-rv]').forEach(b => b.onclick = () => { const m = v2audit(); m[b.dataset.rv] = m[b.dataset.rv] === b.dataset.v ? undefined : b.dataset.v; sv('v2audit', m); vAudio(ctx); });
  }
  function viewV2(ctx, args) {
    C = ctx; stopAudio(); v2stop();
    const [a, b, s, f] = args;
    if (!a) return vStart(ctx);
    if (a === 'intro') return vIntro(ctx);
    if (a === 'b') return vLetter(ctx, b, Math.min(2, Math.max(0, +s || 0)), f === 'frei');
    if (a === 'check') return vCheck(ctx, b);
    if (a === 'fertig') return vDone(ctx);
    if (a === 'alle') return vAll(ctx);
    if (a === 'wdh') return vRepeat(ctx);
    if (a === 'weg') return vPath(ctx);
    if (a === 'audio') return vAudio(ctx);
    ctx.go('#lernen-v2');
  }

  // ---------- Registrierung ----------
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V6a2 2 0 0 1 2-2h12v15H6a2 2 0 0 0-2 2"/><path d="M8 8h6M8 12h4"/><path d="M18 19h2"/></svg>';
  Sakina.register({
    id: ID,
    i18n,
    routes: {
      'lernen': ctx => viewHome(ctx),
      'lernen-stufe': (ctx, a) => viewLevel(ctx, a),
      'lernen-l': (ctx, a) => viewLesson(ctx, a),
      'lernen-wort': (ctx, a) => viewRead(ctx, a, 'wort'),
      'lernen-aya': (ctx, a) => viewRead(ctx, a, 'aya'),
      'lernen-fluss': (ctx, a) => viewFlow(ctx, a),
      'lernen-aufnahmen': ctx => viewRec(ctx),
      'lernen-kurs': (ctx, a) => viewKurs(ctx, a),
      'lernen-v2': (ctx, a) => viewV2(ctx, a),
      'lernen-quellen': ctx => viewSources(ctx)
    },
    menu: [{ route: 'lernen', icon: ICON, label: 'lernen_title' }],
    widgets: [{ id: 'lernen-continue', label: 'lernen_w_title', render: widget }],
    settings
  });
})();
