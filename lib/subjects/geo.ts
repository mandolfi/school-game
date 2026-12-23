// Geographie, Jahrgangsstufen 5–8 (Gymnasium Bayern, G9). Typ-Präfixe: geo5_ … geo8_
// Nur stabile Fakten (Kontinente, Ozeane, Hauptstädte, Bundesländer, Bayern, Flüsse, Gebirge).
// Hinweis: Die Zuordnung der Themen zu den Klassen 6 und 8 ist noch mit dem LehrplanPLUS zu prüfen.
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { def, mc, numEx, pairs, pick, ri, seq, type Pair } from "./util.ts";

/** Kurzform für Paare, bei denen der Name auf Italienisch unverändert bleibt. */
const P = (a: string, b: string, lv?: 1 | 2 | 3): Pair => [a, b, undefined, lv];

const capital = (type: string, block: string, name: [string, string], list: Pair[]) =>
  pairs(type, block, name, list, {
    q: (a) => [`Wie heißt die Hauptstadt von: ${a}?`, `Qual è la capitale di: ${a}?`],
    rq: (b) => [`Von welchem Land ist ${b} die Hauptstadt?`, `Di quale paese è capitale ${b}?`],
  });

// ───────────────────────────── Klasse 5 ─────────────────────────────
export const GEO5_DEFS: ExerciseDef<ExerciseLevel>[] = [
  pairs("geo5_kontinente", "geo5.erde", ["Länder und Kontinente", "Paesi e continenti"], [
    P("Deutschland", "Europa", 1), P("Japan", "Asien", 1), P("Brasilien", "Südamerika", 1), P("Kenia", "Afrika", 1),
    P("Kanada", "Nordamerika", 1), P("Australien", "Australien/Ozeanien", 2), P("Indien", "Asien"), P("Ägypten", "Afrika"),
    P("Argentinien", "Südamerika"), P("USA", "Nordamerika"), P("Italien", "Europa", 1), P("China", "Asien", 1),
  ], { q: (a) => [`Auf welchem Kontinent liegt ${a}?`, `In quale continente si trova ${a}?`] }),

  mc("geo5_erde", "geo5.erde", ["Kontinente und Ozeane", "Continenti e oceani"], [
    ["Wie viele Kontinente zählt man meistens?", "Quanti continenti si contano di solito?", "7", ["5", "9", "12"]],
    ["Welcher Kontinent ist der größte?", "Qual è il continente più grande?", "Asien", ["Afrika", "Europa", "Südamerika"]],
    ["Welcher Kontinent liegt rund um den Südpol?", "Quale continente circonda il Polo Sud?", "Antarktis", ["Australien", "Afrika", "Südamerika"], 1],
    ["Welcher ist der größte Ozean?", "Qual è l'oceano più grande?", "Pazifischer Ozean (Pazifik)", ["Atlantischer Ozean", "Indischer Ozean", "Nordpolarmeer"]],
    ["Welcher Ozean liegt zwischen Europa und Amerika?", "Quale oceano si trova tra Europa e America?", "Atlantischer Ozean (Atlantik)", ["Pazifischer Ozean", "Indischer Ozean", "Mittelmeer"]],
    ["Welcher Ozean ist nach einem Land benannt?", "Quale oceano ha il nome di un paese?", "Indischer Ozean", ["Pazifischer Ozean", "Atlantischer Ozean", "Arktischer Ozean"], 2],
    ["Auf welcher Halbkugel liegt Deutschland?", "In quale emisfero si trova la Germania?", "Nordhalbkugel", ["Südhalbkugel", "Weder noch", "Auf dem Äquator"]],
    ["Wo liegt Europa im Verhältnis zu Asien?", "Dove si trova l'Europa rispetto all'Asia?", "Westlich von Asien", ["Östlich von Asien", "Südlich von Afrika", "Im Pazifik"], 2],
  ]),

  mc("geo5_gradnetz", "geo5.erde", ["Gradnetz der Erde", "Reticolato geografico"], [
    ["Wie heißt der Breitenkreis mit 0°?", "Come si chiama il parallelo a 0°?", "Äquator", ["Nullmeridian", "Wendekreis", "Polarkreis"]],
    ["Was teilt der Äquator die Erde in?", "In cosa divide la Terra l'equatore?", "Nord- und Südhalbkugel", ["Ost- und Westhalbkugel", "Tag und Nacht", "Land und Meer"]],
    ["Wie heißen die Linien, die von Pol zu Pol laufen?", "Come si chiamano le linee che vanno da polo a polo?", "Längenkreise (Meridiane)", ["Breitenkreise", "Höhenlinien", "Flüsse"], 2],
    ["Durch welche Stadt verläuft der Nullmeridian?", "Per quale città passa il meridiano zero?", "Greenwich (London)", ["Paris", "Rom", "Berlin"], 2],
    ["Wie nennt man die beiden Punkte, an denen sich alle Längenkreise treffen?", "Come si chiamano i due punti in cui si incontrano tutti i meridiani?", "Pole (Nordpol und Südpol)", ["Wendekreise", "Äquatorpunkte", "Gipfel"], 2],
    ["Wie heißen die Linien parallel zum Äquator?", "Come si chiamano le linee parallele all'equatore?", "Breitenkreise", ["Längenkreise", "Himmelsrichtungen", "Landesgrenzen"], 2],
  ]),

  seq("geo5_himmelsrichtungen", "geo5.erde", ["Himmelsrichtungen", "Punti cardinali"],
    ["Die Himmelsrichtungen im Uhrzeigersinn, beginnend im Norden", "I punti cardinali in senso orario, partendo dal Nord"],
    ["Norden", "Osten", "Süden", "Westen"]),

  seq("geo5_planeten", "geo5.erde", ["Das Sonnensystem", "Il sistema solare"],
    ["Die Planeten von der Sonne nach außen", "I pianeti dal Sole verso l'esterno"],
    ["Merkur", "Venus", "Erde", "Mars", "Jupiter", "Saturn", "Uranus", "Neptun"]),

  mc("geo5_sonnensystem", "geo5.erde", ["Erde, Sonne, Mond", "Terra, Sole, Luna"], [
    ["Was ist die Sonne?", "Che cos'è il Sole?", "Ein Stern", ["Ein Planet", "Ein Mond", "Ein Komet"]],
    ["Wie viele Planeten hat unser Sonnensystem?", "Quanti pianeti ha il nostro sistema solare?", "8", ["7", "9", "10"]],
    ["Welcher Planet ist der größte?", "Qual è il pianeta più grande?", "Jupiter", ["Erde", "Mars", "Merkur"], 2],
    ["Was verursacht Tag und Nacht?", "Cosa causa il giorno e la notte?", "Die Drehung der Erde um sich selbst", ["Der Umlauf des Mondes", "Wolken", "Die Jahreszeiten"]],
    ["Wie lange dauert ein Umlauf der Erde um die Sonne?", "Quanto dura un giro della Terra attorno al Sole?", "Etwa ein Jahr (365 Tage)", ["Einen Tag", "Einen Monat", "Zehn Jahre"]],
    ["Was verursacht die Jahreszeiten?", "Cosa causa le stagioni?", "Die Neigung der Erdachse und der Umlauf um die Sonne", ["Die Entfernung zum Mond", "Das Wetter", "Die Meeresströmungen"], 3],
    ["Was umkreist die Erde?", "Cosa orbita attorno alla Terra?", "Der Mond", ["Die Sonne", "Der Mars", "Jupiter"]],
  ]),

  def("geo5_massstab", "geo5.karte", ["Maßstab rechnen", "Calcolare la scala"], (level, rng) => {
    const c = { type: "geo5_massstab", block: "geo5.karte", level };
    const scale = pick(rng, level === 1 ? [10000, 50000] : [10000, 25000, 50000, 100000, 200000]);
    const cm = level === 1 ? ri(rng, 2, 6) : level === 2 ? ri(rng, 2, 12) : ri(rng, 3, 25);
    const meters = (cm * scale) / 100;
    const km = scale >= 50000 && meters >= 1000;
    const ans = km ? meters / 1000 : meters;
    return numEx(c, { scale, cm }, {
      prompt: [`Eine Karte hat den Maßstab 1 : ${scale.toLocaleString("de-DE")}. Zwei Orte sind auf der Karte ${cm} cm voneinander entfernt. Wie weit sind sie in Wirklichkeit entfernt (in ${km ? "km" : "m"})?`,
        `Una carta ha scala 1 : ${scale.toLocaleString("de-DE")}. Due luoghi sono distanti ${cm} cm sulla carta. Quanto sono distanti in realtà (in ${km ? "km" : "m"})?`],
      answer: ans, unit: km ? "km" : "m",
      hint: [`${cm} cm · ${scale} = ${cm * scale} cm in Wirklichkeit. 100 cm = 1 m, 1000 m = 1 km.`, `${cm} cm · ${scale} = ${cm * scale} cm in realtà. 100 cm = 1 m, 1000 m = 1 km.`],
      solution: [[`${cm} cm · ${scale} = ${cm * scale} cm = ${meters} m${km ? ` = ${ans} km` : ""}.`, `${cm} cm · ${scale} = ${cm * scale} cm = ${meters} m${km ? ` = ${ans} km` : ""}.`]],
    });
  }),

  mc("geo5_karte", "geo5.karte", ["Karten lesen", "Leggere le carte"], [
    ["Wie nennt man die Erklärung der Zeichen auf einer Karte?", "Come si chiama la spiegazione dei simboli su una carta?", "Legende", ["Maßstab", "Register", "Gradnetz"]],
    ["Welche Farbe steht auf physischen Karten meist für Wasser?", "Quale colore indica di solito l'acqua nelle carte fisiche?", "Blau", ["Rot", "Gelb", "Schwarz"]],
    ["Was zeigen Höhenlinien?", "Cosa mostrano le linee di livello?", "Punkte gleicher Höhe", ["Straßen", "Flussrichtungen", "Landesgrenzen"], 2],
    ["Was bedeutet es, wenn Höhenlinien dicht beieinander liegen?", "Cosa significa se le linee di livello sono molto vicine?", "Das Gelände ist steil", ["Das Gelände ist flach", "Dort ist Wasser", "Dort ist eine Stadt"], 2],
    ["Wofür braucht man ein Register im Atlas?", "A cosa serve l'indice di un atlante?", "Um Orte schnell zu finden", ["Um den Maßstab zu ändern", "Um das Wetter zu sehen", "Um Höhen zu messen"], 2],
    ["Was gibt der Maßstab an?", "Cosa indica la scala?", "Das Verhältnis zwischen Karte und Wirklichkeit", ["Die Himmelsrichtung", "Die Höhe des Berges", "Die Einwohnerzahl"]],
  ]),

  capital("geo5_bundeslaender", "geo5.deutschland", ["Bundesländer und Hauptstädte", "Länder tedeschi e capoluoghi"], [
    P("Bayern", "München", 1), P("Berlin", "Berlin", 1), P("Hamburg", "Hamburg", 1), P("Baden-Württemberg", "Stuttgart", 1),
    P("Nordrhein-Westfalen", "Düsseldorf", 1), P("Sachsen", "Dresden", 1), P("Hessen", "Wiesbaden", 2), P("Niedersachsen", "Hannover", 2),
    P("Schleswig-Holstein", "Kiel", 2), P("Bremen", "Bremen", 2), P("Rheinland-Pfalz", "Mainz", 2), P("Thüringen", "Erfurt", 2),
    P("Brandenburg", "Potsdam", 3), P("Sachsen-Anhalt", "Magdeburg", 3), P("Mecklenburg-Vorpommern", "Schwerin", 3), P("Saarland", "Saarbrücken", 3),
  ]),

  mc("geo5_deutschland", "geo5.deutschland", ["Deutschland im Überblick", "Panoramica sulla Germania"], [
    ["Wie viele Bundesländer hat Deutschland?", "Quanti Länder ha la Germania?", "16", ["12", "14", "20"]],
    ["Wie viele Nachbarstaaten hat Deutschland?", "Quanti Stati confinanti ha la Germania?", "9", ["6", "7", "12"], 2],
    ["Welches Land ist KEIN Nachbarstaat von Deutschland?", "Quale paese NON confina con la Germania?", "Italien", ["Österreich", "Polen", "Frankreich"]],
    ["Welches Land liegt nördlich von Deutschland?", "Quale paese si trova a nord della Germania?", "Dänemark", ["Österreich", "Schweiz", "Frankreich"]],
    ["Welches Land grenzt im Osten an Deutschland?", "Quale paese confina a est con la Germania?", "Polen", ["Frankreich", "Dänemark", "Schweiz"]],
    ["Welche Stadt ist die Hauptstadt von Deutschland?", "Qual è la capitale della Germania?", "Berlin", ["München", "Hamburg", "Bonn"]],
    ["Welches sind die drei Stadtstaaten?", "Quali sono le tre città-stato?", "Berlin, Hamburg und Bremen", ["München, Köln und Dresden", "Hamburg, Kiel und Mainz", "Berlin, Potsdam und Schwerin"], 2],
    ["Welches Meer liegt im Norden Deutschlands (Westen)?", "Quale mare bagna la Germania del nord (a ovest)?", "Die Nordsee", ["Das Mittelmeer", "Das Schwarze Meer", "Das Rote Meer"]],
    ["Welches Meer liegt im Nordosten Deutschlands?", "Quale mare bagna la Germania del nord-est?", "Die Ostsee", ["Die Nordsee", "Das Mittelmeer", "Die Adria"]],
  ]),

  seq("geo5_landschaften", "geo5.deutschland", ["Landschaften von Nord nach Süd", "Paesaggi da nord a sud"],
    ["Die Großlandschaften Deutschlands von Norden nach Süden", "I grandi paesaggi tedeschi da nord a sud"],
    ["Küste (Nord-/Ostsee)", "Norddeutsches Tiefland", "Mittelgebirge", "Alpenvorland", "Alpen"]),

  pairs("geo5_regierungsbezirke", "geo5.bayern", ["Regierungsbezirke Bayerns", "Distretti governativi della Baviera"], [
    P("Oberbayern", "München", 1), P("Niederbayern", "Landshut", 2), P("Oberpfalz", "Regensburg", 2), P("Oberfranken", "Bayreuth", 2),
    P("Mittelfranken", "Ansbach", 3), P("Unterfranken", "Würzburg", 2), P("Schwaben", "Augsburg", 1),
  ], { q: (a) => [`Welche Stadt ist der Sitz der Regierung von ${a}?`, `Quale città è sede del governo di ${a}?`], rq: (b) => [`Welcher Regierungsbezirk hat seinen Sitz in ${b}?`, `Quale distretto ha sede a ${b}?`] }),

  mc("geo5_bayern", "geo5.bayern", ["Bayern", "La Baviera"], [
    ["Wie viele Regierungsbezirke hat Bayern?", "Quanti distretti governativi ha la Baviera?", "7", ["5", "9", "16"], 2],
    ["Welche Stadt ist die Landeshauptstadt von Bayern?", "Qual è il capoluogo della Baviera?", "München", ["Nürnberg", "Augsburg", "Regensburg"]],
    ["Wie heißt der höchste Berg Deutschlands?", "Come si chiama la montagna più alta della Germania?", "Zugspitze", ["Watzmann", "Feldberg", "Brocken"]],
    ["In welchem Gebirge liegt die Zugspitze?", "In quale catena montuosa si trova la Zugspitze?", "In den Alpen", ["Im Bayerischen Wald", "Im Harz", "Im Schwarzwald"]],
    ["Welches Land grenzt im Süden an Bayern?", "Quale paese confina a sud con la Baviera?", "Österreich", ["Italien", "Polen", "Dänemark"]],
    ["Welches Land grenzt im Osten an Bayern?", "Quale paese confina a est con la Baviera?", "Tschechien", ["Polen", "Slowakei", "Ungarn"], 2],
    ["Wie heißt der größte See, der ganz in Bayern liegt?", "Come si chiama il lago più grande che sta interamente in Baviera?", "Chiemsee", ["Bodensee", "Müritz", "Starnberger See"], 3],
    ["Welches Bundesland liegt nördlich von Bayern (Nordwesten bis Norden)?", "Quale Land si trova a nord della Baviera (nord-ovest/nord)?", "Hessen oder Thüringen", ["Schleswig-Holstein", "Bremen", "Saarland"], 3],
    ["Welches Bundesland grenzt im Westen an Bayern?", "Quale Land confina a ovest con la Baviera?", "Baden-Württemberg", ["Sachsen", "Hessen", "Berlin"], 2],
    ["Wo liegen die Alpen in Bayern?", "Dove si trovano le Alpi in Baviera?", "Im Süden", ["Im Norden", "Im Westen allein", "Im Osten allein"]],
  ]),

  pairs("geo5_fluesse", "geo5.bayern", ["Flüsse in Bayern", "Fiumi in Baviera"], [
    P("München", "Isar", 1), P("Würzburg", "Main", 1), P("Regensburg", "Donau", 1), P("Augsburg", "Lech", 2),
    P("Rosenheim", "Inn", 2), P("Kempten", "Iller", 3), P("Landshut", "Isar", 2), P("Ingolstadt", "Donau", 2),
  ], { q: (a) => [`An welchem Fluss liegt ${a}?`, `Su quale fiume si trova ${a}?`] }),

  pairs("geo5_landwirtschaft", "geo5.raeume", ["Anbaugebiete in Bayern", "Zone agricole in Baviera"], [
    ["Hallertau", "Hopfen", "Hallertau"], ["Franken (am Main)", "Wein", "la Franconia"], ["Allgäu", "Milch und Käse", "l'Allgovia"],
    ["Gäuboden (Niederbayern)", "Getreide", "il Gäuboden"],
  ], { q: (a, it) => [`Wofür ist ${a} besonders bekannt?`, `Per cosa è particolarmente nota ${it}?`] }),

  mc("geo5_raeume", "geo5.raeume", ["Ländlicher und städtischer Raum", "Aree rurali e urbane"], [
    ["Was bedeutet Bio-Landwirtschaft?", "Cosa significa agricoltura biologica?", "Verzicht auf chemisch-synthetische Pflanzenschutzmittel", ["Nur Gewächshäuser", "Nur große Maschinen", "Nur Fleischproduktion"]],
    ["Was ist ein Merkmal ländlicher Räume?", "Qual è una caratteristica delle aree rurali?", "Geringere Bevölkerungsdichte", ["Sehr hohe Hochhäuser", "U-Bahn-Netz", "Viele Millionenstädte"]],
    ["Welche Funktion hat eine Stadt für das Umland?", "Che funzione ha una città per i dintorni?", "Arbeit, Einkauf, Schulen, Kultur", ["Nur Landwirtschaft", "Nur Wald", "Keine"], 2],
    ["Was versteht man unter Pendlern?", "Cosa si intende per pendolari?", "Menschen, die zwischen Wohnort und Arbeitsort fahren", ["Menschen, die nie reisen", "Touristen", "Zugvögel"], 2],
    ["Welche Folge hat die starke Bebauung in Städten für Regenwasser?", "Che conseguenza ha l'edificazione intensa delle città per l'acqua piovana?", "Wasser kann schlechter versickern", ["Wasser versickert besser", "Es regnet nicht mehr", "Wasser wird zu Eis"], 3],
  ]),

  mc("geo5_naturraeume", "geo5.raeume", ["Naturräume und Naturgefahren", "Spazi naturali e rischi"], [
    ["Welche Naturgefahr droht im Hochgebirge im Winter?", "Quale pericolo naturale c'è in alta montagna d'inverno?", "Lawinen", ["Tsunamis", "Vulkanausbrüche", "Wirbelstürme der Karibik"]],
    ["Welche Naturgefahr entsteht oft nach starkem Regen oder Schneeschmelze an Flüssen?", "Quale pericolo nasce spesso dopo forti piogge o scioglimento della neve vicino ai fiumi?", "Hochwasser", ["Dürre", "Erdbeben", "Vulkanausbruch"]],
    ["Was ist das Wattenmeer?", "Che cos'è il Wattenmeer?", "Küstenbereich der Nordsee, der bei Ebbe trockenfällt", ["Ein Binnensee", "Ein Gebirge", "Ein Fluss"], 2],
    ["Was ist der Unterschied zwischen Ebbe und Flut?", "Qual è la differenza fra bassa e alta marea?", "Ebbe = Wasser sinkt, Flut = Wasser steigt", ["Beides ist dasselbe", "Ebbe ist nur im Sommer", "Flut kommt nur im Gebirge"], 2],
    ["Welches Gebirge liegt im Osten Bayerns an der Grenze zu Tschechien?", "Quale catena montuosa si trova a est della Baviera al confine con la Cechia?", "Bayerischer Wald", ["Harz", "Schwarzwald", "Erzgebirge"], 3],
  ]),
];

