// Dati curati di grammatica per Deutsch 5–8 (Wortarten, Verben, Satzglieder, Wortschatz).
// Solo forme standard e inequivocabili; dove l'Duden ammette due varianti il caso non è incluso.
import type { Lv } from "./util.ts";

// ---------------------------------------------------------------- Wortarten
export interface WortartItem { lvl: Lv; s: string; w: string }
const wa = (lvl: Lv, s: string, w: string): WortartItem => ({ lvl, s, w });
/** s = frase con la parola da classificare tra «», w = Wortart. */
export const WORTART: WortartItem[] = [
  wa(1, "Der «Hund» bellt laut.", "Nomen"), wa(1, "Der Hund «bellt» laut.", "Verb"),
  wa(1, "Die «kleine» Katze schläft.", "Adjektiv"), wa(1, "«Die» Katze schläft.", "Artikel"),
  wa(1, "Mein «Bruder» spielt Fußball.", "Nomen"), wa(1, "Mein Bruder «spielt» Fußball.", "Verb"),
  wa(1, "Das «rote» Auto fährt schnell.", "Adjektiv"), wa(1, "Lena isst «einen» Apfel.", "Artikel"),
  wa(1, "Lena isst einen «Apfel».", "Nomen"), wa(1, "Lena «isst» einen Apfel.", "Verb"),
  wa(1, "Der «starke» Wind weht.", "Adjektiv"), wa(1, "Der starke Wind «weht».", "Verb"),
  wa(2, "«Er» liest ein Buch.", "Pronomen"), wa(2, "Wir gehen «in» den Park.", "Präposition"),
  wa(2, "Ich schenke «dir» ein Buch.", "Pronomen"), wa(2, "Das Buch liegt «auf» dem Tisch.", "Präposition"),
  wa(2, "«Sie» lachen laut.", "Pronomen"), wa(2, "Der Ball rollt «unter» das Sofa.", "Präposition"),
  wa(2, "Wir fahren «mit» dem Bus.", "Präposition"), wa(2, "«Ich» bin müde.", "Pronomen"),
  wa(2, "Nach «der» Schule spielen wir.", "Artikel"), wa(2, "Die Kinder spielen «im» Garten.", "Präposition"),
  wa(2, "Wir sehen «euch» morgen.", "Pronomen"), wa(2, "Der «große» Hund bellt.", "Adjektiv"),
  wa(3, "Ich bleibe zu Hause, «weil» ich krank bin.", "Konjunktion"), wa(3, "Anna «und» Ben spielen.", "Konjunktion"),
  wa(3, "«Heute» scheint die Sonne.", "Adverb"), wa(3, "Er wartet «dort» auf dich.", "Adverb"),
  wa(3, "Ich wollte kommen, «aber» ich hatte keine Zeit.", "Konjunktion"), wa(3, "Wir gehen «oft» ins Kino.", "Adverb"),
  wa(3, "Sie fragt, «ob» du mitkommst.", "Konjunktion"), wa(3, "«Gestern» war es kalt.", "Adverb"),
  wa(3, "Er ist «bald» fertig.", "Adverb"), wa(3, "«Dann» gehen wir heim.", "Adverb"),
  wa(3, "Ich lerne, «damit» ich gut abschneide.", "Konjunktion"), wa(3, "Mia singt «gern» im Chor.", "Adverb"),
];
export const WORTART_POOL: Record<Lv, string[]> = {
  1: ["Nomen", "Verb", "Adjektiv", "Artikel"],
  2: ["Nomen", "Verb", "Adjektiv", "Artikel", "Pronomen", "Präposition"],
  3: ["Nomen", "Verb", "Adjektiv", "Artikel", "Pronomen", "Präposition", "Konjunktion", "Adverb"],
};

