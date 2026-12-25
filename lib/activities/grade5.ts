// Attività per la 5ª Gymnasium (Leon).
import { wordsFor } from "../english/vocab-data.ts";
import type { L } from "../math5/i18n.ts";
import type { Rng } from "../math5/math.ts";
import { def } from "../primary/util.ts";
import { act, matchIx, one, orderIx, pickN, ri, same, T } from "./util.ts";

const MATCH = T("Verbinde, was zusammengehört.|Collega ciò che va insieme.");

/** Attività «abbina» da un elenco di coppie fisse. */
function pairsAct(type: string, name: string, pairs: [string, string][], hint: string) {
  return act(type, T(name), (level, rng) => {
    const ps = pickN(rng, pairs, level === 1 ? 4 : 5);
    return {
      interaction: matchIx(rng, ps.map(([a, b]) => [T(a.replaceAll("~", "|")), T(b.replaceAll("~", "|"))])),
      prompt: MATCH, hint: T(hint), solution: same(ps.map(([a, b]) => `${a.split("~")[0]} – ${b.split("~")[0]}`).join(", ")),
      params: { ps: ps.map((p) => p[0]).join() },
    };
  });
}

/** Attività «ordina» da elenchi già in ordine. */
function listsAct(type: string, name: string, lists: { q: string; items: string[] }[], hint: string) {
  return act(type, T(name), (level, rng) => {
    const i = ri(rng, 0, lists.length - 1), l = lists[i];
    const n = Math.min(level === 1 ? 4 : level === 2 ? 5 : 6, l.items.length);
    const idx = pickN(rng, l.items.map((_, k) => k), n).sort((a, b) => a - b);
    return {
      interaction: orderIx(rng, idx.map((k) => T(l.items[k]))),
      prompt: T(l.q), hint: T(hint),
      solution: T(`${idx.map((k) => l.items[k].split("|")[0]).join(" → ")}|${idx.map((k) => l.items[k].split("|")[1] ?? l.items[k]).join(" → ")}`),
      params: { i, idx: idx.join() },
    };
  });
}

const fractionMatch = act("m5_act_fraction", T("Brüche und Bilder|Frazioni e disegni"), (level, rng) => {
  const all: [number, number][] = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 6], [5, 6], [3, 8], [5, 8]];
  const seen = new Set<number>(), ps: [number, number][] = [];
  for (const [a, b] of pickN(rng, all, all.length)) if (!seen.has(a / b) && ps.length < (level === 1 ? 3 : 4)) { seen.add(a / b); ps.push([a, b]); }
  return {
    interaction: matchIx(rng, ps.map(([a, b]) => [same(`${a}/${b}`), same("■".repeat(a) + "□".repeat(b - a))])),
    prompt: MATCH, hint: T("Unten steht, in wie viele Teile geteilt wird.|Sotto c'è in quante parti si divide."),
    solution: same(ps.map(([a, b]) => `${a}/${b}`).join(", ")), params: { ps: ps.join(";") },
  };
});

const UNITS: [string, string, number][] = [["m", "cm", 100], ["km", "m", 1000], ["kg", "g", 1000], ["t", "kg", 1000], ["h", "min", 60], ["min", "s", 60], ["€", "ct", 100], ["cm", "mm", 10]];
const unitTable = act("m5_act_table", T("Einheiten-Tabelle|Tabella delle unità"), (level, rng) => {
  const [big, small, f] = one(rng, UNITS);
  const vals = pickN(rng, level === 1 ? [1, 2, 3, 4, 5, 6] : level === 2 ? [7, 8, 12, 15, 20, 25] : [30, 45, 50, 75, 120, 250], 3);
  // livello 3: si riempie anche a ritroso
  const back = vals.map((_, i) => level === 3 && i === 2);
  const rows = vals.map((v, i) => (back[i] ? [null, String(v * f)] : [String(v), null]));
  return {
    interaction: { kind: "table", columns: [same(big), same(small)], rows, blanks: vals.map((v, i) => ({ row: i, col: back[i] ? 0 : 1, answer: back[i] ? v : v * f })) },
    prompt: T("Fülle die Tabelle aus.|Completa la tabella."),
    hint: T(`1 ${big} = ${f} ${small}|1 ${big} = ${f} ${small}`), solution: same(vals.map((v) => `${v} ${big} = ${v * f} ${small}`).join(", ")),
    params: { big, vals: vals.join() },
  };
});

