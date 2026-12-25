// HSU classe 1 (LehrplanPLUS HSU 1/2): quasi senza testo, grandi immagini, ascolto.
// Temi: animali, corpo e sensi, stagioni e giorni, tempo, sicurezza stradale, cibo sano, famiglia e regole.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { bank, cycle, groupAsk, namePic, oddOne, picName, type Group, type Pic, type Q } from "./engine.ts";

const ANIMALS: Pic[] = [
  ["🐶", "Hund|cane"], ["🐱", "Katze|gatto"], ["🐮", "Kuh|mucca"], ["🐷", "Schwein|maiale"], ["🐑", "Schaf|pecora"],
  ["🐴", "Pferd|cavallo"], ["🐔", "Huhn|gallina"], ["🐸", "Frosch|rana", 2], ["🐟", "Fisch|pesce"], ["🐝", "Biene|ape"],
  ["🦋", "Schmetterling|farfalla", 2], ["🦆", "Ente|anatra"], ["🐭", "Maus|topo"], ["🦔", "Igel|riccio", 2], ["🐿️", "Eichhörnchen|scoiattolo", 3],
  ["🦊", "Fuchs|volpe", 2], ["🐞", "Marienkäfer|coccinella", 2], ["🐰", "Hase|coniglio"],
];
const BODY: Pic[] = [
  ["👁️", "Auge|occhio"], ["👂", "Ohr|orecchio"], ["👃", "Nase|naso"], ["👄", "Mund|bocca"], ["✋", "Hand|mano"],
  ["🦶", "Fuß|piede"], ["🦷", "Zahn|dente", 2], ["👅", "Zunge|lingua", 2], ["🦵", "Bein|gamba", 2], ["💪", "Arm|braccio", 2],
];
const VEHICLES: Pic[] = [
  ["🚗", "Auto|auto"], ["🚲", "Fahrrad|bicicletta"], ["🚌", "Bus|autobus"], ["🚂", "Zug|treno"], ["✈️", "Flugzeug|aereo"],
  ["🚢", "Schiff|nave"], ["🚒", "Feuerwehrauto|camion dei pompieri", 2], ["🚑", "Krankenwagen|ambulanza", 2],
];
const WEATHER: Pic[] = [
  ["☀️", "Sonne|sole"], ["🌧️", "Regen|pioggia"], ["☁️", "Wolken|nuvole"], ["❄️", "Schnee|neve"], ["🌬️", "Wind|vento", 2], ["⛈️", "Gewitter|temporale", 2],
];
const SEASONS: Pic[] = [
  ["🌷🐣", "Frühling|primavera"], ["☀️🍦", "Sommer|estate"], ["🍂🍄", "Herbst|autunno"], ["⛄❄️", "Winter|inverno"],
  ["🌸🌱", "Frühling|primavera"], ["🏖️🍉", "Sommer|estate"], ["🍁🪁", "Herbst|autunno"], ["🎄🧤", "Winter|inverno"],
];
const FEELINGS: Pic[] = [["😀", "fröhlich|felice"], ["😢", "traurig|triste"], ["😠", "wütend|arrabbiato"], ["😨", "ängstlich|spaventato", 2], ["😴", "müde|stanco", 2]];