// ---------------------------------------------------------------- Verben
/** inf, du, er (Präsens), er Präteritum, Partizip II, Hilfsverb. */
export interface Verb { inf: string; du: string; er: string; prat: string; part: string; aux: "hat" | "ist"; strong: boolean }
const vb = (inf: string, du: string, er: string, prat: string, part: string, aux: "hat" | "ist", strong = true): Verb => ({ inf, du, er, prat, part, aux, strong });
export const VERBS: Verb[] = [
  vb("gehen", "gehst", "geht", "ging", "gegangen", "ist"), vb("laufen", "läufst", "läuft", "lief", "gelaufen", "ist"),
  vb("singen", "singst", "singt", "sang", "gesungen", "hat"), vb("schwimmen", "schwimmst", "schwimmt", "schwamm", "geschwommen", "ist"),
  vb("schlafen", "schläfst", "schläft", "schlief", "geschlafen", "hat"), vb("essen", "isst", "isst", "aß", "gegessen", "hat"),
  vb("trinken", "trinkst", "trinkt", "trank", "getrunken", "hat"), vb("fahren", "fährst", "fährt", "fuhr", "gefahren", "ist"),
  vb("kommen", "kommst", "kommt", "kam", "gekommen", "ist"), vb("sehen", "siehst", "sieht", "sah", "gesehen", "hat"),
  vb("lesen", "liest", "liest", "las", "gelesen", "hat"), vb("schreiben", "schreibst", "schreibt", "schrieb", "geschrieben", "hat"),
  vb("sprechen", "sprichst", "spricht", "sprach", "gesprochen", "hat"), vb("finden", "findest", "findet", "fand", "gefunden", "hat"),
  vb("helfen", "hilfst", "hilft", "half", "geholfen", "hat"), vb("nehmen", "nimmst", "nimmt", "nahm", "genommen", "hat"),
  vb("geben", "gibst", "gibt", "gab", "gegeben", "hat"), vb("bleiben", "bleibst", "bleibt", "blieb", "geblieben", "ist"),
  vb("springen", "springst", "springt", "sprang", "gesprungen", "ist"), vb("fliegen", "fliegst", "fliegt", "flog", "geflogen", "ist"),
  vb("rufen", "rufst", "ruft", "rief", "gerufen", "hat"), vb("werfen", "wirfst", "wirft", "warf", "geworfen", "hat"),
  vb("fallen", "fällst", "fällt", "fiel", "gefallen", "ist"), vb("schneiden", "schneidest", "schneidet", "schnitt", "geschnitten", "hat"),
  vb("lachen", "lachst", "lacht", "lachte", "gelacht", "hat", false), vb("spielen", "spielst", "spielt", "spielte", "gespielt", "hat", false),
  vb("tanzen", "tanzt", "tanzt", "tanzte", "getanzt", "hat", false), vb("wohnen", "wohnst", "wohnt", "wohnte", "gewohnt", "hat", false),
  vb("lernen", "lernst", "lernt", "lernte", "gelernt", "hat", false), vb("kaufen", "kaufst", "kauft", "kaufte", "gekauft", "hat", false),
];
export const stemOf = (inf: string) => inf.replace(/e?n$/, "");
/** Forme sbagliate tipiche del Präteritum / Partizip II. */
export const weakPrat = (v: Verb) => { const s = stemOf(v.inf); return s + (/[dt]$/.test(s) ? "ete" : "te"); };
export const weakPart = (v: Verb) => { const s = stemOf(v.inf); return "ge" + s + (/[dt]$/.test(s) ? "et" : "t"); };

export type Tense = "Präsens" | "Präteritum" | "Perfekt" | "Plusquamperfekt" | "Futur I";
export const TENSES: Tense[] = ["Präsens", "Präteritum", "Perfekt", "Plusquamperfekt", "Futur I"];
export const TENSE_POOL: Record<Lv, Tense[]> = {
  1: ["Präsens", "Präteritum", "Perfekt"],
  2: ["Präsens", "Präteritum", "Perfekt", "Futur I"],
  3: TENSES,
};
/** Forma del verbo alla 3ª persona singolare nel tempo dato (frase con soggetto davanti). */
export function tenseForm(v: Verb, tense: Tense): string {
  switch (tense) {
    case "Präsens": return v.er;
    case "Präteritum": return v.prat;
    case "Perfekt": return `${v.aux} ${v.part}`;
    case "Plusquamperfekt": return `${v.aux === "hat" ? "hatte" : "war"} ${v.part}`;
    case "Futur I": return `wird ${v.inf}`;
  }
}

