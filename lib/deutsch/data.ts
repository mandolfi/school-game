// Liste curate per Deutsch (classi 2–4). Ogni voce è scritta a mano e controllata: nessuna forma
// «generata da regole». Dove una parola ha più forme corrette (es. Wörter/Worte, Delfin/Delphin)
// NON è inclusa. Le forme sbagliate sono non-parole o forme chiaramente errate in quel contesto.

// ---------- Wortarten (parole con una sola categoria) ----------
export const NOMEN = ["Hund", "Tisch", "Schule", "Freund", "Garten", "Mutter", "Wasser", "Kind", "Lampe", "Buch", "Sommer", "Fenster", "Katze", "Straße", "Apfel", "Zimmer"];
export const VERBEN = ["laufen", "spielen", "lesen", "schreiben", "singen", "essen", "trinken", "springen", "malen", "schlafen", "rechnen", "fahren", "kochen", "lachen", "bauen", "rufen", "tanzen", "suchen"];
export const ADJEKTIVE = ["groß", "klein", "schnell", "langsam", "rot", "blau", "laut", "leise", "kalt", "warm", "dick", "dünn", "lustig", "traurig", "schön", "alt", "hell", "dunkel", "nass", "schwer"];
export const ARTIKEL = ["der", "die", "das", "ein", "eine"];
export const PRONOMEN = ["ich", "du", "er", "sie", "wir", "es"];
export const PRAEPOSITIONEN = ["in", "auf", "unter", "neben", "hinter", "vor", "über", "zwischen", "mit", "ohne", "für", "bei", "nach"];

// ---------- Nomen con articolo (una sola forma corretta) ----------
export const ART_EASY: Record<"der" | "die" | "das", string[]> = {
  der: ["Hund", "Baum", "Mond", "Apfel", "Tisch", "Stuhl", "Ball", "Fisch", "Löffel", "Schuh", "Vogel", "Zug", "Berg", "Wald", "Schnee", "Regen", "Garten", "Kuchen", "Hase", "Bär", "Löwe", "Stern", "Finger", "Bus", "Spiegel", "Schrank", "Teller"],
  die: ["Katze", "Sonne", "Blume", "Schule", "Tür", "Lampe", "Uhr", "Nase", "Hose", "Tasche", "Mutter", "Straße", "Wiese", "Kuh", "Maus", "Birne", "Suppe", "Tomate", "Banane", "Jacke", "Wolke", "Kerze", "Brille", "Hand", "Nacht", "Stadt", "Flasche"],
  das: ["Haus", "Auto", "Kind", "Buch", "Bett", "Fenster", "Messer", "Heft", "Ei", "Eis", "Brot", "Glas", "Schaf", "Pferd", "Fahrrad", "Wasser", "Spiel", "Wetter", "Mädchen", "Zimmer", "Papier", "Bild", "Licht", "Boot", "Bein", "Auge", "Ohr", "Herz", "Dorf", "Tier"],
};
export const ART_HARD: Record<"der" | "die" | "das", string[]> = {
  der: ["Mantel", "Schlüssel", "Gürtel", "Regenbogen", "Sommer", "Winter", "Herbst", "Frühling", "Montag", "Freitag", "Januar", "Juni", "Tropfen", "Käfer", "Hügel", "Hammer", "Ofen", "Rucksack", "Kalender", "Schmetterling"],
  die: ["Zahl", "Pfütze", "Zwiebel", "Burg", "Kirche", "Brücke", "Gurke", "Leiter", "Ameise", "Spinne", "Biene", "Fliege", "Ziege", "Zeitung", "Schere", "Bahn", "Treppe", "Rakete", "Kartoffel", "Medizin"],
  das: ["Kaninchen", "Eichhörnchen", "Märchen", "Gewitter", "Gemüse", "Gebäude", "Geschenk", "Geld", "Gras", "Gold", "Salz", "Mehl", "Brötchen", "Meer", "Wohnzimmer", "Krankenhaus", "Wörterbuch", "Fernrohr", "Gespenst", "Insekt"],
};

