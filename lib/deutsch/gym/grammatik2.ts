// Dati curati per Deutsch 6–8: Satzbau, Passiv, Konjunktiv, Stilmittel, Reim, Textsorten …
// Ogni frase è scritta a mano e ha una sola risposta giusta secondo la grammatica scolastica.
import { items, labels, type Lv } from "./util.ts";

// ---------------------------------------------------------------- classe 6
export const SATZBAU = labels([
  "1|Der Hund bellt laut.|einfacher Satz", "1|Es regnet, aber wir gehen spazieren.|Satzreihe",
  "1|Ich bleibe zu Hause, weil ich krank bin.|Satzgefüge", "1|Anna singt, und Ben spielt Gitarre.|Satzreihe",
  "1|Als es klingelte, lief Tom zur Tür.|Satzgefüge", "1|Meine Schwester liest ein Buch.|einfacher Satz",
  "2|Wir gehen ins Kino, oder wir spielen zu Hause.|Satzreihe", "2|Der Junge, der dort steht, ist mein Freund.|Satzgefüge",
  "2|Ich lese, er schreibt.|Satzreihe", "2|Wenn die Sonne scheint, gehen wir baden.|Satzgefüge",
  "2|Am Abend sitzen wir zusammen am Tisch.|einfacher Satz", "2|Ich weiß, dass du kommst.|Satzgefüge",
  "3|Er lachte, sie weinte.|Satzreihe", "3|Das Buch, das ich dir geliehen habe, war spannend.|Satzgefüge",
  "3|Der Zug fährt um acht Uhr ab.|einfacher Satz", "3|Sie sagte, sie sei müde.|Satzgefüge",
  "3|Die Sonne ging unter, und es wurde kühl.|Satzreihe", "3|Obwohl es kalt war, gingen wir hinaus.|Satzgefüge",
]);
export const SATZBAU_POOL = ["einfacher Satz", "Satzreihe", "Satzgefüge"];

export const NEBENSATZ_STELLUNG = items([
  "1|Ich bleibe zu Hause, weil ich krank bin.|Ich bleibe zu Hause, weil ich bin krank.|Ich bleibe zu Hause, weil bin ich krank.|Ich bleibe zu Hause, weil krank ich bin.",
  "1|Er weiß, dass sie heute kommt.|Er weiß, dass sie kommt heute.|Er weiß, dass kommt sie heute.|Er weiß, dass heute kommt sie.",
  "1|Wir gehen spazieren, wenn die Sonne scheint.|Wir gehen spazieren, wenn scheint die Sonne.|Wir gehen spazieren, wenn die scheint Sonne.",
  "1|Sie lacht, weil der Film lustig ist.|Sie lacht, weil der Film ist lustig.|Sie lacht, weil ist der Film lustig.|Sie lacht, weil lustig der Film ist.",
  "1|Ich frage, ob du mitkommst.|Ich frage, ob du kommst mit.|Ich frage, ob kommst du mit.|Ich frage, ob mitkommst du.",
  "2|Er sagt, dass er gestern im Kino gewesen ist.|Er sagt, dass er ist gestern im Kino gewesen.|Er sagt, dass er gestern ist im Kino gewesen.|Er sagt, dass er gestern im Kino ist gewesen.",
  "2|Ich glaube, dass er das Buch gelesen hat.|Ich glaube, dass er hat das Buch gelesen.|Ich glaube, dass er das Buch hat gelesen.|Ich glaube, dass er das gelesen Buch hat.",
  "2|Mia ist froh, weil sie ein Geschenk bekommen hat.|Mia ist froh, weil sie hat ein Geschenk bekommen.|Mia ist froh, weil sie ein Geschenk hat bekommen.|Mia ist froh, weil hat sie ein Geschenk bekommen.",
  "3|Sie sagt, dass sie heute nicht kommen kann.|Sie sagt, dass sie kann heute nicht kommen.|Sie sagt, dass sie heute nicht kann kommen.|Sie sagt, dass sie heute kommen nicht kann.",
  "3|Obwohl es regnet, gehen wir spazieren.|Obwohl regnet es, gehen wir spazieren.|Obwohl es regnet, wir gehen spazieren.|Obwohl es regnet, gehen spazieren wir.",
  "3|Wenn du fertig bist, rufst du mich an.|Wenn du bist fertig, rufst du mich an.|Wenn du fertig bist, du rufst mich an.|Wenn bist du fertig, rufst du mich an.",
]);

export const NEBENSATZART = labels([
  "1|Ich bleibe zu Hause, «weil» ich krank bin.|Kausalsatz (Grund)", "1|«Wenn» es regnet, nehmen wir einen Schirm mit.|Konditionalsatz (Bedingung)",
  "1|«Als» ich ankam, war niemand da.|Temporalsatz (Zeit)", "1|«Da» es spät war, gingen wir heim.|Kausalsatz (Grund)",
  "1|«Während» wir aßen, klingelte das Telefon.|Temporalsatz (Zeit)", "1|«Falls» du Zeit hast, ruf mich an.|Konditionalsatz (Bedingung)",
  "2|«Obwohl» er müde war, lernte er weiter.|Konzessivsatz (Einräumung)", "2|Ich lerne, «damit» ich eine gute Note bekomme.|Finalsatz (Zweck)",
  "2|«Nachdem» wir gegessen hatten, spielten wir.|Temporalsatz (Zeit)", "2|«Bevor» du gehst, zieh deine Jacke an.|Temporalsatz (Zeit)",
  "2|Er nahm den Bus, «damit» er pünktlich kommt.|Finalsatz (Zweck)", "2|«Obwohl» die Sonne schien, war es kalt.|Konzessivsatz (Einräumung)",
  "3|Es regnete so stark, «dass» wir nass wurden.|Konsekutivsatz (Folge)", "3|Er rannte so schnell, «dass» er außer Atem war.|Konsekutivsatz (Folge)",
  "3|Sie spricht so leise, «dass» man sie nicht versteht.|Konsekutivsatz (Folge)", "3|«Weil» der Bus ausfiel, kam Ben zu spät.|Kausalsatz (Grund)",
  "3|Sie übt jeden Tag, «damit» sie das Stück spielen kann.|Finalsatz (Zweck)",
]);
export const NEBENSATZART_POOL: Record<Lv, string[]> = {
  1: ["Kausalsatz (Grund)", "Temporalsatz (Zeit)", "Konditionalsatz (Bedingung)"],
  2: ["Kausalsatz (Grund)", "Temporalsatz (Zeit)", "Konditionalsatz (Bedingung)", "Konzessivsatz (Einräumung)", "Finalsatz (Zweck)"],
  3: ["Kausalsatz (Grund)", "Temporalsatz (Zeit)", "Konditionalsatz (Bedingung)", "Konzessivsatz (Einräumung)", "Finalsatz (Zweck)", "Konsekutivsatz (Folge)"],
};