// ---------------------------------------------------------------- Satzglieder
export type Role = "S" | "P" | "AO" | "DO" | "Ort" | "Zeit" | "Art" | "Grund";
export const ROLE_LABEL: Record<Role, string> = {
  S: "Subjekt", P: "Prädikat", AO: "Akkusativobjekt", DO: "Dativobjekt",
  Ort: "Adverbiale des Ortes", Zeit: "Adverbiale der Zeit", Art: "Adverbiale der Art und Weise", Grund: "Adverbiale des Grundes",
};
export const ROLE_Q: Record<Role, string> = {
  S: "Wer oder was?", P: "Was geschieht? Was tut …?", AO: "Wen oder was?", DO: "Wem?",
  Ort: "Wo? Wohin?", Zeit: "Wann?", Art: "Wie?", Grund: "Warum?",
};
export type Part = [text: string, role: Role];
/** Frasi analizzate a mano: le parti in ordine, la prima ha già la maiuscola. */
export const SATZGLIEDER: Part[][] = [
  [["Der Hund", "S"], ["frisst", "P"], ["einen Knochen", "AO"], ["im Garten", "Ort"]],
  [["Lena", "S"], ["schenkt", "P"], ["ihrer Oma", "DO"], ["eine Blume", "AO"]],
  [["Am Morgen", "Zeit"], ["wäscht", "P"], ["Max", "S"], ["sein Fahrrad", "AO"]],
  [["Die Kinder", "S"], ["spielen", "P"], ["fröhlich", "Art"], ["im Park", "Ort"]],
  [["Der Lehrer", "S"], ["erklärt", "P"], ["den Schülern", "DO"], ["die Aufgabe", "AO"]],
  [["Wir", "S"], ["bleiben", "P"], ["wegen des Regens", "Grund"], ["zu Hause", "Ort"]],
  [["Mein Vater", "S"], ["liest", "P"], ["abends", "Zeit"], ["die Zeitung", "AO"]],
  [["Die Katze", "S"], ["schläft", "P"], ["auf dem Sofa", "Ort"]],
  [["Anna", "S"], ["hilft", "P"], ["ihrem Bruder", "DO"], ["heute", "Zeit"]],
  [["Das Mädchen", "S"], ["backt", "P"], ["mit Freude", "Art"], ["einen Kuchen", "AO"]],
  [["Im Winter", "Zeit"], ["baut", "P"], ["die Familie", "S"], ["einen Schneemann", "AO"]],
  [["Der Junge", "S"], ["dankt", "P"], ["dem Lehrer", "DO"]],
  [["Ich", "S"], ["sehe", "P"], ["den Vogel", "AO"]],
  [["Die Schüler", "S"], ["warten", "P"], ["vor der Tür", "Ort"]],
  [["Wegen der Kälte", "Grund"], ["trägt", "P"], ["Tom", "S"], ["eine Mütze", "AO"]],
  [["Die Oma", "S"], ["erzählt", "P"], ["den Kindern", "DO"], ["abends", "Zeit"], ["eine Geschichte", "AO"]],
  [["Der Bäcker", "S"], ["bringt", "P"], ["der Nachbarin", "DO"], ["frische Brötchen", "AO"]],
  [["Der Vogel", "S"], ["singt", "P"], ["laut", "Art"], ["auf dem Dach", "Ort"]],
];
export const sentenceOf = (parts: Part[], mark?: number): string =>
  parts.map(([t], i) => (i === mark ? `«${t}»` : t)).join(" ") + ".";