// ---------- Mehrzahl: [singolare, plurale, 3 forme sbagliate (non-parole)], livello 1 facile … 3 più difficile ----------
export type Plural = { s: string; p: string; wrong: [string, string, string]; lv: 1 | 2 | 3 };
export const PLURALS: Plural[] = [
  { s: "Hund", p: "Hunde", wrong: ["Hunder", "Hundse", "Hundene"], lv: 1 },
  { s: "Katze", p: "Katzen", wrong: ["Katzer", "Katzes", "Katzene"], lv: 1 },
  { s: "Blume", p: "Blumen", wrong: ["Blumer", "Blumes", "Blumee"], lv: 1 },
  { s: "Tisch", p: "Tische", wrong: ["Tischer", "Tischse", "Tischene"], lv: 1 },
  { s: "Auto", p: "Autos", wrong: ["Autoen", "Auter", "Autoe"], lv: 1 },
  { s: "Schule", p: "Schulen", wrong: ["Schuler", "Schules", "Schulene"], lv: 1 },
  { s: "Lampe", p: "Lampen", wrong: ["Lamper", "Lampes", "Lampene"], lv: 1 },
  { s: "Hose", p: "Hosen", wrong: ["Hoser", "Hoses", "Hosene"], lv: 1 },
  { s: "Nase", p: "Nasen", wrong: ["Naser", "Nases", "Nasene"], lv: 1 },
  { s: "Uhr", p: "Uhren", wrong: ["Uhrer", "Uhrse", "Uhrene"], lv: 1 },
  { s: "Wolke", p: "Wolken", wrong: ["Wolker", "Wolkes", "Wolkene"], lv: 1 },
  { s: "Stern", p: "Sterne", wrong: ["Sterner", "Sternse", "Sternene"], lv: 1 },
  { s: "Tier", p: "Tiere", wrong: ["Tiern", "Tierer", "Tierse"], lv: 1 },
  { s: "Schaf", p: "Schafe", wrong: ["Schafer", "Schafse", "Schäfe"], lv: 1 },
  { s: "Ball", p: "Bälle", wrong: ["Balle", "Baller", "Bälen"], lv: 2 },
  { s: "Stuhl", p: "Stühle", wrong: ["Stuhle", "Stuhler", "Stühler"], lv: 2 },
  { s: "Baum", p: "Bäume", wrong: ["Baume", "Bäumer", "Baumer"], lv: 2 },
  { s: "Buch", p: "Bücher", wrong: ["Bucher", "Büche", "Bücheren"], lv: 2 },
  { s: "Haus", p: "Häuser", wrong: ["Hauser", "Häuse", "Häusen"], lv: 2 },
  { s: "Kind", p: "Kinder", wrong: ["Kinde", "Kinden", "Kindse"], lv: 2 },
  { s: "Apfel", p: "Äpfel", wrong: ["Apfele", "Äpfele", "Apfeler"], lv: 2 },
  { s: "Maus", p: "Mäuse", wrong: ["Mause", "Mäuser", "Mausse"], lv: 2 },
  { s: "Hand", p: "Hände", wrong: ["Hande", "Händer", "Handen"], lv: 2 },
  { s: "Kuh", p: "Kühe", wrong: ["Kuhe", "Kuher", "Kuhen"], lv: 2 },
  { s: "Bett", p: "Betten", wrong: ["Better", "Bettse", "Bettene"], lv: 2 },
  { s: "Auge", p: "Augen", wrong: ["Auger", "Augee", "Augene"], lv: 2 },
  { s: "Zahn", p: "Zähne", wrong: ["Zahne", "Zähner", "Zahnen"], lv: 3 },
  { s: "Fuß", p: "Füße", wrong: ["Fuße", "Füßer", "Fußen"], lv: 3 },
  { s: "Mann", p: "Männer", wrong: ["Manner", "Männe", "Mänen"], lv: 3 },
  { s: "Rad", p: "Räder", wrong: ["Rade", "Räde", "Rader"], lv: 3 },
  { s: "Glas", p: "Gläser", wrong: ["Glase", "Gläse", "Gläsere"], lv: 3 },
  { s: "Dach", p: "Dächer", wrong: ["Dacher", "Dächen", "Dächee"], lv: 3 },
  { s: "Stadt", p: "Städte", wrong: ["Stadte", "Städtee", "Stadten"], lv: 3 },
  { s: "Nacht", p: "Nächte", wrong: ["Nachte", "Nächter", "Nachten"], lv: 3 },
  { s: "Dorf", p: "Dörfer", wrong: ["Dorfe", "Dörfe", "Dorfer"], lv: 3 },
  { s: "Kleid", p: "Kleider", wrong: ["Kleide", "Kleiden", "Kleidse"], lv: 3 },
  { s: "Brief", p: "Briefe", wrong: ["Briefer", "Briefse", "Briefene"], lv: 3 },
  { s: "Ei", p: "Eier", wrong: ["Eie", "Eien", "Eiers"], lv: 3 },
];