const calcOrder = act("m5_act_steps", T("Rechenschritte ordnen|Ordina i passaggi"), (level, rng) => {
  const a = ri(rng, 2, 9), b = ri(rng, 2, 9), c = ri(rng, 2, 6), d = ri(rng, 2, 20);
  const steps = level === 1
    ? [`${d} + ${a} · ${b}`, `= ${d} + ${a * b}`, `= ${d + a * b}`]
    : [`(${a} + ${b}) · ${c} − ${d}`, `= ${a + b} · ${c} − ${d}`, `= ${(a + b) * c} − ${d}`, `= ${(a + b) * c - d}`];
  return {
    interaction: orderIx(rng, steps.map(same)),
    prompt: T("Bring die Rechnung in die richtige Reihenfolge.|Metti i passaggi del calcolo in ordine."),
    hint: T("Klammern zuerst, dann Punkt vor Strich.|Prima le parentesi, poi per e diviso."), solution: same(steps.join(" ")), params: { a, b, c, d, level },
  };
});

const lineNeg = act("m5_act_line", T("Negative Zahlen am Zahlenstrahl|Numeri negativi sulla retta"), (level, rng) => {
  const span = level === 1 ? 10 : level === 2 ? 20 : 50, step = level === 3 ? 5 : 1;
  const target = -ri(rng, 1, span / step - 1) * step;
  return {
    interaction: { kind: "line", min: -span, max: level === 3 ? span : 10, step, target },
    prompt: T(`Wo liegt ${target}?|Dove sta ${target}?`),
    hint: T("Links von der Null stehen die Minuszahlen.|A sinistra dello zero ci sono i numeri negativi."), solution: same(String(target)), params: { target, span },
  };
});

const coord = act("m5_act_coord", T("Punkte im Koordinatensystem|Punti nel piano"), (level, rng) => {
  const max = level === 1 ? 5 : level === 2 ? 8 : 10, x = ri(rng, level === 3 ? 0 : 1, max), y = ri(rng, level === 3 ? 0 : 1, max);
  return {
    interaction: { kind: "grid", max, x, y },
    prompt: { de: `Setze den Punkt P (${x} | ${y}).`, en: `Plot the point P (${x} | ${y}).`, it: `Metti il punto P (${x} | ${y}).` },
    hint: T("Erst nach rechts (x), dann nach oben (y).|Prima a destra (x), poi in alto (y)."), solution: same(`P (${x} | ${y})`), params: { x, y, max },
  };
});

/** Domande a scelta scritte a mano (geometria: niente disegni da interpretare). */
function bankDef(type: string, name: string, items: [q: string, right: string, wrong: string[], hint: string][]) {
  return def(type, "m5", T(name), (level, rng) => {
    const i = ri(rng, 0, items.length - 1), [q, right, wrong, hint] = items[i];
    const list = pickN(rng, [right, ...pickN(rng, wrong, level === 1 ? 2 : 3)], 4);
    return { prompt: T(q.replaceAll("~", "|")), optionsL: list.map((s) => T(s.replaceAll("~", "|"))), answer: list.indexOf(right), hint: T(hint), solution: T(right.replaceAll("~", "|")), params: { i } };
  });
}

