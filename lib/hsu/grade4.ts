// HSU classe 4 (LehrplanPLUS HSU 3/4): temi più ampi, frasi brevi, risposte a tocco.
// Temi: Germania, Baviera ed Europa, storia, elettricità e magneti, piante e animali, ambiente,
// corpo, traffico in bicicletta, media, democrazia, tecnica.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { bank, firstOf, groupAsk, type Group, type Q } from "./engine.ts";

const KINDS: Group[] = [
  { name: "Säugetier|mammifero", ask: "Welches Tier ist ein Säugetier?|Quale animale è un mammifero?", hint: "Säugetiere säugen ihre Jungen mit Milch.|I mammiferi allattano i piccoli.",
    items: [["🐮", "Kuh|mucca"], ["🐶", "Hund|cane"], ["🐭", "Maus|topo"], ["🦇", "Fledermaus|pipistrello"], ["🐬", "Delfin|delfino"], ["🐵", "Affe|scimmia"]] },
  { name: "Vogel|uccello", ask: "Welches Tier ist ein Vogel?|Quale animale è un uccello?", hint: "Alle Vögel haben Federn.|Tutti gli uccelli hanno le piume.",
    items: [["🐔", "Huhn|gallina"], ["🦉", "Eule|gufo"], ["🐧", "Pinguin|pinguino"], ["🦅", "Adler|aquila"], ["🦢", "Schwan|cigno"]] },
  { name: "Fisch|pesce", ask: "Welches Tier ist ein Fisch?|Quale animale è un pesce?", hint: "Fische atmen mit Kiemen.|I pesci respirano con le branchie.",
    items: [["🐟", "Forelle|trota"], ["🐠", "Zierfisch|pesce d'acquario"], ["🦈", "Hai|squalo"]] },
  { name: "Reptil|rettile", ask: "Welches Tier ist ein Reptil?|Quale animale è un rettile?", hint: "Reptilien haben Schuppen oder einen Panzer.|I rettili hanno squame o un guscio.",
    items: [["🐍", "Schlange|serpente"], ["🦎", "Eidechse|lucertola"], ["🐢", "Schildkröte|tartaruga"], ["🐊", "Krokodil|coccodrillo"]] },
  { name: "Insekt|insetto", ask: "Welches Tier ist ein Insekt?|Quale animale è un insetto?", hint: "Insekten haben sechs Beine.|Gli insetti hanno sei zampe.",
    items: [["🐝", "Biene|ape"], ["🐜", "Ameise|formica"], ["🦋", "Schmetterling|farfalla"], ["🐞", "Marienkäfer|coccinella"]] },
];
const WASTE: Group[] = [
  { name: "Papier|carta", ask: "Was gehört ins Altpapier?|Cosa va nella carta?", hint: "Papier und Karton werden recycelt.|Carta e cartone vengono riciclati.",
    items: [["📰", "Zeitung|giornale"], ["📦", "Karton|cartone"], ["📕", "altes Heft|vecchio quaderno"]] },
  { name: "Bioabfall|rifiuti organici", ask: "Was gehört in den Biomüll?|Cosa va nell'umido?", hint: "Aus Essensresten wird Kompost.|Dagli avanzi si ricava il compost.",
    items: [["🍌", "Bananenschale|buccia di banana"], ["🍎", "Apfelrest|torsolo di mela"], ["🥚", "Eierschale|guscio d'uovo"]] },
  { name: "Verpackung|imballaggi", ask: "Was gehört in den Gelben Sack?|Cosa va nel sacco giallo?", hint: "Plastik- und Metallverpackungen: meist gelber Sack.|Imballaggi di plastica e metallo: di solito sacco giallo.",
    items: [["🧴", "Plastikflasche|bottiglia di plastica"], ["🥫", "Konservendose|lattina"], ["🥛", "Joghurtbecher|vasetto di yogurt"]] },
  { name: "Glas|vetro", ask: "Was gehört in den Glascontainer?|Cosa va nel contenitore del vetro?", hint: "Glas kann immer wieder eingeschmolzen werden.|Il vetro si può fondere sempre di nuovo.",
    items: [["🍾", "Glasflasche|bottiglia di vetro"], ["🫙", "Marmeladenglas|vasetto di marmellata"]] },
];