// ---------------------------------------------------------------- Nomen
/** Sostantivi con articolo (genere inequivocabile). lvl 1 comuni, 2 con suffisso, 3 meno ovvi. */
export const GENUS: { lvl: Lv; art: "der" | "die" | "das"; n: string }[] = [
  ...(["der Tisch", "die Lampe", "das Buch", "der Baum", "die Blume", "das Haus", "der Hund", "die Katze", "das Pferd", "der Stuhl",
    "die Tür", "das Fenster", "der Apfel", "die Birne", "das Auto", "der Löffel", "die Gabel", "das Messer", "die Sonne", "das Wasser",
    "der Schnee", "die Wolke", "das Brot", "der Käse", "die Butter"] as const).map((x) => ({ lvl: 1 as Lv, art: x.split(" ")[0] as "der", n: x.split(" ")[1] })),
  ...(["die Freiheit", "die Zeitung", "das Kaninchen", "die Wohnung", "der Frühling", "die Möglichkeit", "das Mädchen", "die Hoffnung",
    "das Ergebnis", "die Bildung", "das Häuschen", "der Lehrling", "die Gesundheit", "die Erfindung"] as const).map((x) => ({ lvl: 2 as Lv, art: x.split(" ")[0] as "der", n: x.split(" ")[1] })),
  ...(["das Laufen", "das Schwimmen", "der Computer", "das Handy", "der Teppich", "die Mathematik", "das Gewitter", "der Schlüssel",
    "die Bibliothek", "das Stadion", "der Kaktus", "die Pizza", "das Zeugnis", "der Rhythmus"] as const).map((x) => ({ lvl: 3 as Lv, art: x.split(" ")[0] as "der", n: x.split(" ")[1] })),
];

/** Plurali (forma standard unica). */
export const PLURAL: { lvl: Lv; sg: string; pl: string }[] = [
  ...([["Hund", "Hunde"], ["Kind", "Kinder"], ["Katze", "Katzen"], ["Frau", "Frauen"], ["Tisch", "Tische"], ["Bild", "Bilder"], ["Auto", "Autos"],
    ["Tag", "Tage"], ["Uhr", "Uhren"], ["Lied", "Lieder"]] as const).map(([sg, pl]) => ({ lvl: 1 as Lv, sg, pl })),
  ...([["Buch", "Bücher"], ["Haus", "Häuser"], ["Mann", "Männer"], ["Baum", "Bäume"], ["Apfel", "Äpfel"], ["Mutter", "Mütter"], ["Vogel", "Vögel"],
    ["Maus", "Mäuse"], ["Fuß", "Füße"], ["Stuhl", "Stühle"], ["Zahn", "Zähne"], ["Hand", "Hände"], ["Wald", "Wälder"], ["Gast", "Gäste"], ["Kuh", "Kühe"]] as const).map(([sg, pl]) => ({ lvl: 2 as Lv, sg, pl })),
  ...([["Kaktus", "Kakteen"], ["Museum", "Museen"], ["Thema", "Themen"], ["Virus", "Viren"], ["Firma", "Firmen"], ["Stadion", "Stadien"],
    ["Zeugnis", "Zeugnisse"], ["Bus", "Busse"], ["Lehrer", "Lehrer"], ["Kuchen", "Kuchen"], ["Praktikum", "Praktika"], ["Foto", "Fotos"]] as const).map(([sg, pl]) => ({ lvl: 3 as Lv, sg, pl })),
];