const parallel = bankDef("m5_parallel", "Parallel und senkrecht|Parallele e perpendicolari", [
  ["Zwei Geraden, die sich nie schneiden, sind …~Due rette che non si incontrano mai sono …", "parallel~parallele", ["senkrecht~perpendicolari", "gleich lang~lunghe uguali", "rund~rotonde"], "Denk an Bahnschienen.|Pensa ai binari del treno."],
  ["Zwei Geraden mit rechtem Winkel sind …~Due rette che formano un angolo retto sono …", "senkrecht~perpendicolari", ["parallel~parallele", "schief~oblique", "deckungsgleich~coincidenti"], "Wie die Ecke eines Blattes.|Come l'angolo di un foglio."],
  ["Der kürzeste Weg von einem Punkt zu einer Geraden ist …~La via più breve da un punto a una retta è …", "das Lot~la perpendicolare", ["eine Parallele~una parallela", "eine schräge Strecke~un segmento obliquo", "ein Kreisbogen~un arco"], "Er trifft im rechten Winkel.|Arriva ad angolo retto."],
  ["Welches Zeichen heißt «parallel»?~Quale segno vuol dire «parallelo»?", "∥", ["⊥", "=", "∠"], "Zwei gleiche Striche nebeneinander.|Due trattini uguali affiancati."],
  ["Welches Zeichen heißt «senkrecht»?~Quale segno vuol dire «perpendicolare»?", "⊥", ["∥", "≈", "∠"], "Ein Strich steht gerade auf dem anderen.|Un trattino sta dritto sull'altro."],
  ["g ist parallel zu h, h ist parallel zu k. Dann ist g zu k …~g è parallela a h, h è parallela a k. Allora g rispetto a k è …", "parallel~parallela", ["senkrecht~perpendicolare", "schneidend~incidente", "unbekannt~non si sa"], "Zeichne drei Linien.|Disegna tre linee."],
  ["Die Kanten eines Blattes, die sich gegenüberliegen, sind …~I bordi opposti di un foglio sono …", "parallel~paralleli", ["senkrecht~perpendicolari", "schief~obliqui", "rund~rotondi"], "Sie treffen sich nie.|Non si incontrano mai."],
  ["Zwei benachbarte Kanten eines Blattes sind …~Due bordi vicini di un foglio sono …", "senkrecht~perpendicolari", ["parallel~paralleli", "gleich lang~lunghi uguali", "rund~rotondi"], "Die Ecke ist ein rechter Winkel.|L'angolo è retto."],
  ["Die Schienen einer geraden Bahnstrecke sind …~I binari di un tratto dritto sono …", "parallel~paralleli", ["senkrecht~perpendicolari", "schneidend~incidenti", "gekrümmt~curvi"], "Der Abstand bleibt gleich.|La distanza resta uguale."],
  ["Wie groß ist der Winkel zwischen zwei senkrechten Geraden?~Quanto misura l'angolo tra due rette perpendicolari?", "90°", ["45°", "180°", "60°"], "Ein rechter Winkel.|Un angolo retto."],
  ["Womit zeichnet man eine Senkrechte am besten?~Con cosa si disegna meglio una perpendicolare?", "mit dem Geodreieck~con la squadra", ["mit dem Zirkel~con il compasso", "frei Hand~a mano libera", "mit dem Radiergummi~con la gomma"], "Die Mittellinie hilft.|La linea centrale aiuta."],
  ["Der Abstand zweier paralleler Geraden ist …~La distanza tra due rette parallele è …", "überall gleich~uguale ovunque", ["links größer~maggiore a sinistra", "immer null~sempre zero", "nicht messbar~non misurabile"], "Sonst würden sie sich treffen.|Altrimenti si incontrerebbero."],
  ["g ⊥ h und h ⊥ k. Dann ist g zu k …~g ⊥ h e h ⊥ k. Allora g rispetto a k è …", "parallel~parallela", ["senkrecht~perpendicolare", "schief~obliqua", "unbekannt~non si sa"], "Zweimal 90°.|Due volte 90°."],
  ["g ∥ h und k ⊥ g. Dann ist k zu h …~g ∥ h e k ⊥ g. Allora k rispetto a h è …", "senkrecht~perpendicolare", ["parallel~parallela", "schief~obliqua", "deckungsgleich~coincidente"], "Zeichne es auf.|Disegnalo."],
  ["Zwei Geraden auf dem Blatt, die nicht parallel sind, …~Due rette sul foglio non parallele …", "schneiden sich~si incontrano", ["berühren sich nie~non si toccano mai", "sind gleich~sono uguali", "sind immer senkrecht~sono sempre perpendicolari"], "Man muss sie nur verlängern.|Basta prolungarle."],
  ["Ein Teil einer Geraden mit zwei Endpunkten heißt …~Una parte di retta con due estremi si chiama …", "Strecke~segmento", ["Gerade~retta", "Halbgerade~semiretta", "Winkel~angolo"], "Sie hat Anfang und Ende.|Ha inizio e fine."],
  ["Eine Linie mit Anfangspunkt, aber ohne Ende, heißt …~Una linea con un inizio ma senza fine si chiama …", "Halbgerade~semiretta", ["Strecke~segmento", "Gerade~retta", "Kreis~cerchio"], "Wie ein Sonnenstrahl.|Come un raggio di sole."],
  ["Wie viele Geraden gehen durch zwei verschiedene Punkte?~Quante rette passano per due punti diversi?", "genau eine~esattamente una", ["keine~nessuna", "zwei~due", "unendlich viele~infinite"], "Lege das Lineal an.|Appoggia il righello."],
  ["Welche Buchstaben-Form hat zwei parallele Striche?~Quale lettera ha due tratti paralleli?", "H", ["V", "X", "L"], "Zwei Striche stehen nebeneinander.|Due tratti stanno affiancati."],
  ["Welcher Buchstabe hat einen rechten Winkel?~Quale lettera ha un angolo retto?", "L", ["O", "V", "S"], "Wie die Ecke eines Heftes.|Come l'angolo di un quaderno."],
]);
const vierecke = bankDef("m5_vierecke", "Vierecke und Kreis|Quadrilateri e cerchio", [
  ["Vier gleich lange Seiten und vier rechte Winkel:~Quattro lati uguali e quattro angoli retti:", "Quadrat~quadrato", ["Rechteck~rettangolo", "Raute~rombo", "Trapez~trapezio"], "Seiten und Winkel prüfen.|Controlla lati e angoli."],
  ["Vier rechte Winkel, gegenüber gleich lange Seiten:~Quattro angoli retti, lati opposti uguali:", "Rechteck~rettangolo", ["Raute~rombo", "Drachen~aquilone", "Trapez~trapezio"], "Wie eine Tür.|Come una porta."],
  ["Vier gleich lange Seiten, Winkel meist nicht rechte:~Quattro lati uguali, angoli di solito non retti:", "Raute~rombo", ["Rechteck~rettangolo", "Trapez~trapezio", "Drachen~aquilone"], "Ein schiefes Quadrat.|Un quadrato inclinato."],
  ["Mindestens ein Paar paralleler Seiten:~Almeno una coppia di lati paralleli:", "Trapez~trapezio", ["Drachen~aquilone", "Kreis~cerchio", "Dreieck~triangolo"], "Zwei Seiten laufen nebeneinander.|Due lati corrono affiancati."],
  ["Der Abstand vom Mittelpunkt zum Kreis heißt …~La distanza dal centro al cerchio si chiama …", "Radius~raggio", ["Durchmesser~diametro", "Sehne~corda", "Umfang~circonferenza"], "Halb so lang wie der Durchmesser.|È metà del diametro."],
  ["Der Radius ist 4 cm. Der Durchmesser ist …~Il raggio è 4 cm. Il diametro è …", "8 cm", ["4 cm", "2 cm", "16 cm"], "Zweimal der Radius.|Due volte il raggio."],
  ["Wie viele Ecken hat jedes Viereck?~Quanti angoli ha ogni quadrilatero?", "4", ["3", "5", "6"], "Der Name sagt es.|Lo dice il nome."],
  ["Wie viele Diagonalen hat ein Viereck?~Quante diagonali ha un quadrilatero?", "2", ["1", "4", "6"], "Verbinde gegenüberliegende Ecken.|Unisci gli angoli opposti."],
  ["Gegenüberliegende Seiten sind parallel, Winkel nicht rechte:~Lati opposti paralleli, angoli non retti:", "Parallelogramm~parallelogramma", ["Quadrat~quadrato", "Kreis~cerchio", "Drachen~aquilone"], "Ein schiefes Rechteck.|Un rettangolo inclinato."],
  ["Zwei Paare gleich langer Nachbarseiten:~Due coppie di lati vicini uguali:", "Drachen~aquilone", ["Trapez~trapezio", "Rechteck~rettangolo", "Kreis~cerchio"], "Er fliegt im Herbst.|Vola in autunno."],
  ["Die Strecke durch den Mittelpunkt von Rand zu Rand heißt …~Il segmento che passa per il centro da bordo a bordo si chiama …", "Durchmesser~diametro", ["Radius~raggio", "Sehne nicht durch die Mitte~corda fuori centro", "Tangente~tangente"], "Doppelt so lang wie der Radius.|È il doppio del raggio."],
  ["Mit welchem Werkzeug zeichnet man einen Kreis?~Con quale strumento si disegna un cerchio?", "Zirkel~compasso", ["Lineal~righello", "Geodreieck~squadra", "Schere~forbici"], "Er hat eine Spitze.|Ha una punta."],
  ["Der Durchmesser ist 10 cm. Der Radius ist …~Il diametro è 10 cm. Il raggio è …", "5 cm", ["10 cm", "20 cm", "2 cm"], "Die Hälfte.|La metà."],
  ["Der Radius ist 7 cm. Der Durchmesser ist …~Il raggio è 7 cm. Il diametro è …", "14 cm", ["7 cm", "3,5 cm", "21 cm"], "Zweimal der Radius.|Due volte il raggio."],
  ["Umfang eines Quadrats mit Seite 3 cm:~Perimetro di un quadrato di lato 3 cm:", "12 cm", ["9 cm", "6 cm", "3 cm"], "Vier Seiten zusammen.|Somma i quattro lati."],
  ["Umfang eines Rechtecks mit 5 cm und 2 cm:~Perimetro di un rettangolo di 5 cm e 2 cm:", "14 cm", ["10 cm", "7 cm", "20 cm"], "Jede Seite zweimal.|Ogni lato due volte."],
  ["Welches Viereck ist immer auch ein Rechteck?~Quale quadrilatero è sempre anche un rettangolo?", "Quadrat~quadrato", ["Raute~rombo", "Trapez~trapezio", "Drachen~aquilone"], "Es hat vier rechte Winkel.|Ha quattro angoli retti."],
  ["Welches Viereck ist immer auch eine Raute?~Quale quadrilatero è sempre anche un rombo?", "Quadrat~quadrato", ["Rechteck~rettangolo", "Trapez~trapezio", "Drachen~aquilone"], "Vier gleich lange Seiten.|Quattro lati uguali."],
  ["Alle Punkte eines Kreises sind vom Mittelpunkt …~Tutti i punti del cerchio dal centro sono …", "gleich weit entfernt~alla stessa distanza", ["verschieden weit~a distanze diverse", "näher oben~più vicini in alto", "gar nicht entfernt~a distanza zero"], "Der Zirkel bleibt gleich offen.|Il compasso resta aperto uguale."],
  ["Die vier Winkel eines Rechtecks sind zusammen …~I quattro angoli di un rettangolo insieme fanno …", "360°", ["180°", "90°", "270°"], "4 mal 90°.|4 volte 90°."],
]);