const GERMANY: Q[] = [
  [1, "🇩🇪", "Wie viele Bundesländer hat Deutschland?|Quanti Länder ha la Germania?", "16|16", ["10|10", "12|12", "20|20"], "Bayern ist eins von 16 Bundesländern.|La Baviera è uno dei 16 Länder."],
  [1, "🇩🇪", "Welches Bundesland ist das flächengrößte?|Quale Land è il più grande per superficie?", "Bayern|Baviera", ["Sachsen|Sassonia", "Hessen|Assia", "Saarland|Saarland"], "Bayern ist das größte Bundesland.|La Baviera è il Land più grande."],
  [2, "🌊", "Welches Meer liegt im Norden Deutschlands?|Quale mare è a nord della Germania?", "Die Nordsee|Il Mare del Nord", ["Das Schwarze Meer|Il Mar Nero", "Das Rote Meer|Il Mar Rosso"], "Auch die Ostsee liegt im Norden.|Anche il Mar Baltico è a nord."],
  [2, "🏞️", "Welcher Fluss fließt durch Köln?|Quale fiume passa per Colonia?", "Der Rhein|Il Reno", ["Die Isar|L'Isar", "Die Donau|Il Danubio"], "Der Rhein ist ein großer Fluss im Westen.|Il Reno è un grande fiume a ovest."],
  [2, "🏙️", "Welche dieser Städte ist selbst ein Bundesland?|Quale di queste città è anche un Land?", "Hamburg|Amburgo", ["München|Monaco", "Köln|Colonia", "Nürnberg|Norimberga"], "Berlin, Hamburg und Bremen sind Stadtstaaten.|Berlino, Amburgo e Brema sono città-stato."],
  [3, "🧭", "Wie viele Nachbarländer hat Deutschland?|Quanti paesi confinanti ha la Germania?", "9|9", ["5|5", "7|7", "12|12"], "Z. B. Frankreich, Polen und Österreich.|Per esempio Francia, Polonia e Austria."],
  [3, "🏛️", "Wo sitzt die Regierung Deutschlands?|Dove ha sede il governo tedesco?", "In Berlin|A Berlino", ["In München|A Monaco", "In Hamburg|Ad Amburgo"], "Berlin ist die Hauptstadt.|Berlino è la capitale."],
];
const BAVARIA: Q[] = [
  [1, "🏙️", "Was ist die Landeshauptstadt von Bayern?|Qual è il capoluogo della Baviera?", "München|Monaco", ["Nürnberg|Norimberga", "Augsburg|Augusta", "Würzburg|Würzburg"], "München liegt an der Isar.|Monaco sorge sull'Isar."],
  [1, "🔢", "In wie viele Regierungsbezirke ist Bayern geteilt?|In quanti distretti è divisa la Baviera?", "7|7", ["3|3", "5|5", "12|12"], "Z. B. Oberbayern, Schwaben und Unterfranken.|Per esempio Alta Baviera, Svevia e Bassa Franconia."],
  [2, "🏰", "Wer ließ Schloss Neuschwanstein bauen?|Chi fece costruire il castello di Neuschwanstein?", "König Ludwig II.|Re Ludovico II", ["Kaiser Karl|Carlo Magno", "Napoleon|Napoleone"], "Das Schloss liegt in den Alpen.|Il castello è tra le Alpi."],
  [2, "🌊", "An welchem Fluss liegt Regensburg?|Su quale fiume si trova Regensburg?", "An der Donau|Sul Danubio", ["Am Rhein|Sul Reno", "An der Elbe|Sull'Elba"], "Regensburg ist eine alte Stadt an der Donau.|Regensburg è una vecchia città sul Danubio."],
  [2, "🌊", "An welchem Fluss liegt Würzburg?|Su quale fiume si trova Würzburg?", "Am Main|Sul Meno", ["Am Inn|Sull'Inn", "An der Isar|Sull'Isar"], "Würzburg liegt in Unterfranken am Main.|Würzburg è in Bassa Franconia sul Meno."],
  [3, "⛰️", "Wo liegt die Zugspitze?|Dov'è la Zugspitze?", "An der Grenze zu Österreich|Al confine con l'Austria", ["Am Meer|Sul mare", "In Hamburg|Ad Amburgo"], "Sie ist 2962 Meter hoch.|È alta 2962 metri."],
  [3, "🏞️", "Wie heißt der größte See, der ganz in Bayern liegt?|Come si chiama il lago più grande tutto in Baviera?", "Der Chiemsee|Il Chiemsee", ["Der Bodensee|Il lago di Costanza", "Der Müggelsee|Il Müggelsee"], "Der Chiemsee wird «Bayerisches Meer» genannt.|Il Chiemsee è detto «mare bavarese»."],
];
const EUROPE: Q[] = [
  [1, "🇫🇷", "Was ist die Hauptstadt von Frankreich?|Qual è la capitale della Francia?", "Paris|Parigi", ["Rom|Roma", "Madrid|Madrid", "Wien|Vienna"], "Paris liegt an der Seine.|Parigi sorge sulla Senna."],
  [1, "🇮🇹", "Was ist die Hauptstadt von Italien?|Qual è la capitale dell'Italia?", "Rom|Roma", ["Paris|Parigi", "Bern|Berna", "Madrid|Madrid"], "Rom ist die Hauptstadt Italiens.|Roma è la capitale d'Italia."],
  [1, "🇦🇹", "Was ist die Hauptstadt von Österreich?|Qual è la capitale dell'Austria?", "Wien|Vienna", ["Berlin|Berlino", "Prag|Praga", "Bern|Berna"], "Wien liegt an der Donau.|Vienna sorge sul Danubio."],
  [2, "🇪🇸", "Was ist die Hauptstadt von Spanien?|Qual è la capitale della Spagna?", "Madrid|Madrid", ["Lissabon|Lisbona", "Rom|Roma", "Paris|Parigi"], "Madrid liegt in der Mitte Spaniens.|Madrid è al centro della Spagna."],
  [2, "🇨🇭", "Was ist die Hauptstadt der Schweiz?|Qual è la capitale della Svizzera?", "Bern|Berna", ["Zürich|Zurigo", "Genf|Ginevra", "Wien|Vienna"], "Bern ist der Regierungssitz.|Berna è la sede del governo."],
  [2, "🇵🇱", "Was ist die Hauptstadt von Polen?|Qual è la capitale della Polonia?", "Warschau|Varsavia", ["Prag|Praga", "Berlin|Berlino", "Budapest|Budapest"], "Warschau liegt an der Weichsel.|Varsavia sorge sulla Vistola."],
  [2, "🇨🇿", "Was ist die Hauptstadt von Tschechien?|Qual è la capitale della Cechia?", "Prag|Praga", ["Warschau|Varsavia", "Wien|Vienna", "Budapest|Budapest"], "Prag liegt an der Moldau.|Praga sorge sulla Moldava."],
  [3, "🇪🇺", "Was ist die Europäische Union?|Cos'è l'Unione Europea?", "Ein Zusammenschluss vieler Länder|Un'unione di molti paesi", ["Ein Fußballverein|Una squadra di calcio", "Ein Fluss|Un fiume"], "Viele Länder arbeiten zusammen.|Molti paesi collaborano."],
  [3, "💶", "Womit zahlt man in Deutschland?|Con cosa si paga in Germania?", "Mit Euro|Con l'euro", ["Mit Dollar|Con i dollari", "Mit Franken|Con i franchi"], "Der Euro gilt in vielen EU-Ländern.|L'euro vale in molti paesi dell'UE."],
];
const HISTORY: Q[] = [
  [1, "📅", "Wie viele Jahre hat ein Jahrhundert?|Quanti anni ha un secolo?", "100|100", ["10|10", "50|50", "1000|1000"], "Hundert Jahre sind ein Jahrhundert.|Cento anni fanno un secolo."],
  [1, "📅", "Wie viele Jahre hat ein Jahrzehnt?|Quanti anni ha un decennio?", "10|10", ["5|5", "100|100", "20|20"], "Zehn Jahre sind ein Jahrzehnt.|Dieci anni fanno un decennio."],
  [2, "🗓️", "Wie viele Tage hat ein Schaltjahr?|Quanti giorni ha un anno bisestile?", "366|366", ["365|365", "364|364", "360|360"], "Im Schaltjahr hat der Februar 29 Tage.|Nell'anno bisestile febbraio ha 29 giorni."],
  [2, "🏰", "Wo wohnten Ritter im Mittelalter?|Dove abitavano i cavalieri nel Medioevo?", "Auf Burgen|Nei castelli", ["In Hochhäusern|In grattacieli", "In Zelten im Weltall|In tende nello spazio"], "Burgen schützten vor Feinden.|I castelli difendevano dai nemici."],
  [2, "📖", "Wer erfand den Buchdruck mit beweglichen Lettern?|Chi inventò la stampa a caratteri mobili?", "Johannes Gutenberg|Johannes Gutenberg", ["Albert Einstein|Albert Einstein", "Ludwig II.|Ludovico II"], "Gutenberg lebte vor über 500 Jahren.|Gutenberg visse più di 500 anni fa."],
  [3, "🧱", "Wann fiel die Berliner Mauer?|Quando cadde il Muro di Berlino?", "1989|1989", ["1945|1945", "1961|1961", "2005|2005"], "Am 9. November 1989 öffnete sie sich.|Il 9 novembre 1989 si aprì."],
  [3, "🎉", "Wann ist der Tag der Deutschen Einheit?|Quando è il giorno dell'Unità tedesca?", "3. Oktober|3 ottobre", ["1. Mai|1° maggio", "24. Dezember|24 dicembre", "6. Januar|6 gennaio"], "Das ist ein Feiertag.|È un giorno festivo."],
];
const ELECTRIC: Q[] = [
  [1, "🔌", "Was passiert, wenn der Schalter aus ist?|Cosa succede se l'interruttore è spento?", "Der Stromkreis ist offen|Il circuito è aperto", ["Die Lampe leuchtet heller|La lampadina si accende di più", "Es wird laut|Fa rumore"], "Ohne geschlossenen Kreis fließt kein Strom.|Senza circuito chiuso non passa corrente."],
  [1, "💡", "Welches Material leitet Strom gut?|Quale materiale conduce bene la corrente?", "Kupfer|Rame", ["Gummi|Gomma", "Holz|Legno", "Plastik|Plastica"], "Kabel haben Kupferdrähte.|I cavi hanno fili di rame."],
  [2, "🧤", "Welches Material schützt vor Strom?|Quale materiale protegge dalla corrente?", "Plastik und Gummi|Plastica e gomma", ["Eisen|Ferro", "Kupfer|Rame"], "Kabel haben außen eine Hülle aus Plastik.|I cavi hanno fuori un rivestimento di plastica."],
  [2, "⚠️", "Was tust du nie mit einer Steckdose?|Cosa non fai mai con una presa?", "Gegenstände hineinstecken|Infilarci oggetti", ["Den Stecker richtig einstecken|Infilare bene la spina", "Nichts davon|Niente"], "Steckdosen sind lebensgefährlich.|Le prese sono pericolosissime."],
  [3, "🧲", "Zwei gleiche Magnetpole …|Due poli magnetici uguali …", "stoßen sich ab|si respingono", ["ziehen sich an|si attraggono", "verschmelzen|si fondono"], "Gleich stößt ab, verschieden zieht an.|Uguali si respingono, diversi si attraggono."],
  [3, "🧲", "Zwei verschiedene Magnetpole …|Due poli magnetici diversi …", "ziehen sich an|si attraggono", ["stoßen sich ab|si respingono", "passieren nichts|non succede nulla"], "Nordpol und Südpol ziehen sich an.|Polo nord e polo sud si attraggono."],
  [3, "🧭", "Wohin zeigt die Kompassnadel?|Dove punta l'ago della bussola?", "Nach Norden|Verso nord", ["Nach Süden|Verso sud", "Zur Sonne|Verso il sole"], "Die Erde ist wie ein großer Magnet.|La Terra è come una grande calamita."],
];
const NATURE: Q[] = [
  [1, "🌬️", "Was nehmen wir beim Atmen aus der Luft auf?|Cosa prendiamo dall'aria respirando?", "Sauerstoff|Ossigeno", ["Staub|Polvere", "Wasser|Acqua"], "Ohne Sauerstoff können wir nicht leben.|Senza ossigeno non si vive."],
  [1, "🌳", "Was geben Pflanzen an die Luft ab?|Cosa rilasciano le piante nell'aria?", "Sauerstoff|Ossigeno", ["Rauch|Fumo", "Staub|Polvere"], "Grüne Pflanzen machen Sauerstoff.|Le piante verdi producono ossigeno."],
  [2, "☀️", "Was braucht eine grüne Pflanze zum Wachsen?|Di cosa ha bisogno una pianta verde per crescere?", "Licht, Wasser und Luft|Luce, acqua e aria", ["Nur Dunkelheit|Solo buio", "Nur Süßes|Solo dolci"], "Mit Licht stellt sie ihre Nahrung her.|Con la luce produce il suo cibo."],
  [2, "🌼", "Wie kommt Pollen von Blüte zu Blüte?|Come va il polline da fiore a fiore?", "Durch Bienen und Wind|Con le api e il vento", ["Durch Fische|Con i pesci", "Mit der Post|Per posta"], "So entstehen Früchte und Samen.|Così nascono frutti e semi."],
  [2, "🦔", "Welches Tier hält Winterschlaf?|Quale animale va in letargo?", "Der Igel|Il riccio", ["Der Hase|La lepre", "Der Fuchs|La volpe", "Der Spatz|Il passero"], "Der Igel schläft von Herbst bis Frühling.|Il riccio dorme da autunno a primavera."],
  [3, "🐛", "Wie wird aus einer Raupe ein Schmetterling?|Come un bruco diventa farfalla?", "Über die Puppe|Passando per la crisalide", ["Durch Waschen|Lavandosi", "Gar nicht|Non succede"], "Ei, Raupe, Puppe, Schmetterling.|Uovo, bruco, crisalide, farfalla."],
  [3, "🌍", "Wie hilfst du der Umwelt?|Come aiuti l'ambiente?", "Müll vermeiden und trennen|Evitando e separando i rifiuti", ["Müll in den Wald werfen|Gettando i rifiuti nel bosco", "Wasser laufen lassen|Lasciando scorrere l'acqua"], "Weniger Müll schützt die Natur.|Meno rifiuti proteggono la natura."],
  [3, "♻️", "Was ist besser für die Umwelt?|Cosa è meglio per l'ambiente?", "Eine Mehrwegflasche|Una bottiglia riutilizzabile", ["Eine Einwegflasche|Una bottiglia usa e getta", "Einen Plastikbecher|Un bicchiere di plastica"], "Mehrwegflaschen werden oft wiederverwendet.|Le bottiglie riutilizzabili si usano più volte."],
];
const BODY: Q[] = [
  [1, "🦷", "Wie viele Milchzähne hat ein Kind?|Quanti denti da latte ha un bambino?", "20|20", ["10|10", "32|32", "50|50"], "Danach wachsen die bleibenden Zähne.|Poi crescono i denti permanenti."],
  [2, "🦷", "Wie viele Zähne hat ein Erwachsener höchstens?|Quanti denti ha al massimo un adulto?", "32|32", ["20|20", "12|12", "40|40"], "Mit den Weisheitszähnen sind es bis zu 32.|Con i denti del giudizio sono fino a 32."],
  [2, "🩸", "Was transportiert das Blut?|Cosa trasporta il sangue?", "Sauerstoff und Nährstoffe|Ossigeno e nutrienti", ["Briefe|Lettere", "Musik|Musica"], "Das Herz pumpt das Blut durch den Körper.|Il cuore pompa il sangue nel corpo."],
  [2, "🍽️", "Was gehört in eine gesunde Mahlzeit?|Cosa sta in un pasto sano?", "Gemüse, Obst und Vollkorn|Verdura, frutta e cereali integrali", ["Nur Süßes|Solo dolci", "Nur Chips|Solo patatine"], "Abwechslung ist gesund.|La varietà fa bene."],
  [3, "🧠", "Was steuert unseren Körper?|Cosa comanda il nostro corpo?", "Das Gehirn|Il cervello", ["Der Magen|Lo stomaco", "Das Knie|Il ginocchio"], "Nerven leiten Signale.|I nervi portano i segnali."],
  [3, "🏃", "Was passiert mit dem Puls beim Rennen?|Cosa succede al battito correndo?", "Er wird schneller|Diventa più veloce", ["Er bleibt stehen|Si ferma", "Er wird langsamer|Rallenta"], "Das Herz pumpt mehr Blut.|Il cuore pompa più sangue."],
  [3, "🧴", "Wozu ist Schlaf wichtig?|A cosa serve il sonno?", "Der Körper erholt sich|Il corpo si riposa", ["Man wird nur müder|Si diventa solo più stanchi", "Gar nicht|A niente"], "Im Schlaf erholt sich der Körper.|Dormendo il corpo si ricarica."],
];
const TRAFFIC: Q[] = [
  [1, "🚦", "Wer hat bei «rechts vor links» Vorfahrt?|Chi ha la precedenza con «destra prima di sinistra»?", "Wer von rechts kommt|Chi arriva da destra", ["Wer von links kommt|Chi arriva da sinistra", "Der Schnellere|Il più veloce"], "Ohne Schilder gilt: rechts vor links.|Senza segnali vale: destra prima di sinistra."],
  [1, "🔻", "Was bedeutet das Dreieck mit der Spitze nach unten?|Cosa significa il triangolo con la punta in basso?", "Vorfahrt gewähren|Dare la precedenza", ["Parken erlaubt|Parcheggio consentito", "Schneller fahren|Andare più veloci"], "Du musst anderen den Vortritt lassen.|Devi lasciar passare gli altri."],
  [2, "🚲", "Wie zeigst du mit dem Arm «Ich biege links ab»?|Come indichi con il braccio «giro a sinistra»?", "Linken Arm seitlich ausstrecken|Allungo il braccio sinistro di lato", ["Beide Arme nach oben|Entrambe le braccia in alto", "Gar nicht zeigen|Non indico"], "Vorher schaust du nach hinten.|Prima guardi dietro."],
  [2, "👀", "Was machst du vor dem Abbiegen mit dem Fahrrad?|Cosa fai prima di girare in bici?", "Über die Schulter schauen|Guardo oltre la spalla", ["Die Augen schließen|Chiudo gli occhi", "Schneller fahren|Vado più veloce"], "Der Schulterblick zeigt dir den Verkehr hinter dir.|Guardare dietro mostra il traffico."],
  [2, "🚏", "Wo kannst du sicher die Straße überqueren?|Dove attraversi la strada in sicurezza?", "An Ampel oder Zebrastreifen|Al semaforo o alle strisce", ["Hinter einer Kurve|Dietro una curva", "Zwischen parkenden Autos|Tra auto parcheggiate"], "Dort sehen dich die Autofahrer gut.|Lì i conducenti ti vedono bene."],
  [3, "🌧️", "Was ist bei Regen auf dem Fahrrad wichtig?|Cosa è importante in bici con la pioggia?", "Langsamer fahren, früher bremsen|Andare piano e frenare prima", ["Schneller fahren|Andare più veloci", "Freihändig fahren|Senza mani"], "Der Bremsweg ist länger.|Lo spazio di frenata è più lungo."],
  [3, "🌙", "Was braucht dein Fahrrad im Dunkeln?|Cosa serve alla bici al buio?", "Vorder- und Rücklicht|Luce anteriore e posteriore", ["Eine Hupe aus dem Auto|Un clacson d'auto", "Ein Segel|Una vela"], "Man muss gesehen werden.|Bisogna essere visti."],
];
const MEDIA: Q[] = [
  [1, "🧐", "Welcher Satz ist ein Fakt?|Quale frase è un fatto?", "Wasser kocht bei 100 °C|L'acqua bolle a 100 °C", ["Eis ist am leckersten|Il gelato è il più buono", "Montag ist doof|Il lunedì è brutto"], "Ein Fakt kann man prüfen.|Un fatto si può verificare."],
  [1, "🧚", "Was ist ein Märchen?|Cos'è una fiaba?", "Eine erfundene Geschichte|Una storia inventata", ["Ein Wetterbericht|Un bollettino meteo", "Eine Nachricht|Una notizia"], "Märchen sind nicht wahr.|Le fiabe non sono vere."],
  [2, "📢", "Wozu macht man Werbung?|Perché si fa pubblicità?", "Damit man etwas kauft|Perché si compri qualcosa", ["Um Hausaufgaben zu geben|Per dare compiti", "Um zu lernen|Per imparare"], "Werbung preist Produkte an.|La pubblicità promuove prodotti."],
  [2, "🔒", "Was gehört NICHT ins Internet?|Cosa NON va su internet?", "Meine Adresse und Passwörter|Il mio indirizzo e le password", ["Ein Bild einer Blume|Una foto di un fiore", "Ein Witz|Una barzelletta"], "Persönliche Daten bleiben privat.|I dati personali restano privati."],
  [3, "📺", "Wie erkennst du eine verlässliche Nachricht?|Come riconosci una notizia affidabile?", "Mehrere gute Quellen sagen dasselbe|Più fonti affidabili dicono lo stesso", ["Sie ist laut geschrieben|È scritta a lettere grandi", "Sie hat viele Smileys|Ha molte faccine"], "Vergleiche immer mehrere Quellen.|Confronta sempre più fonti."],
  [3, "📱", "Wie lange sollte Bildschirmzeit am Stück dauern?|Quanto dovrebbe durare il tempo davanti allo schermo?", "Nicht zu lang, mit Pausen|Non troppo, con pause", ["Stundenlang ohne Pause|Per ore senza pause", "Die ganze Nacht|Tutta la notte"], "Pausen schonen die Augen.|Le pause riposano gli occhi."],
];
const DEMOCRACY: Q[] = [
  [1, "🗳️", "Wie wählt man den Klassensprecher fair?|Come si elegge il rappresentante di classe?", "Durch geheime Wahl|Con voto segreto", ["Der Lauteste gewinnt|Vince il più forte", "Er wird ausgelost|Si tira a sorte"], "Jede Stimme zählt gleich.|Ogni voto vale lo stesso."],
  [1, "🏛️", "Wer leitet eine Gemeinde?|Chi guida un comune?", "Der Bürgermeister|Il sindaco", ["Der Postbote|Il postino", "Der Pilot|Il pilota"], "Die Bürgermeisterin oder der Bürgermeister.|La sindaca o il sindaco."],
  [2, "📘", "Wie heißt die Verfassung Deutschlands?|Come si chiama la costituzione tedesca?", "Grundgesetz|Grundgesetz", ["Zauberbuch|Libro magico", "Schulordnung|Regolamento scolastico"], "Das Grundgesetz gilt seit 1949.|La Grundgesetz vale dal 1949."],
  [2, "👧", "Was sagen die Kinderrechte?|Cosa dicono i diritti dei bambini?", "Kinder haben ein Recht auf Schutz und Bildung|I bambini hanno diritto a protezione e istruzione", ["Kinder müssen arbeiten|I bambini devono lavorare", "Kinder haben keine Rechte|I bambini non hanno diritti"], "Alle Kinder haben Rechte.|Tutti i bambini hanno diritti."],
  [3, "🤝", "Wozu gibt es Gesetze?|A cosa servono le leggi?", "Damit alle sicher zusammenleben|Per vivere sicuri insieme", ["Zum Ärgern|Per far arrabbiare", "Nur für Erwachsene|Solo per gli adulti"], "Gesetze gelten für alle.|Le leggi valgono per tutti."],
  [3, "🧑‍⚖️", "Wer macht in einer Gemeinde die Beschlüsse?|Chi prende le decisioni in un comune?", "Der Gemeinderat|Il consiglio comunale", ["Die Feuerwehr|I pompieri", "Die Post|La posta"], "Der Rat wird von den Bürgern gewählt.|Il consiglio è eletto dai cittadini."],
];
const MAPS: Q[] = [
  [1, "🗺️", "Was erklärt die Zeichen auf einer Karte?|Cosa spiega i simboli di una mappa?", "Die Legende|La legenda", ["Der Rand|Il bordo", "Die Farbe|Il colore"], "In der Legende steht, was die Zeichen bedeuten.|Nella legenda c'è il significato dei simboli."],
  [1, "🧭", "Wo liegt Norden auf den meisten Karten?|Dov'è il nord sulla maggior parte delle mappe?", "Oben|In alto", ["Unten|In basso", "Links|A sinistra"], "Meist ist Norden oben.|Di solito il nord è in alto."],
  [2, "📏", "Was zeigt der Maßstab auf einer Karte?|Cosa mostra la scala di una mappa?", "Wie klein die Karte gezeichnet ist|Quanto è rimpicciolita la mappa", ["Das Wetter|Il tempo", "Die Zeit|L'ora"], "1 cm auf der Karte entspricht mehr in Wirklichkeit.|1 cm sulla mappa equivale a di più nella realtà."],
  [2, "🛰️", "Was zeigt ein Luftbild?|Cosa mostra una foto aerea?", "Die Gegend von oben|La zona vista dall'alto", ["Nur Zahlen|Solo numeri", "Das Innere eines Hauses|L'interno di una casa"], "Luftbilder werden aus Flugzeugen gemacht.|Le foto aeree si fanno da aerei."],
  [2, "🏔️", "Was bedeutet Braun auf Landkarten oft?|Cosa significa spesso il marrone sulle mappe?", "Berge und Hügel|Montagne e colline", ["Wasser|Acqua", "Wiesen|Prati"], "Blau ist Wasser, Grün ist Tiefland.|Il blu è acqua, il verde è pianura."],
];
const TECH: Q[] = [
  [1, "🏗️", "Welche Form macht Bauten stabil?|Quale forma rende stabili le costruzioni?", "Das Dreieck|Il triangolo", ["Der Kreis allein|Il cerchio da solo", "Die Welle|L'onda"], "Dreiecke verbiegen sich kaum.|I triangoli si deformano poco."],
  [2, "⚖️", "Wozu nutzt man einen Hebel?|A cosa serve una leva?", "Um mit weniger Kraft zu heben|Per sollevare con meno forza", ["Um Wasser zu kochen|Per far bollire l'acqua", "Um zu malen|Per dipingere"], "Eine Wippe ist ein Hebel.|Un'altalena a bilico è una leva."],
  [2, "⛰️", "Warum nutzt man eine Rampe?|Perché si usa una rampa?", "Man braucht weniger Kraft nach oben|Serve meno forza per salire", ["Man wird schwerer|Si diventa più pesanti", "Es geht nie|Non funziona mai"], "Ein langer Weg braucht weniger Kraft.|Un percorso lungo richiede meno forza."],
  [2, "⚙️", "Was überträgt Bewegung in einer Uhr?|Cosa trasmette il movimento in un orologio?", "Zahnräder|Ingranaggi", ["Wasser|Acqua", "Papier|Carta"], "Zahnräder greifen ineinander.|Gli ingranaggi si incastrano."],
  [3, "👷", "Wer plant ein Haus?|Chi progetta una casa?", "Die Architektin|L'architetta", ["Die Bäckerin|La fornaia", "Die Pilotin|La pilota"], "Danach bauen Maurer und Zimmerer.|Poi lo costruiscono muratori e carpentieri."],
  [3, "🌉", "Warum haben Brücken oft Dreiecke aus Stahl?|Perché i ponti hanno spesso triangoli d'acciaio?", "Weil sie stabil sind|Perché sono stabili", ["Weil es hübsch aussieht|Perché sono belli", "Aus Versehen|Per caso"], "Fachwerk aus Dreiecken trägt viel.|Un traliccio di triangoli regge molto."],
];

