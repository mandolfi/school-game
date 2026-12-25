// Banche curate di ortografia (Lernbereich «Richtig schreiben», LehrplanPLUS Deutsch Gymnasium).
// Ogni riga: livello|[testo=>]forma giusta|forme sbagliate… (errori tipici, mai forme valide).
import { items } from "./util.ts";

/** Doppia consonante dopo vocale breve (Doppelkonsonant). */
export const DOPPEL = items([
  "1|Sonne|Sone|Sohne", "1|Himmel|Himel|Himmell", "1|Wasser|Waser|Waßer", "1|Mutter|Muter|Mutta",
  "1|Tasse|Tase|Taße", "1|Kette|Kete|Keette", "1|Schiff|Schif|Schieff", "1|Brille|Brile|Brielle",
  "1|Kanne|Kane|Kahne", "1|Wolle|Wole|Wohle",
  "2|Sommer|Somer|Somm", "2|Pfeffer|Pfefer|Pfeffa", "2|Löffel|Löfel|Löffell", "2|Gewitter|Gewiter|Gewittar",
  "2|Mittag|Mitag|Mittach", "2|Schlüssel|Schlüsel|Schlüssell", "2|Kartoffel|Kartofel|Katoffel",
  "2|Treppe|Trepe|Treppte", "2|Nummer|Numer|Nunmer", "2|Fenster|Fennster|Fenstär",
  "3|Kommode|Komode|Kommohde", "3|Wettbewerb|Wetbewerb|Wettbewerp", "3|Ballett|Balett|Ballet",
  "3|Bettdecke|Betdecke|Bethdecke", "3|Schifffahrt|Schiffahrt|Schiffart", "3|Mittagessen|Mitagessen|Mittagesen",
  "3|Stoffwechsel|Stofwechsel|Stoffwexel",
]);

/** Dehnung: ie, Dehnungs-h, Doppelvokal. */
export const DEHNUNG = items([
  "1|Liebe|Libe|Lihbe", "1|Biene|Bine|Bihne", "1|Spiel|Spil|Spihl", "1|Zahl|Zal|Zaal", "1|Bahn|Ban|Baan",
  "1|Boot|Bot|Boht", "1|Schuh|Schu|Schuuh", "1|Haare|Hare|Hahre", "1|Mehl|Mel|Meel",
  "2|Lehrer|Lerer|Lährer", "2|Zahn|Zan|Zaan", "2|Ohr|Or|Oor", "2|Fahrrad|Farrad|Fahrad",
  "2|Kuh|Ku|Kuuh", "2|Stuhl|Stul|Stuuhl", "2|Fieber|Fiber|Fihber", "2|Tier|Tir|Tihr", "2|Wiese|Wise|Wihse",
  "3|Fehler|Feler|Feeler", "3|Bohne|Bone|Boone", "3|Gefahr|Gefar|Gefaar", "3|Ahnung|Anung|Aanung",
  "3|Mohn|Mon|Moon", "3|Wahrheit|Warheit|Waarheit", "3|Verzeihung|Verzeung|Verzeihnug",
  "3|Bibliothek|Bibliotek|Biebliothek", "3|Krieg|Krig|Krihg",
]);

/** s, ss oder ß. */
export const S_LAUTE = items([
  "1|Fuß|Fus|Fuhs", "1|Spaß|Spas|Spahs", "1|Gruß|Grus|Gruhs", "1|Hase|Haße|Hasse", "1|Reise|Reiße|Reisse",
  "1|Kasse|Kase|Kaße", "1|Fass|Fas|Faß", "1|Fluss|Flus|Fluß", "1|Schloss|Schlos|Schloß", "1|Biss|Bis|Biß",
  "1|Haus|Hauß|Hauss", "1|Nuss|Nus|Nuß",
  "2|Fußball|Fusball|Fußbal", "2|Gras|Graß|Grass", "2|Gewissen|Gewißen|Gewisen", "2|Ergebnis|Ergebniß|Ergebniss",
  "2|Schweiß|Schweis|Schweiss", "2|größer|grösser|gröser", "2|weiß|weis|weiss", "2|Maß|Mas|Mass", "2|draußen|drausen|draussen",
  "3|Kürbis|Kürbiß|Kürbies", "3|Fleiß|Fleis|Fleiss", "3|Gefängnis|Gefängniss|Gefängniß", "3|Messer|Meser|Meßer",
  "3|Missverständnis|Misverständnis|Mißverständnis", "3|Strauß|Straus|Strauss", "3|Ereignis|Ereigniss|Ereigniß",
  "3|heißen|heisen|heissen", "3|essen|eßen|esen",
]);