const VOCAB = wordsFor(5);
const engMatch = act("eng5_act_match", T("Vokabeln verbinden|Collega i vocaboli"), (level, rng) => {
  const seen = new Set<string>();
  const ws = pickN(rng, VOCAB, 40).filter((w) => !seen.has(w.de) && !seen.has(w.it) && seen.add(w.de) && seen.add(w.it)).slice(0, level === 1 ? 4 : 5);
  return {
    interaction: matchIx(rng, ws.map((w) => [same(w.en), T(`${w.de}|${w.it}`)])),
    prompt: MATCH, hint: T("Fang mit den Wörtern an, die du sicher kennst.|Comincia dalle parole che conosci."),
    solution: same(ws.map((w) => `${w.en} = ${w.de}`).join(", ")), params: { ws: ws.map((w) => w.en).join() },
  };
});

const SENTENCES = [
  "I get up at seven o'clock", "My sister plays the piano", "We are doing our homework", "Do you like chocolate ice cream", "He does not watch TV",
  "There is a dog in the garden", "They went to school yesterday", "Can I open the window", "She always walks to school", "What are you reading now",
  "My father is cooking dinner", "I have never been to London", "Where does your friend live", "The cat is sleeping under the table",
  "I like my new bike", "We play football on Sunday", "Is your brother at home", "She has two black cats", "They are not very hungry",
  "Please open your English books", "How old is your sister", "Tom goes to bed at nine", "There are five apples on the table", "I did not see the film",
];
const engOrder = act("eng5_act_order", T("Englische Sätze bauen|Costruisci la frase inglese"), (level, rng) => {
  const pool = SENTENCES.filter((s) => (level === 1 ? s.split(" ").length <= 5 : level === 2 ? s.split(" ").length <= 6 : true));
  const s = one(rng, pool);
  return {
    interaction: orderIx(rng, s.split(" ").map(same)),
    prompt: T("Bau den englischen Satz.|Costruisci la frase in inglese."),
    hint: T("Wer? — tut — was?|Chi? — fa — che cosa?"), solution: same(s), params: { s },
  };
});

