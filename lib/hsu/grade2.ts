// HSU classe 2 (LehrplanPLUS HSU 1/2): frasi brevi, immagini, risposte a tocco.
// Temi: mesi e feste, piante, cicli di vita, animali domestici, corpo, mestieri, emergenze, bisogni e desideri, rumori e acqua.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { bank, cycle, firstOf, groupAsk, namePic, oddOne, picName, type Group, type Pic, type Q } from "./engine.ts";

const MONTHS = ["Januar|gennaio", "Februar|febbraio", "März|marzo", "April|aprile", "Mai|maggio", "Juni|giugno", "Juli|luglio", "August|agosto", "September|settembre", "Oktober|ottobre", "November|novembre", "Dezember|dicembre"];
const JOBS: Pic[] = [
  ["🧑‍🚒", "Feuerwehrfrau/-mann|pompiere"], ["🧑‍⚕️", "Ärztin/Arzt|medico"], ["🧑‍🏫", "Lehrerin/Lehrer|insegnante"], ["🧑‍🍳", "Köchin/Koch|cuoco"],
  ["🧑‍🌾", "Landwirtin/Landwirt|contadino"], ["👮", "Polizistin/Polizist|poliziotto"], ["🧑‍🔧", "Mechanikerin/Mechaniker|meccanico", 2], ["🧑‍🎨", "Malerin/Maler|pittore", 2],
];
const SIGNS: Pic[] = [
  ["🛑", "Stopp|stop"], ["🅿️", "Parkplatz|parcheggio"], ["🚸", "Achtung, Kinder|attenzione bambini"], ["⛔", "Einfahrt verboten|divieto di accesso"],
  ["🚻", "Toiletten|bagni", 2], ["⚠️", "Achtung, Gefahr|attenzione pericolo", 2],
];
const ORGANS: Pic[] = [
  ["❤️", "Herz|cuore"], ["🫁", "Lunge|polmoni"], ["🧠", "Gehirn|cervello"], ["🦴", "Knochen|osso"], ["🦷", "Zahn|dente"], ["👁️", "Auge|occhio"],
];
const PLANT_PARTS: Pic[] = [["🌸", "Blüte|fiore"], ["🍃", "Blatt|foglia"], ["🌱", "Keimling|germoglio", 2], ["🌳", "Baum|albero"], ["🍎", "Frucht|frutto", 2], ["🌰", "Samen|seme", 3]];
const FEELINGS: Pic[] = [["😀", "fröhlich|felice"], ["😢", "traurig|triste"], ["😠", "wütend|arrabbiato"], ["😨", "ängstlich|spaventato"], ["🤒", "krank|malato"], ["🥳", "stolz und froh|orgoglioso e contento", 2]];

