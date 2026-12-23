// Biologie, Jahrgangsstufen 7 und 8 (Gymnasium Bayern, G9). Typ-Präfixe: bio7_ und bio8_
// Hinweis: Die Themen folgen den üblichen Inhalten der Mittelstufe; die genaue Zuordnung zu den
// Lernbereichen des LehrplanPLUS für 7/8 ist noch zu prüfen (siehe docs/SACHFAECHER.md).
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { mc, pairs, seq } from "./util.ts";

export const BIO7_DEFS: ExerciseDef<ExerciseLevel>[] = [
  // ── Wirbellose Tiere ─────────────────────────────────────────────────────────
  pairs("bio7_tiergruppen", "bio7.wirbellose", ["Tiergruppen", "Gruppi di animali"], [
    ["die Honigbiene", "Insekten", "l'ape"],
    ["der Marienkäfer", "Insekten", "la coccinella"],
    ["die Kreuzspinne", "Spinnentiere", "il ragno crociato"],
    ["der Weberknecht", "Spinnentiere", "l'opilione"],
    ["der Regenwurm", "Ringelwürmer", "il lombrico"],
    ["die Weinbergschnecke", "Weichtiere", "la chiocciola"],
    ["der Flusskrebs", "Krebstiere", "il gambero di fiume"],
  ], { q: (a, it) => [`Zu welcher Gruppe gehört ${a}?`, `A quale gruppo appartiene ${it}?`] }),

  mc("bio7_insekten", "bio7.wirbellose", ["Insekten und Spinnen", "Insetti e ragni"], [
    ["Wie viele Beine haben Insekten?", "Quante zampe hanno gli insetti?", "6", ["4", "8", "10"]],
    ["Wie viele Beine haben Spinnentiere?", "Quante zampe hanno gli aracnidi?", "8", ["6", "4", "10"]],
    ["Aus welchen drei Körperabschnitten bestehen Insekten?", "Da quali tre parti è formato il corpo di un insetto?", "Kopf, Brust, Hinterleib", ["Kopf, Rumpf, Schwanz", "Kopf und Hinterleib", "Kopf, Bauch, Flügel"], 2],
    ["Ist die Spinne ein Insekt?", "Il ragno è un insetto?", "Nein, sie ist ein Spinnentier", ["Ja, sie hat 6 Beine", "Ja, wie alle Gliedertiere", "Nur die Kreuzspinne"], 2],
    ["Wie nennt man das Stadium, in dem ein Schmetterling sich in einer Hülle umbaut?", "Come si chiama lo stadio in cui una farfalla si trasforma in un involucro?", "Puppe", ["Larve", "Ei", "Imago"], 3],
    ["Welches Insekten-Stadium legt die Eier?", "Quale stadio dell'insetto depone le uova?", "Das erwachsene Tier (Imago)", ["Die Puppe", "Die Larve", "Die Raupe"], 3],
  ]),

  seq("bio7_metamorphose", "bio7.wirbellose", ["Verwandlung beim Schmetterling", "Metamorfosi della farfalla"],
    ["Die vollständige Verwandlung", "La metamorfosi completa"],
    ["Ei", "Raupe (Larve)", "Puppe", "Schmetterling"]),

  mc("bio7_biene", "bio7.wirbellose", ["Der Bienenstaat", "La società delle api"], [
    ["Wie heißt das Weibchen, das die Eier legt?", "Come si chiama la femmina che depone le uova?", "Königin", ["Drohne", "Arbeiterin", "Wächter"]],
    ["Wer sammelt hauptsächlich Nektar und Pollen?", "Chi raccoglie soprattutto nettare e polline?", "Die Arbeiterinnen", ["Die Königin", "Die Drohnen", "Niemand"]],
    ["Wozu sammeln Bienen Nektar?", "Perché le api raccolgono il nettare?", "Daraus entsteht Honig", ["Daraus entsteht Wachs allein", "Daraus entsteht Pollen", "Sie sammeln ihn zum Spielen"], 2],
    ["Was ist wichtig für Obstbäume im Frühling?", "Cosa è importante per gli alberi da frutto in primavera?", "Bestäubung durch Bienen", ["Sonnenfinsternis", "Schnee", "Wind aus dem Süden allein"], 2],
  ]),

  // ── Zelle und Organisation ───────────────────────────────────────────────────
  pairs("bio7_organellen", "bio7.zelle", ["Zellbestandteile", "Parti della cellula"], [
    ["der Zellkern", "enthält die Erbinformation (DNA)", "il nucleo"],
    ["die Mitochondrien", "stellen Energie bereit (Zellatmung)", "i mitocondri"],
    ["die Chloroplasten", "betreiben Fotosynthese", "i cloroplasti"],
    ["die Ribosomen", "bauen Eiweiße zusammen", "i ribosomi"],
    ["die Zellmembran", "begrenzt die Zelle und steuert den Stoffaustausch", "la membrana cellulare"],
    ["die Zellwand", "stützt die Pflanzenzelle", "la parete cellulare"],
  ], { q: (a, it) => [`Was gilt für ${a}?`, `Cosa vale per ${it}?`] }),

  seq("bio7_organisation", "bio7.zelle", ["Ordnung im Körper", "Livelli di organizzazione"],
    ["Von klein nach groß", "Dal piccolo al grande"],
    ["Zelle", "Gewebe", "Organ", "Organsystem", "Organismus"]),

  mc("bio7_zellatmung", "bio7.zelle", ["Zellatmung", "Respirazione cellulare"], [
    ["Wo läuft die Zellatmung hauptsächlich ab?", "Dove avviene soprattutto la respirazione cellulare?", "In den Mitochondrien", ["Im Zellkern", "In der Zellwand", "Im Mikroskop"]],
    ["Welche Stoffe werden bei der Zellatmung verbraucht?", "Quali sostanze si consumano nella respirazione cellulare?", "Traubenzucker und Sauerstoff", ["Wasser und Licht", "Nur Kohlenstoffdioxid", "Salz und Eisen"], 2],
    ["Welche Stoffe entstehen bei der Zellatmung?", "Quali sostanze si formano nella respirazione cellulare?", "Kohlenstoffdioxid, Wasser und nutzbare Energie", ["Nur Sauerstoff", "Nur Traubenzucker", "Licht und Wärme allein"], 2],
    ["Was haben Fotosynthese und Zellatmung gemeinsam?", "Cosa hanno in comune fotosintesi e respirazione cellulare?", "Beide laufen in Pflanzenzellen ab", ["Beide brauchen Licht", "Beide stellen Zucker her", "Beide gibt es nur bei Tieren"], 3],
  ]),

  // ── Ökologie ──────────────────────────────────────────────────────────────────
  pairs("bio7_beziehungen", "bio7.oekologie", ["Beziehungen zwischen Lebewesen", "Rapporti fra esseri viventi"], [
    ["Räuber und Beute", "Der Fuchs jagt den Hasen", "predatore e preda"],
    ["Konkurrenz", "Zwei Meisenpaare streiten um dieselbe Höhle", "competizione"],
    ["Parasitismus", "Der Floh saugt Blut an einem Hund", "parassitismo"],
    ["Symbiose", "Ein Pilz versorgt Baumwurzeln mit Wasser, der Baum liefert Zucker", "simbiosi"],
  ], { q: (a, it) => [`Welches Beispiel passt zu „${a}“?`, `Quale esempio corrisponde a «${a}» (${it})?`], rq: (b) => [`Welche Beziehung beschreibt das Beispiel? ${b}`, `Quale rapporto descrive l'esempio? ${b}`] }),

  mc("bio7_faktoren", "bio7.oekologie", ["Umweltfaktoren", "Fattori ambientali"], [
    ["Was ist ein abiotischer Faktor?", "Qual è un fattore abiotico?", "Temperatur", ["Ein Fuchs", "Eine Buche", "Ein Pilz"]],
    ["Was ist ein biotischer Faktor?", "Qual è un fattore biotico?", "Konkurrenz um Nahrung", ["Lichtstärke", "Niederschlag", "Bodenart"], 2],
    ["Wie nennt man alle Lebewesen eines Lebensraums zusammen?", "Come si chiamano tutti gli esseri viventi di un ambiente insieme?", "Lebensgemeinschaft (Biozönose)", ["Gestein", "Nahrungskette", "Biotop"], 3],
    ["Wie nennt man den Lebensraum selbst (ohne die Lebewesen)?", "Come si chiama l'ambiente stesso (senza gli esseri viventi)?", "Biotop", ["Biozönose", "Population", "Art"], 3],
    ["Was zeigt ein Nahrungsnetz?", "Cosa mostra una rete alimentare?", "Mehrere verknüpfte Nahrungsketten", ["Die Temperatur im Jahr", "Die Größe der Tiere", "Den Weg der Sonne"], 2],
  ]),

  seq("bio7_waldschichten", "bio7.oekologie", ["Stockwerke des Waldes", "Strati del bosco"],
    ["Die Schichten im Wald von unten nach oben", "Gli strati del bosco dal basso verso l'alto"],
    ["Wurzelschicht", "Moosschicht", "Krautschicht", "Strauchschicht", "Baumschicht"]),

  mc("bio7_wald", "bio7.oekologie", ["Ökosystem Wald", "Ecosistema bosco"], [
    ["Welcher Baum ist ein Nadelbaum?", "Quale albero è una conifera?", "Fichte", ["Buche", "Eiche", "Linde"]],
    ["Welcher Baum ist ein Laubbaum?", "Quale albero è una latifoglia?", "Buche", ["Fichte", "Kiefer", "Tanne"]],
    ["Welche Lebewesen zersetzen Laub und totes Holz im Wald?", "Quali esseri viventi decompongono foglie e legno morto nel bosco?", "Pilze, Bakterien und Bodentiere", ["Rehe", "Eulen", "Hirsche"], 2],
    ["Wozu dient der Wald für den Menschen auch?", "A cosa serve il bosco anche per l'uomo?", "Er filtert die Luft und liefert Holz", ["Er erzeugt nur Lärm", "Er trocknet das Klima aus", "Er braucht keine Luft"]],
    ["Was ist ein Mischwald?", "Che cos'è un bosco misto?", "Ein Wald aus Laub- und Nadelbäumen", ["Ein Wald nur aus Fichten", "Ein Wald nur aus Eichen", "Ein Wald ohne Tiere"], 2],
  ]),

  // ── Pflanzen im Jahreslauf, Pilze, Mikroorganismen ──────────────────────────
  mc("bio7_pflanzen", "bio7.pflanzen", ["Pflanzen im Detail", "Le piante nel dettaglio"], [
    ["Was sind Spaltöffnungen?", "Cosa sono gli stomi?", "Kleine Öffnungen in den Blättern für den Gasaustausch", ["Löcher in der Wurzel", "Kleine Blüten", "Risse im Stamm"]],
    ["Welches Gas nehmen die Spaltöffnungen bei der Fotosynthese auf?", "Quale gas assorbono gli stomi nella fotosintesi?", "Kohlenstoffdioxid", ["Stickstoff", "Wasserstoff", "Helium"], 2],
    ["Wohin führen die Leitbündel Wasser und Mineralstoffe?", "Dove portano i fasci conduttori acqua e sali minerali?", "Von der Wurzel in die Blätter", ["Nur in den Boden", "Nur in die Wurzel", "In die Luft"], 2],
    ["Warum werfen viele Laubbäume im Herbst ihre Blätter ab?", "Perché molte latifoglie perdono le foglie in autunno?", "Sie sparen im Winter Wasser und Energie", ["Weil ihnen Farbe fehlt", "Weil sie sterben", "Weil sie Schnee nicht mögen"], 3],
  ]),

  mc("bio7_pilze", "bio7.mikro", ["Pilze und Bakterien", "Funghi e batteri"], [
    ["Sind Pilze Pflanzen?", "I funghi sono piante?", "Nein, sie bilden eine eigene Gruppe", ["Ja, sie machen Fotosynthese", "Ja, sie haben Chlorophyll", "Nur im Wald"]],
    ["Welches Lebewesen lässt Brotteig aufgehen?", "Quale essere vivente fa lievitare l'impasto del pane?", "Die Hefe (ein Pilz)", ["Ein Bakterium im Mehl", "Die Wärme allein", "Das Salz"], 2],
    ["Wie sind Bakterien gebaut?", "Come sono fatti i batteri?", "Einzellig, ohne Zellkern", ["Vielzellig mit Zellkern", "Wie kleine Pflanzen", "Nur aus Eiweiß ohne Zelle"], 2],
    ["Welche Bakterien machen aus Milch Joghurt?", "Quali batteri trasformano il latte in yogurt?", "Milchsäurebakterien", ["Salmonellen", "Pestbakterien", "Hefepilze"], 2],
    ["Wogegen helfen Antibiotika?", "Contro cosa aiutano gli antibiotici?", "Gegen Infektionen durch Bakterien", ["Gegen Viren wie die Grippe", "Gegen Allergien", "Gegen Müdigkeit"], 3],
    ["Wer entdeckte 1928 das Penicillin?", "Chi scoprì la penicillina nel 1928?", "Alexander Fleming", ["Robert Koch", "Isaac Newton", "Charles Darwin"], 3],
    ["Wie vermeidet man die Ausbreitung von Keimen am besten?", "Come si evita meglio la diffusione dei germi?", "Regelmäßig Hände waschen", ["Hände nie berühren", "Nur Sonnenbrillen tragen", "Möglichst viel schreien"]],
  ]),
];