interface Table { head: string; rows: [string, string][]; bank?: string[] }
/** Attività «coniuga»: si toccano le forme giuste dalla banca di parole. */
function formsAct(type: string, name: string, columns: [string, string], tables: Table[], hint: string) {
  return act(type, T(name), (level, rng) => {
    const i = ri(rng, 0, tables.length - 1), tb = tables[i];
    const rows = pickN(rng, tb.rows, level === 1 ? 3 : 4);
    const extra = pickN(rng, (tb.bank ?? tb.rows.map((r) => r[1])).filter((w) => !rows.some((r) => r[1] === w)), level === 3 ? 3 : 1);
    return {
      interaction: {
        kind: "fill", columns: columns.map(T), rows: rows.map(([a]) => [a, null]),
        blanks: rows.map(([, b], row) => ({ row, col: 1, answer: b })), bank: pickN(rng, [...new Set([...rows.map((r) => r[1]), ...extra])], 20),
      },
      prompt: T(`Vervollständige: ${tb.head}|Completa: ${tb.head}`), hint: T(hint),
      solution: same(rows.map(([a, b]) => `${a} ${b}`).join(", ")), params: { i, rows: rows.map((r) => r[0]).join() },
    };
  });
}

const engTable = formsAct("eng5_act_table", "Verbformen einsetzen|Completa le forme verbali", ["Person|Persona", "Form|Forma"], [
  { head: "to be", rows: [["I", "am"], ["you", "are"], ["he", "is"], ["she", "is"], ["we", "are"], ["they", "are"]], bank: ["am", "are", "is", "be", "was"] },
  { head: "to have", rows: [["I", "have"], ["you", "have"], ["he", "has"], ["she", "has"], ["we", "have"], ["they", "have"]], bank: ["have", "has", "had", "haves"] },
  { head: "to go (Simple Present)", rows: [["I", "go"], ["you", "go"], ["he", "goes"], ["she", "goes"], ["we", "go"]], bank: ["go", "goes", "gos", "going"] },
  { head: "Simple Past", rows: [["go →", "went"], ["see →", "saw"], ["have →", "had"], ["come →", "came"], ["make →", "made"], ["take →", "took"]] },
], "Bei he, she, it: ein -s.|Con he, she, it: c'è la -s.");