/** Steigerung: positivo, comparativo, superlativo (solo forme senza varianti). */
export const STEIGERUNG: { lvl: Lv; pos: string; komp: string; sup: string }[] = [
  ...([["schnell", "schneller", "am schnellsten"], ["klein", "kleiner", "am kleinsten"], ["hell", "heller", "am hellsten"],
    ["schön", "schöner", "am schönsten"], ["leicht", "leichter", "am leichtesten"], ["schwer", "schwerer", "am schwersten"],
    ["breit", "breiter", "am breitesten"], ["interessant", "interessanter", "am interessantesten"]] as const).map(([pos, komp, sup]) => ({ lvl: 1 as Lv, pos, komp, sup })),
  ...([["groß", "größer", "am größten"], ["alt", "älter", "am ältesten"], ["jung", "jünger", "am jüngsten"], ["kalt", "kälter", "am kältesten"],
    ["warm", "wärmer", "am wärmsten"], ["stark", "stärker", "am stärksten"], ["lang", "länger", "am längsten"], ["kurz", "kürzer", "am kürzesten"],
    ["arm", "ärmer", "am ärmsten"], ["dumm", "dümmer", "am dümmsten"], ["klug", "klüger", "am klügsten"]] as const).map(([pos, komp, sup]) => ({ lvl: 2 as Lv, pos, komp, sup })),
  ...([["gut", "besser", "am besten"], ["viel", "mehr", "am meisten"], ["gern", "lieber", "am liebsten"], ["hoch", "höher", "am höchsten"],
    ["nah", "näher", "am nächsten"], ["wenig", "weniger", "am wenigsten"]] as const).map(([pos, komp, sup]) => ({ lvl: 3 as Lv, pos, komp, sup })),
];

/** Nomina composti: Bestimmungswort + Grundwort (il Grundwort decide l'articolo). */
export const KOMPOSITA: { lvl: Lv; best: string; grund: string; art: "der" | "die" | "das" }[] = [
  { lvl: 1, best: "Apfel", grund: "Baum", art: "der" }, { lvl: 1, best: "Garten", grund: "Tür", art: "die" }, { lvl: 1, best: "Fuß", grund: "Ball", art: "der" },
  { lvl: 1, best: "Kinder", grund: "Zimmer", art: "das" }, { lvl: 1, best: "Sonnen", grund: "Blume", art: "die" }, { lvl: 1, best: "Schul", grund: "Buch", art: "das" },
  { lvl: 2, best: "Wasser", grund: "Flasche", art: "die" }, { lvl: 2, best: "Zahn", grund: "Bürste", art: "die" }, { lvl: 2, best: "Haus", grund: "Tier", art: "das" },
  { lvl: 2, best: "Eis", grund: "Bär", art: "der" }, { lvl: 2, best: "Bücher", grund: "Regal", art: "das" }, { lvl: 2, best: "Regen", grund: "Schirm", art: "der" },
  { lvl: 3, best: "Zeitungs", grund: "Artikel", art: "der" }, { lvl: 3, best: "Fahrrad", grund: "Weg", art: "der" }, { lvl: 3, best: "Blumen", grund: "Topf", art: "der" },
  { lvl: 3, best: "Schlaf", grund: "Zimmer", art: "das" }, { lvl: 3, best: "Auto", grund: "Bahn", art: "die" }, { lvl: 3, best: "Kuchen", grund: "Teller", art: "der" },
  { lvl: 1, best: "Haus", grund: "Schuh", art: "der" }, { lvl: 1, best: "Schnee", grund: "Mann", art: "der" }, { lvl: 1, best: "Tisch", grund: "Decke", art: "die" },
  { lvl: 2, best: "Turn", grund: "Halle", art: "die" }, { lvl: 2, best: "Taschen", grund: "Lampe", art: "die" }, { lvl: 3, best: "Geburtstags", grund: "Geschenk", art: "das" },
];
export const komposit = (k: { best: string; grund: string }) => k.best + k.grund.toLowerCase();