export const RELATIVPRONOMEN = items([
  "1|Der Mann, ___ dort wartet, ist mein Onkel.=>der|den|dem|das", "1|Die Frau, ___ dort wartet, ist Ärztin.=>die|der|den|das",
  "1|Das Kind, ___ dort spielt, heißt Mia.=>das|dem|der|den", "1|Die Kinder, ___ dort spielen, sind laut.=>die|der|den|das",
  "2|Der Film, ___ wir gesehen haben, war lustig.=>den|der|dem|das", "2|Die Katze, ___ ich gefüttert habe, ist weg.=>die|der|den|dem",
  "2|Das Buch, ___ du liest, ist neu.=>das|dem|den|der", "2|Die Bilder, ___ sie malt, sind schön.=>die|der|den|dem",
  "3|Der Junge, ___ ich geholfen habe, bedankt sich.=>dem|den|der|das", "3|Die Frau, ___ ich das Buch gab, lächelt.=>der|die|dem|den",
  "3|Das Kind, ___ ich ein Eis kaufte, freut sich.=>dem|das|den|der", "3|Die Freunde, mit ___ ich spiele, wohnen nebenan.=>denen|die|der|dem",
  "3|Der Hund, mit ___ ich spazieren gehe, heißt Rex.=>dem|den|der|das",
]);

export const PRAEP_KASUS = items([
  "1|Wir fahren mit ___ Bus.=>dem|den|der|des", "1|Das Geschenk ist für ___ Lehrer.=>den|dem|der|des",
  "1|Ich gehe zu ___ Oma.=>der|die|den|dem", "1|Er kommt aus ___ Schule.=>der|die|dem|den",
  "1|Wir laufen durch ___ Park.=>den|dem|der|des", "1|Ich spiele mit ___ Hund.=>dem|den|der|des",
  "2|Ich lege das Buch auf ___ Tisch.=>den|dem|der|des", "2|Das Buch liegt auf ___ Tisch.=>dem|den|der|des",
  "2|Wir gehen in ___ Garten.=>den|dem|der|des", "2|Die Kinder spielen in ___ Garten.=>dem|den|der|des",
  "2|Der Ball fliegt über ___ Zaun.=>den|dem|der|des", "2|Die Lampe hängt über ___ Tisch.=>dem|den|der|des",
  "3|Trotz ___ Regens gingen wir spazieren.=>des|den|der|das", "3|Wegen ___ Sturms fiel der Unterricht aus.=>des|den|der|das",
  "3|Während ___ Ferien waren wir am Meer.=>der|die|das|des", "3|Das ist das Auto ___ Nachbarn.=>des|den|der|das",
  "3|Die Tasche ___ Mädchens ist neu.=>des|den|der|die",
]);

export const WORTBILDUNG = items([
  "1|üben → die …=>Übung|Übug|Übheit", "1|wohnen → die …=>Wohnung|Wohnug|Wohnheit", "1|erklären → die …=>Erklärung|Erklärheit|Erklärkeit",
  "1|lösen → die …=>Lösung|Löskeit|Löseheit", "1|zeichnen → die …=>Zeichnung|Zeichnheit|Zeichnkeit", "1|erfinden → die …=>Erfindung|Erfindheit|Erfindkeit",
  "2|frei → die …=>Freiheit|Freikeit|Freiung", "2|gesund → die …=>Gesundheit|Gesundkeit|Gesundnis", "2|möglich → die …=>Möglichkeit|Möglichheit|Möglichung",
  "2|schwierig → die …=>Schwierigkeit|Schwierigheit|Schwierigung", "2|krank → die …=>Krankheit|Krankkeit|Krankung", "2|traurig → die …=>Traurigkeit|Traurigheit|Traurigung",
  "2|dunkel → die …=>Dunkelheit|Dunkelkeit|Dunkelung",
  "3|Freund → ein … Mensch=>freundlicher|freundiger|freundischer", "3|Wind → ein … Tag=>windiger|windlicher|windischer",
  "3|Angst → ein … Kind=>ängstliches|ängstiges|ängstisches", "3|Sonne → ein … Tag=>sonniger|sonnlicher|sonnischer",
  "3|Glück → ein … Mensch=>glücklicher|glückiger|glückischer", "3|Kraft → ein … Mann=>kräftiger|kräftlicher|kräftischer",
  "3|Vorsicht → ein … Fahrer=>vorsichtiger|vorsichtlicher|vorsichtischer",
]);