// ---------- Richtig schreiben: [giusta, sbagliata1, sbagliata2], livello per difficoltà ----------
export type Spell = { ok: string; bad: [string, string]; lv: 1 | 2 | 3 };
export const SPELL2: Spell[] = [
  { ok: "Sonne", bad: ["Sone", "Zonne"], lv: 1 }, { ok: "Katze", bad: ["Kaze", "Katse"], lv: 1 }, { ok: "Apfel", bad: ["Afel", "Apvel"], lv: 1 },
  { ok: "Hund", bad: ["Hunt", "Hundt"], lv: 1 }, { ok: "Tisch", bad: ["Tiesch", "Tich"], lv: 1 }, { ok: "Schule", bad: ["Schuhle", "Shule"], lv: 1 },
  { ok: "Lampe", bad: ["Lambe", "Lampee"], lv: 1 }, { ok: "Blume", bad: ["Bluhme", "Plume"], lv: 1 }, { ok: "Wasser", bad: ["Waser", "Wassa"], lv: 1 },
  { ok: "Ball", bad: ["Bal", "Ballh"], lv: 1 }, { ok: "Buch", bad: ["Buhch", "Buuch"], lv: 1 }, { ok: "Spiel", bad: ["Schpiel", "Spil"], lv: 1 },
  { ok: "Stein", bad: ["Schtein", "Stain"], lv: 1 }, { ok: "Hase", bad: ["Haase", "Hahse"], lv: 1 }, { ok: "Kind", bad: ["Kint", "Kindt"], lv: 1 },
  { ok: "Mutter", bad: ["Muter", "Mudder"], lv: 2 }, { ok: "Fenster", bad: ["Fänster", "Fenstar"], lv: 2 }, { ok: "Fahrrad", bad: ["Farrad", "Fahrat"], lv: 2 },
  { ok: "Straße", bad: ["Strase", "Schtraße"], lv: 2 }, { ok: "Wiese", bad: ["Wise", "Wihse"], lv: 2 }, { ok: "Freund", bad: ["Freunt", "Fraund"], lv: 2 },
  { ok: "Berg", bad: ["Berk", "Bärg"], lv: 2 }, { ok: "Brot", bad: ["Brod", "Broot"], lv: 2 }, { ok: "Sommer", bad: ["Somer", "Somma"], lv: 2 },
  { ok: "Winter", bad: ["Vinter", "Wintter"], lv: 2 }, { ok: "Kuchen", bad: ["Kuhen", "Kuken"], lv: 2 }, { ok: "Eimer", bad: ["Aimer", "Eimmer"], lv: 2 },
  { ok: "Mädchen", bad: ["Medchen", "Mätchen"], lv: 3 }, { ok: "Schwester", bad: ["Schwesster", "Swester"], lv: 3 }, { ok: "Tür", bad: ["Tühr", "Dür"], lv: 3 },
  { ok: "Zug", bad: ["Zuk", "Zuch"], lv: 3 }, { ok: "Löffel", bad: ["Löfel", "Löffell"], lv: 3 }, { ok: "Eis", bad: ["Ais", "Eiss"], lv: 3 },
];
export const SPELL3: Spell[] = [
  { ok: "Zucker", bad: ["Zuker", "Zukker"], lv: 1 }, { ok: "Stück", bad: ["Stük", "Stüc"], lv: 1 }, { ok: "Brücke", bad: ["Brüke", "Brükke"], lv: 1 },
  { ok: "Schmutz", bad: ["Schmuts", "Schmuz"], lv: 1 }, { ok: "Fuß", bad: ["Fus", "Fuhs"], lv: 1 }, { ok: "Spaß", bad: ["Spas", "Spahs"], lv: 1 },
  { ok: "Zahl", bad: ["Zal", "Zahll"], lv: 1 }, { ok: "Mehl", bad: ["Mel", "Mehll"], lv: 1 }, { ok: "Uhr", bad: ["Uuhr", "Uhrr"], lv: 1 },
  { ok: "Jahr", bad: ["Jar", "Jahhr"], lv: 1 }, { ok: "Zahn", bad: ["Zan", "Zahnn"], lv: 1 }, { ok: "Käfer", bad: ["Kefer", "Käfa"], lv: 1 },
  { ok: "Häuser", bad: ["Heuser", "Häuzer"], lv: 2 }, { ok: "Bäume", bad: ["Beume", "Bäuhme"], lv: 2 }, { ok: "Fuchs", bad: ["Fuks", "Fux"], lv: 2 },
  { ok: "Hexe", bad: ["Hekse", "Hexxe"], lv: 2 }, { ok: "Pfütze", bad: ["Pütze", "Pfüze"], lv: 2 }, { ok: "Pflanze", bad: ["Planze", "Pflanse"], lv: 2 },
  { ok: "Strumpf", bad: ["Strumf", "Strump"], lv: 2 }, { ok: "Kopf", bad: ["Kopff", "Kof"], lv: 2 }, { ok: "Vogel", bad: ["Fogel", "Vokel"], lv: 2 },
  { ok: "Vater", bad: ["Fater", "Vahter"], lv: 2 }, { ok: "Wald", bad: ["Waldt", "Wahld"], lv: 2 }, { ok: "Gold", bad: ["Golt", "Goldt"], lv: 2 },
  { ok: "Mond", bad: ["Mont", "Moond"], lv: 2 }, { ok: "Sport", bad: ["Spord", "Schport"], lv: 2 }, { ok: "Schnee", bad: ["Schne", "Schnehe"], lv: 2 },
  { ok: "Schloss", bad: ["Schlos", "Schlohs"], lv: 3 }, { ok: "Eichhörnchen", bad: ["Eichhörnschen", "Eihhörnchen"], lv: 3 }, { ok: "Schmetterling", bad: ["Schmeterling", "Schmetterlink"], lv: 3 },
  { ok: "Fahrzeug", bad: ["Farzeug", "Fahrzeuk"], lv: 3 }, { ok: "Gewitter", bad: ["Gewiter", "Gewitta"], lv: 3 }, { ok: "Gebäude", bad: ["Gebeude", "Gebaude"], lv: 3 },
];
export const SPELL4: Spell[] = [
  { ok: "Familie", bad: ["Familje", "Famillie"], lv: 1 }, { ok: "Ferien", bad: ["Ferrien", "Fehrien"], lv: 1 }, { ok: "Dienstag", bad: ["Dinstag", "Diensdag"], lv: 1 },
  { ok: "Donnerstag", bad: ["Donerstag", "Donnerstak"], lv: 1 }, { ok: "Mittwoch", bad: ["Mitwoch", "Mittwoh"], lv: 1 }, { ok: "Februar", bad: ["Febuar", "Februhar"], lv: 1 },
  { ok: "Krankenhaus", bad: ["Kranckenhaus", "Krankenhauss"], lv: 1 }, { ok: "Känguru", bad: ["Kängeru", "Känguro"], lv: 1 }, { ok: "Computer", bad: ["Kompjuter", "Computa"], lv: 1 },
  { ok: "Bibliothek", bad: ["Biblyothek", "Bibliotek"], lv: 2 }, { ok: "Restaurant", bad: ["Restorant", "Restaurang"], lv: 2 }, { ok: "Telefon", bad: ["Telefohn", "Telefonn"], lv: 2 },
  { ok: "Geschwindigkeit", bad: ["Geschwindichkeit", "Geschwindigkeid"], lv: 2 }, { ok: "Orchester", bad: ["Orkester", "Orchesta"], lv: 2 }, { ok: "Rhythmus", bad: ["Rhytmus", "Rütmus"], lv: 2 },
  { ok: "Mathematik", bad: ["Matematik", "Mathemattik"], lv: 2 }, { ok: "Wörterbuch", bad: ["Worterbuch", "Wörterbuh"], lv: 2 }, { ok: "Abenteuer", bad: ["Abenteur", "Abendteuer"], lv: 2 },
  { ok: "Gespenst", bad: ["Gespänst", "Geschpenst"], lv: 3 }, { ok: "Schwimmbad", bad: ["Schwimbad", "Schwimmbat"], lv: 3 }, { ok: "Katastrophe", bad: ["Katastrofe", "Catastrophe"], lv: 3 },
  { ok: "Fußball", bad: ["Fusball", "Fußbal"], lv: 3 }, { ok: "Gemüse", bad: ["Gemühse", "Gemuse"], lv: 3 }, { ok: "Spaziergang", bad: ["Spatziergang", "Spazirgang"], lv: 3 },
  { ok: "Verkehr", bad: ["Ferkehr", "Verkehhr"], lv: 3 }, { ok: "Gesundheit", bad: ["Gesundheid", "Gesundhait"], lv: 3 }, { ok: "Erfahrung", bad: ["Erfarung", "Erfahrunk"], lv: 3 },
];