// ───────────────────────────── Klasse 6 ─────────────────────────────
export const GEO6_DEFS: ExerciseDef<ExerciseLevel>[] = [
  capital("geo6_hauptstaedte", "geo6.europa", ["Europäische Hauptstädte", "Capitali europee"], [
    P("Frankreich", "Paris", 1), P("Italien", "Rom", 1), P("Spanien", "Madrid", 1), P("Österreich", "Wien", 1),
    P("Großbritannien", "London", 1), P("Polen", "Warschau", 1), P("Schweiz", "Bern", 2), P("Portugal", "Lissabon", 2),
    P("Griechenland", "Athen", 2), P("Niederlande", "Amsterdam", 2), P("Belgien", "Brüssel", 2), P("Schweden", "Stockholm", 2),
    P("Norwegen", "Oslo", 2), P("Dänemark", "Kopenhagen", 2), P("Finnland", "Helsinki", 3), P("Tschechien", "Prag", 2),
    P("Ungarn", "Budapest", 3), P("Irland", "Dublin", 3), P("Rumänien", "Bukarest", 3), P("Kroatien", "Zagreb", 3),
    P("Slowakei", "Bratislava", 3), P("Island", "Reykjavík", 3),
  ]),

  pairs("geo6_hauptstadt_fluss", "geo6.europa", ["Städte an Flüssen", "Città sui fiumi"], [
    P("Paris", "Seine", 1), P("London", "Themse", 1), P("Rom", "Tiber", 2), P("Wien", "Donau", 1), P("Budapest", "Donau", 2),
    P("Prag", "Moldau", 3), P("Köln", "Rhein", 1), P("Hamburg", "Elbe", 1), P("Dresden", "Elbe", 2), P("Frankfurt am Main", "Main", 2),
  ], { q: (a) => [`An welchem Fluss liegt ${a}?`, `Su quale fiume si trova ${a}?`] }),

  pairs("geo6_fluesse", "geo6.europa", ["Flüsse und Meere", "Fiumi e mari"], [
    P("Rhein", "Nordsee", 1), P("Elbe", "Nordsee", 1), P("Weser", "Nordsee", 2), P("Oder", "Ostsee", 2),
    P("Donau", "Schwarzes Meer", 1), P("Rhône", "Mittelmeer", 3),
  ], { q: (a) => [`In welches Meer mündet ${a}?`, `In quale mare sfocia ${a}?`] }),

  mc("geo6_europa", "geo6.europa", ["Europa: Meere, Gebirge, Inseln", "Europa: mari, monti, isole"], [
    ["Welches Gebirge trennt Frankreich und Spanien?", "Quale catena divide Francia e Spagna?", "Pyrenäen", ["Alpen", "Karpaten", "Apennin"], 2],
    ["Welches Gebirge liegt in Italien (Halbinsel)?", "Quale catena si trova in Italia (penisola)?", "Apennin", ["Pyrenäen", "Karpaten", "Skanden"], 2],
    ["Wie heißt das Meer im Süden Europas?", "Come si chiama il mare a sud dell'Europa?", "Mittelmeer", ["Nordsee", "Ostsee", "Rotes Meer"]],
    ["Auf welcher Halbinsel liegen Spanien und Portugal?", "In quale penisola si trovano Spagna e Portogallo?", "Iberische Halbinsel", ["Balkanhalbinsel", "Skandinavische Halbinsel", "Apenninhalbinsel"], 2],
    ["Welche Insel gehört zu Italien?", "Quale isola appartiene all'Italia?", "Sizilien", ["Kreta", "Mallorca", "Korsika"]],
    ["Zu welchem Land gehört die Insel Kreta?", "A quale paese appartiene l'isola di Creta?", "Griechenland", ["Italien", "Spanien", "Türkei"], 2],
    ["Zu welchem Land gehört die Insel Mallorca?", "A quale paese appartiene l'isola di Maiorca?", "Spanien", ["Italien", "Griechenland", "Frankreich"]],
    ["Welches ist der höchste Berg der Alpen?", "Qual è la montagna più alta delle Alpi?", "Mont Blanc", ["Zugspitze", "Matterhorn", "Großglockner"], 3],
    ["Wie heißt die Meerenge zwischen Spanien und Afrika?", "Come si chiama lo stretto tra Spagna e Africa?", "Straße von Gibraltar", ["Bosporus", "Ärmelkanal", "Dardanellen"], 3],
    ["Welches Meer liegt zwischen Deutschland und Schweden?", "Quale mare si trova tra Germania e Svezia?", "Ostsee", ["Nordsee", "Mittelmeer", "Schwarzes Meer"], 2],
  ]),

  pairs("geo6_mittelgebirge", "geo6.deutschland", ["Mittelgebirge", "Rilievi medi"], [
    P("Schwarzwald", "Baden-Württemberg", 1), P("Bayerischer Wald", "Bayern", 1), P("Erzgebirge", "Sachsen", 2),
    P("Thüringer Wald", "Thüringen", 2), P("Fichtelgebirge", "Bayern", 3),
  ], { q: (a) => [`In welchem Bundesland liegt (hauptsächlich) der ${a}?`, `In quale Land si trova (soprattutto) il massiccio ${a}?`] }),

  pairs("geo6_deutsche_staedte", "geo6.deutschland", ["Städte in Deutschland", "Città in Germania"], [
    P("Köln", "Nordrhein-Westfalen", 1), P("Stuttgart", "Baden-Württemberg", 1), P("Leipzig", "Sachsen", 2), P("Dresden", "Sachsen", 2),
    P("Nürnberg", "Bayern", 1), P("Frankfurt am Main", "Hessen", 1), P("Rostock", "Mecklenburg-Vorpommern", 3),
    P("Hannover", "Niedersachsen", 2), P("Kiel", "Schleswig-Holstein", 2), P("Mainz", "Rheinland-Pfalz", 2),
  ], { q: (a) => [`In welchem Bundesland liegt ${a}?`, `In quale Land si trova ${a}?`] }),

  mc("geo6_wetter", "geo6.klima", ["Wetter und Klima", "Tempo e clima"], [
    ["Was beschreibt das Wetter?", "Cosa descrive il tempo atmosferico?", "Den kurzfristigen Zustand der Atmosphäre an einem Ort", ["Den Durchschnitt über viele Jahre", "Nur den Wind", "Nur die Jahreszeit"]],
    ["Was beschreibt das Klima?", "Cosa descrive il clima?", "Den typischen Wetterverlauf über lange Zeit (Jahrzehnte)", ["Das Wetter von heute", "Nur Regen", "Nur die Temperatur an einem Tag"]],
    ["Womit misst man Niederschlag?", "Con cosa si misura la precipitazione?", "Mit einem Regenmesser", ["Mit einem Thermometer", "Mit einem Barometer", "Mit einem Windsack"], 2],
    ["Womit misst man den Luftdruck?", "Con cosa si misura la pressione atmosferica?", "Mit einem Barometer", ["Mit einem Thermometer", "Mit einem Regenmesser", "Mit einer Wetterfahne"], 2],
    ["Was zeigt ein Klimadiagramm?", "Cosa mostra un climogramma?", "Temperatur und Niederschlag im Jahresverlauf", ["Die Höhe der Berge", "Die Einwohnerzahlen", "Die Flüsse"], 2],
    ["Wie nennt man die Anzeige der Windrichtung?", "Come si chiama lo strumento che mostra la direzione del vento?", "Windfahne", ["Thermometer", "Barometer", "Regenmesser"], 3],
  ]),

  mc("geo6_bayern_deutschland", "geo6.deutschland", ["Bayern und Nachbarn", "Baviera e vicini"], [
    ["Welches Bundesland grenzt im Norden an Bayern (Thüringen/Hessen)?", "Quale Land confina a nord con la Baviera?", "Thüringen", ["Bremen", "Saarland", "Hamburg"], 2],
    ["Welches Bundesland grenzt im Nordosten an Bayern?", "Quale Land confina a nord-est con la Baviera?", "Sachsen", ["Saarland", "Berlin", "Hamburg"], 2],
    ["Welches Gebirge bildet die Südgrenze Bayerns zu Österreich (großenteils)?", "Quale catena forma in gran parte il confine meridionale della Baviera con l'Austria?", "Die Alpen", ["Der Harz", "Die Eifel", "Der Schwarzwald"]],
    ["Welcher Fluss mündet bei Passau aus Bayern nach Österreich?", "Quale fiume lascia la Baviera verso l'Austria presso Passau?", "Die Donau", ["Der Main", "Die Isar", "Die Elbe"], 3],
    ["Welche Stadt ist der Sitz der Regierung von Unterfranken?", "Quale città è sede del governo della Bassa Franconia?", "Würzburg", ["Landshut", "Augsburg", "Regensburg"], 3],
  ]),
];