const PET_WILD: Group[] = [
  { name: "Haustier|animale domestico", ask: "Welches Tier ist ein Haustier?|Quale è un animale domestico?", hint: "Haustiere leben bei uns zu Hause.|Gli animali domestici vivono con noi a casa.",
    items: [["🐶", "Hund|cane"], ["🐱", "Katze|gatto"], ["🐹", "Hamster|criceto"], ["🐰", "Kaninchen|coniglio"]] },
  { name: "Wildtier|animale selvatico", ask: "Welches Tier ist ein Wildtier?|Quale è un animale selvatico?", hint: "Wildtiere leben in der Natur.|Gli animali selvatici vivono in natura.",
    items: [["🦌", "Reh|capriolo"], ["🦊", "Fuchs|volpe"], ["🦔", "Igel|riccio"], ["🐻", "Bär|orso"], ["🐺", "Wolf|lupo"]] },
];
const KINDS: Group[] = [
  { name: "Insekt|insetto", ask: "Welches Tier ist ein Insekt?|Quale è un insetto?", hint: "Insekten haben sechs Beine.|Gli insetti hanno sei zampe.",
    items: [["🐝", "Biene|ape"], ["🐞", "Marienkäfer|coccinella"], ["🦋", "Schmetterling|farfalla"], ["🐜", "Ameise|formica"]] },
  { name: "Vogel|uccello", ask: "Welches Tier ist ein Vogel?|Quale è un uccello?", hint: "Vögel haben Federn und einen Schnabel.|Gli uccelli hanno piume e becco.",
    items: [["🐔", "Huhn|gallina"], ["🦆", "Ente|anatra"], ["🦉", "Eule|gufo"], ["🕊️", "Taube|colomba"]] },
  { name: "Tier mit Fell|animale con il pelo", ask: "Welches Tier hat ein Fell?|Quale animale ha il pelo?", hint: "Fell haben viele Säugetiere.|Molti mammiferi hanno il pelo.",
    items: [["🐶", "Hund|cane"], ["🐱", "Katze|gatto"], ["🦊", "Fuchs|volpe"], ["🐻", "Bär|orso"]] },
];
const ODD: Group[] = [
  { name: "Obst|frutta", sup: "Essen", ask: "", hint: "", items: [["🍎", "Apfel|mela"], ["🍌", "Banane|banana"], ["🍓", "Erdbeere|fragola"], ["🍒", "Kirschen|ciliegie"]] },
  { name: "Gemüse|verdura", sup: "Essen", ask: "", hint: "", items: [["🥕", "Karotte|carota"], ["🥦", "Brokkoli|broccoli"], ["🥔", "Kartoffel|patata"], ["🧅", "Zwiebel|cipolla"]] },
  { name: "Werkzeuge|attrezzi", ask: "", hint: "", items: [["🔨", "Hammer|martello"], ["🪚", "Säge|sega"], ["🔧", "Schraubenschlüssel|chiave inglese"], ["✂️", "Schere|forbici"]] },
  { name: "Möbel|mobili", ask: "", hint: "", items: [["🪑", "Stuhl|sedia"], ["🛏️", "Bett|letto"], ["🛋️", "Sofa|divano"], ["🚪", "Tür|porta"]] },
  { name: "Spielsachen|giocattoli", ask: "", hint: "", items: [["🧸", "Teddy|orsacchiotto"], ["⚽", "Ball|palla"], ["🪁", "Drachen|aquilone"], ["🧩", "Puzzle|puzzle"]] },
  { name: "Tiere|animali", ask: "", hint: "", items: [["🐶", "Hund|cane"], ["🐱", "Katze|gatto"], ["🐴", "Pferd|cavallo"], ["🐸", "Frosch|rana"]] },
];