// ---------- Silbentrennung ----------
export const SYLLABLES: { w: string; ok: string; bad: [string, string] }[] = [
  { w: "Sonne", ok: "Son-ne", bad: ["So-nne", "Sonn-e"] }, { w: "Katze", ok: "Kat-ze", bad: ["Ka-tze", "Katz-e"] },
  { w: "Apfel", ok: "Ap-fel", bad: ["A-pfel", "Apf-el"] }, { w: "Blume", ok: "Blu-me", bad: ["Bl-ume", "Blum-e"] },
  { w: "Hase", ok: "Ha-se", bad: ["Has-e", "H-ase"] }, { w: "Mutter", ok: "Mut-ter", bad: ["Mu-tter", "Mutt-er"] },
  { w: "Fenster", ok: "Fens-ter", bad: ["Fe-nster", "Fenst-er"] }, { w: "Lampe", ok: "Lam-pe", bad: ["La-mpe", "Lamp-e"] },
  { w: "Tasche", ok: "Ta-sche", bad: ["Tas-che", "Tasch-e"] }, { w: "Garten", ok: "Gar-ten", bad: ["Ga-rten", "Gart-en"] },
  { w: "Schule", ok: "Schu-le", bad: ["Sch-ule", "Schul-e"] }, { w: "Wiese", ok: "Wie-se", bad: ["Wies-e", "Wi-ese"] },
  { w: "Banane", ok: "Ba-na-ne", bad: ["Ban-a-ne", "Ba-nan-e"] }, { w: "Kinder", ok: "Kin-der", bad: ["Ki-nder", "Kind-er"] },
  { w: "Zucker", ok: "Zu-cker", bad: ["Zuck-er", "Zucke-r"] }, { w: "Finger", ok: "Fin-ger", bad: ["Fi-nger", "Fing-er"] },
  { w: "Kerze", ok: "Ker-ze", bad: ["Ke-rze", "Kerz-e"] }, { w: "Wolke", ok: "Wol-ke", bad: ["Wo-lke", "Wolk-e"] },
  { w: "Puppe", ok: "Pup-pe", bad: ["Pu-ppe", "Pupp-e"] }, { w: "Eimer", ok: "Ei-mer", bad: ["E-imer", "Eim-er"] },
  { w: "Kuchen", ok: "Ku-chen", bad: ["Kuch-en", "Kuc-hen"] }, { w: "Löffel", ok: "Löf-fel", bad: ["Lö-ffel", "Löff-el"] },
  { w: "Rakete", ok: "Ra-ke-te", bad: ["Rak-e-te", "Ra-ket-e"] }, { w: "Schmetterling", ok: "Schmet-ter-ling", bad: ["Schme-tter-ling", "Schmett-er-ling"] },
];