// ---------------------------------------------------------------- Wortschatz
/** Campi lessicali disgiunti: nessuna parola appartiene a due campi. */
export const FELDER: Record<string, string[]> = {
  Tiere: ["Hund", "Katze", "Pferd", "Fisch", "Vogel", "Kuh"],
  Möbel: ["Tisch", "Stuhl", "Bett", "Schrank", "Sofa", "Regal"],
  Obst: ["Apfel", "Birne", "Banane", "Kirsche", "Pflaume", "Traube"],
  Gemüse: ["Karotte", "Gurke", "Kohl", "Zwiebel", "Spinat", "Erbse"],
  Kleidung: ["Hose", "Jacke", "Mütze", "Schal", "Hemd", "Socke"],
  Fahrzeuge: ["Auto", "Bus", "Zug", "Fahrrad", "Schiff", "Flugzeug"],
  Berufe: ["Bäcker", "Lehrer", "Arzt", "Pilot", "Tischler", "Koch"],
  Körperteile: ["Arm", "Bein", "Kopf", "Fuß", "Hand", "Nase"],
  Farben: ["rot", "blau", "grün", "gelb", "braun", "schwarz"],
  Wetter: ["Regen", "Schnee", "Wind", "Nebel", "Gewitter", "Hagel"],
  Musikinstrumente: ["Geige", "Flöte", "Gitarre", "Klavier", "Trompete", "Trommel"],
  Schulsachen: ["Heft", "Lineal", "Radiergummi", "Schere", "Mäppchen", "Bleistift"],
  Werkzeuge: ["Hammer", "Säge", "Zange", "Bohrer", "Schraubenzieher", "Feile"],
};
/** Verbi in campi lessicali (Wortfelder). */
export const VERBFELDER: Record<string, string[]> = {
  "Verben des Sprechens": ["flüstern", "rufen", "schreien", "murmeln", "erzählen", "fragen"],
  "Verben der Bewegung": ["laufen", "springen", "rennen", "schleichen", "hüpfen", "klettern"],
  "Verben des Essens und Trinkens": ["essen", "trinken", "schlucken", "kauen", "schlürfen", "naschen"],
  "Verben des Sehens": ["sehen", "schauen", "blicken", "starren", "betrachten", "beobachten"],
};

/** Contrari: gruppo = campo di significato (i distrattori vengono da gruppi diversi). */
export const GEGENTEILE: { lvl: Lv; a: string; b: string; g: string }[] = [
  { lvl: 1, a: "groß", b: "klein", g: "größe" }, { lvl: 1, a: "hell", b: "dunkel", g: "licht" }, { lvl: 1, a: "laut", b: "leise", g: "ton" },
  { lvl: 1, a: "schnell", b: "langsam", g: "tempo" }, { lvl: 1, a: "heiß", b: "kalt", g: "temperatur" }, { lvl: 1, a: "hart", b: "weich", g: "stoff" },
  { lvl: 1, a: "nass", b: "trocken", g: "feucht" }, { lvl: 1, a: "voll", b: "leer", g: "inhalt" }, { lvl: 1, a: "reich", b: "arm", g: "besitz" },
  { lvl: 1, a: "gesund", b: "krank", g: "gesundheit" },
  { lvl: 2, a: "früh", b: "spät", g: "zeit" }, { lvl: 2, a: "stark", b: "schwach", g: "kraft" }, { lvl: 2, a: "mutig", b: "ängstlich", g: "gefühl" },
  { lvl: 2, a: "sauber", b: "schmutzig", g: "sauberkeit" }, { lvl: 2, a: "steil", b: "flach", g: "neigung" }, { lvl: 2, a: "sicher", b: "gefährlich", g: "gefahr" },
  { lvl: 2, a: "gewinnen", b: "verlieren", g: "spiel" }, { lvl: 2, a: "öffnen", b: "schließen", g: "tun" }, { lvl: 2, a: "kaufen", b: "verkaufen", g: "handel" },
  { lvl: 3, a: "erlauben", b: "verbieten", g: "regel" }, { lvl: 3, a: "loben", b: "tadeln", g: "urteil" }, { lvl: 3, a: "Anfang", b: "Ende", g: "ablauf" },
  { lvl: 3, a: "Frage", b: "Antwort", g: "gespräch" }, { lvl: 3, a: "Sieg", b: "Niederlage", g: "ergebnis" }, { lvl: 3, a: "Vorteil", b: "Nachteil", g: "wirkung" },
  { lvl: 3, a: "freiwillig", b: "gezwungen", g: "wille" }, { lvl: 3, a: "sparsam", b: "verschwenderisch", g: "geld" },
];