const HABITATS: Group[] = [
  { name: "Wasser|acqua", ask: "Wer lebt im Wasser?|Chi vive nell'acqua?", hint: "Fische schwimmen im Wasser.|I pesci nuotano nell'acqua.",
    items: [["🐟", "Fisch|pesce"], ["🐳", "Wal|balena"], ["🐬", "Delfin|delfino"], ["🐙", "Krake|polpo", 2], ["🦀", "Krebs|granchio", 2]] },
  { name: "Bauernhof|fattoria", ask: "Wer lebt auf dem Bauernhof?|Chi vive in fattoria?", hint: "Auf dem Bauernhof leben Nutztiere.|In fattoria vivono gli animali da cortile.",
    items: [["🐮", "Kuh|mucca"], ["🐷", "Schwein|maiale"], ["🐔", "Huhn|gallina"], ["🐑", "Schaf|pecora"], ["🐴", "Pferd|cavallo"]] },
  { name: "Wald|bosco", ask: "Wer lebt im Wald?|Chi vive nel bosco?", hint: "Im Wald wohnen wilde Tiere.|Nel bosco vivono gli animali selvatici.",
    items: [["🦌", "Reh|capriolo"], ["🦊", "Fuchs|volpe"], ["🦔", "Igel|riccio"], ["🐿️", "Eichhörnchen|scoiattolo", 2], ["🦉", "Eule|gufo"], ["🐗", "Wildschwein|cinghiale", 2]] },
  { name: "Afrika|Africa", ask: "Wer lebt in Afrika?|Chi vive in Africa?", hint: "In Afrika ist es warm.|In Africa fa caldo.",
    items: [["🦁", "Löwe|leone"], ["🦒", "Giraffe|giraffa"], ["🐘", "Elefant|elefante"], ["🦓", "Zebra|zebra"], ["🦏", "Nashorn|rinoceronte", 2]] },
];
const THINGS: Group[] = [
  { name: "Obst|frutta", sup: "Essen", ask: "", hint: "", items: [["🍎", "Apfel|mela"], ["🍌", "Banane|banana"], ["🍓", "Erdbeere|fragola"], ["🍇", "Trauben|uva"], ["🍐", "Birne|pera"]] },
  { name: "Gemüse|verdura", sup: "Essen", ask: "", hint: "", items: [["🥕", "Karotte|carota"], ["🥦", "Brokkoli|broccoli"], ["🥔", "Kartoffel|patata"], ["🧅", "Zwiebel|cipolla"]] },
  { name: "Fahrzeuge|veicoli", ask: "", hint: "", items: [["🚗", "Auto|auto"], ["🚲", "Fahrrad|bicicletta"], ["🚌", "Bus|autobus"], ["🚂", "Zug|treno"]] },
  { name: "Kleidung|vestiti", ask: "", hint: "", items: [["👕", "T-Shirt|maglietta"], ["👖", "Hose|pantaloni"], ["🧦", "Socken|calzini"], ["🧢", "Mütze|berretto"]] },
  { name: "Tiere|animali", ask: "", hint: "", items: [["🐶", "Hund|cane"], ["🐱", "Katze|gatto"], ["🐑", "Schaf|pecora"], ["🐟", "Fisch|pesce"]] },
];
const FOOD: Group[] = [
  { name: "gesund|sano", ask: "Was ist gesund?|Cosa fa bene?", hint: "Obst und Gemüse sind gesund.|Frutta e verdura fanno bene.",
    items: [["🍎", "Apfel|mela"], ["🥕", "Karotte|carota"], ["🥦", "Brokkoli|broccoli"], ["🍌", "Banane|banana"], ["💧", "Wasser|acqua"]] },
  { name: "Süßigkeit|dolce", ask: "Was ist eine Süßigkeit?|Qual è un dolce?", hint: "Süßes nur ab und zu.|I dolci solo ogni tanto.",
    items: [["🍬", "Bonbon|caramella"], ["🍭", "Lolli|lecca-lecca"], ["🍫", "Schokolade|cioccolato"], ["🍩", "Donut|ciambella"]] },
];