const FESTS: Q[] = [
  [1, "🎄", "In welchem Monat ist Weihnachten?|In che mese è Natale?", "Dezember|Dicembre", ["Juni|Giugno", "März|Marzo", "September|Settembre"], "Weihnachten feiern wir im Winter.|Il Natale si festeggia d'inverno."],
  [1, "🎂", "Du hast Geburtstag. Was feierst du?|È il tuo compleanno. Cosa festeggi?", "Den Tag deiner Geburt|Il giorno in cui sei nato", ["Ostern|Pasqua", "Weihnachten|Natale"], "Jedes Jahr gibt es einen Geburtstag.|Ogni anno c'è un compleanno."],
  [1, "🐣", "Zu Ostern suchen Kinder …|A Pasqua i bambini cercano …", "Eier|le uova", ["Tannenbäume|gli abeti", "Kürbisse|le zucche"], "Ostern ist im Frühling.|Pasqua è in primavera."],
  [2, "🎅", "Der Nikolaus kommt am 6. …|San Nicola arriva il 6 …", "Dezember|dicembre", ["Januar|gennaio", "Mai|maggio", "Oktober|ottobre"], "Der Nikolaustag ist am 6. Dezember.|San Nicola è il 6 dicembre."],
  [2, "🕯️", "Der Heilige Abend ist am 24. …|La vigilia di Natale è il 24 …", "Dezember|dicembre", ["November|novembre", "Februar|febbraio", "April|aprile"], "Heiligabend ist am 24. Dezember.|La vigilia è il 24 dicembre."],
  [2, "🎆", "Wann beginnt das neue Jahr?|Quando inizia l'anno nuovo?", "Am 1. Januar|Il 1° gennaio", ["Am 1. Mai|Il 1° maggio", "Am 1. September|Il 1° settembre"], "Silvester ist die Nacht davor.|Capodanno è la notte prima."],
];
const TIME: Q[] = [
  [1, "📅", "Wie viele Tage hat eine Woche?|Quanti giorni ha una settimana?", "7|7", ["5|5", "6|6", "10|10"], "Montag bis Sonntag: sieben Tage.|Da lunedì a domenica: sette giorni."],
  [1, "🗓️", "Wie viele Monate hat ein Jahr?|Quanti mesi ha un anno?", "12|12", ["10|10", "7|7", "4|4"], "Von Januar bis Dezember.|Da gennaio a dicembre."],
  [1, "🕐", "Wie viele Stunden hat ein Tag?|Quante ore ha un giorno?", "24|24", ["12|12", "60|60", "10|10"], "Ein Tag hat 24 Stunden.|Un giorno ha 24 ore."],
  [2, "⏱️", "Wie viele Minuten hat eine Stunde?|Quanti minuti ha un'ora?", "60|60", ["100|100", "30|30", "24|24"], "Eine Stunde hat 60 Minuten.|Un'ora ha 60 minuti."],
  [2, "🍂", "Wie viele Jahreszeiten gibt es?|Quante stagioni ci sono?", "4|4", ["2|2", "3|3", "12|12"], "Frühling, Sommer, Herbst, Winter.|Primavera, estate, autunno, inverno."],
  [2, "📆", "Was ist heute, wenn gestern Montag war?|Che giorno è oggi, se ieri era lunedì?", "Dienstag|Martedì", ["Sonntag|Domenica", "Mittwoch|Mercoledì", "Freitag|Venerdì"], "Nach Montag kommt Dienstag.|Dopo il lunedì viene il martedì."],
  [3, "📆", "Was ist morgen, wenn heute Freitag ist?|Che giorno è domani, se oggi è venerdì?", "Samstag|Sabato", ["Donnerstag|Giovedì", "Montag|Lunedì", "Sonntag|Domenica"], "Nach Freitag kommt Samstag.|Dopo il venerdì viene il sabato."],
];
const SAFETY: Q[] = [
  [1, "📞", "Es brennt! Welche Nummer rufst du?|C'è un incendio! Che numero chiami?", "112|112", ["110|110", "123|123", "000|000"], "Die 112 ruft Feuerwehr und Rettung.|Il 112 chiama pompieri e ambulanza."],
  [1, "📞", "Du siehst einen Unfall. Welche Nummer rufst du?|Vedi un incidente. Che numero chiami?", "112|112", ["117|117", "999|999", "321|321"], "Die 112 ist der Notruf.|Il 112 è il numero di emergenza."],
  [2, "📞", "Du brauchst die Polizei. Welche Nummer rufst du?|Ti serve la polizia. Che numero chiami?", "110|110", ["112|112", "100|100", "911|911"], "Die 110 ruft die Polizei.|Il 110 chiama la polizia."],
  [1, "🔥", "Streichhölzer sind …|I fiammiferi sono …", "kein Spielzeug|non un giocattolo", ["ein Spielzeug|un giocattolo", "ein Essen|un cibo"], "Mit Feuer spielt man nicht.|Con il fuoco non si gioca."],
  [1, "🔌", "Was steckst du nie in die Steckdose?|Cosa non infili mai nella presa?", "Meine Finger|Le mie dita", ["Den Stecker|La spina", "Nichts|Niente"], "Steckdosen sind gefährlich.|Le prese sono pericolose."],
  [2, "🧑‍🤝‍🧑", "Ein Fremder will dich mitnehmen. Was tust du?|Uno sconosciuto vuole portarti via. Cosa fai?", "Nein sagen und weglaufen|Dico no e scappo", ["Mitgehen|Vado con lui", "Nichts sagen|Non dico niente"], "Geh nie mit Fremden mit.|Non andare mai con gli sconosciuti."],
  [2, "🏊", "Wo darfst du schwimmen?|Dove puoi nuotare?", "Mit Erwachsenen|Con gli adulti", ["Allein im See|Da solo nel lago", "Im Fluss, allein|Da solo nel fiume"], "Schwimme nie allein.|Non nuotare mai da solo."],
];
const NEEDS: Q[] = [
  [1, "🍽️", "Was brauchst du zum Leben?|Cosa ti serve per vivere?", "Essen und Trinken|Cibo e acqua", ["Ein Handy|Un cellulare", "Ein Spielzeug|Un giocattolo"], "Essen und Trinken sind Bedürfnisse.|Mangiare e bere sono bisogni."],
  [1, "😴", "Was brauchst du zum Leben?|Cosa ti serve per vivere?", "Schlaf|Il sonno", ["Süßigkeiten|I dolci", "Ein Fernseher|La televisione"], "Schlaf ist ein Bedürfnis.|Il sonno è un bisogno."],
  [2, "🎮", "Was ist ein Wunsch, kein Bedürfnis?|Quale è un desiderio, non un bisogno?", "Ein Computerspiel|Un videogioco", ["Wasser|L'acqua", "Ein Bett|Un letto"], "Wünsche sind schön, aber nicht nötig.|I desideri sono belli, ma non necessari."],
  [2, "🧸", "Was ist ein Wunsch, kein Bedürfnis?|Quale è un desiderio, non un bisogno?", "Ein neues Spielzeug|Un nuovo giocattolo", ["Essen|Il cibo", "Warme Kleidung|Vestiti caldi"], "Ohne Spielzeug kann man leben.|Si vive anche senza giocattoli."],
  [2, "🛒", "Was tust du im Laden, bevor du kaufst?|Cosa fai al negozio prima di comprare?", "Ich schaue auf den Preis|Guardo il prezzo", ["Ich nehme alles mit|Prendo tutto", "Ich laufe weg|Scappo"], "Man bezahlt, was man kauft.|Si paga quello che si compra."],
];
const PETCARE: Q[] = [
  [1, "🐶", "Was braucht ein Hund jeden Tag?|Di cosa ha bisogno un cane ogni giorno?", "Futter, Wasser, Auslauf|Cibo, acqua, passeggiata", ["Nur Schokolade|Solo cioccolato", "Nichts|Niente"], "Haustiere brauchen Pflege.|Gli animali domestici vanno accuditi."],
  [1, "🐱", "Wer füttert das Haustier?|Chi dà da mangiare all'animale?", "Wir, jeden Tag|Noi, ogni giorno", ["Niemand|Nessuno", "Nur im Urlaub|Solo in vacanza"], "Tiere haben jeden Tag Hunger.|Gli animali hanno fame ogni giorno."],
  [2, "🐰", "Was frisst ein Kaninchen gern?|Cosa mangia volentieri un coniglio?", "Karotten und Heu|Carote e fieno", ["Wurst|Salsiccia", "Pizza|Pizza"], "Kaninchen fressen Pflanzen.|I conigli mangiano piante."],
  [2, "🐟", "Was braucht ein Fisch?|Di cosa ha bisogno un pesce?", "Wasser|Acqua", ["Trockener Sand|Sabbia asciutta", "Eine Decke|Una coperta"], "Fische leben im Wasser.|I pesci vivono nell'acqua."],
  [2, "🐝", "Was machen Bienen mit Blüten?|Cosa fanno le api con i fiori?", "Sie sammeln Nektar|Raccolgono il nettare", ["Sie schlafen darin|Ci dormono", "Sie essen die Wurzeln|Mangiano le radici"], "Bienen machen Honig.|Le api fanno il miele."],
];
const PLANTS: Q[] = [
  [1, "🌱", "Was braucht eine Pflanze zum Wachsen?|Di cosa ha bisogno una pianta per crescere?", "Wasser, Licht, Erde|Acqua, luce, terra", ["Nur Dunkelheit|Solo buio", "Süßigkeiten|Dolci"], "Pflanzen brauchen Licht und Wasser.|Le piante hanno bisogno di luce e acqua."],
  [1, "🌻", "Womit trinkt die Pflanze?|Con cosa beve la pianta?", "Mit den Wurzeln|Con le radici", ["Mit den Blüten|Con i fiori", "Mit dem Mund|Con la bocca"], "Wurzeln nehmen Wasser aus der Erde.|Le radici prendono l'acqua dalla terra."],
  [2, "🍎", "Woraus wächst ein Apfel?|Da cosa nasce una mela?", "Aus einer Blüte|Da un fiore", ["Aus einer Wurzel|Da una radice", "Aus einem Stein|Da un sasso"], "Aus der Blüte wird die Frucht.|Dal fiore nasce il frutto."],
  [2, "🍂", "Was passiert im Herbst mit den Blättern?|Cosa succede alle foglie in autunno?", "Sie werden bunt und fallen ab|Diventano colorate e cadono", ["Sie werden größer|Diventano più grandi", "Sie werden blau|Diventano blu"], "Im Herbst fallen die Blätter.|In autunno cadono le foglie."],
  [2, "🌲", "Welcher Baum behält im Winter Nadeln?|Quale albero tiene gli aghi d'inverno?", "Die Tanne|L'abete", ["Die Birke|La betulla", "Der Apfelbaum|Il melo"], "Nadelbäume bleiben grün.|Le conifere restano verdi."],
];
const BODY: Q[] = [
  [1, "❤️", "Was macht das Herz?|Cosa fa il cuore?", "Es pumpt Blut|Pompa il sangue", ["Es denkt|Pensa", "Es verdaut|Digerisce"], "Das Herz schlägt ein Leben lang.|Il cuore batte tutta la vita."],
  [1, "🫁", "Wofür brauchen wir die Lunge?|A cosa serve il polmone?", "Zum Atmen|Per respirare", ["Zum Hören|Per sentire", "Zum Gehen|Per camminare"], "Mit der Lunge atmen wir.|Con i polmoni respiriamo."],
  [1, "🧠", "Womit denkst du?|Con cosa pensi?", "Mit dem Gehirn|Con il cervello", ["Mit dem Knie|Con il ginocchio", "Mit dem Fuß|Con il piede"], "Das Gehirn sitzt im Kopf.|Il cervello è nella testa."],
  [2, "🦴", "Was gibt unserem Körper Halt?|Cosa dà sostegno al nostro corpo?", "Die Knochen|Le ossa", ["Die Haare|I capelli", "Die Nägel|Le unghie"], "Alle Knochen zusammen sind das Skelett.|Tutte le ossa insieme formano lo scheletro."],
  [2, "🦷", "Was passiert mit den Milchzähnen?|Cosa succede ai denti da latte?", "Sie fallen aus|Cadono", ["Sie wachsen nie|Non crescono mai", "Sie werden blau|Diventano blu"], "Danach wachsen die bleibenden Zähne.|Poi crescono i denti permanenti."],
  [2, "😴", "Wie viel Schlaf brauchen Kinder?|Quanto sonno serve ai bambini?", "Viele Stunden|Molte ore", ["Gar keinen|Nessuno", "Nur eine Minute|Solo un minuto"], "Beim Schlafen ruht sich der Körper aus.|Dormendo il corpo si riposa."],
];
const WATER: Q[] = [
  [1, "🧊", "Eis wird warm. Was wird daraus?|Il ghiaccio si scalda. Cosa diventa?", "Wasser|Acqua", ["Stein|Pietra", "Holz|Legno"], "Eis schmilzt zu Wasser.|Il ghiaccio si scioglie in acqua."],
  [1, "💧", "Wasser wird sehr kalt. Was wird daraus?|L'acqua diventa freddissima. Cosa diventa?", "Eis|Ghiaccio", ["Sand|Sabbia", "Milch|Latte"], "Kaltes Wasser gefriert zu Eis.|L'acqua fredda gela e diventa ghiaccio."],
  [1, "☔", "Was fällt aus den Regenwolken?|Cosa cade dalle nuvole di pioggia?", "Regen|Pioggia", ["Sand|Sabbia", "Blätter|Foglie"], "Aus Wolken fällt Regen.|Dalle nuvole cade la pioggia."],
  [2, "🛁", "Wann sparst du Wasser?|Quando risparmi l'acqua?", "Wenn ich den Hahn zudrehe|Quando chiudo il rubinetto", ["Wenn er läuft|Quando scorre", "Nie|Mai"], "Wasser ist kostbar.|L'acqua è preziosa."],
  [2, "🌊", "Welches Wasser ist salzig?|Quale acqua è salata?", "Das Meer|Il mare", ["Der Bach|Il ruscello", "Der Regen|La pioggia"], "Das Meer schmeckt salzig.|Il mare ha sapore salato."],
  [2, "♨️", "Wasser kocht auf dem Herd. Was steigt auf?|L'acqua bolle sul fornello. Cosa sale?", "Dampf|Vapore", ["Schnee|Neve", "Sand|Sabbia"], "Heißes Wasser macht Dampf.|L'acqua calda fa vapore."],
];
const ORIENT: Q[] = [
  [1, "👈", "Du hebst die Hand, mit der du schreibst. Das ist …|Alzi la mano con cui scrivi. È la …", "meistens die rechte Hand|di solito la destra", ["die Nase|il naso", "der Fuß|il piede"], "Rechts und links unterscheiden.|Distinguere destra e sinistra."],
  [2, "🧭", "Wo geht die Sonne auf?|Dove sorge il sole?", "Im Osten|A est", ["Im Westen|A ovest", "Im Norden|A nord"], "Im Osten geht die Sonne auf.|Il sole sorge a est."],
  [2, "🌇", "Wo geht die Sonne unter?|Dove tramonta il sole?", "Im Westen|A ovest", ["Im Osten|A est", "Im Süden|A sud"], "Im Westen geht die Sonne unter.|Il sole tramonta a ovest."],
  [2, "🗺️", "Was zeigt eine Karte?|Cosa mostra una mappa?", "Wo etwas ist|Dove sono le cose", ["Wie spät es ist|Che ora è", "Was es zu essen gibt|Cosa c'è da mangiare"], "Mit einer Karte findet man Wege.|Con una mappa si trovano le strade."],
  [2, "🏠", "Du gehst von zu Hause zur Schule. Das ist dein …|Vai da casa a scuola. È il tuo …", "Schulweg|Percorso scolastico", ["Urlaub|Vacanza", "Hobby|Hobby"], "Den Schulweg übst du mit deinen Eltern.|Il percorso casa-scuola lo provi con i genitori."],
  [2, "👀", "Wie sieht man dich am besten?|Come ti vedono meglio?", "Mit heller Kleidung|Con vestiti chiari", ["Mit dunkler Kleidung|Con vestiti scuri", "Gar nicht|Per niente"], "Helle Kleidung und Reflektoren helfen.|Vestiti chiari e catarifrangenti aiutano."],
];