export const DIALEKT_WORT = items([
  "1|Semmel=>Brötchen|Kuchen|Brot|Nudel", "1|Bub=>Junge|Mädchen|Mann|Hund", "1|Gaudi=>Spaß|Streit|Arbeit|Lärm",
  "1|Grüß Gott=>Guten Tag|Auf Wiedersehen|Gute Nacht|Danke", "1|Servus=>Hallo|Danke|Bitte|Entschuldigung",
  "2|Haferl=>Tasse|Teller|Löffel|Messer", "2|Radi=>Rettich|Radieschen|Kohl|Zwiebel", "2|ratschen=>plaudern|streiten|singen|schreien",
  "2|Schmankerl=>Leckerbissen|Werkzeug|Spielzeug|Getränk", "2|Pfüat di=>Tschüss|Hallo|Danke|Bitte",
  "3|Bankerl=>kleine Bank|Stuhl|Tisch|Bett", "3|Obacht=>Vorsicht|Danke|Hallo|Gute Nacht", "3|Kracherl=>Limonade|Bier|Milch|Wasser",
  "3|Gschicht=>Geschichte|Gesicht|Geschirr|Gericht",
]);
export const DIALEKT_SATZ = items([
  "1|Ich gehe nach Hause.|I geh hoam.|I geh ham.|Mia gengan hoam.",
  "1|Ich habe Hunger.|I hob an Hunga.|I hab Hunga.|Mi hungert's.",
  "2|Das Kind spielt im Garten.|Des Kind spuit im Gartn.|Des Kinderl spuit im Gartn.|Dees Kind spielt im Gartn.",
  "2|Was machst du da?|Wos moachst du do?|Wos machst du da?|Wos dein Moach do?",
  "3|Wir gehen morgen schwimmen.|Mia gengan morgn schwimma.|Mir gehn morgn schwimma.|Mia gehn morgen schwimma.",
]);

// ---------------------------------------------------------------- Passiv
export interface PassivItem { lvl: Lv; akt: string; pas: string; swap: string; tense: string; form: string }
export const PASSIV: PassivItem[] = [
  { lvl: 1, akt: "Der Bäcker backt das Brot.", pas: "Das Brot wird vom Bäcker gebacken.", swap: "Der Bäcker wird vom Brot gebacken.", tense: "Das Brot wurde vom Bäcker gebacken.", form: "Das Brot wird vom Bäcker gebackt." },
  { lvl: 1, akt: "Die Lehrerin lobt den Schüler.", pas: "Der Schüler wird von der Lehrerin gelobt.", swap: "Die Lehrerin wird vom Schüler gelobt.", tense: "Der Schüler wurde von der Lehrerin gelobt.", form: "Der Schüler wird von der Lehrerin lobt." },
  { lvl: 1, akt: "Der Hund jagt die Katze.", pas: "Die Katze wird vom Hund gejagt.", swap: "Der Hund wird von der Katze gejagt.", tense: "Die Katze wurde vom Hund gejagt.", form: "Die Katze wird vom Hund jagen." },
  { lvl: 1, akt: "Mein Vater repariert das Fahrrad.", pas: "Das Fahrrad wird von meinem Vater repariert.", swap: "Mein Vater wird vom Fahrrad repariert.", tense: "Das Fahrrad wurde von meinem Vater repariert.", form: "Das Fahrrad wird von meinem Vater reparierend." },
  { lvl: 2, akt: "Die Kinder bauen eine Sandburg.", pas: "Eine Sandburg wird von den Kindern gebaut.", swap: "Die Kinder werden von einer Sandburg gebaut.", tense: "Eine Sandburg wurde von den Kindern gebaut.", form: "Eine Sandburg wird von den Kindern gebauen." },
  { lvl: 2, akt: "Der Koch schneidet die Zwiebeln.", pas: "Die Zwiebeln werden vom Koch geschnitten.", swap: "Der Koch wird von den Zwiebeln geschnitten.", tense: "Die Zwiebeln wurden vom Koch geschnitten.", form: "Die Zwiebeln wird vom Koch geschnitten." },
  { lvl: 2, akt: "Die Polizei sucht den Dieb.", pas: "Der Dieb wird von der Polizei gesucht.", swap: "Die Polizei wird vom Dieb gesucht.", tense: "Der Dieb wurde von der Polizei gesucht.", form: "Der Dieb wird von der Polizei suchen." },
  { lvl: 2, akt: "Ein Maler streicht die Wand.", pas: "Die Wand wird von einem Maler gestrichen.", swap: "Ein Maler wird von der Wand gestrichen.", tense: "Die Wand wurde von einem Maler gestrichen.", form: "Die Wand wird von einem Maler gestreicht." },
  { lvl: 3, akt: "Die Kinder sangen ein Lied.", pas: "Ein Lied wurde von den Kindern gesungen.", swap: "Die Kinder wurden von einem Lied gesungen.", tense: "Ein Lied wird von den Kindern gesungen.", form: "Ein Lied wurde von den Kindern gesingt." },
  { lvl: 3, akt: "Der Lehrer lobte die Klasse.", pas: "Die Klasse wurde vom Lehrer gelobt.", swap: "Der Lehrer wurde von der Klasse gelobt.", tense: "Die Klasse wird vom Lehrer gelobt.", form: "Die Klasse wurde vom Lehrer lobte." },
  { lvl: 3, akt: "Ein Räuber überfiel den Zug.", pas: "Der Zug wurde von einem Räuber überfallen.", swap: "Ein Räuber wurde vom Zug überfallen.", tense: "Der Zug wird von einem Räuber überfallen.", form: "Der Zug wurde von einem Räuber überfielen." },
  { lvl: 3, akt: "Die Ritter verteidigten die Burg.", pas: "Die Burg wurde von den Rittern verteidigt.", swap: "Die Ritter wurden von der Burg verteidigt.", tense: "Die Burg wird von den Rittern verteidigt.", form: "Die Burg wurde von den Rittern verteidigte." },
];