const SAFETY: Q[] = [
  [1, "🔴", "Die Ampel ist rot. Was tust du?|Il semaforo è rosso. Cosa fai?", "Stehen bleiben|Mi fermo", ["Gehen|Vado", "Rennen|Corro"], "Rot heißt: Stopp!|Rosso vuol dire: stop!"],
  [1, "🟢", "Die Ampel ist grün. Was tust du?|Il semaforo è verde. Cosa fai?", "Gehen, aber schauen|Vado, ma guardo", ["Stehen bleiben|Resto fermo", "Umdrehen|Mi giro"], "Bei Grün darfst du gehen. Schau trotzdem!|Con il verde puoi andare. Guarda comunque!"],
  [1, "🚸", "Wo gehst du über die Straße?|Dove attraversi la strada?", "Am Zebrastreifen|Sulle strisce", ["Hinter dem Auto|Dietro l'auto", "Zwischen Autos|Tra le auto"], "Am Zebrastreifen sehen dich die Autos.|Alle strisce le auto ti vedono."],
  [1, "👀", "Was machst du vor der Straße?|Cosa fai prima della strada?", "Links und rechts schauen|Guardo a sinistra e a destra", ["Die Augen zumachen|Chiudo gli occhi", "Laufen|Corro"], "Erst schauen, dann gehen.|Prima guarda, poi vai."],
  [1, "🚲", "Was trägst du beim Radfahren?|Cosa metti in bicicletta?", "Einen Helm|Il casco", ["Eine Mütze|Un berretto", "Eine Brille|Un paio di occhiali"], "Der Helm schützt deinen Kopf.|Il casco protegge la testa."],
  [1, "🚗", "Du fährst im Auto. Was machst du zuerst?|Sei in auto. Cosa fai per prima cosa?", "Anschnallen|Allaccio la cintura", ["Aufstehen|Mi alzo", "Fenster öffnen|Apro il finestrino"], "Der Gurt schützt dich.|La cintura ti protegge."],
  [2, "🟡", "Die Ampel ist gelb. Du stehst am Rand. Was tust du?|Il semaforo è giallo. Sei sul bordo. Cosa fai?", "Warten|Aspetto", ["Losrennen|Parto di corsa", "Rückwärts gehen|Vado indietro"], "Gelb: gleich wird es Rot.|Giallo: tra poco sarà rosso."],
  [2, "⚽", "Dein Ball rollt auf die Straße. Was tust du?|La palla rotola in strada. Cosa fai?", "Nicht hinterherlaufen|Non la inseguo", ["Hinterherlaufen|La inseguo", "Schreien und rennen|Urlo e corro"], "Erst einen Erwachsenen fragen.|Prima chiedi a un adulto."],
];
const HYGIENE: Q[] = [
  [1, "🧼", "Wann wäschst du die Hände?|Quando ti lavi le mani?", "Vor dem Essen|Prima di mangiare", ["Nie|Mai", "Nur im Winter|Solo d'inverno"], "Saubere Hände, gesund bleiben.|Mani pulite, resti sano."],
  [1, "🪥", "Womit putzt du die Zähne?|Con cosa ti lavi i denti?", "Zahnbürste|Spazzolino", ["Kamm|Pettine", "Löffel|Cucchiaio"], "Die Zahnbürste putzt die Zähne.|Lo spazzolino pulisce i denti."],
  [1, "🪥", "Wann putzt du die Zähne?|Quando ti lavi i denti?", "Morgens und abends|Mattina e sera", ["Nur samstags|Solo di sabato", "Nie|Mai"], "Zweimal am Tag.|Due volte al giorno."],
  [1, "😴", "Wann schläfst du?|Quando dormi?", "Nachts|Di notte", ["Mittags im Bad|A mezzogiorno in bagno", "Beim Essen|Mentre mangi"], "In der Nacht ruht der Körper.|Di notte il corpo riposa."],
  [2, "💧", "Was trinkst du am besten?|Cosa è meglio bere?", "Wasser|Acqua", ["Limonade|Limonata", "Cola|Cola"], "Wasser ist am gesündesten.|L'acqua è la scelta migliore."],
  [2, "🛁", "Was machst du nach dem Toilettengang?|Cosa fai dopo il bagno?", "Hände waschen|Mi lavo le mani", ["Nichts|Niente", "Spielen|Gioco"], "Immer die Hände waschen.|Lavati sempre le mani."],
];
const SENSES: Q[] = [
  [1, "", "Womit hörst du?|Con cosa senti?", "👂 Ohren|👂 Orecchie", ["👁️ Augen|👁️ Occhi", "👃 Nase|👃 Naso", "✋ Hände|✋ Mani"], "Mit den Ohren hören wir.|Con le orecchie sentiamo."],
  [1, "", "Womit siehst du?|Con cosa vedi?", "👁️ Augen|👁️ Occhi", ["👂 Ohren|👂 Orecchie", "👃 Nase|👃 Naso", "👅 Zunge|👅 Lingua"], "Mit den Augen sehen wir.|Con gli occhi vediamo."],
  [1, "", "Womit riechst du?|Con cosa senti gli odori?", "👃 Nase|👃 Naso", ["👁️ Augen|👁️ Occhi", "👂 Ohren|👂 Orecchie", "🦶 Füße|🦶 Piedi"], "Mit der Nase riechen wir.|Con il naso sentiamo gli odori."],
  [1, "", "Womit schmeckst du?|Con cosa senti i sapori?", "👅 Zunge|👅 Lingua", ["👂 Ohren|👂 Orecchie", "👁️ Augen|👁️ Occhi", "👃 Nase|👃 Naso"], "Mit der Zunge schmecken wir.|Con la lingua sentiamo i sapori."],
  [1, "🎵", "Du hörst Musik. Was brauchst du?|Ascolti la musica. Cosa ti serve?", "👂 Ohren|👂 Orecchie", ["👁️ Augen|👁️ Occhi", "👃 Nase|👃 Naso", "👅 Zunge|👅 Lingua"], "Musik hören wir.|La musica si sente."],
  [1, "🌈", "Du siehst einen Regenbogen. Womit?|Vedi un arcobaleno. Con cosa?", "👁️ Augen|👁️ Occhi", ["👂 Ohren|👂 Orecchie", "👅 Zunge|👅 Lingua", "✋ Hände|✋ Mani"], "Farben sehen wir.|I colori si vedono."],
  [1, "🌹", "Die Blume duftet. Womit merkst du das?|Il fiore profuma. Con cosa te ne accorgi?", "👃 Nase|👃 Naso", ["👁️ Augen|👁️ Occhi", "👂 Ohren|👂 Orecchie", "🦶 Füße|🦶 Piedi"], "Düfte riechen wir.|I profumi si sentono col naso."],
  [1, "🍋", "Die Zitrone ist sauer. Womit merkst du das?|Il limone è aspro. Con cosa te ne accorgi?", "👅 Zunge|👅 Lingua", ["👂 Ohren|👂 Orecchie", "👁️ Augen|👁️ Occhi", "✋ Hände|✋ Mani"], "Sauer schmecken wir.|L'aspro si sente con la lingua."],
  [1, "🧊", "Das Eis ist kalt. Womit fühlst du das?|Il ghiaccio è freddo. Con cosa lo senti?", "✋ Haut und Hände|✋ Pelle e mani", ["👂 Ohren|👂 Orecchie", "👁️ Augen|👁️ Occhi", "👃 Nase|👃 Naso"], "Kalt und warm fühlt die Haut.|Caldo e freddo li sente la pelle."],
  [2, "", "Womit fühlst du?|Con cosa senti il tatto?", "✋ Haut und Hände|✋ Pelle e mani", ["👂 Ohren|👂 Orecchie", "👁️ Augen|👁️ Occhi", "👃 Nase|👃 Naso"], "Mit der Haut fühlen wir.|Con la pelle sentiamo il tatto."],
];
const FAMILY: Q[] = [
  [1, "👵", "Wer ist Mamas Mama?|Chi è la mamma della mamma?", "Oma|Nonna", ["Tante|Zia", "Schwester|Sorella"], "Mamas Mama ist deine Oma.|La mamma della mamma è la nonna."],
  [1, "👴", "Wer ist Papas Papa?|Chi è il papà del papà?", "Opa|Nonno", ["Onkel|Zio", "Bruder|Fratello"], "Papas Papa ist dein Opa.|Il papà del papà è il nonno."],
  [1, "👨‍👩‍👧", "Mama und Papa sind meine …|Mamma e papà sono i miei …", "Eltern|Genitori", ["Lehrer|Maestri", "Nachbarn|Vicini"], "Mama und Papa sind die Eltern.|Mamma e papà sono i genitori."],
  [1, "😢", "Ein Kind weint. Was tust du?|Un bambino piange. Cosa fai?", "Trösten|Lo consolo", ["Auslachen|Lo prendo in giro", "Weglaufen|Scappo"], "Wir helfen einander.|Ci aiutiamo a vicenda."],
  [1, "🤝", "Du willst mitspielen. Was sagst du?|Vuoi giocare. Cosa dici?", "Darf ich mitspielen?|Posso giocare?", ["Gib das her!|Dammelo!", "Geh weg!|Vai via!"], "Freundlich fragen.|Chiedi con gentilezza."],
  [2, "🏫", "In der Schule hören wir zu. Wann sprichst du?|A scuola ascoltiamo. Quando parli?", "Wenn ich dran bin|Quando tocca a me", ["Immer durcheinander|Tutti insieme", "Nie|Mai"], "Wir melden uns und warten.|Alziamo la mano e aspettiamo."],
  [2, "🙏", "Du bekommst ein Geschenk. Was sagst du?|Ricevi un regalo. Cosa dici?", "Danke!|Grazie!", ["Nichts|Niente", "Das mag ich nicht!|Non mi piace!"], "Danke sagen ist höflich.|Dire grazie è educato."],
];
const DAYPARTS: Q[] = [
  [1, "🌅", "Die Sonne geht auf. Wann ist das?|Il sole sorge. Quando è?", "Morgen|Mattina", ["Abend|Sera", "Nacht|Notte"], "Am Morgen wird es hell.|La mattina si fa chiaro."],
  [1, "🌞", "Die Sonne steht hoch. Wann ist das?|Il sole è alto. Quando è?", "Mittag|Mezzogiorno", ["Nacht|Notte", "Morgen|Mattina"], "Mittags ist die Sonne am höchsten.|A mezzogiorno il sole è più alto."],
  [1, "🌇", "Die Sonne geht unter. Wann ist das?|Il sole tramonta. Quando è?", "Abend|Sera", ["Morgen|Mattina", "Mittag|Mezzogiorno"], "Am Abend wird es dunkel.|La sera si fa buio."],
  [1, "🌙", "Der Mond scheint. Wann ist das?|La luna splende. Quando è?", "Nacht|Notte", ["Mittag|Mezzogiorno", "Morgen|Mattina"], "Nachts schlafen wir.|Di notte dormiamo."],
  [2, "🍞", "Wann frühstückst du?|Quando fai colazione?", "Morgens|La mattina", ["Abends|La sera", "Nachts|Di notte"], "Das Frühstück ist am Morgen.|La colazione è la mattina."],
];