export const HSU2_DEFS: ExerciseDef<ExerciseLevel>[] = [
  cycle("hsu2_month_order", "hsu-zeit", "Monate|Mesi", MONTHS, true, "Das Jahr hat zwölf Monate.|L'anno ha dodici mesi."),
  bank("hsu2_time", "hsu-zeit", "Zeit und Kalender|Tempo e calendario", TIME),
  bank("hsu2_feasts", "hsu-zeit", "Feste im Jahr|Feste dell'anno", FESTS),
  firstOf("hsu2_life_butterfly", "hsu-natur", "Vom Ei zum Schmetterling|Dall'uovo alla farfalla", "Was kommt zuerst?|Cosa viene prima?", ["Ei|uovo", "Raupe|bruco", "Puppe|crisalide", "Schmetterling|farfalla"], "Ei, Raupe, Puppe, Schmetterling.|Uovo, bruco, crisalide, farfalla."),
  firstOf("hsu2_life_frog", "hsu-natur", "Vom Laich zum Frosch|Dalle uova alla rana", "Was kommt zuerst?|Cosa viene prima?", ["Laich|uova", "Kaulquappe|girino", "Frosch|rana"], "Laich, Kaulquappe, Frosch.|Uova, girino, rana."),
  firstOf("hsu2_life_plant", "hsu-natur", "Wie eine Pflanze wächst|Come cresce una pianta", "Was kommt zuerst?|Cosa viene prima?", ["Samen|seme", "Keimling|germoglio", "Pflanze|pianta", "Blüte|fiore"], "Samen, Keimling, Pflanze, Blüte.|Seme, germoglio, pianta, fiore."),
  groupAsk("hsu2_pet_wild", "hsu-natur", "Haustier oder Wildtier|Domestico o selvatico", PET_WILD),
  groupAsk("hsu2_animal_kinds", "hsu-natur", "Tiere ordnen|Classificare gli animali", KINDS),
  bank("hsu2_petcare", "hsu-natur", "Tiere pflegen|Prendersi cura degli animali", PETCARE),
  picName("hsu2_plant_parts", "hsu-natur", "Pflanzen|Piante", "Was ist das?|Cos'è?", PLANT_PARTS, "Schau dir die Pflanze genau an.|Osserva bene la pianta."),
  bank("hsu2_plants", "hsu-natur", "Pflanzen verstehen|Capire le piante", PLANTS),
  bank("hsu2_water", "hsu-natur", "Wasser|Acqua", WATER),
  picName("hsu2_organs", "hsu-koerper", "Im Körper|Nel corpo", "Was ist das?|Cos'è?", ORGANS, "Das gehört zu unserem Körper.|Fa parte del nostro corpo."),
  bank("hsu2_body", "hsu-koerper", "Der Körper|Il corpo", BODY),
  picName("hsu2_feeling", "hsu-koerper", "Gefühle|Emozioni", "Wie fühlt sich das Kind?|Come si sente il bambino?", FEELINGS, "Schau auf das Gesicht.|Guarda la faccia."),
  picName("hsu2_jobs", "hsu-technik", "Berufe|Mestieri", "Wer ist das?|Chi è?", JOBS, "Jeder Beruf hilft uns.|Ogni mestiere ci aiuta."),
  picName("hsu2_signs", "hsu-raum", "Zeichen im Verkehr|Segnali stradali", "Was bedeutet das Zeichen?|Cosa significa il segnale?", SIGNS, "Zeichen sagen uns, was wir tun sollen.|I segnali ci dicono cosa fare."),
  bank("hsu2_safety", "hsu-raum", "Sicherheit und Notruf|Sicurezza ed emergenze", SAFETY),
  bank("hsu2_orient", "hsu-raum", "Sich orientieren|Orientarsi", ORIENT),
  bank("hsu2_needs", "hsu-gesellschaft", "Brauchen oder wünschen?|Bisogni e desideri", NEEDS),
  oddOne("hsu2_odd", "hsu-natur", "Was passt nicht?|Cosa non c'entra?", ODD),
  namePic("hsu2_job_find", "hsu-technik", "Beruf finden|Trovare il mestiere", JOBS, "Suche das richtige Bild.|Cerca l'immagine giusta."),
];