// ---------------------------------------------------------------- Kasus
export const KASUS_POOL = ["Nominativ", "Genitiv", "Dativ", "Akkusativ"];
export const KASUS = labels([
  "1|Der «Hund» bellt.|Nominativ", "1|Ich sehe «den Hund».|Akkusativ", "1|Ich helfe «dem Hund».|Dativ",
  "1|«Die Katze» schläft.|Nominativ", "1|Lena füttert «die Katze».|Akkusativ", "1|Lena gibt «der Katze» Milch.|Dativ",
  "2|Das Auto «des Vaters» ist neu.|Genitiv", "2|Wir danken «dem Lehrer».|Dativ",
  "2|Er liest «ein Buch».|Akkusativ", "2|«Die Kinder» spielen im Park.|Nominativ", "2|Das Fahrrad «meiner Schwester» ist rot.|Genitiv",
  "3|Trotz «des Regens» gingen wir hinaus.|Genitiv", "3|Wir fahren mit «dem Bus».|Dativ", "3|Er geht durch «den Park».|Akkusativ",
  "3|Wegen «der Kälte» blieben wir zu Hause.|Genitiv", "3|Sie wartet auf «den Zug».|Akkusativ", "3|Das ist der Hund «meines Onkels».|Genitiv",
]);

// ---------------------------------------------------------------- classe 7
export interface Konj { inf: string; ind: string; k1: string; prat: string; k2: string; k2distinct: boolean }
const kj = (inf: string, ind: string, k1: string, prat: string, k2: string): Konj => ({ inf, ind, k1, prat, k2, k2distinct: k2 !== prat });
/** 3ª persona singolare. */
export const KONJ: Konj[] = [
  kj("sein", "ist", "sei", "war", "wäre"), kj("haben", "hat", "habe", "hatte", "hätte"), kj("gehen", "geht", "gehe", "ging", "ginge"),
  kj("kommen", "kommt", "komme", "kam", "käme"), kj("können", "kann", "könne", "konnte", "könnte"), kj("müssen", "muss", "müsse", "musste", "müsste"),
  kj("wollen", "will", "wolle", "wollte", "wollte"), kj("werden", "wird", "werde", "wurde", "würde"), kj("wissen", "weiß", "wisse", "wusste", "wüsste"),
  kj("lesen", "liest", "lese", "las", "läse"), kj("schreiben", "schreibt", "schreibe", "schrieb", "schriebe"), kj("fahren", "fährt", "fahre", "fuhr", "führe"),
  kj("essen", "isst", "esse", "aß", "äße"), kj("sehen", "sieht", "sehe", "sah", "sähe"), kj("nehmen", "nimmt", "nehme", "nahm", "nähme"),
  kj("geben", "gibt", "gebe", "gab", "gäbe"), kj("helfen", "hilft", "helfe", "half", "hülfe"), kj("fliegen", "fliegt", "fliege", "flog", "flöge"),
  kj("laufen", "läuft", "laufe", "lief", "liefe"), kj("spielen", "spielt", "spiele", "spielte", "spielte"), kj("lernen", "lernt", "lerne", "lernte", "lernte"),
];
export const KONJ_LEVEL: Record<Lv, string[]> = {
  1: ["sein", "haben", "gehen", "kommen", "lesen", "spielen"],
  2: ["können", "müssen", "wollen", "werden", "fahren", "essen", "lernen", "schreiben"],
  3: ["wissen", "sehen", "nehmen", "geben", "helfen", "fliegen", "laufen"],
};

/** Frasi per il discorso indiretto: forma diretta 1ª sg, K1, Indikativ, K2 (3ª sg). */
export const REDE_PHRASES: { d: string; k1: string; ind: string; k2: string; lvl: Lv }[] = [
  { lvl: 1, d: "bin müde", k1: "sei müde", ind: "ist müde", k2: "wäre müde" },
  { lvl: 1, d: "habe Hunger", k1: "habe Hunger", ind: "hat Hunger", k2: "hätte Hunger" },
  { lvl: 1, d: "gehe nach Hause", k1: "gehe nach Hause", ind: "geht nach Hause", k2: "ginge nach Hause" },
  { lvl: 1, d: "komme später", k1: "komme später", ind: "kommt später", k2: "käme später" },
  { lvl: 2, d: "lese ein Buch", k1: "lese ein Buch", ind: "liest ein Buch", k2: "läse ein Buch" },
  { lvl: 2, d: "fahre nach München", k1: "fahre nach München", ind: "fährt nach München", k2: "führe nach München" },
  { lvl: 2, d: "bin zu Hause", k1: "sei zu Hause", ind: "ist zu Hause", k2: "wäre zu Hause" },
  { lvl: 2, d: "schreibe einen Brief", k1: "schreibe einen Brief", ind: "schreibt einen Brief", k2: "schriebe einen Brief" },
  { lvl: 3, d: "kann schwimmen", k1: "könne schwimmen", ind: "kann schwimmen", k2: "könnte schwimmen" },
  { lvl: 3, d: "muss lernen", k1: "müsse lernen", ind: "muss lernen", k2: "müsste lernen" },
  { lvl: 3, d: "weiß die Antwort", k1: "wisse die Antwort", ind: "weiß die Antwort", k2: "wüsste die Antwort" },
  { lvl: 3, d: "will helfen", k1: "wolle helfen", ind: "will helfen", k2: "wollte helfen" },
];

export const IRREALIS = items([
  "1|Wenn ich reich ___, würde ich ein Schloss kaufen.=>wäre|war|bin|sei",
  "1|Wenn ich ein Vogel ___, könnte ich fliegen.=>wäre|war|bin|sei",
  "1|Wenn ich Zeit ___, käme ich mit.=>hätte|hatte|habe|habe gehabt",
  "2|Wenn es morgen nicht regnen ___, gingen wir schwimmen.=>würde|wurde|wird|worden",
  "2|Wenn ich du ___, würde ich mehr üben.=>wäre|war|bin|sei",
  "2|Wenn wir mehr Geld ___, kauften wir ein Haus.=>hätten|hatten|haben|hätte",
  "3|Er tut so, als ___ er der Chef.=>wäre|ist|war|wurde",
  "3|Wenn sie früher aufgestanden ___, hätte sie den Bus erreicht.=>wäre|war|ist|würde",
  "3|Ohne deine Hilfe ___ ich es nicht geschafft.=>hätte|habe|hatte|würde",
]);