// ---------------------------------------------------------------- Zeichensetzung
/** Frasi con virgole OBBLIGATORIE (nessuna virgola facoltativa). */
export const KOMMA: { lvl: Lv; s: string }[] = [
  { lvl: 1, s: "Ich kaufe Äpfel, Birnen, Bananen und Kirschen." }, { lvl: 1, s: "Im Garten wachsen Rosen, Tulpen, Nelken und Veilchen." },
  { lvl: 1, s: "Lena packt Heft, Stift, Lineal und Radiergummi ein." }, { lvl: 1, s: "Wir brauchen Mehl, Zucker, Eier und Butter." },
  { lvl: 2, s: "Ich bleibe zu Hause, weil ich krank bin." }, { lvl: 2, s: "Wir gehen spazieren, wenn die Sonne scheint." },
  { lvl: 2, s: "Er sagt, dass er müde ist." }, { lvl: 2, s: "Mia lacht, weil der Film so lustig ist." },
  { lvl: 2, s: "Ich weiß, dass du recht hast." }, { lvl: 2, s: "Der Hund bellt, obwohl niemand da ist." },
  { lvl: 3, s: "Weil es regnet, bleiben wir drinnen." }, { lvl: 3, s: "Wenn du willst, kannst du mitkommen." },
  { lvl: 3, s: "Als ich nach Hause kam, war niemand da." }, { lvl: 3, s: "Obwohl er müde war, ging er zur Schule." },
  { lvl: 3, s: "Der Junge, der neben mir sitzt, heißt Ben." }, { lvl: 3, s: "Das Buch, das ich lese, ist spannend." },
  { lvl: 3, s: "Ich wollte kommen, aber ich hatte keine Zeit." }, { lvl: 3, s: "Er ist klein, aber stark." },
  { lvl: 1, s: "Tim spielt Fußball, Tennis, Handball und Schach." }, { lvl: 1, s: "Der Zoo hat Löwen, Affen, Zebras und Robben." },
  { lvl: 2, s: "Wir bleiben im Haus, weil es stürmt." }, { lvl: 2, s: "Ich hoffe, dass du bald kommst." },
  { lvl: 3, s: "Bevor wir essen, waschen wir die Hände." }, { lvl: 3, s: "Die Frau, die dort wartet, ist meine Tante." },
];