export const BIO8_DEFS: ExerciseDef<ExerciseLevel>[] = [
  // ── Ernährung ────────────────────────────────────────────────────────────────
  pairs("bio8_naehrstoffe", "bio8.ernaehrung", ["Nährstoffe", "Nutrienti"], [
    ["Kohlenhydrate", "liefern schnell Energie (z. B. in Nudeln und Brot)", "i carboidrati"],
    ["Fette", "speichern viel Energie und liefern lebenswichtige Stoffe", "i grassi"],
    ["Eiweiße (Proteine)", "sind Baustoffe für Muskeln und Zellen", "le proteine"],
    ["Vitamine", "regeln Abläufe im Körper, nur in kleinen Mengen nötig", "le vitamine"],
    ["Ballaststoffe", "fördern die Verdauung (z. B. in Vollkornbrot)", "le fibre"],
  ], { q: (a, it) => [`Was gilt für ${a}?`, `Cosa vale per ${it}?`] }),

  mc("bio8_lebensmittel", "bio8.ernaehrung", ["Gesunde Ernährung", "Alimentazione sana"], [
    ["Welcher Stoff ist wichtig für Knochen und Zähne?", "Quale sostanza è importante per ossa e denti?", "Calcium", ["Zucker", "Fett", "Salz in großen Mengen"]],
    ["Welcher Mineralstoff ist wichtig für das Blut (Sauerstofftransport)?", "Quale minerale è importante per il sangue (trasporto dell'ossigeno)?", "Eisen", ["Calcium allein", "Zucker", "Fluor allein"], 2],
    ["Welches Lebensmittel enthält viele Kohlenhydrate?", "Quale alimento contiene molti carboidrati?", "Nudeln", ["Olivenöl", "Mineralwasser", "Salz"]],
    ["Welches Lebensmittel enthält viel Eiweiß?", "Quale alimento contiene molte proteine?", "Linsen", ["Zucker", "Salz", "Wasser"]],
    ["Welches Lebensmittel enthält viel Fett?", "Quale alimento contiene molti grassi?", "Butter", ["Reis", "Gurke", "Wasser"]],
    ["Was ist bei einer ausgewogenen Ernährung wichtig?", "Cosa è importante in un'alimentazione equilibrata?", "Abwechslung und viel Obst und Gemüse", ["Nur Süßes", "Nur Fleisch", "Nur Fertiggerichte"]],
    ["Wie bildet der Körper hauptsächlich Vitamin D?", "Come produce il corpo soprattutto la vitamina D?", "In der Haut mit Hilfe von Sonnenlicht", ["Nur durch Kälte", "Nur im Dunkeln", "Gar nicht"], 3],
  ]),

  pairs("bio8_verdauungsorgane", "bio8.ernaehrung", ["Verdauungsdrüsen", "Ghiandole digestive"], [
    ["die Speicheldrüsen", "bilden Speichel mit Enzymen, die Stärke spalten", "le ghiandole salivari"],
    ["die Leber", "bildet Gallenflüssigkeit", "il fegato"],
    ["die Gallenblase", "speichert die Gallenflüssigkeit", "la cistifellea"],
    ["die Bauchspeicheldrüse", "bildet Verdauungssäfte und Insulin", "il pancreas"],
    ["der Magen", "Magensäure tötet Keime und hilft beim Aufspalten von Eiweiß", "lo stomaco"],
  ], { q: (a, it) => [`Was gilt für ${a}?`, `Cosa vale per ${it}?`] }),

  mc("bio8_verdauung", "bio8.ernaehrung", ["Verdauung im Detail", "Digestione nel dettaglio"], [
    ["Was sind Enzyme?", "Che cosa sono gli enzimi?", "Stoffe, die chemische Vorgänge beschleunigen, z. B. beim Verdauen", ["Nur Vitamine", "Salze im Blut", "Reste von Nahrung"]],
    ["Wozu dienen die Darmzotten im Dünndarm?", "A cosa servono i villi nell'intestino tenue?", "Sie vergrößern die Oberfläche für die Aufnahme von Nährstoffen", ["Sie zerkleinern die Nahrung", "Sie produzieren Galle", "Sie speichern Wasser"], 2],
    ["Wo gelangen die Nährstoffe ins Blut?", "Dove passano i nutrienti nel sangue?", "Im Dünndarm", ["Im Mund", "In der Speiseröhre", "Im Dickdarm"], 2],
  ]),

  // ── Blut und Kreislauf ───────────────────────────────────────────────────────
  pairs("bio8_blut", "bio8.kreislauf", ["Bestandteile des Blutes", "Componenti del sangue"], [
    ["die roten Blutkörperchen", "transportieren Sauerstoff", "i globuli rossi"],
    ["die weißen Blutkörperchen", "wehren Krankheitserreger ab", "i globuli bianchi"],
    ["die Blutplättchen", "sorgen für die Blutgerinnung bei Verletzungen", "le piastrine"],
    ["das Blutplasma", "flüssiger Teil des Blutes, transportiert u. a. Nährstoffe", "il plasma"],
  ], { q: (a, it) => [`Was gilt für ${a}?`, `Cosa vale per ${it}?`], rq: (b) => [`Zu welchem Blutbestandteil passt: ${b}?`, `A quale componente del sangue corrisponde: ${b}?`] }),

  mc("bio8_herz", "bio8.kreislauf", ["Herz und Kreislauf", "Cuore e circolazione"], [
    ["Wie viele Räume hat das menschliche Herz?", "Quante camere ha il cuore umano?", "4 (2 Vorhöfe und 2 Kammern)", ["2", "3", "6"]],
    ["Was verhindern die Herzklappen?", "Cosa impediscono le valvole del cuore?", "Dass das Blut zurückfließt", ["Dass Blut gebildet wird", "Dass das Herz schlägt", "Dass Luft eindringt"], 2],
    ["Wohin pumpt die linke Herzkammer das Blut?", "Dove pompa il sangue il ventricolo sinistro?", "In den Körperkreislauf (Aorta)", ["Direkt in die Lunge", "In den Magen", "Ins Gehirn allein"], 3],
    ["Wohin pumpt die rechte Herzkammer das Blut?", "Dove pompa il sangue il ventricolo destro?", "In den Lungenkreislauf", ["In den Körperkreislauf", "In die Leber", "In die Beine"], 3],
    ["Wozu dienen die Venenklappen?", "A cosa servono le valvole delle vene?", "Sie verhindern, dass das Blut in den Beinen zurückfließt", ["Sie erzeugen den Puls", "Sie reinigen das Blut", "Sie bilden rote Blutkörperchen"], 3],
    ["Wo findet der Stoffaustausch zwischen Blut und Gewebe statt?", "Dove avviene lo scambio fra sangue e tessuti?", "In den Kapillaren", ["In den Arterien", "In den Venen", "Im Herzen"], 2],
    ["Was ist der Puls?", "Che cos'è il polso?", "Die spürbare Druckwelle des Herzschlags in den Arterien", ["Das Geräusch beim Atmen", "Die Körpertemperatur", "Die Blutgruppe"], 2],
    ["Wie nennt man die Blutgruppen im AB0-System?", "Come si chiamano i gruppi sanguigni nel sistema AB0?", "A, B, AB und 0", ["X, Y, Z", "1, 2, 3", "Rot, Blau, Grün"], 3],
  ]),

  // ── Atmung ────────────────────────────────────────────────────────────────────
  mc("bio8_atmung", "bio8.atmung", ["Atmung", "Respirazione"], [
    ["Was geschieht beim Einatmen mit dem Zwerchfell?", "Cosa succede al diaframma quando si inspira?", "Es senkt sich", ["Es hebt sich", "Es verschwindet", "Es dreht sich"], 2],
    ["Was geschieht beim Einatmen mit dem Brustkorb?", "Cosa succede al torace quando si inspira?", "Er hebt sich und wird weiter", ["Er wird enger", "Er bleibt starr", "Er verschwindet"], 2],
    ["Wie unterscheidet sich ausgeatmete von eingeatmeter Luft?", "In cosa differisce l'aria espirata da quella inspirata?", "Weniger Sauerstoff und mehr Kohlenstoffdioxid", ["Mehr Sauerstoff, weniger Kohlenstoffdioxid", "Völlig gleich", "Nur Wasserdampf"], 2],
    ["Warum sind die Lungenbläschen für den Gasaustausch ideal?", "Perché gli alveoli sono ideali per lo scambio di gas?", "Sie haben eine sehr große, dünne Oberfläche", ["Sie sind aus Knochen", "Sie sind sehr dick", "Sie liegen im Magen"], 2],
    ["Was ist Nikotin?", "Cos'è la nicotina?", "Ein Suchtstoff im Tabak", ["Ein Vitamin", "Ein Mineralstoff", "Ein Atemgas"], 2],
    ["Wie nennt man die Röhrchen, in die sich die Luftröhre verzweigt?", "Come si chiamano i tubicini in cui si divide la trachea?", "Bronchien", ["Venen", "Kapillaren", "Sehnen"], 2],
  ]),

  // ── Immunsystem ──────────────────────────────────────────────────────────────
  mc("bio8_immun", "bio8.immun", ["Abwehr und Impfung", "Difesa e vaccinazione"], [
    ["Wie wirkt eine Impfung?", "Come funziona una vaccinazione?", "Der Körper lernt einen Erreger kennen und bildet Abwehrstoffe", ["Sie tötet alle Bakterien im Körper sofort", "Sie ersetzt das Blut", "Sie macht Knochen stärker"]],
    ["Was sind Antikörper?", "Che cosa sono gli anticorpi?", "Eiweiße, die Krankheitserreger markieren und bekämpfen", ["Eine Art Vitamin", "Hautzellen", "Teile des Herzens"], 2],
    ["Welche Zellen bekämpfen Krankheitserreger?", "Quali cellule combattono gli agenti patogeni?", "Weiße Blutkörperchen", ["Rote Blutkörperchen", "Blutplättchen", "Fettzellen"]],
    ["Was ist eine Allergie?", "Che cos'è un'allergia?", "Das Immunsystem reagiert auf eigentlich harmlose Stoffe", ["Eine Infektion durch Viren", "Eine Knochenverletzung", "Ein Vitaminmangel"], 2],
    ["Was sind Viren?", "Che cosa sono i virus?", "Winzige Erreger ohne eigenen Stoffwechsel, die Wirtszellen brauchen", ["Einzellige Tiere", "Pilze", "Bakterien mit Zellkern"], 3],
    ["Wer entwickelte 1796 die erste Pockenimpfung?", "Chi sviluppò nel 1796 il primo vaccino contro il vaiolo?", "Edward Jenner", ["Charles Darwin", "Alexander Fleming", "Gregor Mendel"], 3],
    ["Wie kann man sich vor Ansteckung durch Tröpfchen schützen?", "Come ci si protegge dal contagio per goccioline?", "Abstand, in die Armbeuge niesen, Hände waschen", ["Gar nicht, das ist unmöglich", "Nur Sonnenbrille tragen", "Möglichst viel schreien"]],
  ]),

  // ── Nerven, Hormone, Entwicklung ─────────────────────────────────────────────
  mc("bio8_nerven", "bio8.nerven", ["Nerven und Hormone", "Nervi e ormoni"], [
    ["Was gehört zum Zentralnervensystem?", "Cosa fa parte del sistema nervoso centrale?", "Gehirn und Rückenmark", ["Herz und Lunge", "Magen und Darm", "Haut und Haare"]],
    ["Was ist ein Reflex?", "Che cos'è un riflesso?", "Eine schnelle, unwillkürliche Reaktion", ["Eine lange Überlegung", "Eine Krankheit", "Ein Gedanke"]],
    ["Welches Beispiel ist ein Reflex?", "Quale esempio è un riflesso?", "Hand zieht sich von heißer Herdplatte zurück", ["Fahrradfahren lernen", "Hausaufgaben schreiben", "Ein Lied singen"], 2],
    ["Welches Hormon senkt den Blutzuckerspiegel?", "Quale ormone abbassa la glicemia?", "Insulin", ["Adrenalin", "Calcium", "Chlorophyll"], 3],
    ["Was sind Hormone?", "Che cosa sono gli ormoni?", "Botenstoffe, die über das Blut wirken", ["Teile der Knochen", "Nahrungsbestandteile", "Atemgase"], 2],
    ["Was sind Nervenzellen?", "Che cosa sono le cellule nervose?", "Zellen, die elektrische Signale weiterleiten", ["Zellen der Haare", "Zellen der Zähne", "Blutzellen"], 2],
  ]),

  mc("bio8_entwicklung", "bio8.entwicklung", ["Pubertät und Entwicklung", "Pubertà e sviluppo"], [
    ["Was steuert die körperlichen Veränderungen in der Pubertät?", "Cosa guida i cambiamenti del corpo nella pubertà?", "Hormone", ["Die Zahnpasta", "Nur die Jahreszeit", "Das Wetter"]],
    ["Wie nennt man die Verschmelzung von Eizelle und Spermium?", "Come si chiama l'unione tra ovulo e spermatozoo?", "Befruchtung", ["Bestäubung", "Gärung", "Verdauung"], 2],
    ["Wie lange dauert eine Schwangerschaft etwa?", "Quanto dura circa una gravidanza?", "Etwa 40 Wochen", ["Etwa 4 Wochen", "Etwa 2 Jahre", "Etwa 6 Monate"], 2],
    ["Wo wird die Eizelle gebildet?", "Dove si forma l'ovulo?", "In den Eierstöcken", ["In der Leber", "Im Magen", "In der Lunge"], 3],
    ["Wie nennt man das ungeborene Kind nach den ersten Wochen der Schwangerschaft?", "Come si chiama il bambino non ancora nato dopo le prime settimane di gravidanza?", "Fetus (Fötus)", ["Larve", "Puppe", "Samen"], 3],
    ["Warum ist Respekt in Beziehungen wichtig?", "Perché il rispetto è importante nelle relazioni?", "Jede Person bestimmt über ihren eigenen Körper", ["Er ist unwichtig", "Nur Erwachsene brauchen Respekt", "Nur Freunde zählen"], 2],
  ]),
];