// ---------- ie / ei (parole senza coppia minima: l'altra scelta non è una parola) ----------
export const IE_EI: { pre: string; post: string; ans: "ie" | "ei"; w: string }[] = [
  { pre: "T", post: "r", ans: "ie", w: "Tier" }, { pre: "Sp", post: "gel", ans: "ie", w: "Spiegel" }, { pre: "Fl", post: "ge", ans: "ie", w: "Fliege" },
  { pre: "Br", post: "f", ans: "ie", w: "Brief" }, { pre: "Z", post: "l", ans: "ie", w: "Ziel" }, { pre: "Sp", post: "l", ans: "ie", w: "Spiel" },
  { pre: "Pap", post: "r", ans: "ie", w: "Papier" }, { pre: "D", post: "b", ans: "ie", w: "Dieb" },
  { pre: "F", post: "ber", ans: "ie", w: "Fieber" }, { pre: "S", post: "b", ans: "ie", w: "Sieb" }, { pre: "W", post: "ge", ans: "ie", w: "Wiege" },
  { pre: "St", post: "fel", ans: "ie", w: "Stiefel" }, { pre: "Zw", post: "bel", ans: "ie", w: "Zwiebel" },
  { pre: "", post: "s", ans: "ei", w: "Eis" }, { pre: "", post: "mer", ans: "ei", w: "Eimer" }, { pre: "S", post: "fe", ans: "ei", w: "Seife" },
  { pre: "St", post: "n", ans: "ei", w: "Stein" }, { pre: "Schw", post: "n", ans: "ei", w: "Schwein" }, { pre: "Z", post: "t", ans: "ei", w: "Zeit" },
  { pre: "L", post: "ter", ans: "ei", w: "Leiter" }, { pre: "Kl", post: "d", ans: "ei", w: "Kleid" }, { pre: "Fl", post: "sch", ans: "ei", w: "Fleisch" },
  { pre: "Kr", post: "de", ans: "ei", w: "Kreide" }, { pre: "B", post: "n", ans: "ei", w: "Bein" }, { pre: "M", post: "se", ans: "ei", w: "Meise" },
  { pre: "Kr", post: "s", ans: "ei", w: "Kreis" }, { pre: "S", post: "te", ans: "ei", w: "Seite" }, { pre: "", post: "che", ans: "ei", w: "Eiche" },
  { pre: "T", post: "g", ans: "ei", w: "Teig" }, { pre: "Zw", post: "g", ans: "ei", w: "Zweig" },
];

// ---------- Frasi ----------
/** Frasi con segni di fine frase inequivocabili. */
export const STATEMENTS = ["Ich habe einen Hund.", "Wir gehen in die Schule.", "Die Sonne scheint.", "Mama kocht eine Suppe.", "Der Bus kommt gleich.", "Tim spielt Fußball.", "Heute ist Montag.", "Anna liest ein Buch.", "Der Apfel ist rot.", "Die Katze schläft auf dem Sofa.", "Wir essen Kuchen.", "Papa fährt mit dem Auto."];
export const QUESTIONS = ["Wie heißt du?", "Wo wohnst du?", "Hast du einen Hund?", "Was machst du?", "Wer ist das?", "Kommst du mit?", "Wann geht der Zug?", "Warum weint das Kind?", "Spielst du gern Fußball?", "Wie alt bist du?", "Wo ist mein Heft?", "Was gibt es zum Essen?"];
export const COMMANDS = ["Komm bitte her!", "Mach die Tür zu!", "Räum dein Zimmer auf!", "Hol bitte das Heft!", "Schreib deinen Namen!", "Setz dich hin!", "Hör gut zu!", "Wasch dir die Hände!", "Putz dir die Zähne!", "Lies den Text!"];