export const HSU4_DEFS: ExerciseDef<ExerciseLevel>[] = [
  groupAsk("hsu4_kinds", "hsu-natur", "Tiere ordnen|Classificare gli animali", KINDS),
  bank("hsu4_nature", "hsu-natur", "Pflanzen, Tiere, Umwelt|Piante, animali, ambiente", NATURE),
  groupAsk("hsu4_waste", "hsu-natur", "Müll trennen|Differenziare i rifiuti", WASTE),
  bank("hsu4_electric", "hsu-natur", "Strom und Magnete|Corrente e calamite", ELECTRIC),
  firstOf("hsu4_digestion", "hsu-koerper", "Verdauung|Digestione", "Wohin kommt das Essen zuerst?|Dove va prima il cibo?", ["Mund|bocca", "Speiseröhre|esofago", "Magen|stomaco", "Dünndarm|intestino tenue", "Dickdarm|intestino crasso"], "Mund, Speiseröhre, Magen, Dünndarm, Dickdarm.|Bocca, esofago, stomaco, intestino tenue, crasso."),
  firstOf("hsu4_watercycle", "hsu-natur", "Kreislauf des Wassers|Ciclo dell'acqua", "Was passiert zuerst?|Cosa succede prima?", ["Wasser verdunstet|L'acqua evapora", "Wolken bilden sich|Si formano le nuvole", "Es regnet oder schneit|Piove o nevica", "Das Wasser fließt im Bach|L'acqua scorre nel ruscello"], "Verdunsten, Wolken, Regen, Bach.|Evaporazione, nuvole, pioggia, ruscello."),
  bank("hsu4_body", "hsu-koerper", "Körper und Gesundheit|Corpo e salute", BODY),
  bank("hsu4_germany", "hsu-raum", "Deutschland|Germania", GERMANY),
  bank("hsu4_bavaria", "hsu-raum", "Bayern|Baviera", BAVARIA),
  bank("hsu4_europe", "hsu-raum", "Europa|Europa", EUROPE),
  bank("hsu4_maps", "hsu-raum", "Karten lesen|Leggere le mappe", MAPS),
  bank("hsu4_traffic", "hsu-raum", "Mit dem Fahrrad unterwegs|In bicicletta", TRAFFIC),
  bank("hsu4_history", "hsu-zeit", "Zeit und Geschichte|Tempo e storia", HISTORY),
  firstOf("hsu4_timeline", "hsu-zeit", "Zeitstrahl|Linea del tempo", "Was war zuerst?|Cosa c'era prima?",
    ["Steinzeit|età della pietra", "Römer in Bayern|Romani in Baviera", "Ritter und Burgen|Cavalieri e castelli", "Erste Eisenbahn in Bayern (1835)|Prima ferrovia in Baviera (1835)", "Erstes Auto (1886)|Prima automobile (1886)", "Mauerfall (1989)|Caduta del Muro (1989)"],
    "Die Reihenfolge von früher bis heute.|L'ordine dal passato a oggi."),
  bank("hsu4_media", "hsu-gesellschaft", "Medien und Werbung|Media e pubblicità", MEDIA),
  bank("hsu4_democracy", "hsu-gesellschaft", "Demokratie|Democrazia", DEMOCRACY),
  bank("hsu4_tech", "hsu-technik", "Technik und Bauen|Tecnica e costruzioni", TECH),
];