const deTable = formsAct("de5_act_table", "Verben konjugieren|Coniuga i verbi tedeschi", ["Person|Persona", "Form|Forma"], [
  { head: "fahren (Präsens)", rows: [["ich", "fahre"], ["du", "fährst"], ["er", "fährt"], ["wir", "fahren"], ["ihr", "fahrt"]], bank: ["fahre", "fährst", "fährt", "fahren", "fahrt", "fahrst"] },
  { head: "lesen (Präsens)", rows: [["ich", "lese"], ["du", "liest"], ["er", "liest"], ["wir", "lesen"], ["ihr", "lest"]], bank: ["lese", "liest", "lesen", "lest", "lesst"] },
  { head: "Präteritum", rows: [["ich gehe →", "ich ging"], ["ich sehe →", "ich sah"], ["ich komme →", "ich kam"], ["ich bin →", "ich war"], ["ich habe →", "ich hatte"], ["ich rufe →", "ich rief"]] },
], "Achte auf den Vokal: manche Verben ändern ihn.|Attento alla vocale: alcuni verbi la cambiano.");

const dePairs = pairsAct("de5_act_match", "Wortarten zuordnen|Abbina le parole", [
  ["schnell", "Adjektiv~aggettivo"], ["laufen", "Verb~verbo"], ["der Baum", "Nomen~nome"], ["und", "Konjunktion~congiunzione"], ["unter", "Präposition~preposizione"],
  ["sie", "Pronomen~pronome"], ["die", "Artikel~articolo"], ["heute", "Adverb~avverbio"],
], "Frag dich: Was tut das Wort im Satz?|Chiediti: che cosa fa la parola nella frase?");