/** Frasi per Groß-/Kleinschreibung: ogni parola con il flag «va scritta maiuscola nel mezzo della frase» (Nomen). */
export type Tok = [string, boolean];
export const CAP_SENTENCES: Tok[][] = [
  [["Der", false], ["Hund", true], ["spielt", false], ["im", false], ["Garten", true]],
  [["Mama", true], ["kocht", false], ["eine", false], ["Suppe", true]],
  [["Wir", false], ["essen", false], ["Kuchen", true], ["im", false], ["Garten", true]],
  [["Die", false], ["Katze", true], ["trinkt", false], ["Milch", true]],
  [["Anna", true], ["liest", false], ["ein", false], ["Buch", true]],
  [["Tim", true], ["fährt", false], ["mit", false], ["dem", false], ["Fahrrad", true]],
  [["Der", false], ["Vogel", true], ["sitzt", false], ["auf", false], ["dem", false], ["Baum", true]],
  [["Im", false], ["Winter", true], ["fällt", false], ["Schnee", true]],
  [["Ich", false], ["male", false], ["ein", false], ["Bild", true]],
  [["Die", false], ["Kinder", true], ["spielen", false], ["auf", false], ["der", false], ["Wiese", true]],
  [["Mein", false], ["Bruder", true], ["hat", false], ["einen", false], ["Ball", true]],
  [["Oma", true], ["backt", false], ["einen", false], ["Kuchen", true]],
  [["Die", false], ["Sonne", true], ["scheint", false], ["am", false], ["Himmel", true]],
  [["Der", false], ["Bus", true], ["hält", false], ["vor", false], ["der", false], ["Schule", true]],
];

// ---------- Contrari (una sola coppia per concetto, nessun sinonimo nel gruppo) ----------
export const OPPOSITES: [string, string][] = [
  ["heiß", "kalt"], ["hell", "dunkel"], ["laut", "leise"], ["schnell", "langsam"], ["nass", "trocken"], ["voll", "leer"],
  ["dick", "dünn"], ["jung", "alt"], ["stark", "schwach"], ["süß", "sauer"], ["früh", "spät"], ["hoch", "tief"],
  ["sauber", "schmutzig"], ["arm", "reich"], ["weich", "hart"], ["groß", "klein"], ["lang", "kurz"], ["leicht", "schwer"],
];

// ---------- Oberbegriffe ----------
export const CATEGORIES: Record<string, string[]> = {
  Tiere: ["Hund", "Katze", "Pferd", "Kuh", "Hase", "Fisch", "Schaf", "Vogel"],
  Obst: ["Apfel", "Birne", "Banane", "Kirsche", "Erdbeere", "Pflaume"],
  Gemüse: ["Karotte", "Gurke", "Kohl", "Zwiebel", "Kartoffel", "Salat", "Erbse"],
  Möbel: ["Tisch", "Stuhl", "Bett", "Schrank", "Sofa", "Regal"],
  Fahrzeuge: ["Auto", "Bus", "Zug", "Fahrrad", "Flugzeug", "Schiff", "Motorrad"],
  Kleidung: ["Hose", "Jacke", "Mütze", "Schal", "Pullover", "Socke", "Rock"],
  Spielzeug: ["Ball", "Puppe", "Teddy", "Kreisel", "Bauklötze"],
  Werkzeuge: ["Hammer", "Säge", "Zange", "Bohrer"],
  Musikinstrumente: ["Geige", "Flöte", "Klavier", "Gitarre", "Trompete"],
  Blumen: ["Rose", "Tulpe", "Nelke", "Veilchen"],
  Berufe: ["Bäcker", "Lehrer", "Arzt", "Polizist", "Gärtner"],
  Körperteile: ["Arm", "Bein", "Kopf", "Nase", "Ohr", "Hand"],
  Getränke: ["Wasser", "Milch", "Saft", "Tee", "Limonade"],
};

// ---------- Wortfamilie: membri e parole simili ma NON della famiglia ----------
export const FAMILIES: { stem: string; members: string[]; decoys: string[] }[] = [
  { stem: "fahren", members: ["Fahrer", "Fahrrad", "Fahrt", "Abfahrt", "Fahrkarte"], decoys: ["Fahne", "Farbe", "Feder", "Fenster"] },
  { stem: "spielen", members: ["Spiel", "Spieler", "Spielzeug", "Spielplatz"], decoys: ["Spinne", "Spiegel", "Spargel", "Speise"] },
  { stem: "lesen", members: ["Leser", "Lesebuch", "vorlesen", "Lesezeichen"], decoys: ["Leiter", "Löwe", "Leine", "Lehrer"] },
  { stem: "malen", members: ["Maler", "Malbuch", "Malstift", "Gemälde"], decoys: ["Mantel", "Mappe", "Mandel", "Mähne"] },
  { stem: "wohnen", members: ["Wohnung", "Wohnzimmer", "Bewohner", "Wohnort"], decoys: ["Wolke", "Wolle", "Woche", "Wiese"] },
  { stem: "arbeiten", members: ["Arbeit", "Arbeiter", "Arbeitszimmer", "Arbeitsplatz"], decoys: ["Armband", "Ärmel", "Arzt", "Ast"] },
  { stem: "backen", members: ["Bäcker", "Backofen", "Bäckerei", "Gebäck"], decoys: ["Balken", "Bank", "Bagger", "Bach"] },
  { stem: "Schule", members: ["Schüler", "Schulbus", "Schulweg", "Schultasche"], decoys: ["Schaf", "Schal", "Schere", "Schuh"] },
  { stem: "Freund", members: ["Freundin", "freundlich", "Freundschaft", "Freundeskreis"], decoys: ["Frage", "Frosch", "Frühling", "Fremder"] },
];