// ───────────────────────────── Klasse 7 ─────────────────────────────
export const GEO7_DEFS: ExerciseDef<ExerciseLevel>[] = [
  mc("geo7_eu", "geo7.europa", ["Die Europäische Union", "L'Unione Europea"], [
    ["Wie viele Mitgliedstaaten hat die EU?", "Quanti Stati membri ha l'UE?", "27", ["12", "15", "50"]],
    ["Welches Land ist KEIN Mitglied der EU?", "Quale paese NON è membro dell'UE?", "Schweiz", ["Frankreich", "Italien", "Polen"]],
    ["Welches Land verließ 2020 die EU?", "Quale paese ha lasciato l'UE nel 2020?", "Das Vereinigte Königreich", ["Deutschland", "Italien", "Polen"], 2],
    ["Wie heißt die gemeinsame Währung vieler EU-Staaten?", "Come si chiama la moneta comune di molti Stati UE?", "Euro", ["Dollar", "Pfund", "Franken"]],
    ["Was bedeutet das Schengener Abkommen?", "Cosa significa l'accordo di Schengen?", "Grenzkontrollen zwischen den beteiligten Staaten entfallen in der Regel", ["Alle Länder haben dieselbe Sprache", "Man braucht keinen Ausweis im eigenen Land", "Alle haben denselben Feiertag"], 3],
    ["Wie sieht die Flagge der EU aus?", "Com'è la bandiera dell'UE?", "Blau mit einem Kreis aus zwölf gelben Sternen", ["Rot-weiß-rot", "Schwarz-Rot-Gold", "Weiß mit einem blauen Kreuz"], 2],
    ["Wann ist der Europatag?", "Quando è la Festa dell'Europa?", "9. Mai", ["1. Januar", "3. Oktober", "24. Dezember"], 3],
    ["Wo hat das Europäische Parlament einen seiner Sitze?", "Dove ha una delle sue sedi il Parlamento europeo?", "Straßburg", ["Rom", "Madrid", "Berlin"], 3],
    ["Welches Land gehört zur EU?", "Quale paese fa parte dell'UE?", "Österreich", ["Norwegen", "Schweiz", "Island"], 2],
  ]),

  mc("geo7_minderheiten", "geo7.europa", ["Vielfalt und Minderheiten", "Varietà e minoranze"], [
    ["Wie nennt man Menschen, die dauerhaft in ein anderes Land ziehen?", "Come si chiamano le persone che si trasferiscono stabilmente in un altro paese?", "Migranten", ["Pendler", "Touristen", "Reisende auf Zeit"], 2],
    ["Was ist ein Beispiel für einen „Pull-Faktor“ der Migration?", "Qual è un esempio di «fattore di attrazione» della migrazione?", "Gute Arbeitsmöglichkeiten im Zielland", ["Krieg im Heimatland", "Hunger im Heimatland", "Naturkatastrophe im Heimatland"], 3],
    ["Welche deutsche Minderheit lebt in Sachsen und Brandenburg?", "Quale minoranza vive in Sassonia e Brandeburgo?", "Die Sorben", ["Die Dänen", "Die Bretonen", "Die Basken"], 3],
    ["Welche Region in Italien ist teilweise deutschsprachig?", "Quale regione italiana è in parte di lingua tedesca?", "Südtirol", ["Sizilien", "Sardinien", "Apulien"], 2],
    ["Wie heißt die Hauptstadt von Südtirol?", "Qual è il capoluogo dell'Alto Adige?", "Bozen", ["Meran", "Brixen", "Innsbruck"], 3],
    ["Welche Sprachen sind in Südtirol Amtssprachen?", "Quali lingue sono ufficiali in Alto Adige?", "Deutsch und Italienisch (regional auch Ladinisch)", ["Nur Englisch", "Nur Französisch", "Spanisch und Portugiesisch"], 3],
    ["Wie viele Landessprachen hat die Schweiz?", "Quante lingue nazionali ha la Svizzera?", "Vier (Deutsch, Französisch, Italienisch, Rätoromanisch)", ["Eine", "Zwei", "Sechs"], 3],
  ]),

  pairs("geo7_klima", "geo7.physisch", ["Klimazonen in Europa", "Zone climatiche europee"], [
    ["Mittelmeerklima", "Milde, feuchte Winter und heiße, trockene Sommer", "il clima mediterraneo"],
    ["Maritimes Klima (Westeuropa)", "Milde Winter und kühle Sommer, ganzjährig Niederschlag", "il clima marittimo"],
    ["Kontinentalklima (Osteuropa)", "Kalte Winter und warme bis heiße Sommer, große Temperaturunterschiede", "il clima continentale"],
    ["Polares und subpolares Klima (Nordeuropa)", "Lange kalte Winter, kurze kühle Sommer", "il clima polare/subpolare"],
  ], { q: (a, it) => [`Was kennzeichnet: ${a}?`, `Cosa caratterizza: ${it}?`] }),

  mc("geo7_klima2", "geo7.physisch", ["Klima und Vegetation", "Clima e vegetazione"], [
    ["Wie heißt die warme Meeresströmung, die Westeuropa milder macht?", "Come si chiama la corrente marina calda che rende più mite l'Europa occidentale?", "Golfstrom", ["Kanarenstrom", "Humboldtstrom", "Labradorstrom"], 2],
    ["Welche Pflanzen sind typisch für das Mittelmeergebiet?", "Quali piante sono tipiche della regione mediterranea?", "Olivenbaum und Korkeiche", ["Kiefern der Taiga", "Moose der Tundra", "Kakteen der Sahara"], 2],
    ["Welche Vegetation herrscht im hohen Norden Europas (kalt, baumlos)?", "Quale vegetazione c'è nell'estremo nord (freddo, senza alberi)?", "Tundra", ["Regenwald", "Savanne", "Wüste"], 2],
    ["Welche Vegetation besteht im nördlichen Europa aus riesigen Nadelwäldern?", "Quale vegetazione è fatta di enormi foreste di conifere nel nord?", "Taiga", ["Tundra", "Savanne", "Macchia"], 3],
    ["Welches Klima ist in Süditalien und Griechenland üblich?", "Quale clima è tipico del sud Italia e della Grecia?", "Mittelmeerklima", ["Polarklima", "Tropisches Regenwaldklima", "Wüstenklima"], 2],
  ]),

  seq("geo7_erdaufbau", "geo7.physisch", ["Aufbau der Erde", "Struttura della Terra"],
    ["Der Aufbau der Erde von außen nach innen", "La struttura della Terra dall'esterno all'interno"],
    ["Erdkruste", "Erdmantel", "Äußerer Erdkern", "Innerer Erdkern"]),

  mc("geo7_platten", "geo7.physisch", ["Plattentektonik und Vulkane", "Tettonica e vulcani"], [
    ["Woraus besteht die Erdkruste?", "Di cosa è fatta la crosta terrestre?", "Aus mehreren Platten", ["Aus einer einzigen starren Schale", "Aus Wasser", "Aus Luft"]],
    ["Wo treten Erdbeben und Vulkane besonders häufig auf?", "Dove si verificano più spesso terremoti e vulcani?", "An den Rändern der Erdplatten", ["Nur in der Wüste", "Nur auf Inseln im Pazifik", "Überall gleich oft"], 2],
    ["Wie schnell bewegen sich Erdplatten ungefähr?", "Quanto si muovono circa le placche terrestri?", "Wenige Zentimeter pro Jahr", ["Mehrere Meter pro Sekunde", "Mehrere Kilometer pro Tag", "Gar nicht"], 2],
    ["Wie heißt der aktive Vulkan auf Sizilien?", "Come si chiama il vulcano attivo in Sicilia?", "Ätna", ["Vesuv", "Hekla", "Zugspitze"], 2],
    ["Wie heißt der bekannte Vulkan bei Neapel?", "Come si chiama il vulcano vicino a Napoli?", "Vesuv", ["Ätna", "Stromboli", "Montblanc"], 2],
    ["Wie nennt man flüssiges Gestein im Erdinneren?", "Come si chiama la roccia fusa all'interno della Terra?", "Magma", ["Gneis", "Sand", "Granit"], 2],
    ["Wie nennt man Magma, das an der Erdoberfläche austritt?", "Come si chiama il magma che arriva in superficie?", "Lava", ["Gestein", "Erdöl", "Schlamm"], 2],
    ["Womit misst man die Stärke von Erdbeben (Magnitude)?", "Con cosa si misura la forza di un terremoto (magnitudo)?", "Mit der Richterskala", ["Mit der Celsiusskala", "Mit der Beaufortskala", "Mit dem Maßstab"], 3],
    ["Wodurch entstehen die Alpen?", "Come si sono formate le Alpi?", "Durch den Zusammenstoß von Erdplatten", ["Durch Gletscher allein", "Durch Flüsse allein", "Durch Wind"], 3],
    ["Wie nennt man eine große Flutwelle nach einem Seebeben?", "Come si chiama l'onda gigante dopo un terremoto sottomarino?", "Tsunami", ["Ebbe", "Sturmflut allein", "Gezeit"], 2],
    ["Welches europäische Land hat viele Vulkane und Geysire?", "Quale paese europeo ha molti vulcani e geyser?", "Island", ["Polen", "Luxemburg", "Ungarn"], 2],
  ]),

  mc("geo7_meere", "geo7.meere", ["Meere und Küsten", "Mari e coste"], [
    ["Wodurch entstehen Ebbe und Flut hauptsächlich?", "Da cosa dipendono soprattutto bassa e alta marea?", "Durch die Anziehungskraft von Mond (und Sonne)", ["Durch den Wind allein", "Durch Fische", "Durch Erdbeben"], 2],
    ["Wo sind die Gezeiten stärker: Nordsee oder Ostsee?", "Dove le maree sono più forti: Mare del Nord o Baltico?", "Nordsee", ["Ostsee", "Überall gleich", "Es gibt keine Gezeiten"], 2],
    ["Wie ist der Salzgehalt der Ostsee im Vergleich zu den Ozeanen?", "Com'è la salinità del Baltico rispetto agli oceani?", "Geringer (Brackwasser)", ["Höher", "Genau gleich", "Süßwasser ohne Salz"], 3],
    ["Welcher Hafen ist der größte Hafen Deutschlands?", "Qual è il porto più grande della Germania?", "Hamburg", ["Kiel", "Rostock", "Bremerhaven"], 2],
    ["Welcher Hafen gilt als der größte Hafen Europas?", "Quale porto è considerato il più grande d'Europa?", "Rotterdam", ["Neapel", "Genua", "Lissabon"], 3],
    ["Was ist ein Problem von Überfischung?", "Qual è un problema della pesca eccessiva?", "Fischbestände schrumpfen", ["Meere werden süßer", "Fische werden größer", "Es gibt mehr Plankton"], 2],
    ["Welches Umweltproblem betrifft viele Meere besonders?", "Quale problema ambientale riguarda molti mari?", "Plastikmüll", ["Zu viel Eis", "Zu wenig Salz allein", "Zu viel Sauerstoff"]],
    ["Welche Wirtschaft ist an Mittelmeerküsten besonders wichtig?", "Quale settore è particolarmente importante sulle coste del Mediterraneo?", "Tourismus", ["Bergbau", "Waldarbeit", "Gletscherskifahren"]],
  ]),

  mc("geo7_wirtschaft", "geo7.raeume", ["Landwirtschaft und Städte in Europa", "Agricoltura e città in Europa"], [
    ["Was wird im Mittelmeerraum häufig angebaut?", "Cosa si coltiva spesso nel Mediterraneo?", "Oliven, Wein und Zitrusfrüchte", ["Kaffee und Kakao", "Bananen in Plantagen", "Reis nur in Wüsten"], 2],
    ["Was ist typisch für die Landwirtschaft in den Niederlanden?", "Cosa è tipico dell'agricoltura nei Paesi Bassi?", "Gewächshäuser und Blumen (z. B. Tulpen)", ["Rentierhaltung", "Reisterrassen", "Kamelzucht"], 2],
    ["Was ist eine Metropole?", "Che cos'è una metropoli?", "Eine sehr große Stadt mit überregionaler Bedeutung", ["Ein kleines Dorf", "Ein Industriegebiet ohne Wohnungen", "Ein Gebirge"], 2],
    ["Welche Stadt ist eine europäische Metropole?", "Quale città è una metropoli europea?", "Paris", ["Andechs", "Passau", "Bamberg"], 2],
    ["Was bezeichnet Almwirtschaft?", "Cosa indica l'economia alpestre (alpeggio)?", "Weidewirtschaft in den Bergen im Sommer", ["Fischerei im Meer", "Bergbau", "Obstbau am Meer"], 3],
    ["Wofür ist Skandinavien wirtschaftlich besonders bekannt?", "Per cosa è economicamente nota la Scandinavia?", "Forstwirtschaft und Holz", ["Olivenanbau", "Zitrusfrüchte", "Weinberge am Mittelmeer"], 3],
  ]),
];