export const PLUSQUAM = items([
  "1|Nachdem wir gegessen ___, gingen wir spazieren.=>hatten|waren|wurden|wollten",
  "1|Als er ankam, ___ der Zug schon abgefahren.=>war|hatte|wurde|ist",
  "1|Nachdem Lena das Buch gelesen ___, gab sie es zurück.=>hatte|war|wurde|ist",
  "2|Bevor sie kam, ___ er schon gegangen.=>war|hatte|wurde|ist",
  "2|Nachdem die Gäste gegangen ___, räumten wir auf.=>waren|hatten|wurden|sind",
  "2|Er hatte das Fenster geöffnet, nachdem er aufgestanden ___.=>war|hatte|wurde|ist",
  "3|Sie wusste, dass er den Brief schon geschrieben ___.=>hatte|war|wurde|ist",
  "3|Weil es in der Nacht geschneit ___, war die Straße weiß.=>hatte|war|wurde|ist",
]);

export const ADVERBIALE_POOL: Record<Lv, string[]> = {
  1: ["temporal (Wann?)", "lokal (Wo?)", "modal (Wie?)"],
  2: ["temporal (Wann?)", "lokal (Wo?)", "modal (Wie?)", "kausal (Warum?)"],
  3: ["temporal (Wann?)", "lokal (Wo?)", "modal (Wie?)", "kausal (Warum?)", "konzessiv (Trotz welchen Umstands?)"],
};
export const ADVERBIALE = labels([
  "1|Wir treffen uns «am Samstag» am Bahnhof.|temporal (Wann?)", "1|Wir treffen uns am Samstag «am Bahnhof».|lokal (Wo?)",
  "1|Der Gepard rennt «blitzschnell» durch die Savanne.|modal (Wie?)", "1|Die Kinder spielen «im Hof».|lokal (Wo?)",
  "1|«Nach dem Essen» gehen wir spazieren.|temporal (Wann?)", "1|Sie sprach «leise».|modal (Wie?)",
  "2|«Wegen des Sturms» fiel der Zug aus.|kausal (Warum?)", "2|Sie lernte «mit großem Eifer».|modal (Wie?)",
  "2|Er blieb «aus Angst» im Bett.|kausal (Warum?)", "2|«Seit einer Woche» regnet es.|temporal (Wann?)",
  "2|Der Zug fährt «nach Hamburg».|lokal (Wo?)", "2|«Wegen seiner Krankheit» fehlte Ben.|kausal (Warum?)",
  "3|Tim kommt «trotz des Regens» zu Fuß.|konzessiv (Trotz welchen Umstands?)", "3|«Trotz seiner Müdigkeit» lernte Eva weiter.|konzessiv (Trotz welchen Umstands?)",
  "3|Die Gäste kamen «trotz des Staus» pünktlich.|konzessiv (Trotz welchen Umstands?)", "3|Er repariert das Rad «mit einer Zange».|modal (Wie?)",
  "3|Sie kam «wegen der Kälte» früher heim.|kausal (Warum?)", "3|«Vor dem Frühstück» joggt Max durch den Park.|temporal (Wann?)",
]);

export const ATTRIBUT_POOL: Record<Lv, string[]> = {
  1: ["Adjektivattribut", "Genitivattribut", "Präpositionalattribut"],
  2: ["Adjektivattribut", "Genitivattribut", "Präpositionalattribut", "Relativsatz (Attributsatz)"],
  3: ["Adjektivattribut", "Genitivattribut", "Präpositionalattribut", "Relativsatz (Attributsatz)", "Adverbiale Bestimmung"],
};
export const ATTRIBUT = labels([
  "1|Das «rote» Auto fährt vorbei.|Adjektivattribut", "1|Das Haus «des Nachbarn» ist groß.|Genitivattribut",
  "1|Die «klugen» Kinder lösen die Aufgabe.|Adjektivattribut", "1|Der Hut «meiner Oma» ist alt.|Genitivattribut",
  "1|Ein «interessantes» Buch liegt dort.|Adjektivattribut", "1|Der Bruder «meines Freundes» spielt Tennis.|Genitivattribut",
  "2|Das Buch «auf dem Tisch» gehört mir.|Präpositionalattribut", "2|Die Katze «auf dem Dach» miaut.|Präpositionalattribut",
  "2|Der Weg «zum Bahnhof» ist weit.|Präpositionalattribut", "2|Der Mann, «der dort steht», ist mein Onkel.|Relativsatz (Attributsatz)",
  "2|Das Mädchen, «das gerade singt», heißt Lisa.|Relativsatz (Attributsatz)", "2|Die Frau, «die uns half», wohnt nebenan.|Relativsatz (Attributsatz)",
  "3|Das Buch liegt «auf dem Tisch».|Adverbiale Bestimmung", "3|Wir spielen «im Garten».|Adverbiale Bestimmung",
  "3|Der Ball «im Garten» gehört Tom.|Präpositionalattribut", "3|Das Kind, «das weint», braucht Trost.|Relativsatz (Attributsatz)",
  "3|Die Tür «des alten Hauses» klemmt.|Genitivattribut", "3|Sie arbeitet «in der Bibliothek».|Adverbiale Bestimmung",
]);