const ntPairs = pairsAct("nt5_act_match", "Organ und Aufgabe|Organo e funzione", [
  ["Herz~cuore", "pumpt Blut~pompa il sangue"], ["Lunge~polmone", "tauscht Gase aus~scambia i gas"], ["Magen~stomaco", "zersetzt Nahrung~scompone il cibo"],
  ["Dünndarm~intestino tenue", "nimmt Nährstoffe auf~assorbe i nutrienti"], ["Skelett~scheletro", "stützt den Körper~sostiene il corpo"],
  ["Auge~occhio", "nimmt Licht wahr~percepisce la luce"], ["Gehirn~cervello", "steuert den Körper~comanda il corpo"],
], "Denk an den eigenen Körper.|Pensa al tuo corpo.");

const ntOrder = listsAct("nt5_act_order", "Abläufe ordnen|Ordina le fasi", [
  { q: "Der Weg der Nahrung|Il percorso del cibo", items: ["Mund|bocca", "Speiseröhre|esofago", "Magen|stomaco", "Dünndarm|intestino tenue", "Dickdarm|intestino crasso", "Enddarm|retto"] },
  { q: "Der Weg der Atemluft|Il percorso dell'aria", items: ["Nase|naso", "Rachen|faringe", "Luftröhre|trachea", "Bronchien|bronchi", "Lungenbläschen|alveoli"] },
  { q: "Vom Kleinen zum Großen|Dal piccolo al grande", items: ["Zelle|cellula", "Gewebe|tessuto", "Organ|organo", "Organsystem|apparato", "Lebewesen|essere vivente"] },
], "Stell dir den Weg bildlich vor.|Immagina il percorso.");

const geoOrder = listsAct("geo5_act_order", "Von Nord nach Süd und mehr|Da nord a sud e altro", [
  { q: "Von der Sonne aus nach außen|Dal Sole verso l'esterno", items: ["Merkur|Mercurio", "Venus|Venere", "Erde|Terra", "Mars|Marte", "Jupiter|Giove", "Saturn|Saturno", "Uranus|Urano", "Neptun|Nettuno"] },
  { q: "Städte: von Nord nach Süd|Città: da nord a sud", items: ["Hamburg|Amburgo", "Berlin|Berlino", "Frankfurt|Francoforte", "Nürnberg|Norimberga", "München|Monaco"] },
  { q: "Landschaften: von Nord nach Süd|Paesaggi: da nord a sud", items: ["Küste|costa", "Norddeutsches Tiefland|bassopiano", "Mittelgebirge|medie montagne", "Alpenvorland|Prealpi", "Alpen|Alpi"] },
], "Denk an die Karte: Norden ist oben.|Pensa alla cartina: il nord è in alto.");

const geoPairs = pairsAct("geo5_act_match", "Land und Hauptstadt|Land e capoluogo", [
  ["Bayern~Baviera", "München~Monaco"], ["Hessen~Assia", "Wiesbaden"], ["Sachsen~Sassonia", "Dresden~Dresda"], ["Niedersachsen~Bassa Sassonia", "Hannover"],
  ["Baden-Württemberg", "Stuttgart~Stoccarda"], ["Thüringen~Turingia", "Erfurt"], ["Schleswig-Holstein", "Kiel"], ["Brandenburg~Brandeburgo", "Potsdam"],
], "Fang mit Bayern an.|Comincia dalla Baviera.");

export const ACT5: Record<"math" | "deutsch" | "english" | "nt" | "geo", ReturnType<typeof act>[]> = {
  math: [fractionMatch, unitTable, calcOrder, lineNeg, coord, parallel, vierecke],
  deutsch: [deTable, dePairs],
  english: [engMatch, engOrder, engTable],
  nt: [ntPairs, ntOrder],
  geo: [geoOrder, geoPairs],
};
export type { L, Rng };