// ---------- Composti ----------
export const COMPOUNDS: { a: string; b: string; whole: string; art: "der" | "die" | "das" }[] = [
  { a: "Haus", b: "Tür", whole: "Haustür", art: "die" }, { a: "Hand", b: "Schuh", whole: "Handschuh", art: "der" },
  { a: "Zahn", b: "Bürste", whole: "Zahnbürste", art: "die" }, { a: "Schul", b: "Buch", whole: "Schulbuch", art: "das" },
  { a: "Fuß", b: "Ball", whole: "Fußball", art: "der" }, { a: "Wasser", b: "Flasche", whole: "Wasserflasche", art: "die" },
  { a: "Garten", b: "Haus", whole: "Gartenhaus", art: "das" }, { a: "Rad", b: "Weg", whole: "Radweg", art: "der" },
  { a: "Eis", b: "Becher", whole: "Eisbecher", art: "der" }, { a: "Bett", b: "Decke", whole: "Bettdecke", art: "die" },
  { a: "Regen", b: "Bogen", whole: "Regenbogen", art: "der" }, { a: "Papier", b: "Korb", whole: "Papierkorb", art: "der" },
  { a: "Auto", b: "Bahn", whole: "Autobahn", art: "die" }, { a: "Haus", b: "Aufgabe", whole: "Hausaufgabe", art: "die" },
  { a: "Tisch", b: "Tuch", whole: "Tischtuch", art: "das" }, { a: "Kuchen", b: "Teig", whole: "Kuchenteig", art: "der" },
];

// ---------- Verbi: stessa frase in 4 tempi ----------
export const TENSES: { pres: string; praet: string; perf: string; fut: string }[] = [
  { pres: "Tim spielt im Garten.", praet: "Tim spielte im Garten.", perf: "Tim hat im Garten gespielt.", fut: "Tim wird im Garten spielen." },
  { pres: "Wir gehen zur Schule.", praet: "Wir gingen zur Schule.", perf: "Wir sind zur Schule gegangen.", fut: "Wir werden zur Schule gehen." },
  { pres: "Die Katze schläft.", praet: "Die Katze schlief.", perf: "Die Katze hat geschlafen.", fut: "Die Katze wird schlafen." },
  { pres: "Ich lese ein Buch.", praet: "Ich las ein Buch.", perf: "Ich habe ein Buch gelesen.", fut: "Ich werde ein Buch lesen." },
  { pres: "Anna malt ein Bild.", praet: "Anna malte ein Bild.", perf: "Anna hat ein Bild gemalt.", fut: "Anna wird ein Bild malen." },
  { pres: "Der Hund läuft schnell.", praet: "Der Hund lief schnell.", perf: "Der Hund ist schnell gelaufen.", fut: "Der Hund wird schnell laufen." },
  { pres: "Mama kocht eine Suppe.", praet: "Mama kochte eine Suppe.", perf: "Mama hat eine Suppe gekocht.", fut: "Mama wird eine Suppe kochen." },
  { pres: "Die Kinder singen ein Lied.", praet: "Die Kinder sangen ein Lied.", perf: "Die Kinder haben ein Lied gesungen.", fut: "Die Kinder werden ein Lied singen." },
];