export const PARTIZIP = items([
  "1|Das Kind, das lacht: das ___ Kind=>lachende|gelachte|lachte", "1|Der Vogel, der singt: der ___ Vogel=>singende|gesungene|sang",
  "1|Der Brief, der geschrieben wurde: der ___ Brief=>geschriebene|schreibende|schrieb", "1|Das Brot, das gebacken wurde: das ___ Brot=>gebackene|backende|backte",
  "2|Der Bach, der fließt: der ___ Bach=>fließende|geflossene|floss", "2|Das Baby, das schläft: das ___ Baby=>schlafende|geschlafene|schlief",
  "2|Die Tasche, die gestohlen wurde: die ___ Tasche=>gestohlene|stehlende|stahl", "2|Das Fenster, das geöffnet wurde: das ___ Fenster=>geöffnete|öffnende|öffnete",
  "3|Das Bild, das gemalt wurde: das ___ Bild=>gemalte|malende|malte", "3|Die Kinder, die spielen: die ___ Kinder=>spielenden|gespielten|spielten",
  "3|Ein Läufer, der rennt: ein ___ Läufer=>rennender|gerannter|rannte", "3|Der Mann, der wartet: der ___ Mann=>wartende|gewartete|wartete",
]);

export const UMGANGSSPRACHE = items([
  "1|pennen=>schlafen|essen|arbeiten|spielen", "1|Klamotten=>Kleidung|Möbel|Spielzeug|Geschirr", "1|Zoff=>Streit|Geld|Spaß|Hunger",
  "1|futtern=>essen|trinken|schlafen|lesen", "1|Pauker=>Lehrer|Schüler|Arzt|Hausmeister",
  "2|Kumpel=>Freund|Feind|Lehrer|Nachbar", "2|latschen=>gehen|rennen|schwimmen|fliegen", "2|kapieren=>verstehen|vergessen|verlieren|verlassen",
  "2|mogeln=>täuschen|raten|wetten|helfen", "2|blechen=>bezahlen|backen|basteln|bauen",
  "3|zocken=>Computerspiele spielen|Hausaufgaben machen|aufräumen|einkaufen", "3|abhauen=>weggehen|ankommen|einschlafen|zuhören",
  "3|nerven=>stören|nähen|nennen|nutzen", "3|schuften=>hart arbeiten|laut singen|gut essen|lange schlafen",
]);

export const TEXTSORTE_POOL: Record<Lv, string[]> = {
  1: ["Fabel", "Märchen", "Sage", "Zeitungsbericht"],
  2: ["Fabel", "Märchen", "Sage", "Zeitungsbericht", "Anleitung"],
  3: ["Fabel", "Märchen", "Sage", "Zeitungsbericht", "Anleitung", "Gedicht"],
};
export const TEXTSORTE = labels([
  "1|Ein Fuchs und ein Rabe sprechen miteinander. Am Ende steht eine Lehre: Wer zu eitel ist, lässt sich leicht täuschen.|Fabel",
  "1|Der Hase prahlt vor der Schildkröte mit seiner Schnelligkeit, doch die langsame Schildkröte gewinnt das Rennen. Lehre: Hochmut kommt vor dem Fall.|Fabel",
  "1|Es war einmal eine arme Müllerstochter. Eine gute Fee schenkte ihr drei Wünsche, und am Ende lebte sie glücklich bis an ihr Lebensende.|Märchen",
  "1|Es war einmal ein König, der hatte drei Söhne. Der jüngste zog aus, bestand mit Hilfe eines sprechenden Wolfs viele Abenteuer und heiratete die Prinzessin.|Märchen",
  "1|Am Burgberg soll nachts ein Geist umgehen. Die Dorfbewohner erzählen, dass ein Ritter dort noch heute nach seinem verlorenen Schatz sucht.|Sage",
  "1|Der Sage nach versank das Dorf am See in einer Sturmnacht. Wer genau hinhört, kann angeblich noch heute die Kirchenglocken aus der Tiefe läuten hören.|Sage",
  "2|Gestern Nachmittag brannte in der Stadt eine Lagerhalle. Die Feuerwehr war mit 40 Einsatzkräften vor Ort. Verletzt wurde niemand.|Zeitungsbericht",
  "2|Am Samstag fand im Stadtpark ein Laufwettbewerb statt. 300 Kinder nahmen teil. Den ersten Platz belegte Lena Meier aus der 6a.|Zeitungsbericht",
  "2|Zuerst heizt du den Ofen auf 180 Grad vor. Dann rührst du Mehl, Zucker und Eier zu einem Teig. Zum Schluss backst du den Kuchen 30 Minuten.|Anleitung",
  "2|Schraube zuerst die Kappe vom Ventil ab. Setze dann die Pumpe auf und pumpe, bis der Reifen fest ist.|Anleitung",
  "3|Der Mond ist aufgegangen,\ndie goldnen Sternlein prangen\nam Himmel hell und klar.|Gedicht",
  "3|Ein Wolf und ein Lamm kamen zum selben Bach. Der Wolf suchte einen Vorwand, um das Lamm zu fressen. Lehre: Der Stärkere findet immer einen Grund.|Fabel",
  "3|Vor langer Zeit lebte ein Hirte am Rand des Waldes. Man erzählt, dass er jede Nacht ein weißes Reh sah, und noch heute zeigen die Leute die Stelle, an der es verschwunden sein soll.|Sage",
]);

