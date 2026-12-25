// HSU classe 1 (LehrplanPLUS HSU 1/2): quasi senza testo, grandi immagini, ascolto.
// Temi: animali, corpo e sensi, stagioni e giorni, tempo, sicurezza stradale, cibo sano, famiglia e regole.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { bank, cycle, groupAsk, namePic, oddOne, picName, type Group, type Pic, type Q } from "./engine.ts";

const ANIMALS: Pic[] = [
  ["🐶", "Hund|cane"], ["🐱", "Katze|gatto"], ["🐮", "Kuh|mucca"], ["🐷", "Schwein|maiale"], ["🐑", "Schaf|pecora"],
  ["🐴", "Pferd|cavallo"], ["🐔", "Huhn|gallina"], ["🐸", "Frosch|rana", 2], ["🐟", "Fisch|pesce"], ["🐝", "Biene|ape"],
  ["🦋", "Schmetterling|farfalla", 2], ["🦆", "Ente|anatra"], ["🐭", "Maus|topo"], ["🦔", "Igel|riccio", 2], ["🐿️", "Eichhörnchen|scoiattolo", 3],
  ["🦊", "Fuchs|volpe", 2], ["🐞", "Marienkäfer|coccinella", 2], ["🐰", "Hase|coniglio"],
  ["🦁", "Löwe|leone"], ["🐘", "Elefant|elefante"], ["🦒", "Giraffe|giraffa"], ["🐻", "Bär|orso"], ["🐵", "Affe|scimmia"], ["🐢", "Schildkröte|tartaruga"], ["🐌", "Schnecke|lumaca"], ["🐜", "Ameise|formica", 2], ["🕷️", "Spinne|ragno", 2], ["🦉", "Eule|gufo", 2], ["🐺", "Wolf|lupo", 2], ["🐊", "Krokodil|coccodrillo"], ["🦓", "Zebra|zebra", 2], ["🐳", "Wal|balena"],
];
const BODY: Pic[] = [
  ["👁️", "Auge|occhio"], ["👂", "Ohr|orecchio"], ["👃", "Nase|naso"], ["👄", "Mund|bocca"], ["✋", "Hand|mano"],
  ["🦶", "Fuß|piede"], ["🦷", "Zahn|dente", 2], ["👅", "Zunge|lingua", 2], ["🦵", "Bein|gamba", 2], ["💪", "Arm|braccio", 2],
  ["👣", "Zehen|dita dei piedi", 2], ["👍", "Daumen|pollice"], ["☝️", "Zeigefinger|indice", 2], ["🧠", "Gehirn|cervello", 2], ["🫀", "Herz|cuore", 2], ["🦴", "Knochen|osso", 2], ["💇", "Haare|capelli"], ["👶", "Bauchnabel|ombelico", 2], ["👊", "Faust|pugno"], ["🙂", "Gesicht|viso"],
];
const VEHICLES: Pic[] = [
  ["🚗", "Auto|auto"], ["🚲", "Fahrrad|bicicletta"], ["🚌", "Bus|autobus"], ["🚂", "Zug|treno"], ["✈️", "Flugzeug|aereo"],
  ["🚢", "Schiff|nave"], ["🚒", "Feuerwehrauto|camion dei pompieri", 2], ["🚑", "Krankenwagen|ambulanza", 2],
  ["🚕", "Taxi|taxi"], ["🏍️", "Motorrad|moto"], ["🚜", "Traktor|trattore"], ["🚁", "Hubschrauber|elicottero", 2], ["🚚", "Lastwagen|camion"], ["🚓", "Polizeiauto|auto della polizia"], ["🚊", "Straßenbahn|tram", 2], ["🚀", "Rakete|razzo"], ["🛴", "Roller|monopattino"], ["⛵", "Segelboot|barca a vela", 2], ["🚇", "U-Bahn|metropolitana", 2], ["🚐", "Kleinbus|pulmino", 2],
];
const WEATHER: Pic[] = [
  ["☀️", "Sonne|sole"], ["🌧️", "Regen|pioggia"], ["☁️", "Wolken|nuvole"], ["❄️", "Schnee|neve"], ["🌬️", "Wind|vento", 2], ["⛈️", "Gewitter|temporale", 2],
  ["🌤️", "Sonne und Wolken|sole e nuvole"], ["🌈", "Regenbogen|arcobaleno"], ["⚡", "Blitz|fulmine"], ["🌫️", "Nebel|nebbia", 2], ["🌪️", "Wirbelsturm|tornado", 2], ["🌂", "Regenschirm-Wetter|tempo da ombrello", 2], ["🥵", "Hitze|caldo"], ["🥶", "Kälte|freddo"], ["🌡️", "Temperatur|temperatura", 2], ["💧", "Tropfen|gocce"], ["☃️", "Schneemann-Wetter|tempo da pupazzo di neve"], ["🌙", "klare Nacht|notte serena", 2], ["🧊", "Eis und Frost|ghiaccio e gelo", 2], ["🌅", "Morgensonne|sole del mattino", 2],
];
const SEASONS: Pic[] = [
  ["🌷🐣", "Frühling|primavera"], ["☀️🍦", "Sommer|estate"], ["🍂🍄", "Herbst|autunno"], ["⛄❄️", "Winter|inverno"],
  ["🌸🌱", "Frühling|primavera"], ["🏖️🍉", "Sommer|estate"], ["🍁🪁", "Herbst|autunno"], ["🎄🧤", "Winter|inverno"],
  ["🌼🦋", "Frühling|primavera"], ["🌞🏊", "Sommer|estate"], ["🌰🍎", "Herbst|autunno"], ["🛷🧣", "Winter|inverno"], ["🐝🌷", "Frühling|primavera"], ["🕶️🌻", "Sommer|estate"], ["🎃🍂", "Herbst|autunno"], ["❄️☕", "Winter|inverno"], ["🐇🥚", "Frühling|primavera"], ["🍦⛱️", "Sommer|estate"], ["☔🍄", "Herbst|autunno"], ["🎿⛄", "Winter|inverno"],
];
const FEELINGS: Pic[] = [["😀", "fröhlich|felice"], ["😢", "traurig|triste"], ["😠", "wütend|arrabbiato"], ["😨", "ängstlich|spaventato", 2], ["😴", "müde|stanco", 2],
  ["😮", "überrascht|sorpreso"], ["🤒", "krank|malato"], ["😂", "lustig|divertito"], ["😌", "ruhig|tranquillo", 2], ["😳", "verlegen|imbarazzato", 2], ["🤔", "nachdenklich|pensieroso", 2], ["🥰", "verliebt|innamorato"], ["😋", "hungrig|affamato", 2], ["🤢", "angeekelt|disgustato", 2], ["😎", "cool|disinvolto"], ["🥱", "gelangweilt|annoiato", 2], ["😤", "stolz|fiero", 2], ["😟", "besorgt|preoccupato", 2], ["🤩", "begeistert|entusiasta", 2], ["😊", "zufrieden|contento"],
];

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
    items: [["🍎", "Apfel|mela"], ["🥕", "Karotte|carota"], ["🥦", "Brokkoli|broccoli"], ["🍌", "Banane|banana"], ["💧", "Wasser|acqua"], ["🍐", "Birne|pera"], ["🍓", "Erdbeere|fragola"], ["🥒", "Gurke|cetriolo"], ["🍅", "Tomate|pomodoro"], ["🥛", "Milch|latte"], ["🍞", "Brot|pane"], ["🍊", "Orange|arancia"], ["🥬", "Salat|insalata"]] },
  { name: "Süßigkeit|dolce", ask: "Was ist eine Süßigkeit?|Qual è un dolce?", hint: "Süßes nur ab und zu.|I dolci solo ogni tanto.",
    items: [["🍬", "Bonbon|caramella"], ["🍭", "Lolli|lecca-lecca"], ["🍫", "Schokolade|cioccolato"], ["🍩", "Donut|ciambella"], ["🍰", "Kuchen|torta"], ["🧁", "Muffin|muffin"], ["🍪", "Keks|biscotto"], ["🍮", "Pudding|budino"], ["🍨", "Eisbecher|coppa di gelato"]] },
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
  [1, "🌃", "Es ist dunkel. Was macht dich sichtbar?|È buio. Cosa ti rende visibile?", "Helle Kleidung und Reflektoren|Vestiti chiari e catarifrangenti", ["Schwarze Kleidung|Vestiti neri", "Eine Sonnenbrille|Gli occhiali da sole"], "Autos müssen dich sehen.|Le auto devono vederti."],
  [1, "🚌", "Du wartest auf den Bus. Wo stehst du?|Aspetti l'autobus. Dove stai?", "Weg vom Bordstein|Lontano dal bordo", ["Auf der Straße|In mezzo alla strada", "Ganz an der Kante|Proprio sul bordo"], "Abstand zur Fahrbahn halten.|Stai lontano dalla carreggiata."],
  [1, "🚶", "Wo gehen Fußgänger?|Dove camminano i pedoni?", "Auf dem Gehweg|Sul marciapiede", ["Auf der Straße|In mezzo alla strada", "Auf den Schienen|Sui binari"], "Der Gehweg ist für dich.|Il marciapiede è per te."],
  [1, "🚗", "Ein Auto kommt. Was tust du?|Arriva un'auto. Cosa fai?", "Warten, bis es vorbei ist|Aspetto che passi", ["Schnell davor rennen|Corro davanti", "Die Augen zumachen|Chiudo gli occhi"], "Erst wenn frei ist, gehen.|Vai solo quando è libero."],
  [1, "🚇", "Die Tür der U-Bahn piept. Was tust du?|La porta della metro suona. Cosa fai?", "Nicht mehr einsteigen|Non salgo più", ["Noch schnell reinspringen|Salto dentro di corsa", "Die Tür festhalten|Tengo la porta"], "Die nächste Bahn kommt bald.|Il prossimo treno arriva presto."],
  [1, "🔥", "Du siehst Feuer. Was tust du?|Vedi un fuoco. Cosa fai?", "Weggehen und Erwachsene holen|Mi allontano e chiamo un adulto", ["Anfassen|Lo tocco", "Verstecken|Mi nascondo"], "Feuer ist gefährlich.|Il fuoco è pericoloso."],
  [1, "📞", "Welche Nummer hat die Feuerwehr?|Che numero hanno i pompieri?", "112|112", ["123|123", "999|999"], "112 hilft in Europa.|Il 112 funziona in Europa."],
  [1, "🧑", "Ein Fremder will, dass du mitgehst. Was tust du?|Uno sconosciuto vuole che tu vada con lui. Cosa fai?", "Nein sagen und Hilfe holen|Dico no e chiedo aiuto", ["Mitgehen|Vado con lui", "Ins Auto steigen|Salgo in auto"], "Geh nie mit Fremden mit.|Non andare mai con gli sconosciuti."],
  [1, "🛴", "Du fährst Roller. Was trägst du?|Vai in monopattino. Cosa indossi?", "Einen Helm|Il casco", ["Hausschuhe|Le pantofole", "Eine Krone|Una corona"], "Der Kopf braucht Schutz.|La testa va protetta."],
  [1, "⚽", "Wo spielst du Ball?|Dove giochi a palla?", "Auf dem Spielplatz|Al parco giochi", ["Auf der Straße|In strada", "Auf dem Parkplatz|Nel parcheggio"], "Spielen, wo keine Autos fahren.|Si gioca dove non passano auto."],
  [2, "🚦", "Die Ampel ist aus. Was tust du?|Il semaforo è spento. Cosa fai?", "Gut nach links und rechts schauen|Guardo bene a sinistra e a destra", ["Einfach losrennen|Parto di corsa", "Mitten stehen bleiben|Mi fermo in mezzo"], "Ohne Ampel besonders aufpassen.|Senza semaforo fai più attenzione."],
];
const HYGIENE: Q[] = [
  [1, "🧼", "Wann wäschst du die Hände?|Quando ti lavi le mani?", "Vor dem Essen|Prima di mangiare", ["Nie|Mai", "Nur im Winter|Solo d'inverno"], "Saubere Hände, gesund bleiben.|Mani pulite, resti sano."],
  [1, "🪥", "Womit putzt du die Zähne?|Con cosa ti lavi i denti?", "Zahnbürste|Spazzolino", ["Kamm|Pettine", "Löffel|Cucchiaio"], "Die Zahnbürste putzt die Zähne.|Lo spazzolino pulisce i denti."],
  [1, "🪥", "Wann putzt du die Zähne?|Quando ti lavi i denti?", "Morgens und abends|Mattina e sera", ["Nur samstags|Solo di sabato", "Nie|Mai"], "Zweimal am Tag.|Due volte al giorno."],
  [1, "😴", "Wann schläfst du?|Quando dormi?", "Nachts|Di notte", ["Mittags im Bad|A mezzogiorno in bagno", "Beim Essen|Mentre mangi"], "In der Nacht ruht der Körper.|Di notte il corpo riposa."],
  [2, "💧", "Was trinkst du am besten?|Cosa è meglio bere?", "Wasser|Acqua", ["Limonade|Limonata", "Cola|Cola"], "Wasser ist am gesündesten.|L'acqua è la scelta migliore."],
  [2, "🛁", "Was machst du nach dem Toilettengang?|Cosa fai dopo il bagno?", "Hände waschen|Mi lavo le mani", ["Nichts|Niente", "Spielen|Gioco"], "Immer die Hände waschen.|Lavati sempre le mani."],
  [1, "🤧", "Du musst niesen. Was machst du?|Devi starnutire. Cosa fai?", "In die Armbeuge niesen|Starnutisco nel gomito", ["Andere anniesen|Starnutisco sugli altri", "In die Hand niesen|Nella mano"], "So fliegen keine Keime herum.|Così i germi non volano in giro."],
  [1, "🤒", "Du hast Fieber. Was tust du?|Hai la febbre. Cosa fai?", "Ausruhen und viel trinken|Riposo e bevo molto", ["Draußen rennen|Corro fuori", "Eis im Schnee essen|Mangio un gelato nella neve"], "Der Körper braucht Ruhe.|Il corpo ha bisogno di riposo."],
  [1, "☀️", "Die Sonne ist heiß. Was nimmst du?|Il sole scotta. Cosa metti?", "Sonnencreme und Hut|Crema solare e cappello", ["Einen Schal|Una sciarpa", "Handschuhe|I guanti"], "Die Haut braucht Schutz.|La pelle va protetta."],
  [1, "🥶", "Es ist kalt. Was ziehst du an?|Fa freddo. Cosa ti metti?", "Jacke und Mütze|Giacca e berretto", ["Badehose|Il costume", "Sandalen|I sandali"], "Warm anziehen.|Copriti bene."],
  [1, "🦷", "Wer schaut deine Zähne an?|Chi controlla i tuoi denti?", "Der Zahnarzt|Il dentista", ["Der Bäcker|Il panettiere", "Der Busfahrer|L'autista"], "Zum Zahnarzt geht man regelmäßig.|Dal dentista si va regolarmente."],
  [1, "🍎", "Der Apfel ist vom Markt. Was machst du zuerst?|La mela viene dal mercato. Cosa fai prima?", "Waschen|La lavo", ["Auf den Boden legen|La metto per terra", "Anmalen|La coloro"], "Obst vor dem Essen waschen.|La frutta si lava prima di mangiarla."],
  [1, "🛏️", "Du bist sehr müde. Was hilft?|Sei molto stanco. Cosa aiuta?", "Schlafen|Dormire", ["Fernsehen|Guardare la tv", "Laut schreien|Urlare forte"], "Schlaf gibt neue Kraft.|Il sonno ridà energia."],
  [1, "🩹", "Du hast eine kleine Wunde. Was tust du?|Hai una piccola ferita. Cosa fai?", "Sauber machen und Pflaster|La pulisco e metto il cerotto", ["Erde drauf tun|Ci metto la terra", "Daran kratzen|La gratto"], "Saubere Wunden heilen gut.|Le ferite pulite guariscono bene."],
  [1, "🧻", "Die Nase läuft. Was nimmst du?|Il naso cola. Cosa prendi?", "Ein Taschentuch|Un fazzoletto", ["Den Ärmel|La manica", "Die Tischdecke|La tovaglia"], "Taschentuch benutzen und wegwerfen.|Usa il fazzoletto e buttalo."],
  [2, "🤸", "Was tut deinem Körper gut?|Cosa fa bene al tuo corpo?", "Bewegung an der frischen Luft|Muoversi all'aria aperta", ["Den ganzen Tag sitzen|Stare seduto tutto il giorno", "Nur Süßes essen|Mangiare solo dolci"], "Bewegung hält fit.|Muoversi tiene in forma."],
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
  [1, "🐦", "Ein Vogel zwitschert. Womit merkst du das?|Un uccellino cinguetta. Con cosa te ne accorgi?", "👂 Ohren|👂 Orecchie", ["👁️ Augen|👁️ Occhi", "👃 Nase|👃 Naso", "👅 Zunge|👅 Lingua"], "Zwitschern hören wir.|Il cinguettio si sente."],
  [1, "🔔", "Die Glocke läutet. Was brauchst du?|La campana suona. Cosa ti serve?", "👂 Ohren|👂 Orecchie", ["👁️ Augen|👁️ Occhi", "👃 Nase|👃 Naso", "✋ Hände|✋ Mani"], "Töne hören wir.|I suoni si sentono."],
  [1, "📖", "Du schaust ein Buch an. Womit?|Guardi un libro. Con cosa?", "👁️ Augen|👁️ Occhi", ["👂 Ohren|👂 Orecchie", "👅 Zunge|👅 Lingua", "👃 Nase|👃 Naso"], "Bilder sehen wir.|Le figure si vedono."],
  [1, "⭐", "Am Himmel leuchtet ein Stern. Womit merkst du das?|In cielo brilla una stella. Con cosa te ne accorgi?", "👁️ Augen|👁️ Occhi", ["👂 Ohren|👂 Orecchie", "👃 Nase|👃 Naso", "👅 Zunge|👅 Lingua"], "Licht sehen wir.|La luce si vede."],
  [1, "🍪", "Kekse aus dem Ofen duften. Womit merkst du das?|I biscotti appena sfornati profumano. Con cosa?", "👃 Nase|👃 Naso", ["👁️ Augen|👁️ Occhi", "👂 Ohren|👂 Orecchie", "🦶 Füße|🦶 Piedi"], "Düfte riechen wir.|I profumi si sentono col naso."],
  [1, "💨", "Es riecht nach Rauch. Womit merkst du das?|C'è odore di fumo. Con cosa te ne accorgi?", "👃 Nase|👃 Naso", ["👂 Ohren|👂 Orecchie", "👅 Zunge|👅 Lingua", "✋ Hände|✋ Mani"], "Gerüche riechen wir.|Gli odori si sentono col naso."],
  [1, "🍯", "Der Honig ist süß. Womit merkst du das?|Il miele è dolce. Con cosa te ne accorgi?", "👅 Zunge|👅 Lingua", ["👂 Ohren|👂 Orecchie", "👁️ Augen|👁️ Occhi", "🦶 Füße|🦶 Piedi"], "Süß schmecken wir.|Il dolce si sente con la lingua."],
  [1, "🥨", "Die Brezel ist salzig. Womit merkst du das?|Il pretzel è salato. Con cosa te ne accorgi?", "👅 Zunge|👅 Lingua", ["👂 Ohren|👂 Orecchie", "👁️ Augen|👁️ Occhi", "👃 Nase|👃 Naso"], "Salzig schmecken wir.|Il salato si sente con la lingua."],
  [1, "🧸", "Der Teddy ist weich. Womit fühlst du das?|L'orsetto è morbido. Con cosa lo senti?", "✋ Haut und Hände|✋ Pelle e mani", ["👂 Ohren|👂 Orecchie", "👁️ Augen|👁️ Occhi", "👃 Nase|👃 Naso"], "Weich fühlt die Haut.|Il morbido si sente con la pelle."],
  [1, "🌵", "Der Kaktus sticht. Womit fühlst du das?|Il cactus punge. Con cosa lo senti?", "✋ Haut und Hände|✋ Pelle e mani", ["👂 Ohren|👂 Orecchie", "👅 Zunge|👅 Lingua", "👃 Nase|👃 Naso"], "Spitz fühlt die Haut.|Le spine si sentono con la pelle."],
];
const FAMILY: Q[] = [
  [1, "👵", "Wer ist Mamas Mama?|Chi è la mamma della mamma?", "Oma|Nonna", ["Tante|Zia", "Schwester|Sorella"], "Mamas Mama ist deine Oma.|La mamma della mamma è la nonna."],
  [1, "👴", "Wer ist Papas Papa?|Chi è il papà del papà?", "Opa|Nonno", ["Onkel|Zio", "Bruder|Fratello"], "Papas Papa ist dein Opa.|Il papà del papà è il nonno."],
  [1, "👨‍👩‍👧", "Mama und Papa sind meine …|Mamma e papà sono i miei …", "Eltern|Genitori", ["Lehrer|Maestri", "Nachbarn|Vicini"], "Mama und Papa sind die Eltern.|Mamma e papà sono i genitori."],
  [1, "😢", "Ein Kind weint. Was tust du?|Un bambino piange. Cosa fai?", "Trösten|Lo consolo", ["Auslachen|Lo prendo in giro", "Weglaufen|Scappo"], "Wir helfen einander.|Ci aiutiamo a vicenda."],
  [1, "🤝", "Du willst mitspielen. Was sagst du?|Vuoi giocare. Cosa dici?", "Darf ich mitspielen?|Posso giocare?", ["Gib das her!|Dammelo!", "Geh weg!|Vai via!"], "Freundlich fragen.|Chiedi con gentilezza."],
  [2, "🏫", "In der Schule hören wir zu. Wann sprichst du?|A scuola ascoltiamo. Quando parli?", "Wenn ich dran bin|Quando tocca a me", ["Immer durcheinander|Tutti insieme", "Nie|Mai"], "Wir melden uns und warten.|Alziamo la mano e aspettiamo."],
  [2, "🙏", "Du bekommst ein Geschenk. Was sagst du?|Ricevi un regalo. Cosa dici?", "Danke!|Grazie!", ["Nichts|Niente", "Das mag ich nicht!|Non mi piace!"], "Danke sagen ist höflich.|Dire grazie è educato."],
  [1, "👧", "Die Tochter von Mama ist deine …|La figlia della mamma è tua …", "Schwester|Sorella", ["Oma|Nonna", "Tante|Zia"], "Kinder derselben Eltern sind Geschwister.|I figli degli stessi genitori sono fratelli."],
  [1, "👦", "Der Sohn von Papa ist dein …|Il figlio di papà è tuo …", "Bruder|Fratello", ["Opa|Nonno", "Onkel|Zio"], "Söhne deiner Eltern sind Brüder.|I figli maschi dei tuoi genitori sono fratelli."],
  [1, "👩", "Die Schwester von Mama ist deine …|La sorella della mamma è tua …", "Tante|Zia", ["Oma|Nonna", "Cousine|Cugina"], "Geschwister der Eltern: Tante und Onkel.|I fratelli dei genitori: zia e zio."],
  [1, "👨", "Der Bruder von Papa ist dein …|Il fratello di papà è tuo …", "Onkel|Zio", ["Opa|Nonno", "Cousin|Cugino"], "Geschwister der Eltern: Tante und Onkel.|I fratelli dei genitori: zia e zio."],
  [1, "🧒", "Das Kind deiner Tante ist dein …|Il figlio di tua zia è tuo …", "Cousin|Cugino", ["Bruder|Fratello", "Opa|Nonno"], "Kinder von Tante und Onkel sind Cousins.|I figli degli zii sono cugini."],
  [1, "🧸", "Du willst das Spielzeug eines anderen. Was sagst du?|Vuoi il gioco di un altro. Cosa dici?", "Darf ich das haben, bitte?|Me lo presti, per favore?", ["Gib her!|Dammi!", "Nichts, ich nehme es|Niente, lo prendo"], "Fragen ist freundlich.|Chiedere è gentile."],
  [1, "🙇", "Du hast jemanden angerempelt. Was sagst du?|Hai urtato qualcuno. Cosa dici?", "Entschuldigung!|Scusa!", ["Pass doch auf!|Stai attento tu!", "Nichts|Niente"], "Sich entschuldigen hilft.|Chiedere scusa aiuta."],
  [1, "👋", "Du kommst morgens in die Klasse. Was sagst du?|Entri in classe la mattina. Cosa dici?", "Guten Morgen!|Buongiorno!", ["Gute Nacht!|Buonanotte!", "Tschüss!|Ciao, vado!"], "Grüßen ist höflich.|Salutare è educato."],
  [1, "🧹", "Das Spielzimmer ist unordentlich. Was tust du?|La stanza dei giochi è in disordine. Cosa fai?", "Mit aufräumen|Aiuto a riordinare", ["Alles liegen lassen|Lascio tutto così", "Noch mehr hinwerfen|Butto altra roba"], "Zusammen geht es schnell.|Insieme si fa presto."],
  [1, "😔", "Ein Kind steht allein. Was tust du?|Un bambino sta da solo. Cosa fai?", "Zum Mitspielen einladen|Lo invito a giocare", ["Lachen|Rido", "Wegschauen|Guardo altrove"], "Niemand soll allein sein.|Nessuno deve restare solo."],
  [2, "🤫", "Ein Baby schläft. Was tust du?|Un neonato dorme. Cosa fai?", "Leise sein|Faccio piano", ["Trommeln|Suono il tamburo", "Laut singen|Canto forte"], "Rücksicht nehmen.|Abbi riguardo."],
];
const DAYPARTS: Q[] = [
  [1, "🌅", "Die Sonne geht auf. Wann ist das?|Il sole sorge. Quando è?", "Morgen|Mattina", ["Abend|Sera", "Nacht|Notte"], "Am Morgen wird es hell.|La mattina si fa chiaro."],
  [1, "🌞", "Die Sonne steht hoch. Wann ist das?|Il sole è alto. Quando è?", "Mittag|Mezzogiorno", ["Nacht|Notte", "Morgen|Mattina"], "Mittags ist die Sonne am höchsten.|A mezzogiorno il sole è più alto."],
  [1, "🌇", "Die Sonne geht unter. Wann ist das?|Il sole tramonta. Quando è?", "Abend|Sera", ["Morgen|Mattina", "Mittag|Mezzogiorno"], "Am Abend wird es dunkel.|La sera si fa buio."],
  [1, "🌙", "Der Mond scheint. Wann ist das?|La luna splende. Quando è?", "Nacht|Notte", ["Mittag|Mezzogiorno", "Morgen|Mattina"], "Nachts schlafen wir.|Di notte dormiamo."],
  [2, "🍞", "Wann frühstückst du?|Quando fai colazione?", "Morgens|La mattina", ["Abends|La sera", "Nachts|Di notte"], "Das Frühstück ist am Morgen.|La colazione è la mattina."],
  [1, "🏫", "Wann gehst du in die Schule?|Quando vai a scuola?", "Morgens|La mattina", ["Nachts|Di notte", "Abends|La sera"], "Die Schule beginnt am Morgen.|La scuola comincia la mattina."],
  [1, "🍝", "Wann isst du zu Mittag?|Quando pranzi?", "Mittags|A mezzogiorno", ["Nachts|Di notte", "Morgens früh|La mattina presto"], "Mittagessen ist mittags.|Il pranzo è a mezzogiorno."],
  [1, "🥣", "Wann isst du Abendbrot?|Quando ceni?", "Abends|La sera", ["Morgens|La mattina", "Mittags|A mezzogiorno"], "Abendessen ist am Abend.|La cena è la sera."],
  [1, "⭐", "Wann siehst du die Sterne?|Quando vedi le stelle?", "Nachts|Di notte", ["Mittags|A mezzogiorno", "Morgens|La mattina"], "Sterne sieht man im Dunkeln.|Le stelle si vedono al buio."],
  [1, "⏰", "Der Wecker klingelt. Wann ist das meistens?|Suona la sveglia. Quando succede di solito?", "Morgens|La mattina", ["Abends|La sera", "Mittags|A mezzogiorno"], "Morgens stehen wir auf.|La mattina ci alziamo."],
  [1, "📚", "Wann liest Papa die Gutenachtgeschichte?|Quando papà legge la storia della buonanotte?", "Abends|La sera", ["Morgens|La mattina", "Mittags|A mezzogiorno"], "Vor dem Schlafen.|Prima di dormire."],
  [2, "🕛", "Was kommt nach dem Morgen?|Cosa viene dopo la mattina?", "Mittag|Mezzogiorno", ["Nacht|Notte", "Abend|Sera"], "Morgen, Mittag, Abend, Nacht.|Mattina, mezzogiorno, sera, notte."],
  [2, "🌆", "Was kommt vor der Nacht?|Cosa viene prima della notte?", "Abend|Sera", ["Morgen|Mattina", "Mittag|Mezzogiorno"], "Morgen, Mittag, Abend, Nacht.|Mattina, mezzogiorno, sera, notte."],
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