/** Punteggiatura del discorso diretto: giusta + errori tipici. */
export const REDE = [
  { lvl: 1 as Lv, ok: "Max sagt: „Ich komme gleich.“", bad: ["Max sagt, „Ich komme gleich“.", "Max sagt „Ich komme gleich.“", "Max sagt: Ich komme gleich."] },
  { lvl: 1 as Lv, ok: "Lena ruft: „Wartet auf mich!“", bad: ["Lena ruft, „Wartet auf mich!“", "Lena ruft „Wartet auf mich!“", "Lena ruft: Wartet auf mich!"] },
  { lvl: 1 as Lv, ok: "Der Lehrer fragt: „Wer weiß die Antwort?“", bad: ["Der Lehrer fragt, „Wer weiß die Antwort?“", "Der Lehrer fragt „Wer weiß die Antwort?“", "Der Lehrer fragt: Wer weiß die Antwort?"] },
  { lvl: 2 as Lv, ok: "„Ich komme gleich“, sagt Max.", bad: ["„Ich komme gleich.“, sagt Max.", "„Ich komme gleich,“ sagt Max.", "„Ich komme gleich“ sagt Max."] },
  { lvl: 2 as Lv, ok: "„Kommst du mit?“, fragt Lena.", bad: ["„Kommst du mit“, fragt Lena.", "„Kommst du mit?“ fragt Lena.", "„Kommst du mit?“. fragt Lena."] },
  { lvl: 2 as Lv, ok: "„Hilfe!“, ruft Tom.", bad: ["„Hilfe“, ruft Tom.", "„Hilfe!“ ruft Tom.", "„Hilfe!“. ruft Tom."] },
  { lvl: 3 as Lv, ok: "„Heute“, sagt der Lehrer, „schreiben wir einen Test.“", bad: ["„Heute, sagt der Lehrer, schreiben wir einen Test.“", "„Heute“ sagt der Lehrer „schreiben wir einen Test.“", "„Heute“, sagt der Lehrer: „schreiben wir einen Test.“"] },
  { lvl: 3 as Lv, ok: "„Morgen“, verspricht Anna, „bringe ich das Buch mit.“", bad: ["„Morgen, verspricht Anna, bringe ich das Buch mit.“", "„Morgen“ verspricht Anna „bringe ich das Buch mit.“", "„Morgen“, verspricht Anna: „bringe ich das Buch mit.“"] },
  { lvl: 1 as Lv, ok: "Mama ruft: „Das Essen ist fertig!“", bad: ["Mama ruft, „Das Essen ist fertig!“", "Mama ruft „Das Essen ist fertig!“", "Mama ruft: Das Essen ist fertig!"] },
  { lvl: 1 as Lv, ok: "Tom fragt: „Darf ich mitspielen?“", bad: ["Tom fragt, „Darf ich mitspielen?“", "Tom fragt „Darf ich mitspielen?“", "Tom fragt: Darf ich mitspielen?"] },
  { lvl: 1 as Lv, ok: "Mia sagt: „Ich habe Hunger.“", bad: ["Mia sagt, „Ich habe Hunger.“", "Mia sagt „Ich habe Hunger.“", "Mia sagt: Ich habe Hunger."] },
  { lvl: 1 as Lv, ok: "Der Trainer ruft: „Lauft schneller!“", bad: ["Der Trainer ruft, „Lauft schneller!“", "Der Trainer ruft „Lauft schneller!“", "Der Trainer ruft: Lauft schneller!"] },
  { lvl: 2 as Lv, ok: "„Wir sind gleich da“, sagt Papa.", bad: ["„Wir sind gleich da.“, sagt Papa.", "„Wir sind gleich da,“ sagt Papa.", "„Wir sind gleich da“ sagt Papa."] },
  { lvl: 2 as Lv, ok: "„Mein Heft ist voll“, meint Ben.", bad: ["„Mein Heft ist voll.“, meint Ben.", "„Mein Heft ist voll,“ meint Ben.", "„Mein Heft ist voll“ meint Ben."] },
  { lvl: 2 as Lv, ok: "„Heute scheint die Sonne“, freut sich Lea.", bad: ["„Heute scheint die Sonne.“, freut sich Lea.", "„Heute scheint die Sonne,“ freut sich Lea.", "„Heute scheint die Sonne“ freut sich Lea."] },
  { lvl: 2 as Lv, ok: "„Wo ist mein Stift?“, fragt Jonas.", bad: ["„Wo ist mein Stift“, fragt Jonas.", "„Wo ist mein Stift?“ fragt Jonas.", "„Wo ist mein Stift?“. fragt Jonas."] },
  { lvl: 2 as Lv, ok: "„Pass auf!“, warnt Oma.", bad: ["„Pass auf“, warnt Oma.", "„Pass auf!“ warnt Oma.", "„Pass auf!“. warnt Oma."] },
  { lvl: 2 as Lv, ok: "„Wie spät ist es?“, will wissen Anna.", bad: ["„Wie spät ist es“, will wissen Anna.", "„Wie spät ist es?“ will wissen Anna.", "„Wie spät ist es?“. will wissen Anna."] },
];
