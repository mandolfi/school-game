// Natur und Technik, Jahrgangsstufe 6 (Gymnasium Bayern, G9): Biologie-Teil und Informatik-Teil. Typ-Präfix: nt6_
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { mc, pairs, seq } from "./util.ts";

export const NT6_DEFS: ExerciseDef<ExerciseLevel>[] = [
  // ── Samenpflanzen ─────────────────────────────────────────────────────────────
  mc("nt6_frucht", "nt6.bio.samenpflanzen", ["Frucht und Samen", "Frutto e seme"], [
    ["Was entsteht nach der Befruchtung aus der Samenanlage?", "Cosa nasce dall'ovulo dopo la fecondazione?", "Der Same", ["Der Pollen", "Das Kronblatt", "Die Wurzel"]],
    ["Welche Aufgabe hat die Frucht?", "Che compito ha il frutto?", "Sie schützt die Samen und hilft bei der Verbreitung", ["Sie nimmt Wasser aus dem Boden auf", "Sie bildet Pollen", "Sie macht die Fotosynthese allein"], 2],
    ["Was braucht ein Same zum Keimen?", "Di cosa ha bisogno un seme per germogliare?", "Wasser, Wärme und Sauerstoff", ["Nur Licht", "Nur Dünger", "Nur Kälte und Dunkelheit"]],
    ["Was wächst beim Keimen zuerst aus dem Samen?", "Cosa spunta per prima dal seme che germoglia?", "Die Keimwurzel", ["Die Blüte", "Die Frucht", "Das Laubblatt der Krone"], 2],
    ["Welche Pflanzenteile enthalten bei der Bohne die Nährstoffe für den Keimling?", "Quali parti del fagiolo contengono i nutrienti per il germoglio?", "Die Keimblätter (Speicherblätter im Samen)", ["Die Blüten", "Der Stängel der Mutterpflanze", "Die Dornen"], 3],
  ]),

  pairs("nt6_ausbreitung", "nt6.bio.samenpflanzen", ["Verbreitung von Samen", "Diffusione dei semi"], [
    ["der Löwenzahn (Flugschirmchen)", "Wind", "il dente di leone"],
    ["der Ahorn (geflügelte Früchte)", "Wind", "l'acero"],
    ["die Klette (Hakenfrüchte)", "Tiere (im Fell)", "la bardana"],
    ["die Kokosnuss", "Wasser", "la noce di cocco"],
    ["das Springkraut (Schleuderfrüchte)", "Selbstausbreitung (Schleudern)", "l'impatiens"],
  ], { q: (a, it) => [`Wie werden die Samen verbreitet? ${a}`, `Come si diffondono i semi? ${it}`] }),

  mc("nt6_fotosynthese", "nt6.bio.samenpflanzen", ["Fotosynthese", "Fotosintesi"], [
    ["Welche Stoffe nimmt die Pflanze für die Fotosynthese auf?", "Quali sostanze assorbe la pianta per la fotosintesi?", "Wasser und Kohlenstoffdioxid", ["Sauerstoff und Zucker", "Nur Sauerstoff", "Nur Stickstoff"]],
    ["Welche Stoffe entstehen bei der Fotosynthese?", "Quali sostanze si formano nella fotosintesi?", "Traubenzucker und Sauerstoff", ["Wasser und Kohlenstoffdioxid", "Nur Stickstoff", "Salz und Eisen"]],
    ["Welche Energieform braucht die Fotosynthese?", "Quale forma di energia serve alla fotosintesi?", "Lichtenergie", ["Windenergie", "Bewegungsenergie", "Schallenergie"]],
    ["Wie heißt der grüne Farbstoff in den Chloroplasten?", "Come si chiama il pigmento verde nei cloroplasti?", "Chlorophyll (Blattgrün)", ["Hämoglobin", "Karotin allein", "Zellulose"], 2],
    ["Warum sind Pflanzen für Tiere und Menschen wichtig?", "Perché le piante sono importanti per animali e uomini?", "Sie erzeugen Nahrung und Sauerstoff", ["Sie verbrauchen alle Luft", "Sie machen Dunkelheit", "Sie nehmen Sauerstoff ohne Rückgabe"], 2],
    ["In welchen Zellbestandteilen läuft die Fotosynthese ab?", "In quali parti della cellula avviene la fotosintesi?", "In den Chloroplasten", ["Im Zellkern", "In der Zellwand", "In der Vakuole"], 2],
  ]),

  // ── Wirbeltiere ───────────────────────────────────────────────────────────────
  pairs("nt6_tierklassen", "nt6.bio.wirbeltiere", ["Wirbeltierklassen", "Classi dei vertebrati"], [
    ["die Forelle", "Fische", "la trota"],
    ["der Hai", "Fische", "lo squalo"],
    ["der Frosch", "Amphibien", "la rana"],
    ["der Molch", "Amphibien", "il tritone"],
    ["die Eidechse", "Reptilien", "la lucertola"],
    ["die Schildkröte", "Reptilien", "la tartaruga"],
    ["der Pinguin", "Vögel", "il pinguino"],
    ["der Storch", "Vögel", "la cicogna"],
    ["der Delfin", "Säugetiere", "il delfino"],
    ["die Fledermaus", "Säugetiere", "il pipistrello"],
  ], { q: (a, it) => [`Zu welcher Wirbeltierklasse gehört ${a}?`, `A quale classe di vertebrati appartiene ${it}?`] }),

  pairs("nt6_merkmale", "nt6.bio.wirbeltiere", ["Merkmale der Wirbeltierklassen", "Caratteristiche delle classi"], [
    ["Fische", "Atmen mit Kiemen und haben Flossen", "i pesci"],
    ["Amphibien", "Larven leben im Wasser, die erwachsenen Tiere auch an Land", "gli anfibi"],
    ["Reptilien", "Haben trockene Hornschuppen und sind wechselwarm", "i rettili"],
    ["Vögel", "Haben Federn und legen Eier mit Kalkschale", "gli uccelli"],
    ["Säugetiere", "Säugen ihre Jungen mit Milch", "i mammiferi"],
  ], { q: (a, it) => [`Was ist typisch für ${a}?`, `Cosa è tipico per ${it}?`], rq: (b) => [`Welche Wirbeltierklasse passt? ${b}`, `Quale classe di vertebrati corrisponde? ${b}`] }),

  mc("nt6_koerpertemperatur", "nt6.bio.wirbeltiere", ["Wechselwarm und gleichwarm", "A sangue freddo e caldo"], [
    ["Welche Tiere sind gleichwarm?", "Quali animali sono a sangue caldo (omeotermi)?", "Vögel und Säugetiere", ["Fische und Frösche", "Eidechsen und Schlangen", "Alle Wirbeltiere"]],
    ["Welche Tiere sind wechselwarm?", "Quali animali sono a sangue freddo (eterotermi)?", "Fische, Amphibien und Reptilien", ["Vögel", "Säugetiere", "Nur Menschen"]],
    ["Was bedeutet „wechselwarm“?", "Cosa significa «wechselwarm»?", "Die Körpertemperatur hängt von der Umgebung ab", ["Die Temperatur ist immer 37 °C", "Das Tier wechselt oft die Farbe", "Das Tier friert nie"], 2],
    ["Warum liegen Eidechsen oft in der Sonne?", "Perché le lucertole stanno spesso al sole?", "Sie wärmen ihren Körper auf", ["Sie bekommen dort Farbe", "Sie trinken Sonne", "Sie suchen Schatten"], 2],
    ["Welches Tier ist ein Säugetier, obwohl es im Wasser lebt?", "Quale animale è un mammifero anche se vive in acqua?", "Der Wal", ["Der Hai", "Die Forelle", "Der Karpfen"]],
    ["Was ist die gemeinsame Besonderheit aller Wirbeltiere?", "Qual è la caratteristica comune di tutti i vertebrati?", "Sie haben eine Wirbelsäule", ["Sie haben Flügel", "Sie legen alle Eier", "Sie haben alle Fell"], 2],
  ]),

  pairs("nt6_winter", "nt6.bio.wirbeltiere", ["Überwintern", "Svernare"], [
    ["der Igel", "Winterschlaf", "il riccio"],
    ["das Murmeltier", "Winterschlaf", "la marmotta"],
    ["das Eichhörnchen", "Winterruhe", "lo scoiattolo"],
    ["der Kranich", "Zugvogel (zieht im Winter in den Süden)", "la gru"],
    ["die Kohlmeise", "Standvogel (bleibt im Winter bei uns)", "la cinciallegra"],
  ], { q: (a, it) => [`Wie übersteht ${a} den Winter?`, `Come supera l'inverno ${it}?`] }),

  mc("nt6_anpassung", "nt6.bio.wirbeltiere", ["Angepasst an den Lebensraum", "Adattamento all'ambiente"], [
    ["Warum haben Fische eine stromlinienförmige Gestalt?", "Perché i pesci hanno una forma affusolata?", "Sie bewegen sich dadurch leichter im Wasser", ["Damit sie besser fliegen", "Damit sie schwerer werden", "Damit sie Fell tragen können"]],
    ["Warum sind Vogelknochen so leicht?", "Perché le ossa degli uccelli sono così leggere?", "Sie sind teilweise hohl, das erleichtert das Fliegen", ["Sie bestehen aus Stein", "Sie sind mit Wasser gefüllt", "Vögel haben gar keine Knochen"], 2],
    ["Wozu dient das Fell bei Säugetieren?", "A cosa serve il pelo nei mammiferi?", "Es schützt vor Kälte", ["Es hilft beim Fliegen", "Es dient zum Atmen unter Wasser", "Es ersetzt die Knochen"]],
    ["Warum ist das Fell des Schneehasen im Winter weiß?", "Perché il pelo della lepre variabile è bianco d'inverno?", "Als Tarnung im Schnee", ["Damit er schneller läuft", "Weil er Schnee isst", "Damit er wärmer wird, weil Weiß Wärme erzeugt"], 3],
    ["Wozu haben Fische Kiemen?", "A cosa servono le branchie ai pesci?", "Zum Atmen im Wasser", ["Zum Fliegen", "Zum Hören", "Zum Fressen von Pflanzen"]],
  ]),

  seq("nt6_froschentwicklung", "nt6.bio.wirbeltiere", ["Entwicklung des Frosches", "Sviluppo della rana"],
    ["Die Entwicklung des Frosches", "Lo sviluppo della rana"],
    ["Laich (Eier)", "Kaulquappe", "Kaulquappe mit Beinen", "Jungfrosch"]),

  // ── Vielfalt und Evolution ───────────────────────────────────────────────────
  mc("nt6_evolution", "nt6.bio.evolution", ["Vielfalt und Evolution", "Diversità ed evoluzione"], [
    ["Wer begründete die Evolutionstheorie mit?", "Chi ha contribuito a fondare la teoria dell'evoluzione?", "Charles Darwin", ["Albert Einstein", "Isaac Newton", "Marie Curie"]],
    ["Was sind Fossilien?", "Cosa sono i fossili?", "Reste oder Spuren früherer Lebewesen in Gestein", ["Lebende Tiere im Wald", "Künstliche Steine", "Moderne Spielzeuge"]],
    ["Wie lautet der wissenschaftliche Name des Menschen?", "Qual è il nome scientifico dell'uomo?", "Homo sapiens", ["Canis lupus", "Felis catus", "Pan troglodytes"], 2],
    ["Welches Tier gilt als Übergangsform zwischen Reptilien und Vögeln (Fossil)?", "Quale animale fossile è una forma di transizione tra rettili e uccelli?", "Archaeopteryx", ["Delfin", "Pinguin", "Forelle"], 3],
    ["Was bedeutet „Art“ in der Biologie?", "Cosa significa «specie» in biologia?", "Lebewesen, die sich untereinander fortpflanzen und fruchtbare Nachkommen haben", ["Alle Tiere im gleichen Land", "Alle Lebewesen mit gleicher Farbe", "Alle Pflanzen im Garten"], 3],
  ]),

  // ── Gewässer ──────────────────────────────────────────────────────────────────
  pairs("nt6_teich", "nt6.bio.gewaesser", ["Lebensraum Teich", "Ambiente stagno"], [
    ["die Uferzone", "Pflanzen wie Schilf wachsen hier, viele Tiere finden Schutz", "la zona riparia"],
    ["die Freiwasserzone", "Plankton und Fische leben im offenen Wasser", "la zona di acqua libera"],
    ["die Bodenzone", "Schlamm und Zersetzer am Grund, wenig Licht", "la zona di fondo"],
  ], { q: (a, it) => [`Was kennzeichnet ${a}?`, `Cosa caratterizza ${it}?`] }),

  mc("nt6_gewaesser", "nt6.bio.gewaesser", ["Gewässer", "Acque"], [
    ["Was ist Plankton?", "Che cos'è il plancton?", "Winzige Lebewesen, die im Wasser schweben", ["Eine Art Fisch", "Ein Stein im Teich", "Eine Wasserpflanze mit Wurzeln"], 2],
    ["Wie viel Sauerstoff kann warmes Wasser im Vergleich zu kaltem Wasser lösen?", "Quanto ossigeno può sciogliere l'acqua calda rispetto a quella fredda?", "Weniger", ["Mehr", "Genauso viel", "Gar keinen, nur kaltes Wasser enthält Gase"], 3],
    ["Wie atmet ein Fisch?", "Come respira un pesce?", "Mit Kiemen", ["Mit Lungen wie wir", "Gar nicht", "Mit den Flossen"]],
    ["Was ist ein Erzeuger (Produzent) im Teich?", "Chi è il produttore in uno stagno?", "Wasserpflanzen und Algen", ["Frösche", "Libellenlarven", "Fische"], 2],
    ["Was passiert, wenn zu viele Nährstoffe (Dünger) in einen Teich gelangen?", "Cosa succede se troppi nutrienti (concime) finiscono in uno stagno?", "Algen wachsen stark, später kann Sauerstoff fehlen", ["Das Wasser wird immer klarer", "Es gibt mehr Sauerstoff für alle", "Nichts verändert sich"], 3],
  ]),

  // ── Informatik ────────────────────────────────────────────────────────────────
  pairs("nt6_dateien", "nt6.info.dateien", ["Dateiendungen", "Estensioni dei file"], [
    [".jpg", "Foto/Bild", ".jpg"],
    [".txt", "reine Textdatei", ".txt"],
    [".pdf", "Dokument mit festem Layout", ".pdf"],
    [".mp3", "Audiodatei (Musik)", ".mp3"],
    [".mp4", "Videodatei", ".mp4"],
  ], { q: (a) => [`Was für eine Datei hat die Endung ${a}?`, `Che tipo di file ha l'estensione ${a}?`], rq: (b) => [`Welche Endung passt zu: ${b}?`, `Quale estensione corrisponde a: ${b}?`] }),

  mc("nt6_ordner", "nt6.info.dateien", ["Ordner und Strukturen", "Cartelle e strutture"], [
    ["Wie sind Ordner im Computer meist aufgebaut?", "Come sono di solito organizzate le cartelle sul computer?", "Hierarchisch wie ein Baum (Ordner in Ordnern)", ["Alle Dateien in einer Liste ohne Ordner", "Kreisförmig ohne Anfang", "Zufällig"]],
    ["Wie nennt man den obersten Ordner eines Laufwerks?", "Come si chiama la cartella più alta di un'unità?", "Wurzelverzeichnis", ["Blattordner", "Zweigordner", "Papierkorb"], 2],
    ["Wozu sind Ordner da?", "A cosa servono le cartelle?", "Zum Ordnen von Dateien", ["Zum Löschen aller Daten", "Zum Beschleunigen des Internets", "Zum Drucken"]],
    ["Wie nennt man einen Ordner in einem anderen Ordner?", "Come si chiama una cartella dentro un'altra?", "Unterordner", ["Oberordner", "Hauptspeicher", "Doppelordner"]],
    ["Was zeigt der Pfad Schule/Biologie/Zelle.docx?", "Cosa indica il percorso Schule/Biologie/Zelle.docx?", "Die Datei Zelle.docx liegt im Ordner Biologie im Ordner Schule", ["Der Ordner Schule liegt in Zelle.docx", "Alle drei sind Dateien", "Die Datei liegt auf dem Desktop"], 2],
  ]),

  mc("nt6_grafik", "nt6.info.dokumente", ["Grafik und Dokumente", "Grafica e documenti"], [
    ["Woraus besteht eine Pixelgrafik?", "Da cosa è composta una grafica a pixel?", "Aus vielen kleinen Bildpunkten", ["Aus mathematischen Linien und Kurven", "Aus Tönen", "Aus Text"]],
    ["Welche Grafik lässt sich ohne Qualitätsverlust beliebig vergrößern?", "Quale grafica si ingrandisce senza perdere qualità?", "Eine Vektorgrafik", ["Eine Pixelgrafik", "Ein Foto", "Ein Screenshot"]],
    ["Wofür eignet sich eine Pixelgrafik besonders?", "Per cosa è adatta una grafica a pixel?", "Für Fotos", ["Für Schriftzüge in beliebiger Größe", "Für Audio", "Für Tabellenberechnungen"], 2],
    ["Wofür eignet sich eine Vektorgrafik besonders?", "Per cosa è adatta una grafica vettoriale?", "Für Logos und Zeichnungen", ["Für Fotos von Landschaften", "Für Musik", "Für Videos"], 2],
    ["Was ist bei einer Präsentation sinnvoll?", "Cosa è sensato in una presentazione?", "Wenig Text und gut lesbare Schrift", ["Ganze Absätze auf jeder Folie", "Sehr kleine Schrift", "Viele blinkende Effekte"]],
  ]),

  mc("nt6_urheberrecht", "nt6.info.dokumente", ["Urheberrecht und Quellen", "Diritto d'autore e fonti"], [
    ["Darfst du fremde Bilder aus dem Internet einfach in eine Präsentation übernehmen?", "Puoi copiare immagini altrui da Internet in una presentazione?", "Nur, wenn die Lizenz es erlaubt und die Quelle genannt wird", ["Immer, es gehört ja allen", "Ja, ohne Quellenangabe", "Nur wenn niemand hinsieht"]],
    ["Warum gibst du Quellen an?", "Perché indichi le fonti?", "Damit man nachprüfen kann, woher Informationen oder Bilder stammen", ["Damit die Folie voller wird", "Weil es Strafe für zu wenig Text gibt", "Damit die Datei kleiner wird"], 2],
    ["Wer besitzt in der Regel das Urheberrecht an einem Foto?", "Chi ha di solito il diritto d'autore su una foto?", "Die Person, die es gemacht hat", ["Wer es zuerst anklickt", "Das Internet", "Der Computer"], 2],
  ]),
];