// ---------------------------------------------------------------- classe 8
export const STILMITTEL_POOL: Record<Lv, string[]> = {
  1: ["Vergleich", "Metapher", "Personifikation", "Alliteration"],
  2: ["Vergleich", "Metapher", "Personifikation", "Alliteration", "Hyperbel", "Anapher", "Rhetorische Frage", "Onomatopoesie"],
  3: ["Vergleich", "Metapher", "Personifikation", "Alliteration", "Hyperbel", "Anapher", "Rhetorische Frage", "Onomatopoesie", "Klimax", "Antithese", "Euphemismus"],
};
export const STILMITTEL = labels([
  "1|Er ist so stark wie ein Bär.|Vergleich", "1|Sie rannte schnell wie der Wind.|Vergleich", "1|Ihre Augen glänzten wie Sterne.|Vergleich",
  "1|Du bist mein Sonnenschein.|Metapher", "1|Er ist ein Fels in der Brandung.|Metapher", "1|Zeit ist Geld.|Metapher",
  "1|Der Wind flüstert den Bäumen Geheimnisse zu.|Personifikation", "1|Die Sonne lacht vom Himmel.|Personifikation", "1|Der Mond schaut neugierig durchs Fenster.|Personifikation",
  "1|Milch macht müde Männer munter.|Alliteration", "1|Fischers Fritz fischt frische Fische.|Alliteration", "1|Kleine Kinder können kaum klettern.|Alliteration",
  "2|Ich habe dir das schon tausendmal gesagt.|Hyperbel", "2|Ich bin so hungrig, ich könnte einen ganzen Elefanten essen.|Hyperbel", "2|Das dauert ja eine Ewigkeit!|Hyperbel",
  "2|Ich sehe den Wald, ich sehe den See, ich sehe den Himmel.|Anapher", "2|Ohne dich ist es still. Ohne dich ist es kalt. Ohne dich ist es leer.|Anapher", "2|Wir lachen zusammen, wir weinen zusammen, wir halten zusammen.|Anapher",
  "2|Wer möchte nicht gern in den Ferien ausschlafen?|Rhetorische Frage", "2|Was nützt der beste Plan, wenn keiner mitmacht?|Rhetorische Frage", "2|Ist das etwa fair?|Rhetorische Frage",
  "2|Das Wasser plätschert, der Donner grollt, der Wind heult.|Onomatopoesie", "2|Die Glocke bimmelt, der Donner grollt.|Onomatopoesie", "2|Die Bienen summen, die Frösche quaken, die Vögel zwitschern.|Onomatopoesie",
  "3|Der Weg wurde steil, steiler, am Ende senkrecht.|Klimax", "3|Die Schlange wurde lang, länger, endlos.|Klimax", "3|Es wurde kühl, dann kalt, schließlich eisig.|Klimax",
  "3|Außen hart, innen weich.|Antithese", "3|Hell leuchtet der Tag, dunkel liegt die Nacht.|Antithese", "3|Hoch hinaus wollte er, tief fiel er.|Antithese",
  "3|Der Großvater ist von uns gegangen.|Euphemismus", "3|Die Firma musste Personal freisetzen.|Euphemismus", "3|Sie hat uns für immer verlassen.|Euphemismus",
]);

/** Gruppi di rime vere (pronuncia standard). */
export const REIMGRUPPEN: string[][] = [
  ["Haus", "Maus", "Laus"], ["Hand", "Wand", "Sand", "Land"], ["Baum", "Traum", "Raum", "Schaum"], ["Nacht", "Pracht", "acht", "Macht"],
  ["Licht", "Gesicht", "nicht", "dicht"], ["Meer", "leer", "her", "schwer"], ["Wind", "Kind", "blind", "sind"], ["Sonne", "Wonne", "Tonne"],
  ["Zeit", "weit", "Leid", "breit"], ["Herz", "Schmerz", "Scherz"], ["Stern", "gern", "fern"], ["See", "Schnee", "Fee", "Klee"],
  ["Tag", "mag", "Schlag", "sag"], ["Hut", "gut", "Mut", "Blut"], ["Stein", "klein", "Wein", "allein"],
];
export const REIM_POOL: Record<Lv, string[]> = {
  1: ["Paarreim (aabb)", "Kreuzreim (abab)"],
  2: ["Paarreim (aabb)", "Kreuzreim (abab)", "umarmender Reim (abba)"],
  3: ["Paarreim (aabb)", "Kreuzreim (abab)", "umarmender Reim (abba)", "Haufenreim (aaaa)"],
};

export const ZUSTANDSPASSIV_POOL: Record<Lv, string[]> = {
  1: ["Aktiv", "Vorgangspassiv"],
  2: ["Aktiv", "Vorgangspassiv", "Zustandspassiv"],
  3: ["Aktiv", "Vorgangspassiv", "Zustandspassiv"],
};
export const ZUSTANDSPASSIV = labels([
  "1|Die Tür wird geschlossen.|Vorgangspassiv", "1|Der Kuchen wird gebacken.|Vorgangspassiv", "1|Der Hausmeister schließt die Tür.|Aktiv",
  "1|Die Mutter backt einen Kuchen.|Aktiv", "1|Das Fenster wurde geöffnet.|Vorgangspassiv", "1|Der Schüler liest den Text.|Aktiv",
  "2|Die Tür ist geschlossen.|Zustandspassiv", "2|Der Brief ist geschrieben.|Zustandspassiv", "2|Das Geschäft ist bis 18 Uhr geöffnet.|Zustandspassiv",
  "2|Der Tisch wurde gedeckt.|Vorgangspassiv", "2|Sie hat den Brief geschrieben.|Aktiv", "2|Das Fenster ist geöffnet.|Zustandspassiv",
  "3|Die Hausaufgaben sind erledigt.|Zustandspassiv", "3|Die Hausaufgaben werden erledigt.|Vorgangspassiv", "3|Der Zug war pünktlich abgefahren.|Aktiv",
  "3|Die Straße ist gesperrt.|Zustandspassiv", "3|Die Straße wurde gesperrt.|Vorgangspassiv", "3|Die Polizei sperrt die Straße.|Aktiv",
]);