/** ä/e und äu/eu: si ricava dalla parola imparentata (Ableiten). */
export const ABLEITEN = items([
  "1|Mehrzahl von «Hand»=>Hände|Hende|Hänfe", "1|Mehrzahl von «Baum»=>Bäume|Beume|Baume", "1|Mehrzahl von «Maus»=>Mäuse|Meuse|Mause",
  "1|Mehrzahl von «Haus»=>Häuser|Heuser|Hauser", "1|Mehrzahl von «Gans»=>Gänse|Gense|Gänsse", "1|Mehrzahl von «Traum»=>Träume|Treume|Traume",
  "2|Wer raubt? «Raub» → der …=>Räuber|Reuber|Rauber", "2|Wer läuft? «laufen» → der …=>Läufer|Leufer|Laufer",
  "2|«kalt» → die …=>Kälte|Kelte|Kälde", "2|Mehrzahl von «Zahn»=>Zähne|Zehne|Zahne",
  "2|Mehrzahl von «Wald»=>Wälder|Welder|Walder", "2|Mehrzahl von «Stadt»=>Städte|Stedte|Stadte",
  "3|Wer verkauft? «Verkauf» → der …=>Verkäufer|Verkeufer|Verkaufer", "3|«warm» → die …=>Wärme|Werme|Wärmme",
  "3|Mehrzahl von «Kuh»=>Kühe|Kuhe|Küe", "3|Ich bin ein Jahr ___ als du. (alt)=>älter|elter|ältter",
  "3|Mehrzahl von «Zaun»=>Zäune|Zeune|Zaune",
  "1|Mehrzahl von «Ball»=>Bälle|Belle|Balle", "1|Mehrzahl von «Apfel»=>Äpfel|Epfel|Apfel", "1|Mehrzahl von «Nacht»=>Nächte|Nechte|Nachte",
  "2|Mehrzahl von «Strauch»=>Sträucher|Streucher|Straucher", "2|«lang» → die …=>Länge|Lenge|Lange", "3|«Traum» → ich …=>träume|treume|traume",
]);

/** das / dass (/ was). Il testo ha ___ al posto della parola. */
export const DAS_DASS = items([
  "1|Ich glaube, ___ es morgen regnet.=>dass|das",
  "1|Lena freut sich, ___ die Ferien beginnen.=>dass|das",
  "1|Es ist schön, ___ du da bist.=>dass|das",
  "1|Der Lehrer sagt, ___ wir leise sein sollen.=>dass|das",
  "1|___ Buch liegt auf dem Tisch.=>Das|Dass",
  "1|Ich esse ___ Brot.=>das|dass",
  "1|Wo ist ___ Fahrrad?=>das|dass",
  "1|___ Kind spielt im Garten.=>Das|Dass",
  "2|___ Haus, ___ dort steht, ist alt.=>das, das|das, dass|dass, das|dass, dass",
  "2|Ich lese ___ Buch, ___ du mir geschenkt hast.=>das, das|das, dass|dass, das|dass, dass",
  "2|Es kann sein, ___ er krank ist.=>dass|das",
  "2|Ich bin froh, ___ du gekommen bist.=>dass|das",
  "2|Er tut so, ___ er schläft.=>dass|das",
  "2|Weil ___ Wetter schön war, gingen wir baden.=>das|dass",
  "2|Ich nehme ___ Eis, ___ am besten schmeckt.=>das, das|das, dass|dass, das|dass, dass",
  "3|___ er so früh kommt, wundert mich.=>Dass|Das",
  "3|Es ist wichtig, ___ du regelmäßig übst.=>dass|das|was",
  "3|Ich weiß nicht, ___ ich tun soll.=>was|das|dass",
  "3|Alles, ___ du sagst, stimmt.=>was|das|dass",
  "3|Nichts, ___ du sagst, ist falsch.=>was|das|dass",
  "3|___ Mädchen, ___ ich gestern traf, heißt Mia.=>Das, das|Das, dass|Dass, das|Dass, dass",
  "3|Ich habe gehört, ___ du umziehst.=>dass|das|was",
]);