// ───────────────────────────── Klasse 8 ─────────────────────────────
export const GEO8_DEFS: ExerciseDef<ExerciseLevel>[] = [
  capital("geo8_hauptstaedte", "geo8.welt", ["Hauptstädte der Welt", "Capitali del mondo"], [
    P("USA", "Washington, D. C.", 1), P("Kanada", "Ottawa", 2), P("Mexiko", "Mexiko-Stadt", 2), P("Brasilien", "Brasília", 2),
    P("Argentinien", "Buenos Aires", 2), P("Peru", "Lima", 3), P("China", "Peking", 1), P("Japan", "Tokio", 1),
    P("Indien", "Neu-Delhi", 2), P("Südkorea", "Seoul", 3), P("Thailand", "Bangkok", 3), P("Russland", "Moskau", 1),
    P("Türkei", "Ankara", 2), P("Ägypten", "Kairo", 1), P("Kenia", "Nairobi", 3), P("Nigeria", "Abuja", 3),
    P("Äthiopien", "Addis Abeba", 3), P("Australien", "Canberra", 2), P("Neuseeland", "Wellington", 3),
  ]),

  pairs("geo8_metropolen", "geo8.welt", ["Großstädte und Länder", "Grandi città e paesi"], [
    P("New York", "USA", 1), P("Rio de Janeiro", "Brasilien", 1), P("Sydney", "Australien", 1), P("Shanghai", "China", 2),
    P("Mumbai", "Indien", 2), P("Toronto", "Kanada", 2), P("Istanbul", "Türkei", 2), P("Kapstadt", "Südafrika", 2), P("Lagos", "Nigeria", 3),
  ], { q: (a) => [`In welchem Land liegt ${a}?`, `In quale paese si trova ${a}?`] }),

  pairs("geo8_fluesse", "geo8.natur", ["Flüsse der Erde", "Fiumi del mondo"], [
    P("Nil", "Afrika", 1), P("Amazonas", "Südamerika", 1), P("Mississippi", "Nordamerika", 2), P("Jangtse", "Asien", 2),
    P("Ganges", "Asien", 2), P("Kongo", "Afrika", 3), P("Murray", "Australien", 3),
  ], { q: (a) => [`Auf welchem Kontinent fließt der ${a}?`, `In quale continente scorre il fiume ${a}?`] }),

  mc("geo8_natur", "geo8.natur", ["Gebirge, Wüsten, Seen", "Monti, deserti, laghi"], [
    ["Wie heißt der höchste Berg der Erde?", "Come si chiama la montagna più alta del mondo?", "Mount Everest", ["Mont Blanc", "Kilimandscharo", "Zugspitze"]],
    ["In welchem Gebirge liegt der Mount Everest?", "In quale catena si trova l'Everest?", "Himalaya", ["Anden", "Alpen", "Rocky Mountains"]],
    ["Wie heißt das längste Gebirge Südamerikas?", "Come si chiama la catena più lunga del Sudamerica?", "Anden", ["Alpen", "Himalaya", "Atlas"], 2],
    ["Wie heißt die größte Heißwüste der Erde?", "Come si chiama il più grande deserto caldo della Terra?", "Sahara", ["Gobi", "Kalahari", "Atacama"]],
    ["Auf welchem Kontinent liegt die Sahara?", "In quale continente si trova il Sahara?", "Afrika", ["Asien", "Südamerika", "Australien"]],
    ["Welcher Fluss ist wasserreicher als alle anderen?", "Quale fiume ha la portata d'acqua maggiore di tutti?", "Amazonas", ["Nil", "Rhein", "Donau"], 3],
    ["Wie heißt der höchste Berg Afrikas?", "Come si chiama la montagna più alta dell'Africa?", "Kilimandscharo", ["Mont Blanc", "Mount Everest", "Aconcagua"], 3],
    ["Wie heißen die Berge im Westen Nordamerikas?", "Come si chiamano i monti nell'ovest del Nordamerica?", "Rocky Mountains", ["Anden", "Alpen", "Pyrenäen"], 2],
    ["Welcher See liegt zwischen den USA und Kanada (Große Seen)?", "Quale lago si trova tra USA e Canada (Grandi Laghi)?", "Eriesee", ["Bodensee", "Victoriasee", "Baikalsee"], 3],
    ["Welcher See in Russland gilt als der tiefste der Erde?", "Quale lago russo è considerato il più profondo della Terra?", "Baikalsee", ["Bodensee", "Eriesee", "Victoriasee"], 3],
  ]),

  pairs("geo8_zonen", "geo8.klima", ["Vegetationszonen", "Zone di vegetazione"], [
    P("Amazonasbecken", "Tropischer Regenwald", 1), P("Serengeti (Ostafrika)", "Savanne", 1), P("Sahara", "Wüste", 1),
    P("Sibirien (nördliches Russland)", "Taiga (Nadelwald)", 2), P("Mittelmeerküste", "Hartlaubvegetation (Macchie)", 3),
    P("Nordküste Grönlands", "Eiswüste", 3),
  ], { q: (a) => [`Welche Vegetation ist typisch für ${a}?`, `Quale vegetazione è tipica di ${a}?`] }),

  mc("geo8_klimazonen", "geo8.klima", ["Klimazonen der Erde", "Zone climatiche della Terra"], [
    ["Wo liegt die tropische Klimazone?", "Dove si trova la zona climatica tropicale?", "Rund um den Äquator", ["An den Polen", "Nur im Gebirge", "Am Polarkreis"]],
    ["Wie ändern sich die Jahreszeiten in den Tropen?", "Come cambiano le stagioni ai tropici?", "Kaum: Es ist das ganze Jahr warm", ["Sehr kalte Winter", "Vier gleich lange Jahreszeiten wie bei uns", "Immer Schnee"], 2],
    ["Welche Klimazone herrscht in Mitteleuropa?", "Quale zona climatica c'è in Europa centrale?", "Gemäßigte Zone", ["Tropen", "Polarzone", "Wüstenklima"]],
    ["Welche Klimazone liegt an den Polen?", "Quale zona climatica si trova ai poli?", "Polare Zone", ["Tropische Zone", "Subtropen", "Gemäßigte Zone"]],
    ["Wann ist auf der Südhalbkugel Sommer?", "Quando è estate nell'emisfero australe?", "Wenn bei uns Winter ist (Dezember bis Februar)", ["Immer im Juli", "Nie", "Wenn bei uns Sommer ist"], 2],
    ["Warum ist es am Äquator wärmer als an den Polen?", "Perché fa più caldo all'equatore che ai poli?", "Die Sonne trifft dort steiler auf", ["Er liegt näher am Mond", "Dort gibt es mehr Wasser", "Dort ist die Erde dünner"], 3],
    ["Was ist ein Wendekreis?", "Che cos'è un tropico?", "Breitenkreis, bis zu dem die Sonne im Jahr senkrecht steht (23,5° Nord bzw. Süd)", ["Der Nullmeridian", "Der Äquator", "Ein Gebirge"], 3],
  ]),

  def("geo8_zeitzonen", "geo8.klima", ["Zeitzonen", "Fusi orari"], (level, rng) => {
    const c = { type: "geo8_zeitzonen", block: "geo8.klima", level };
    const hours = level === 1 ? ri(rng, 1, 4) : level === 2 ? ri(rng, 2, 8) : ri(rng, 3, 9);
    const east = rng() < 0.5;
    const deg = hours * 15;
    const ask = level === 3 && rng() < 0.5;
    if (ask) {
      return numEx(c, { hours, east: east ? 1 : 0, ask: 1 }, {
        prompt: [`Zwei Orte liegen ${deg}° auseinander (Längengrade). Wie viele Stunden beträgt der Unterschied der Ortszeit (pro Zeitzone 15°)?`, `Due luoghi distano ${deg}° di longitudine. Quante ore di differenza ci sono (15° per fuso)?`],
        answer: hours, unit: "h", hint: ["360° : 24 Stunden = 15° pro Stunde.", "360° : 24 ore = 15° per ora."],
        solution: [[`${deg}° : 15° = ${hours} Stunden.`, `${deg}° : 15° = ${hours} ore.`]],
      });
    }
    const start = pick(rng, [10, 12, 14]);
    const answer = east ? start + hours : start - hours;
    return numEx(c, { hours, east: east ? 1 : 0, start, ask: 0 }, {
      prompt: [`Am Ort A ist es ${start} Uhr. Ort B liegt ${deg}° ${east ? "östlicher" : "westlicher"}. Wie viel Uhr ist es dort? (pro 15° eine Stunde)`,
        `A è ora ${start}. Il luogo B è ${deg}° più a ${east ? "est" : "ovest"}. Che ora è lì? (1 ora ogni 15°)`],
      answer, unit: "Uhr", hint: [`${deg}° : 15° = ${hours} Stunden. Nach Osten wird es später, nach Westen früher.`, `${deg}° : 15° = ${hours} ore. Verso est è più tardi, verso ovest più presto.`],
      solution: [[`${start} ${east ? "+" : "−"} ${hours} = ${answer} Uhr.`, `${start} ${east ? "+" : "−"} ${hours} = ${answer}.`]],
    });
  }),

  mc("geo8_welt", "geo8.welt", ["Die Welt im Überblick", "La Terra in sintesi"], [
    ["Welches Land hat – neben Indien – mehr als eine Milliarde Einwohner?", "Quale paese ha – oltre all'India – più di un miliardo di abitanti?", "China", ["Deutschland", "Brasilien", "Australien"], 2],
    ["Welches Land ist flächenmäßig das größte der Erde?", "Qual è il paese più grande del mondo per superficie?", "Russland", ["China", "USA", "Kanada"], 2],
    ["Wie viele Menschen leben auf der Erde (ungefähr)?", "Quante persone vivono sulla Terra (circa)?", "Etwa 8 Milliarden", ["Etwa 800 Millionen", "Etwa 80 Millionen", "Etwa 100 Milliarden"], 2],
    ["Welcher Kontinent hat die meisten Einwohner?", "Quale continente ha più abitanti?", "Asien", ["Europa", "Australien", "Südamerika"]],
    ["Auf welchem Kontinent liegt Brasilien?", "In quale continente si trova il Brasile?", "Südamerika", ["Nordamerika", "Afrika", "Asien"]],
    ["Welche Sprache spricht man in Brasilien überwiegend?", "Quale lingua si parla soprattutto in Brasile?", "Portugiesisch", ["Spanisch", "Englisch", "Italienisch"], 2],
    ["Welches Meer liegt zwischen Europa und Afrika?", "Quale mare si trova tra Europa e Africa?", "Mittelmeer", ["Rotes Meer", "Nordsee", "Karibisches Meer"]],
    ["Welcher Kanal verbindet Mittelmeer und Rotes Meer?", "Quale canale collega il Mediterraneo e il Mar Rosso?", "Suezkanal", ["Panamakanal", "Ärmelkanal", "Kanal von Korinth"], 3],
    ["Welcher Kanal verbindet Atlantik und Pazifik?", "Quale canale collega Atlantico e Pacifico?", "Panamakanal", ["Suezkanal", "Mittellandkanal", "Nord-Ostsee-Kanal"], 3],
    ["Wo liegt der Pazifische Feuerring?", "Dove si trova la Cintura di fuoco del Pacifico?", "Rund um den Pazifik mit vielen Vulkanen und Erdbeben", ["Rund um die Ostsee", "In den Alpen", "In der Sahara"], 3],
  ]),
];
