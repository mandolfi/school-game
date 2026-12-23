// HSU classe 3 (LehrplanPLUS HSU 3/4): frasi brevi, risposte a tocco (scelta multipla, ordine, gruppi).
// Temi: animali (classi di vertebrati, catene alimentari), materiali e magneti, acqua, energia, rifiuti,
// corpo, tempo e storia, punti cardinali e Baviera, traffico, media, convivenza.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { bank, cycle, firstOf, groupAsk, type Group, type Q } from "./engine.ts";

const VERTEBRATES: Group[] = [
  { name: "Säugetier|mammifero", ask: "Welches Tier ist ein Säugetier?|Quale animale è un mammifero?", hint: "Säugetiere trinken als Baby Milch von der Mutter.|I mammiferi da piccoli bevono il latte della mamma.",
    items: [["🐮", "Kuh|mucca"], ["🐶", "Hund|cane"], ["🦊", "Fuchs|volpe"], ["🐭", "Maus|topo"], ["🦇", "Fledermaus|pipistrello", 3], ["🐬", "Delfin|delfino", 3]] },
  { name: "Vogel|uccello", ask: "Welches Tier ist ein Vogel?|Quale animale è un uccello?", hint: "Vögel haben Federn und legen Eier.|Gli uccelli hanno le piume e fanno le uova.",
    items: [["🐔", "Huhn|gallina"], ["🦉", "Eule|gufo"], ["🦆", "Ente|anatra"], ["🐧", "Pinguin|pinguino", 3], ["🦅", "Adler|aquila"]] },
  { name: "Fisch|pesce", ask: "Welches Tier ist ein Fisch?|Quale animale è un pesce?", hint: "Fische atmen mit Kiemen.|I pesci respirano con le branchie.",
    items: [["🐟", "Forelle|trota"], ["🐠", "Zierfisch|pesce d'acquario"], ["🦈", "Hai|squalo"]] },
  { name: "Reptil|rettile", ask: "Welches Tier ist ein Reptil?|Quale animale è un rettile?", hint: "Reptilien haben trockene Schuppen oder einen Panzer.|I rettili hanno squame asciutte o un guscio.",
    items: [["🐍", "Schlange|serpente"], ["🦎", "Eidechse|lucertola"], ["🐢", "Schildkröte|tartaruga"], ["🐊", "Krokodil|coccodrillo"]] },
  { name: "Amphibie|anfibio", ask: "Welches Tier ist eine Amphibie?|Quale animale è un anfibio?", hint: "Amphibien leben im Wasser und an Land.|Gli anfibi vivono nell'acqua e sulla terra.",
    items: [["🐸", "Frosch|rana"]] },
];
const WASTE: Group[] = [
  { name: "Papier|carta", ask: "Was gehört ins Altpapier?|Cosa va nella carta?", hint: "Papier und Karton werden recycelt.|Carta e cartone vengono riciclati.",
    items: [["📰", "Zeitung|giornale"], ["📦", "Karton|cartone"], ["✉️", "Brief|lettera"]] },
  { name: "Bioabfall|rifiuti organici", ask: "Was gehört in den Biomüll?|Cosa va nell'umido?", hint: "Essensreste werden zu Erde.|Gli avanzi di cibo diventano terra.",
    items: [["🍌", "Bananenschale|buccia di banana"], ["🍎", "Apfelrest|torsolo di mela"], ["🥚", "Eierschale|guscio d'uovo"]] },
  { name: "Verpackung|imballaggi", ask: "Was gehört in den Gelben Sack?|Cosa va nel sacco giallo?", hint: "Verpackungen aus Plastik oder Metall: meist gelber Sack.|Imballaggi di plastica o metallo: di solito sacco giallo.",
    items: [["🧴", "Plastikflasche|bottiglia di plastica"], ["🥫", "Konservendose|lattina"], ["🥛", "Joghurtbecher|vasetto di yogurt"]] },
  { name: "Glas|vetro", ask: "Was gehört in den Glascontainer?|Cosa va nel contenitore del vetro?", hint: "Glas wird eingeschmolzen und neu verwendet.|Il vetro viene fuso e riutilizzato.",
    items: [["🍾", "Glasflasche|bottiglia di vetro"], ["🫙", "Marmeladenglas|vasetto di marmellata"]] },
];