/** Parole straniere e difficili (Fremdwörter). */
export const FREMDWORT = items([
  "1|Computer|Kompjuter|Komputer", "1|Theater|Teater|Theatter", "1|Pizza|Pitza|Piza", "1|Klavier|Clavier|Klavir",
  "2|Rhythmus|Ritmus|Rhytmus", "2|Physik|Fisik|Phisik", "2|Chor|Kor|Chohr", "2|Restaurant|Restorant|Restaurang",
  "2|Maschine|Maschiene|Mashine", "2|Orchester|Orkester|Orchestra",
  "3|Rhabarber|Rabarber|Rhabarbar", "3|Bibliothek|Bibliotek|Biebliothek", "3|Katastrophe|Katastrofe|Katastrophie",
  "3|Rhetorik|Retorik|Rhetorick", "3|Philosophie|Filosofie|Philosofie",
]);

/** Getrennt- oder Zusammenschreibung (nur Fälle, die der Duden eindeutig regelt). */
export const ZUSAMMEN_GETRENNT = items([
  "1|Ich möchte dich gern ___.=>kennenlernen|kennen lernen|Kennen lernen",
  "1|Wir wollen im Park ___.=>spazieren gehen|spazierengehen|Spazieren gehen",
  "1|Das Fest soll am Samstag ___.=>stattfinden|statt finden|Statt finden",
  "2|Wir möchten am Wettbewerb ___.=>teilnehmen|teil nehmen|Teil nehmen",
  "2|Er will ___.=>Klavier spielen|klavierspielen|Klavier Spielen",
  "2|Mein Vater kann gut ___.=>Auto fahren|autofahren|Auto Fahren",
  "2|Lass uns darüber ___.=>nachdenken|nach denken|Nachdenken",
  "3|Wir müssen besser ___.=>zusammenarbeiten|zusammen arbeiten|Zusammen arbeiten",
  "3|Nach der Schule will ich sofort ___.=>heimgehen|heim gehen|Heim gehen",
  "3|Am Sonntag will ich ___.=>Eis essen|eisessen|Eis Essen",
]);

/** Zeitangaben: maiuscole e minuscole (heute Abend, montags …). */
export const ZEITANGABEN = items([
  "1|Wir treffen uns ___.=>heute Abend|heute abend|Heute Abend",
  "1|Ich stehe ___ früh auf.=>morgens|Morgens|morgenns",
  "1|Ich komme ___ zu dir.=>am Montag|am montag|Am Montag",
  "2|Das Fest war ___.=>gestern Nachmittag|gestern nachmittag|Gestern Nachmittag",
  "2|___ haben wir Sport.=>Dienstags|dienstags|Dienstag's",
  "2|Ich rufe dich ___ an.=>heute Morgen|heute morgen|Heute Morgen",
  "3|Der Zug fährt ___ ab.=>morgen früh|morgen Früh|Morgen früh",
  "3|Wir sehen uns ___.=>übermorgen|Übermorgen|über morgen",
  "3|Ich habe ___ Besuch.=>heute Nachmittag|heute nachmittag|Heute nachmittag",
]);