/** Verbi forti: infinito, Präteritum (3ª persona), forme sbagliate, participio. */
export const STRONG: { inf: string; praet: string; partizip: string; wrongP: [string, string, string]; wrongPart: [string, string, string] }[] = [
  { inf: "gehen", praet: "ging", partizip: "gegangen", wrongP: ["gehte", "gangte", "geging"], wrongPart: ["gegeht", "gegingen", "gegangt"] },
  { inf: "laufen", praet: "lief", partizip: "gelaufen", wrongP: ["laufte", "lauf", "leif"], wrongPart: ["gelauft", "gelief", "gelaufte"] },
  { inf: "sehen", praet: "sah", partizip: "gesehen", wrongP: ["sehte", "sahte", "seh"], wrongPart: ["gesieht", "gesah", "gesehte"] },
  { inf: "essen", praet: "aß", partizip: "gegessen", wrongP: ["esste", "aaß", "essete"], wrongPart: ["geesst", "gegessene", "gegass"] },
  { inf: "trinken", praet: "trank", partizip: "getrunken", wrongP: ["trinkte", "tronk", "trunk"], wrongPart: ["getrinkt", "getrank", "getrinken"] },
  { inf: "schreiben", praet: "schrieb", partizip: "geschrieben", wrongP: ["schreibte", "schrib", "schreib"], wrongPart: ["geschreibt", "geschrieb", "geschriebt"] },
  { inf: "singen", praet: "sang", partizip: "gesungen", wrongP: ["singte", "sung", "sing"], wrongPart: ["gesingt", "gesang", "gesangen"] },
  { inf: "fahren", praet: "fuhr", partizip: "gefahren", wrongP: ["fahrte", "fahr", "fur"], wrongPart: ["gefahrt", "gefuhr", "gefohren"] },
  { inf: "nehmen", praet: "nahm", partizip: "genommen", wrongP: ["nehmte", "nam", "nähm"], wrongPart: ["genehmt", "genahm", "genamen"] },
  { inf: "kommen", praet: "kam", partizip: "gekommen", wrongP: ["kommte", "kum", "kämm"], wrongPart: ["gekommt", "gekam", "gekammen"] },
  { inf: "schlafen", praet: "schlief", partizip: "geschlafen", wrongP: ["schlafte", "schlaf", "schlif"], wrongPart: ["geschlaft", "geschlief", "geschlafte"] },
  { inf: "fliegen", praet: "flog", partizip: "geflogen", wrongP: ["fliegte", "flieg", "floog"], wrongPart: ["geflieg", "geflogt", "gefloget"] },
  { inf: "geben", praet: "gab", partizip: "gegeben", wrongP: ["gebte", "gabte", "geb"], wrongPart: ["gegebt", "gegab", "gegaben"] },
  { inf: "finden", praet: "fand", partizip: "gefunden", wrongP: ["findete", "fund", "findte"], wrongPart: ["gefindet", "gefand", "gefundet"] },
];

// ---------- Steigerung: [base, comp, sup(senza «am»)] ----------
export const COMPARATIVES: { pos: string; comp: string; sup: string; lv: 1 | 2 | 3 }[] = [
  { pos: "schnell", comp: "schneller", sup: "schnellsten", lv: 1 }, { pos: "klein", comp: "kleiner", sup: "kleinsten", lv: 1 },
  { pos: "schön", comp: "schöner", sup: "schönsten", lv: 1 }, { pos: "leise", comp: "leiser", sup: "leisesten", lv: 1 },
  { pos: "hell", comp: "heller", sup: "hellsten", lv: 1 }, { pos: "laut", comp: "lauter", sup: "lautesten", lv: 1 },
  { pos: "groß", comp: "größer", sup: "größten", lv: 2 }, { pos: "alt", comp: "älter", sup: "ältesten", lv: 2 },
  { pos: "jung", comp: "jünger", sup: "jüngsten", lv: 2 }, { pos: "lang", comp: "länger", sup: "längsten", lv: 2 },
  { pos: "stark", comp: "stärker", sup: "stärksten", lv: 2 }, { pos: "kalt", comp: "kälter", sup: "kältesten", lv: 2 },
  { pos: "warm", comp: "wärmer", sup: "wärmsten", lv: 2 }, { pos: "kurz", comp: "kürzer", sup: "kürzesten", lv: 2 },
  { pos: "gut", comp: "besser", sup: "besten", lv: 3 }, { pos: "viel", comp: "mehr", sup: "meisten", lv: 3 },
  { pos: "hoch", comp: "höher", sup: "höchsten", lv: 3 }, { pos: "gern", comp: "lieber", sup: "liebsten", lv: 3 },
  { pos: "nah", comp: "näher", sup: "nächsten", lv: 3 },
];

// ---------- Soggetto: frase, soggetto, due altre parti della frase ----------
export const SUBJECTS: [string, string, string, string][] = [
  ["Die Katze fängt eine Maus.", "Die Katze", "eine Maus", "fängt"],
  ["Am Morgen singt der Vogel.", "der Vogel", "Am Morgen", "singt"],
  ["Meine Schwester liest ein Buch.", "Meine Schwester", "ein Buch", "liest"],
  ["Der Lehrer erklärt die Aufgabe.", "Der Lehrer", "die Aufgabe", "erklärt"],
  ["Im Garten blühen die Blumen.", "die Blumen", "Im Garten", "blühen"],
  ["Heute backt Oma einen Kuchen.", "Oma", "Heute", "einen Kuchen"],
  ["Die Kinder spielen auf dem Hof.", "Die Kinder", "auf dem Hof", "spielen"],
  ["Der Bus hält an der Haltestelle.", "Der Bus", "an der Haltestelle", "hält"],
  ["Leon schreibt einen Brief.", "Leon", "einen Brief", "schreibt"],
];