const ANIMALS: Q[] = [
  [1, "🌿", "Was frisst ein Hase?|Cosa mangia una lepre?", "Gras und Kräuter|Erba ed erbe", ["Fleisch|Carne", "Fische|Pesci"], "Der Hase ist ein Pflanzenfresser.|La lepre è erbivora."],
  [1, "🦊", "Was frisst ein Fuchs?|Cosa mangia una volpe?", "Mäuse und andere Tiere|Topi e altri animali", ["Nur Gras|Solo erba", "Nur Steine|Solo sassi"], "Der Fuchs ist ein Fleischfresser.|La volpe è carnivora."],
  [1, "🐄", "Wer ist ein Pflanzenfresser?|Chi è erbivoro?", "Die Kuh|La mucca", ["Der Wolf|Il lupo", "Der Hai|Lo squalo", "Der Löwe|Il leone"], "Kühe fressen Gras und Heu.|Le mucche mangiano erba e fieno."],
  [2, "🐸", "Wo legt der Frosch seinen Laich ab?|Dove depone le uova la rana?", "Im Wasser|Nell'acqua", ["Im Baum|Su un albero", "Im Sand|Nella sabbia"], "Aus dem Laich werden Kaulquappen.|Dalle uova nascono i girini."],
  [2, "🐿️", "Wo wohnt das Eichhörnchen?|Dove vive lo scoiattolo?", "Auf Bäumen|Sugli alberi", ["Im Teich|Nello stagno", "Im Meer|Nel mare"], "Das Nest heißt Kobel.|Il nido si chiama «Kobel»."],
  [2, "🐝", "Wer bestäubt Blüten?|Chi impollina i fiori?", "Die Bienen|Le api", ["Die Fische|I pesci", "Die Regenwürmer|I lombrichi"], "Bienen tragen Blütenstaub weiter.|Le api portano il polline."],
  [3, "🦔", "Was macht der Igel im Winter?|Cosa fa il riccio d'inverno?", "Er hält Winterschlaf|Va in letargo", ["Er fliegt nach Süden|Vola a sud", "Er baut ein Floß|Costruisce una zattera"], "Im Winter gibt es für ihn zu wenig Futter.|D'inverno c'è poco cibo per lui."],
  [3, "🐦", "Was tun Zugvögel im Herbst?|Cosa fanno gli uccelli migratori in autunno?", "Sie fliegen in den Süden|Volano al sud", ["Sie schlafen im Teich|Dormono nello stagno", "Sie werden zu Fischen|Diventano pesci"], "Im Süden finden sie im Winter Futter.|Al sud trovano cibo d'inverno."],
];
const CHAIN: Q[] = [
  [1, "🌿➡️🐇➡️🦊", "Wer frisst den Hasen?|Chi mangia la lepre?", "Der Fuchs|La volpe", ["Das Gras|L'erba", "Die Kuh|La mucca"], "Gras → Hase → Fuchs.|Erba → lepre → volpe."],
  [1, "🌿➡️🐇➡️🦊", "Was frisst der Hase?|Cosa mangia la lepre?", "Das Gras|L'erba", ["Den Fuchs|La volpe", "Den Wolf|Il lupo"], "Gras → Hase → Fuchs.|Erba → lepre → volpe."],
  [2, "🐛➡️🐦➡️🦅", "Wer frisst den Vogel?|Chi mangia l'uccello?", "Der Adler|L'aquila", ["Der Wurm|Il verme", "Die Kuh|La mucca"], "Raupe → Vogel → Adler.|Bruco → uccello → aquila."],
  [2, "🌱", "Womit beginnt jede Nahrungskette?|Con cosa inizia ogni catena alimentare?", "Mit Pflanzen|Con le piante", ["Mit Wölfen|Con i lupi", "Mit Steinen|Con i sassi"], "Pflanzen stellen ihre Nahrung selbst her.|Le piante producono da sole il loro cibo."],
];
const HABITAT: Q[] = [
  [1, "🌳", "Welches Tier lebt im Wald?|Quale animale vive nel bosco?", "Das Reh|Il capriolo", ["Der Wal|La balena", "Der Pinguin|Il pinguino"], "Im Wald leben Rehe und Füchse.|Nel bosco vivono caprioli e volpi."],
  [1, "🌾", "Wo lebt die Biene gern?|Dove vive volentieri l'ape?", "Auf der Blumenwiese|Su un prato fiorito", ["Im Meer|Nel mare", "In der Wüste|Nel deserto"], "Blumen geben Nektar.|I fiori danno il nettare."],
  [2, "🏞️", "Welches Tier lebt am Teich?|Quale animale vive allo stagno?", "Der Frosch|La rana", ["Der Elefant|L'elefante", "Der Löwe|Il leone"], "Am Teich leben Frösche und Libellen.|Allo stagno vivono rane e libellule."],
  [2, "🌿", "Wo wohnt der Igel gern?|Dove vive volentieri il riccio?", "In der Hecke|Nella siepe", ["Im Wasser|Nell'acqua", "Auf dem Dach|Sul tetto"], "Hecken bieten Schutz und Futter.|Le siepi danno riparo e cibo."],
  [3, "🌍", "Warum sind Hecken wichtig?|Perché sono importanti le siepi?", "Sie sind Lebensraum für Tiere|Sono casa per gli animali", ["Sie machen Lärm|Fanno rumore", "Sie sind nutzlos|Non servono a niente"], "Hecken schützen viele Tiere.|Le siepi proteggono molti animali."],
];
const MATERIAL: Q[] = [
  [1, "🧲", "Was zieht ein Magnet an?|Cosa attira una calamita?", "Einen Eisennagel|Un chiodo di ferro", ["Ein Stück Holz|Un pezzo di legno", "Ein Plastiklineal|Un righello di plastica"], "Magnete ziehen Eisen an.|Le calamite attirano il ferro."],
  [1, "🧲", "Was zieht ein Magnet NICHT an?|Cosa NON attira una calamita?", "Papier|La carta", ["Einen Eisennagel|Un chiodo di ferro", "Eine Büroklammer|Una graffetta"], "Papier ist nicht magnetisch.|La carta non è magnetica."],
  [1, "🌊", "Was schwimmt auf dem Wasser?|Cosa galleggia sull'acqua?", "Ein Stück Kork|Un pezzo di sughero", ["Ein Stein|Un sasso", "Ein Eisennagel|Un chiodo di ferro"], "Kork ist leicht und schwimmt.|Il sughero è leggero e galleggia."],
  [1, "🪨", "Was geht im Wasser unter?|Cosa affonda nell'acqua?", "Ein Stein|Un sasso", ["Ein Korken|Un tappo di sughero", "Ein Blatt|Una foglia"], "Schwere Dinge sinken.|Le cose pesanti affondano."],
  [2, "🪟", "Was ist durchsichtig?|Cosa è trasparente?", "Glas|Il vetro", ["Holz|Il legno", "Stein|La pietra"], "Durch Glas kann man schauen.|Attraverso il vetro si vede."],
  [2, "🎈", "Welches Material ist dehnbar?|Quale materiale si allunga?", "Gummi|La gomma", ["Stein|La pietra", "Glas|Il vetro"], "Gummi kann man dehnen.|La gomma si può allungare."],
  [2, "🌳", "Woraus macht man Papier?|Da cosa si fa la carta?", "Aus Holz|Dal legno", ["Aus Eisen|Dal ferro", "Aus Sand allein|Dalla sola sabbia"], "Papier wird aus Holz oder Altpapier gemacht.|La carta si fa con il legno o la carta riciclata."],
  [2, "🔌", "Welches Material leitet Strom?|Quale materiale conduce la corrente?", "Metall|Il metallo", ["Gummi|La gomma", "Plastik|La plastica"], "Kabel haben innen Metall.|I cavi hanno dentro il metallo."],
  [3, "🔥", "Was wird in der Sonne warm?|Cosa si scalda al sole?", "Ein dunkler Stein|Un sasso scuro", ["Ein Eiswürfel|Un cubetto di ghiaccio", "Schnee|La neve"], "Dunkle Dinge nehmen Wärme gut auf.|Le cose scure assorbono bene il calore."],
];
const WATER: Q[] = [
  [1, "🧊", "Bei wie viel Grad gefriert Wasser?|A quanti gradi gela l'acqua?", "0 °C|0 °C", ["20 °C|20 °C", "50 °C|50 °C", "100 °C|100 °C"], "Bei 0 Grad wird Wasser zu Eis.|A 0 gradi l'acqua diventa ghiaccio."],
  [1, "♨️", "Bei wie viel Grad kocht Wasser?|A quanti gradi bolle l'acqua?", "100 °C|100 °C", ["0 °C|0 °C", "30 °C|30 °C", "60 °C|60 °C"], "Bei 100 Grad kocht Wasser.|A 100 gradi l'acqua bolle."],
  [2, "☁️", "Woraus bestehen Wolken?|Di cosa sono fatte le nuvole?", "Aus winzigen Wassertropfen|Da minuscole gocce d'acqua", ["Aus Watte|Da cotone", "Aus Rauch|Dal fumo"], "Wolken sind Wasser in der Luft.|Le nuvole sono acqua nell'aria."],
  [2, "🌡️", "Was misst ein Thermometer?|Cosa misura un termometro?", "Die Temperatur|La temperatura", ["Das Gewicht|Il peso", "Die Zeit|Il tempo"], "Es zeigt, wie warm oder kalt es ist.|Mostra quanto fa caldo o freddo."],
  [2, "🚰", "Woher kommt unser Trinkwasser?|Da dove viene la nostra acqua potabile?", "Aus dem Grundwasser|Dalla falda acquifera", ["Aus dem Meer|Dal mare", "Aus der Luft|Dall'aria"], "Meist kommt es aus Quellen und Grundwasser.|Di solito viene da sorgenti e falde."],
  [3, "💨", "Was passiert mit einer Pfütze in der Sonne?|Cosa succede a una pozzanghera al sole?", "Sie verdunstet|Evapora", ["Sie wird größer|Diventa più grande", "Sie wird zu Stein|Diventa pietra"], "Wasser wird zu unsichtbarem Dampf.|L'acqua diventa vapore invisibile."],
];
const ENERGY: Q[] = [
  [1, "🔋", "Was braucht eine Taschenlampe?|Di cosa ha bisogno una torcia?", "Batterien|Batterie", ["Wasser|Acqua", "Gras|Erba"], "Batterien liefern Strom.|Le batterie danno corrente."],
  [2, "💡", "Wie sparst du Strom?|Come risparmi corrente?", "Licht ausschalten|Spengo la luce", ["Alle Lampen anlassen|Lascio tutto acceso", "Den Kühlschrank offen lassen|Lascio il frigo aperto"], "Nicht benötigte Geräte ausschalten.|Spegni gli apparecchi che non servono."],
  [2, "⚠️", "Was darfst du nie mit nassen Händen anfassen?|Cosa non devi toccare con le mani bagnate?", "Steckdosen und Stecker|Prese e spine", ["Wasserhahn|Il rubinetto", "Seife|Il sapone"], "Wasser und Strom sind gefährlich.|Acqua e corrente sono pericolose."],
  [2, "☀️", "Welche Energie ist erneuerbar?|Quale energia è rinnovabile?", "Sonne|Il sole", ["Kohle|Il carbone", "Öl|Il petrolio"], "Sonne, Wind und Wasser gehen nie aus.|Sole, vento e acqua non finiscono mai."],
  [3, "🌬️", "Was nutzt ein Windrad?|Cosa usa una turbina eolica?", "Den Wind|Il vento", ["Die Kohle|Il carbone", "Das Gas|Il gas"], "Der Wind dreht die Flügel.|Il vento fa girare le pale."],
  [3, "🔌", "Was braucht ein Stromkreis?|Di cosa ha bisogno un circuito elettrico?", "Batterie, Kabel, Lampe|Batteria, cavi, lampadina", ["Nur eine Lampe|Solo una lampadina", "Nur ein Kabel|Solo un cavo"], "Der Stromkreis muss geschlossen sein.|Il circuito deve essere chiuso."],
];
const BODY: Q[] = [
  [1, "🦴", "Was schützt das Gehirn?|Cosa protegge il cervello?", "Der Schädel|Il cranio", ["Die Rippen|Le costole", "Der Fuß|Il piede"], "Der Schädel ist ein Knochen am Kopf.|Il cranio è l'osso della testa."],
  [1, "🦴", "Was schützt Herz und Lunge?|Cosa protegge cuore e polmoni?", "Die Rippen|Le costole", ["Die Zehen|Le dita dei piedi", "Die Ohren|Le orecchie"], "Die Rippen bilden einen Brustkorb.|Le costole formano la gabbia toracica."],
  [2, "💪", "Was bewegt unsere Knochen?|Cosa muove le nostre ossa?", "Die Muskeln|I muscoli", ["Die Haare|I capelli", "Die Nägel|Le unghie"], "Muskeln ziehen sich zusammen.|I muscoli si contraggono."],
  [2, "🦵", "Was verbindet zwei Knochen beweglich?|Cosa collega due ossa in modo mobile?", "Das Gelenk|L'articolazione", ["Die Haut|La pelle", "Der Zahn|Il dente"], "Knie und Ellbogen sind Gelenke.|Ginocchio e gomito sono articolazioni."],
  [2, "🥦", "Was ist besonders gesund?|Cosa fa particolarmente bene?", "Obst und Gemüse|Frutta e verdura", ["Süßigkeiten|Dolci", "Chips|Patatine"], "Sie enthalten Vitamine.|Contengono vitamine."],
  [2, "🥚", "Was enthält viel Eiweiß?|Cosa contiene molte proteine?", "Ei|L'uovo", ["Zucker|Lo zucchero", "Apfel|La mela", "Wasser|L'acqua"], "Eiweiß hilft beim Wachsen.|Le proteine aiutano a crescere."],
  [3, "🫀", "Wohin pumpt das Herz das Blut?|Dove pompa il sangue il cuore?", "In den ganzen Körper|In tutto il corpo", ["Nur in den Kopf|Solo nella testa", "Nur in die Füße|Solo nei piedi"], "Das Blut bringt Sauerstoff überall hin.|Il sangue porta ossigeno ovunque."],
  [3, "🌬️", "Wohin kommt die Luft, wenn wir einatmen?|Dove va l'aria quando inspiriamo?", "In die Lunge|Nei polmoni", ["In den Magen|Nello stomaco", "In die Füße|Nei piedi"], "Die Lunge nimmt Sauerstoff auf.|I polmoni prendono l'ossigeno."],
];
const DIRECTIONS: Q[] = [
  [1, "🧭", "Welches Gerät zeigt nach Norden?|Quale strumento indica il nord?", "Der Kompass|La bussola", ["Das Thermometer|Il termometro", "Die Uhr|L'orologio"], "Die Nadel zeigt nach Norden.|L'ago indica il nord."],
  [1, "🗺️", "Wo ist Norden auf einer Karte meistens?|Dov'è il nord su una mappa di solito?", "Oben|In alto", ["Unten|In basso", "Links|A sinistra"], "Auf Karten ist Norden oben.|Sulle mappe il nord è in alto."],
  [2, "🌞", "Wo steht die Sonne mittags bei uns?|Dove sta il sole a mezzogiorno da noi?", "Im Süden|A sud", ["Im Norden|A nord", "Im Osten|A est"], "Mittags steht die Sonne im Süden.|A mezzogiorno il sole è a sud."],
  [2, "🧭", "Welche Richtung liegt gegenüber von Osten?|Quale direzione è opposta all'est?", "Westen|Ovest", ["Norden|Nord", "Süden|Sud"], "Ost und West liegen gegenüber.|Est e ovest sono opposti."],
  [2, "🧭", "Welche Richtung liegt gegenüber von Norden?|Quale direzione è opposta al nord?", "Süden|Sud", ["Osten|Est", "Westen|Ovest"], "Nord und Süd liegen gegenüber.|Nord e sud sono opposti."],
];
const BAVARIA: Q[] = [
  [1, "🏙️", "Was ist die Hauptstadt von Bayern?|Qual è la capitale della Baviera?", "München|Monaco", ["Berlin|Berlino", "Hamburg|Amburgo", "Nürnberg|Norimberga"], "München ist die Landeshauptstadt.|Monaco è il capoluogo regionale."],
  [1, "🇩🇪", "Was ist die Hauptstadt von Deutschland?|Qual è la capitale della Germania?", "Berlin|Berlino", ["München|Monaco", "Köln|Colonia", "Bonn|Bonn"], "Berlin ist die Hauptstadt.|Berlino è la capitale."],
  [1, "🏔️", "Wo liegen die Alpen in Bayern?|Dove sono le Alpi in Baviera?", "Im Süden|A sud", ["Im Norden|A nord", "Im Westen|A ovest"], "Die Berge liegen im Süden.|Le montagne sono a sud."],
  [2, "⛰️", "Wie heißt der höchste Berg Deutschlands?|Come si chiama la montagna più alta della Germania?", "Zugspitze|Zugspitze", ["Brocken|Brocken", "Feldberg|Feldberg", "Watzmann|Watzmann"], "Die Zugspitze liegt in Bayern.|La Zugspitze è in Baviera."],
  [2, "🌊", "Welcher große Fluss fließt durch Bayern?|Quale grande fiume attraversa la Baviera?", "Die Donau|Il Danubio", ["Die Elbe|L'Elba", "Der Nil|Il Nilo", "Die Oder|L'Oder"], "Die Donau fließt auch durch Regensburg.|Il Danubio passa anche da Regensburg."],
  [2, "🔵", "Welche Farben hat die Flagge Bayerns?|Di che colori è la bandiera della Baviera?", "Weiß und Blau|Bianco e blu", ["Rot und Gelb|Rosso e giallo", "Grün und Rot|Verde e rosso"], "Die Rauten sind weiß-blau.|I rombi sono bianchi e azzurri."],
  [3, "🧭", "Welches Land liegt südlich von Bayern?|Quale paese è a sud della Baviera?", "Österreich|Austria", ["Dänemark|Danimarca", "Polen|Polonia", "Belgien|Belgio"], "Bayern grenzt an Österreich.|La Baviera confina con l'Austria."],
  [3, "🧭", "Welches Land liegt östlich von Bayern?|Quale paese è a est della Baviera?", "Tschechien|Cechia", ["Frankreich|Francia", "Spanien|Spagna", "Italien|Italia"], "Bayern grenzt an Tschechien.|La Baviera confina con la Cechia."],
];
const TRAFFIC: Q[] = [
  [1, "🛑", "Wie sieht das Stoppschild aus?|Com'è fatto il segnale di stop?", "Rot mit acht Ecken|Rosso con otto lati", ["Blau und rund|Blu e rotondo", "Gelb und viereckig|Giallo e quadrato"], "Bei Stopp musst du anhalten.|Allo stop bisogna fermarsi."],
  [1, "🚶", "Wer hat am Zebrastreifen Vorrang?|Chi ha la precedenza sulle strisce?", "Die Fußgänger|I pedoni", ["Niemand|Nessuno", "Nur Lastwagen|Solo i camion"], "Trotzdem schaust du erst links und rechts.|Guarda comunque prima a sinistra e a destra."],
  [2, "🚲", "Was muss ein Fahrrad haben?|Cosa deve avere una bicicletta?", "Licht und Bremsen|Luce e freni", ["Einen Motor|Un motore", "Ein Dach|Un tetto"], "Ohne Bremsen und Licht ist Radfahren gefährlich.|Senza freni e luce andare in bici è pericoloso."],
  [2, "🌙", "Wie wirst du im Dunkeln gut gesehen?|Come ti vedono bene al buio?", "Mit Reflektoren|Con i catarifrangenti", ["Mit schwarzer Kleidung|Con vestiti neri", "Gar nicht|Per niente"], "Reflektoren leuchten im Autolicht.|I catarifrangenti brillano ai fari."],
  [2, "🚏", "Wo wartest du auf den Bus?|Dove aspetti l'autobus?", "An der Haltestelle|Alla fermata", ["Auf der Straße|In mezzo alla strada", "Hinter dem Bus|Dietro il bus"], "Warte hinter der Linie.|Aspetta dietro la linea."],
  [3, "🪖", "Warum trägst du einen Fahrradhelm?|Perché metti il casco in bici?", "Er schützt den Kopf|Protegge la testa", ["Er sieht schön aus|È bello", "Er macht schneller|Fa andare più veloce"], "Bei einem Sturz schützt der Helm.|In una caduta il casco protegge."],
];
const MEDIA: Q[] = [
  [1, "📺", "Welches ist ein Medium?|Quale è un mezzo di comunicazione?", "Die Zeitung|Il giornale", ["Der Apfel|La mela", "Der Stuhl|La sedia"], "Medien geben uns Informationen.|I media ci danno informazioni."],
  [1, "📻", "Womit hörst du Nachrichten?|Con cosa senti le notizie?", "Mit dem Radio|Con la radio", ["Mit dem Hammer|Con il martello", "Mit dem Löffel|Con il cucchiaio"], "Radio, Fernsehen und Zeitung informieren.|Radio, TV e giornali informano."],
  [2, "🔒", "Wem verrätst du dein Passwort?|A chi dici la tua password?", "Niemandem außer den Eltern|A nessuno tranne i genitori", ["Allen Freunden|A tutti gli amici", "Fremden im Internet|Agli sconosciuti online"], "Ein Passwort bleibt geheim.|La password resta segreta."],
  [2, "💬", "Ein Fremder schreibt dir online. Was tust du?|Uno sconosciuto ti scrive online. Cosa fai?", "Eltern fragen|Chiedo ai genitori", ["Adresse verraten|Dico il mio indirizzo", "Treffen ausmachen|Ci do appuntamento"], "Sprich immer mit deinen Eltern.|Parlane sempre con i genitori."],
  [2, "⏱️", "Wie lange sitzt du am Bildschirm?|Quanto stai davanti allo schermo?", "Nur kurz, mit Pausen|Poco, con pause", ["Den ganzen Tag|Tutto il giorno", "Die ganze Nacht|Tutta la notte"], "Die Augen brauchen Pausen.|Gli occhi hanno bisogno di pause."],
  [3, "📢", "Was will Werbung meistens?|Cosa vuole di solito la pubblicità?", "Dass wir etwas kaufen|Che compriamo qualcosa", ["Uns helfen|Aiutarci", "Uns Hausaufgaben geben|Darci compiti"], "Werbung zeigt Produkte schön.|La pubblicità mostra i prodotti in modo bello."],
];
const SOCIETY: Q[] = [
  [1, "🗳️", "Wie entscheidet die Klasse fair?|Come decide la classe in modo giusto?", "Durch Abstimmen|Votando", ["Der Lauteste bestimmt|Decide il più forte", "Das Los der Lehrerin|Lo sceglie la maestra"], "Bei einer Abstimmung zählt jede Stimme.|Con un voto conta ogni voce."],
  [1, "📜", "Wozu gibt es Regeln?|A cosa servono le regole?", "Damit alle gut zusammenleben|Per vivere bene insieme", ["Zum Ärgern|Per far arrabbiare", "Es gibt keine Regeln|Non esistono"], "Regeln schützen uns alle.|Le regole proteggono tutti."],
  [2, "👧", "Welches Recht haben alle Kinder?|Quale diritto hanno tutti i bambini?", "Das Recht auf Bildung|Il diritto all'istruzione", ["Nie zur Schule gehen|Non andare mai a scuola", "Nie lernen|Non imparare mai"], "Es gibt Kinderrechte, z. B. Spielen und Schutz.|Ci sono i diritti dei bambini, come gioco e protezione."],
  [2, "🤗", "Zwei Kinder streiten. Was hilft?|Due bambini litigano. Cosa aiuta?", "Miteinander reden|Parlarsi", ["Schlagen|Picchiarsi", "Beleidigen|Insultarsi"], "Mit Worten lösen wir Streit.|Con le parole si risolve un litigio."],
  [3, "🏛️", "Wer leitet eine Gemeinde?|Chi guida un comune?", "Der Bürgermeister|Il sindaco", ["Der Pilot|Il pilota", "Der Bäcker|Il fornaio"], "Die Bürgermeisterin oder der Bürgermeister.|La sindaca o il sindaco."],
  [3, "🧺", "Was ist ein Bedürfnis?|Qual è un bisogno?", "Trinken|Bere", ["Ein neues Handy|Un nuovo cellulare", "Ein Computerspiel|Un videogioco"], "Bedürfnisse brauchen wir zum Leben.|I bisogni ci servono per vivere."],
];
const TECH: Q[] = [
  [1, "🪚", "Womit sägt man Holz?|Con cosa si sega il legno?", "Mit der Säge|Con la sega", ["Mit dem Löffel|Con il cucchiaio", "Mit dem Pinsel|Con il pennello"], "Die Säge hat Zähne.|La sega ha i denti."],
  [1, "🔨", "Womit schlägt man einen Nagel ein?|Con cosa si pianta un chiodo?", "Mit dem Hammer|Con il martello", ["Mit der Schere|Con le forbici", "Mit dem Kamm|Con il pettine"], "Der Hammer schlägt den Nagel ein.|Il martello pianta il chiodo."],
  [2, "🪛", "Womit dreht man eine Schraube?|Con cosa si gira una vite?", "Mit dem Schraubenzieher|Con il cacciavite", ["Mit dem Hammer|Con il martello", "Mit der Zange allein|Solo con le pinze"], "Der Schraubenzieher passt in den Schlitz.|Il cacciavite entra nella fessura."],
  [2, "🏗️", "Welche Form ist besonders stabil?|Quale forma è molto stabile?", "Das Dreieck|Il triangolo", ["Der Kreis|Il cerchio", "Der Bogen aus Papier|L'arco di carta"], "Dreiecke verbiegen sich kaum.|I triangoli si deformano poco."],
  [2, "🛞", "Was hilft Dingen beim Rollen?|Cosa aiuta le cose a rotolare?", "Das Rad|La ruota", ["Der Würfel|Il cubo", "Das Brett allein|La sola tavola"], "Räder rollen leicht.|Le ruote rotolano facilmente."],
  [3, "⚖️", "Was kann man mit einer Waage messen?|Cosa si misura con una bilancia?", "Das Gewicht|Il peso", ["Die Zeit|Il tempo", "Die Farbe|Il colore"], "Die Waage zeigt, wie schwer etwas ist.|La bilancia mostra quanto pesa qualcosa."],
];