export const INDIREKT_ERSATZ = items([
  "1|Die Kinder sagen: „Wir sind müde.“=>Die Kinder sagen, sie seien müde.|Die Kinder sagen, sie sind müde.|Die Kinder sagen, sie sei müde.|Die Kinder sagen, sie waren müde.",
  "1|Die Kinder sagen: „Wir haben Hunger.“=>Die Kinder sagen, sie hätten Hunger.|Die Kinder sagen, sie haben Hunger.|Die Kinder sagen, sie habe Hunger.|Die Kinder sagen, sie hatten Hunger.",
  "2|Die Gäste sagen: „Wir gehen nach Hause.“=>Die Gäste sagen, sie gingen nach Hause.|Die Gäste sagen, sie gehen nach Hause.|Die Gäste sagen, sie gehe nach Hause.|Die Gäste sagen, sie gegangen nach Hause.",
  "2|Die Schüler sagen: „Wir kommen morgen.“=>Die Schüler sagen, sie kämen morgen.|Die Schüler sagen, sie kommen morgen.|Die Schüler sagen, sie komme morgen.|Die Schüler sagen, sie kamen morgen.",
  "2|Die Mädchen sagen: „Wir können schwimmen.“=>Die Mädchen sagen, sie könnten schwimmen.|Die Mädchen sagen, sie können schwimmen.|Die Mädchen sagen, sie könne schwimmen.|Die Mädchen sagen, sie konnten schwimmen.",
  "3|Die Kinder sagen: „Wir müssen lernen.“=>Die Kinder sagen, sie müssten lernen.|Die Kinder sagen, sie müssen lernen.|Die Kinder sagen, sie müsse lernen.|Die Kinder sagen, sie mussten lernen.",
  "3|Die Zeugen sagen: „Wir wissen nichts.“=>Die Zeugen sagen, sie wüssten nichts.|Die Zeugen sagen, sie wissen nichts.|Die Zeugen sagen, sie wisse nichts.|Die Zeugen sagen, sie wussten nichts.",
  "3|Die Nachbarn sagen: „Wir fahren nach Italien.“=>Die Nachbarn sagen, sie führen nach Italien.|Die Nachbarn sagen, sie fahren nach Italien.|Die Nachbarn sagen, sie fahre nach Italien.|Die Nachbarn sagen, sie fuhren nach Italien.",
]);

export const PRESSE_POOL: Record<Lv, string[]> = {
  1: ["Meldung", "Bericht", "Kommentar", "Interview"],
  2: ["Meldung", "Bericht", "Kommentar", "Interview", "Leserbrief"],
  3: ["Meldung", "Bericht", "Kommentar", "Interview", "Leserbrief", "Reportage"],
};
export const PRESSE = labels([
  "1|Ein sehr kurzer Text beantwortet in zwei, drei Sätzen die wichtigsten W-Fragen: Wer? Was? Wann? Wo?|Meldung",
  "1|Der Text gibt sachlich und der Reihe nach Fakten wieder; der Verfasser äußert keine eigene Meinung.|Bericht",
  "1|Der Verfasser sagt klar seine persönliche Meinung zu einem Thema und begründet sie mit Argumenten.|Kommentar",
  "1|Der Text besteht aus Fragen eines Reporters und den wörtlichen Antworten einer befragten Person.|Interview",
  "2|Eine Leserin schreibt an die Zeitung und äußert ihre Meinung zu einem Artikel.|Leserbrief",
  "2|Der Text ist ausführlicher als eine Meldung: Er beginnt mit der wichtigsten Information und erklärt dann Hintergründe und Einzelheiten.|Bericht",
  "2|In einem Satz steht: «Bürgermeister Huber ist der Meinung, dass die Stadt mehr Radwege bauen sollte – und das ist auch richtig so!»|Kommentar",
  "3|Der Reporter war selbst vor Ort und schildert lebendig seine Eindrücke, Stimmungen und Begegnungen.|Reportage",
  "3|Der Text beginnt mit «Sehr geehrte Redaktion» und endet mit einem Gruß und dem Namen des Absenders.|Leserbrief",
  "3|Die erste Zeile lautet: «Frau Berger, warum haben Sie sich für den Beruf der Hebamme entschieden?»|Interview",
]);

/** Tempo e modo (ripasso classe 8): forma verbale → etichetta. */
export const TEMPUS_MODUS_POOL: Record<Lv, string[]> = {
  1: ["Präsens", "Präteritum", "Perfekt"],
  2: ["Präsens", "Präteritum", "Perfekt", "Plusquamperfekt", "Futur I"],
  3: ["Indikativ Präsens", "Konjunktiv I", "Konjunktiv II", "Imperativ"],
};
export const TEMPUS_MODUS = labels([
  "1|Der Hund bellt laut.|Präsens", "1|Der Hund bellte laut.|Präteritum", "1|Der Hund hat laut gebellt.|Perfekt",
  "1|Wir spielen Fußball.|Präsens", "1|Wir haben Fußball gespielt.|Perfekt", "1|Wir spielten Fußball.|Präteritum",
  "2|Er hatte den Brief geschrieben.|Plusquamperfekt", "2|Er wird den Brief schreiben.|Futur I", "2|Sie war nach Hause gegangen.|Plusquamperfekt",
  "2|Sie wird nach Hause gehen.|Futur I", "2|Sie ging nach Hause.|Präteritum", "2|Sie ist nach Hause gegangen.|Perfekt",
  "3|Er sagt, er sei krank.|Konjunktiv I", "3|Wenn ich Zeit hätte, käme ich mit.|Konjunktiv II", "3|Komm bitte sofort her!|Imperativ",
  "3|Er ist krank.|Indikativ Präsens", "3|Sie meint, er habe recht.|Konjunktiv I", "3|Ich wäre gern ein Vogel.|Konjunktiv II",
  "3|Öffnet bitte das Fenster!|Imperativ", "3|Die Kinder spielen im Garten.|Indikativ Präsens",
]);