export const HSU1_DEFS: ExerciseDef<ExerciseLevel>[] = [
  picName("hsu1_animal", "hsu-natur", "Tiere erkennen|Riconoscere gli animali", "Welches Tier ist das?|Che animale è?", ANIMALS, "Schau genau hin.|Guarda bene."),
  namePic("hsu1_animal_find", "hsu-natur", "Tier finden|Trovare l'animale", ANIMALS, "Suche das richtige Bild.|Cerca l'immagine giusta."),
  groupAsk("hsu1_habitat", "hsu-natur", "Wo Tiere leben|Dove vivono gli animali", HABITATS),
  picName("hsu1_body", "hsu-koerper", "Körperteile|Parti del corpo", "Was ist das?|Cos'è?", BODY, "Zeig es an dir selbst.|Indicalo su di te."),
  bank("hsu1_senses", "hsu-koerper", "Die Sinne|I sensi", SENSES),
  picName("hsu1_feeling", "hsu-koerper", "Gefühle|Emozioni", "Wie fühlt sich das Kind?|Come si sente il bambino?", FEELINGS, "Schau auf das Gesicht.|Guarda la faccia."),
  groupAsk("hsu1_food", "hsu-koerper", "Gesund essen|Mangiare sano", FOOD),
  bank("hsu1_hygiene", "hsu-koerper", "Sauber und gesund|Pulito e sano", HYGIENE),
  picName("hsu1_weather", "hsu-natur", "Wetter|Tempo atmosferico", "Wie ist das Wetter?|Che tempo fa?", WEATHER, "Schau aus dem Fenster.|Guarda fuori dalla finestra."),
  picName("hsu1_season", "hsu-zeit", "Jahreszeiten|Stagioni", "Welche Jahreszeit ist das?|Che stagione è?", SEASONS, "Es gibt vier Jahreszeiten.|Ci sono quattro stagioni."),
  cycle("hsu1_season_order", "hsu-zeit", "Reihenfolge der Jahreszeiten|Ordine delle stagioni", ["Frühling|primavera", "Sommer|estate", "Herbst|autunno", "Winter|inverno"], true, "Frühling, Sommer, Herbst, Winter, dann wieder Frühling.|Primavera, estate, autunno, inverno, poi di nuovo primavera."),
  cycle("hsu1_weekday", "hsu-zeit", "Wochentage|Giorni della settimana", ["Montag|lunedì", "Dienstag|martedì", "Mittwoch|mercoledì", "Donnerstag|giovedì", "Freitag|venerdì", "Samstag|sabato", "Sonntag|domenica"], true, "Die Woche hat sieben Tage.|La settimana ha sette giorni."),
  bank("hsu1_dayparts", "hsu-zeit", "Tageszeiten|Parti del giorno", DAYPARTS),
  picName("hsu1_vehicle", "hsu-raum", "Fahrzeuge|Veicoli", "Was ist das?|Cos'è?", VEHICLES, "Schau genau hin.|Guarda bene."),
  bank("hsu1_traffic", "hsu-raum", "Sicher im Verkehr|Sicuri nel traffico", SAFETY),
  oddOne("hsu1_odd", "hsu-natur", "Was passt nicht?|Cosa non c'entra?", THINGS),
  bank("hsu1_together", "hsu-gesellschaft", "Zusammen leben|Vivere insieme", FAMILY),
];