export const HSU3_DEFS: ExerciseDef<ExerciseLevel>[] = [
  groupAsk("hsu3_vertebrates", "hsu-natur", "Tierklassen|Classi di animali", VERTEBRATES),
  bank("hsu3_animals", "hsu-natur", "Tiere kennen|Conoscere gli animali", ANIMALS),
  bank("hsu3_chain", "hsu-natur", "Nahrungskette|Catena alimentare", CHAIN),
  bank("hsu3_habitat", "hsu-natur", "Lebensräume|Habitat", HABITAT),
  bank("hsu3_material", "hsu-natur", "Stoffe und Magnete|Materiali e calamite", MATERIAL),
  bank("hsu3_water", "hsu-natur", "Wasser und Wetter|Acqua e tempo", WATER),
  firstOf("hsu3_watercycle", "hsu-natur", "Kreislauf des Wassers|Ciclo dell'acqua", "Was passiert zuerst?|Cosa succede prima?", ["Wasser verdunstet|L'acqua evapora", "Wolken entstehen|Si formano le nuvole", "Es regnet|Piove"], "Verdunsten, Wolken, Regen.|Evaporazione, nuvole, pioggia."),
  bank("hsu3_energy", "hsu-natur", "Strom und Energie|Corrente ed energia", ENERGY),
  groupAsk("hsu3_waste", "hsu-natur", "Müll trennen|Differenziare i rifiuti", WASTE),
  bank("hsu3_body", "hsu-koerper", "Körper und Gesundheit|Corpo e salute", BODY),
  firstOf("hsu3_digestion", "hsu-koerper", "Der Weg der Nahrung|Il percorso del cibo", "Wohin kommt das Essen zuerst?|Dove va prima il cibo?", ["Mund|bocca", "Speiseröhre|esofago", "Magen|stomaco", "Darm|intestino"], "Mund, Speiseröhre, Magen, Darm.|Bocca, esofago, stomaco, intestino."),
  firstOf("hsu3_life_stages", "hsu-koerper", "Lebensabschnitte|Fasi della vita", "Was kommt zuerst im Leben?|Cosa viene prima nella vita?", ["Baby|neonato", "Kind|bambino", "Jugendlicher|adolescente", "Erwachsener|adulto", "Senior|anziano"], "Wir werden älter, Schritt für Schritt.|Cresciamo, passo dopo passo."),
  firstOf("hsu3_eras", "hsu-zeit", "Zeitreise|Viaggio nel tempo", "Was war zuerst?|Cosa c'era prima?", ["Steinzeit|età della pietra", "Römerzeit|età dei Romani", "Mittelalter mit Rittern|Medioevo con i cavalieri", "Heute|Oggi"], "Steinzeit, Römer, Mittelalter, Heute.|Età della pietra, Romani, Medioevo, oggi."),
  cycle("hsu3_weekday", "hsu-zeit", "Wochentage|Giorni della settimana", ["Montag|lunedì", "Dienstag|martedì", "Mittwoch|mercoledì", "Donnerstag|giovedì", "Freitag|venerdì", "Samstag|sabato", "Sonntag|domenica"], true, "Sieben Tage bilden eine Woche.|Sette giorni formano una settimana."),
  cycle("hsu3_month", "hsu-zeit", "Monate|Mesi", ["Januar|gennaio", "Februar|febbraio", "März|marzo", "April|aprile", "Mai|maggio", "Juni|giugno", "Juli|luglio", "August|agosto", "September|settembre", "Oktober|ottobre", "November|novembre", "Dezember|dicembre"], true, "Zwölf Monate bilden ein Jahr.|Dodici mesi formano un anno."),
  bank("hsu3_directions", "hsu-raum", "Himmelsrichtungen|Punti cardinali", DIRECTIONS),
  bank("hsu3_bavaria", "hsu-raum", "Bayern und Deutschland|Baviera e Germania", BAVARIA),
  bank("hsu3_traffic", "hsu-raum", "Sicher im Verkehr|Sicuri nel traffico", TRAFFIC),
  bank("hsu3_media", "hsu-gesellschaft", "Medien|Media", MEDIA),
  bank("hsu3_society", "hsu-gesellschaft", "Zusammenleben|Convivenza", SOCIETY),
  bank("hsu3_tech", "hsu-technik", "Technik und Werkzeug|Tecnica e attrezzi", TECH),
];
