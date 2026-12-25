// Natur und Technik, Jahrgangsstufe 5 (Gymnasium Bayern, G9). Typ-Präfix: nt5_
import type { ExerciseDef, ExerciseLevel } from "../math5/exercise-types.ts";
import { def, mc, numEx, pairs, pick, ri, seq } from "./util.ts";
import { formatDecimalDE } from "../math5/math.ts";

const de = (n: number) => formatDecimalDE(n, 3);

export const NT5_DEFS: ExerciseDef<ExerciseLevel>[] = [
  // ── Naturwissenschaftliches Arbeiten ──────────────────────────────────────────
  pairs("nt5_messgeraete", "nt5.arbeiten", ["Messgeräte", "Strumenti di misura"], [
    ["die Temperatur", "Thermometer", "la temperatura"],
    ["die Zeit", "Stoppuhr", "il tempo"],
    ["die Masse (das „Gewicht“)", "Waage", "la massa (il «peso»)"],
    ["die Länge einer Strecke", "Lineal oder Maßband", "la lunghezza di un tratto"],
    ["das Volumen einer Flüssigkeit", "Messzylinder", "il volume di un liquido"],
  ], { q: (a, it) => [`Womit misst man ${a}?`, `Con cosa si misura ${it}?`] }),

  pairs("nt5_einheiten", "nt5.arbeiten", ["Einheiten", "Unità di misura"], [
    ["die Masse", "Kilogramm (kg)", "la massa"],
    ["die Länge", "Meter (m)", "la lunghezza"],
    ["das Volumen einer Flüssigkeit", "Liter (l)", "il volume di un liquido"],
    ["die Zeit", "Sekunde (s)", "il tempo"],
    ["die Temperatur", "Grad Celsius (°C)", "la temperatura"],
  ], { q: (a, it) => [`Welche Einheit passt zu ${a}?`, `Quale unità di misura va con ${it}?`] }),

  def("nt5_umrechnen", "nt5.arbeiten", ["Einheiten umrechnen", "Convertire le unità"], (level, rng) => {
    const c = { type: "nt5_umrechnen", block: "nt5.arbeiten", level };
    const rows: [string, string, number][] = [["l", "ml", 1000], ["kg", "g", 1000], ["m", "cm", 100], ["km", "m", 1000], ["m", "mm", 1000]];
    const [big, small, f] = pick(rng, level === 1 ? rows.slice(0, 3) : rows);
    const n = level === 1 ? ri(rng, 1, 9) : level === 2 ? ri(rng, 2, 30) : ri(rng, 12, 95);
    const toSmall = level === 1 || rng() < 0.6;
    const from = toSmall ? n : n * f;
    return numEx(c, { n, f, toSmall: toSmall ? 1 : 0 }, {
      prompt: [`Rechne um: ${de(from)} ${toSmall ? big : small} = ? ${toSmall ? small : big}`, `Converti: ${de(from)} ${toSmall ? big : small} = ? ${toSmall ? small : big}`],
      answer: toSmall ? n * f : n, unit: toSmall ? small : big,
      hint: [`1 ${big} = ${f} ${small}.`, `1 ${big} = ${f} ${small}.`],
      solution: [[`1 ${big} = ${f} ${small}.`, `1 ${big} = ${f} ${small}.`]],
    });
  }),

  mc("nt5_sicherheit", "nt5.arbeiten", ["Sicherheit im Fachraum", "Sicurezza in laboratorio"], [
    ["Was trägst du bei Experimenten mit Flammen oder Chemikalien?", "Cosa indossi negli esperimenti con fiamme o sostanze chimiche?", "Eine Schutzbrille", ["Sonnenbrille aus dem Urlaub", "Handschuhe aus Wolle", "Einen Fahrradhelm"]],
    ["Was musst du vor dem Arbeiten mit dem Brenner tun?", "Cosa devi fare prima di lavorare col bruciatore?", "Lange Haare zusammenbinden", ["Etwas essen", "Die Schuhe ausziehen", "Das Fenster ganz schließen"]],
    ["Darfst du im Fachraum Chemikalien probieren oder daran riechen wie an Blumen?", "In laboratorio puoi assaggiare le sostanze o annusarle come fiori?", "Nein, nie ohne Erlaubnis der Lehrkraft", ["Ja, wenn sie gut riechen", "Ja, wenn niemand schaut", "Ja, aber nur ein bisschen"]],
    ["Was gilt im Fachraum für Essen und Trinken?", "Cosa vale in laboratorio per mangiare e bere?", "Es ist verboten", ["Es ist erlaubt, wenn man fertig ist", "Nur Getränke sind erlaubt", "Nur in der Pause am Experimentiertisch"]],
    ["Was bedeutet das Gefahrensymbol mit dem Totenkopf (☠️)?", "Cosa significa il simbolo di pericolo col teschio (☠️)?", "giftig", ["leicht entzündbar", "ätzend", "gut für die Umwelt"], 2],
    ["Was bedeutet das Gefahrensymbol mit der Flamme (🔥)?", "Cosa significa il simbolo di pericolo con la fiamma (🔥)?", "leicht entzündbar", ["giftig", "kühlend", "elektrisch"], 2],
    ["Was tust du, wenn dir im Experiment etwas Unerwartetes passiert?", "Cosa fai se in un esperimento succede qualcosa di inatteso?", "Sofort die Lehrkraft informieren", ["Nichts sagen", "Alles wegkippen und verstecken", "Weiterarbeiten, als wäre nichts"]],
  ]),

  seq("nt5_forschen", "nt5.arbeiten", ["Forschen wie ein Profi", "Fare ricerca come uno scienziato"],
    ["Schritte beim Experimentieren", "i passi di un esperimento"],
    ["Fragestellung", "Vermutung (Hypothese)", "Versuch planen", "Versuch durchführen und beobachten", "Ergebnis auswerten"]),

  mc("nt5_methode", "nt5.arbeiten", ["Begriffe der Naturwissenschaft", "Concetti scientifici"], [
    ["Was ist eine Hypothese?", "Che cos'è un'ipotesi?", "Eine begründete Vermutung, die man überprüfen kann", ["Ein sicheres Ergebnis", "Ein Messgerät", "Eine Sicherheitsregel"]],
    ["Was gehört in ein Versuchsprotokoll?", "Cosa va scritto in un protocollo di esperimento?", "Aufbau, Durchführung, Beobachtung und Auswertung", ["Nur das Datum", "Nur der Name der Klasse", "Nur die Lieblingsfarbe"]],
    ["Wie viele Bedingungen ändert man bei einem fairen Test auf einmal?", "Quante condizioni si cambiano alla volta in un test equo?", "Nur eine", ["Alle gleichzeitig", "Mindestens drei", "Keine"], 2],
    ["Was ist eine Beobachtung?", "Che cos'è un'osservazione?", "Das, was man mit den Sinnen oder Messgeräten feststellt", ["Eine Vermutung", "Eine Meinung ohne Messung", "Ein Gefahrensymbol"]],
    ["Wozu dient ein Modell in der Naturwissenschaft?", "A cosa serve un modello in scienze?", "Es stellt etwas vereinfacht dar, um es zu erklären", ["Es ersetzt das Experiment komplett", "Es ist immer eine Kopie in Originalgröße", "Es zeigt nur Farben"], 2],
  ]),

  // ── Stoffe und Teilchen ──────────────────────────────────────────────────────
  pairs("nt5_aggregat", "nt5.stoffe", ["Übergänge zwischen Zuständen", "Passaggi di stato"], [
    ["Schmelzen", "fest → flüssig", "la fusione"],
    ["Erstarren", "flüssig → fest", "la solidificazione"],
    ["Verdampfen", "flüssig → gasförmig", "l'evaporazione/ebollizione"],
    ["Kondensieren", "gasförmig → flüssig", "la condensazione"],
    ["Sublimieren", "fest → gasförmig", "la sublimazione"],
  ], { q: (a, it) => [`Was bedeutet „${a}“?`, `Che cosa significa «${a}» (${it})?`], rq: (b) => [`Wie heißt der Übergang ${b}?`, `Come si chiama il passaggio ${b}?`] }),

  mc("nt5_wasser", "nt5.stoffe", ["Wasser und seine Zustände", "L'acqua e i suoi stati"], [
    ["Bei welcher Temperatur schmilzt Eis (bei normalem Druck)?", "A che temperatura si scioglie il ghiaccio (a pressione normale)?", "0 °C", ["10 °C", "100 °C", "−10 °C"]],
    ["Bei welcher Temperatur siedet Wasser (bei normalem Druck)?", "A che temperatura bolle l'acqua (a pressione normale)?", "100 °C", ["50 °C", "0 °C", "37 °C"]],
    ["Warum schwimmt Eis auf Wasser?", "Perché il ghiaccio galleggia sull'acqua?", "Eis hat eine kleinere Dichte als flüssiges Wasser", ["Eis ist schwerer als Wasser", "Eis ist leer", "Wasser zieht Eis nach oben"], 2],
    ["Was passiert mit Wasser beim Gefrieren?", "Cosa succede all'acqua quando congela?", "Es dehnt sich aus", ["Es zieht sich stark zusammen", "Es wird zu Gas", "Nichts, das Volumen bleibt immer gleich"], 2],
    ["Wie nennt man Wasser als Gas?", "Come si chiama l'acqua allo stato di gas?", "Wasserdampf", ["Eis", "Tau", "Nebel aus Eiskristallen"]],
    ["Welchen Zustand hat Wasser bei 20 °C?", "In quale stato si trova l'acqua a 20 °C?", "flüssig", ["fest", "gasförmig", "es gibt keinen Zustand"]],
  ]),

  seq("nt5_kreislauf_wasser", "nt5.stoffe", ["Wasserkreislauf", "Ciclo dell'acqua"],
    ["Der Wasserkreislauf", "Il ciclo dell'acqua"],
    ["Wasser verdunstet", "Wasserdampf steigt auf", "Wolken bilden sich (Kondensation)", "Niederschlag fällt (Regen oder Schnee)", "Wasser sammelt sich in Bächen und Meeren"]),

  mc("nt5_teilchen", "nt5.stoffe", ["Teilchenmodell", "Modello particellare"], [
    ["Wie sind die Teilchen in einem Feststoff angeordnet?", "Come sono disposte le particelle in un solido?", "Dicht und an festen Plätzen", ["Weit auseinander und sehr schnell", "Überall verstreut", "Sie ruhen nie und fliegen davon"]],
    ["Wie verhalten sich die Teilchen in einem Gas?", "Come si comportano le particelle di un gas?", "Sie bewegen sich schnell und haben große Abstände", ["Sie sitzen starr an festen Plätzen", "Sie berühren sich dauerhaft", "Sie bewegen sich nicht"]],
    ["Was passiert mit den Teilchen, wenn man einen Stoff erwärmt?", "Cosa succede alle particelle se si riscalda una sostanza?", "Sie bewegen sich schneller", ["Sie werden größer", "Sie verschwinden", "Sie bleiben gleich"]],
    ["Wie sind die Teilchen in einer Flüssigkeit?", "Come sono le particelle in un liquido?", "Dicht beieinander, aber gegeneinander verschiebbar", ["Starr an festen Plätzen", "Sehr weit voneinander entfernt", "Es gibt dort keine Teilchen"], 2],
    ["Wodurch erklärt man das Verteilen von Duft im Raum?", "Come si spiega la diffusione di un profumo in una stanza?", "Teilchen bewegen sich und vermischen sich (Diffusion)", ["Der Duft hat Flügel", "Die Luft saugt den Duft auf", "Er wird vom Licht geschoben"], 3],
  ]),

  def("nt5_dichte", "nt5.stoffe", ["Dichte berechnen", "Calcolare la densità"], (level, rng) => {
    const c = { type: "nt5_dichte", block: "nt5.stoffe", level };
    const dens = pick(rng, level === 1 ? [1, 2, 5] : [2, 3, 4, 5, 6, 8]);
    const V = pick(rng, level === 1 ? [10, 20] : [5, 10, 20, 25, 50]);
    const m = dens * V;
    if (level === 3 && rng() < 0.5) {
      return numEx(c, { dens, V, ask: 1 }, {
        prompt: [`Ein Stoff hat die Dichte ${dens} g/cm³. Wie viel Masse haben ${V} cm³ davon?`, `Una sostanza ha densità ${dens} g/cm³. Quanta massa hanno ${V} cm³?`],
        answer: m, unit: "g", hint: ["Masse = Dichte · Volumen.", "Massa = densità · volume."],
        solution: [[`m = ${dens} g/cm³ · ${V} cm³ = ${m} g.`, `m = ${dens} g/cm³ · ${V} cm³ = ${m} g.`]],
      });
    }
    return numEx(c, { dens, V, ask: 0 }, {
      prompt: [`Ein Körper hat ${V} cm³ Volumen und ${m} g Masse. Wie groß ist die Dichte?`, `Un corpo ha volume ${V} cm³ e massa ${m} g. Quanto vale la densità?`],
      answer: dens, unit: "g/cm³", hint: ["Dichte = Masse : Volumen.", "Densità = massa : volume."],
      solution: [[`ρ = ${m} g : ${V} cm³ = ${dens} g/cm³.`, `ρ = ${m} g : ${V} cm³ = ${dens} g/cm³.`]],
    });
  }),

  mc("nt5_eigenschaften", "nt5.stoffe", ["Eigenschaften von Stoffen", "Proprietà delle sostanze"], [
    ["Welcher Stoff wird von einem Magneten angezogen?", "Quale materiale è attratto da una calamita?", "Eisen", ["Kupfer", "Aluminium", "Holz"]],
    ["Welcher Stoff leitet den elektrischen Strom gut?", "Quale materiale conduce bene la corrente elettrica?", "Kupfer", ["Gummi", "Glas", "Kunststoff"]],
    ["Welcher Stoff schwimmt auf Wasser?", "Quale materiale galleggia sull'acqua?", "Speiseöl", ["Eisen", "Stein", "Kupfer"]],
    ["Welcher Stoff sinkt in Wasser?", "Quale materiale affonda nell'acqua?", "Ein Eisennagel", ["Ein Stück Kork", "Ein Holzbrett", "Ein Eiswürfel"], 2],
    ["Warum werden Kabel mit Kunststoff ummantelt?", "Perché i cavi sono rivestiti di plastica?", "Kunststoff leitet den Strom nicht und schützt", ["Kunststoff leitet am besten", "Damit sie leichter schmelzen", "Damit sie magnetisch werden"], 2],
    ["Was ist ein Reinstoff?", "Che cos'è una sostanza pura?", "Ein Stoff aus nur einer Sorte von Teilchen", ["Ein Gemisch aus Salz und Wasser", "Ein Stoff, der sauber aussieht", "Jede Flüssigkeit"], 3],
  ]),

  pairs("nt5_trennen", "nt5.stoffe", ["Gemische trennen", "Separare i miscugli"], [
    ["Sand soll vom Wasser getrennt werden", "Filtrieren", "separare la sabbia dall'acqua"],
    ["Eisenpulver soll von Sand getrennt werden", "mit einem Magneten", "separare limatura di ferro e sabbia"],
    ["Erbsen sollen von Reis getrennt werden", "Sieben", "separare piselli e riso"],
    ["Das Wasser darf verdunsten, das Salz soll übrig bleiben", "Eindampfen", "l'acqua può evaporare, il sale deve restare"],
    ["Das verdampfte Wasser soll wieder aufgefangen werden", "Destillieren", "l'acqua evaporata deve essere raccolta di nuovo"],
  ], { q: (a, it) => [`${a}. Welches Verfahren passt?`, `Quale metodo va bene: ${it}?`] }),

  mc("nt5_gemische", "nt5.stoffe", ["Arten von Gemischen", "Tipi di miscugli"], [
    ["Wie nennt man ein Gemisch aus Öl und Wasser, das sich fein verteilt hat?", "Come si chiama un miscuglio di olio e acqua finemente disperso?", "Emulsion", ["Suspension", "Lösung", "Reinstoff"], 2],
    ["Wie nennt man ein Gemisch aus einem feinen Feststoff und einer Flüssigkeit (z. B. Schlamm)?", "Come si chiama un miscuglio di un solido fine in un liquido (es. fango)?", "Suspension", ["Emulsion", "Reinstoff", "Gas"], 2],
    ["Wie nennt man Salz, das sich vollständig in Wasser aufgelöst hat?", "Come si chiama il sale completamente sciolto in acqua?", "Lösung", ["Suspension", "Gemenge", "Emulsion"], 2],
    ["Was ist ein Gemisch?", "Che cos'è un miscuglio?", "Mehrere Stoffe, die vermischt sind", ["Genau ein Stoff", "Ein Metall", "Ein Messgerät"]],
    ["Ist Luft ein Reinstoff oder ein Gemisch?", "L'aria è una sostanza pura o un miscuglio?", "Ein Gemisch aus mehreren Gasen", ["Ein Reinstoff", "Ein einzelnes Gas", "Eine Flüssigkeit"], 2],
  ]),

  mc("nt5_luft", "nt5.stoffe", ["Luft", "L'aria"], [
    ["Welches Gas macht den größten Teil der Luft aus?", "Quale gas costituisce la maggior parte dell'aria?", "Stickstoff", ["Sauerstoff", "Kohlenstoffdioxid", "Wasserstoff"]],
    ["Wie viel Prozent der Luft sind ungefähr Sauerstoff?", "Quanti per cento dell'aria sono circa ossigeno?", "etwa 21 %", ["etwa 78 %", "etwa 50 %", "etwa 1 %"], 2],
    ["Was braucht ein Feuer zum Brennen?", "Di cosa ha bisogno un fuoco per bruciare?", "Sauerstoff", ["Stickstoff", "Nur Wärme", "Kohlenstoffdioxid"]],
    ["Womit weist man Kohlenstoffdioxid nach?", "Con cosa si dimostra la presenza di anidride carbonica?", "Mit Kalkwasser (es wird trüb)", ["Mit einem Magneten", "Mit einer Waage allein", "Mit einem Sieb"], 2],
    ["Hat Luft eine Masse?", "L'aria ha una massa?", "Ja, sie hat Masse", ["Nein, Luft wiegt nichts", "Nur im Winter", "Nur wenn sie kalt ist"]],
    ["Was passiert mit warmer Luft?", "Cosa fa l'aria calda?", "Sie steigt nach oben", ["Sie sinkt immer nach unten", "Sie bleibt immer am Boden", "Sie verschwindet"], 2],
  ]),

  // ── Licht ─────────────────────────────────────────────────────────────────────
  mc("nt5_licht", "nt5.licht", ["Licht und Schatten", "Luce e ombra"], [
    ["Welcher Körper ist eine Lichtquelle?", "Quale corpo è una sorgente di luce?", "Die Sonne", ["Der Mond", "Ein Spiegel", "Ein Buch"]],
    ["Warum sehen wir den Mond?", "Perché vediamo la Luna?", "Er wird von der Sonne beleuchtet und wirft das Licht zurück", ["Er leuchtet selbst wie die Sonne", "Er ist eine Glühlampe", "Er spiegelt nur Sterne"]],
    ["Wie breitet sich Licht aus?", "Come si propaga la luce?", "Geradlinig", ["In Kurven", "Nur nach unten", "Gar nicht"]],
    ["Wie entsteht ein Schatten?", "Come si forma un'ombra?", "Ein Körper hält das Licht auf", ["Das Licht ist zu schwach", "Der Körper leuchtet dunkel", "Luft verschluckt Licht"]],
    ["Was ist schneller: Licht oder Schall?", "Cos'è più veloce: la luce o il suono?", "Licht", ["Schall", "Beide gleich schnell", "Das hängt von der Farbe ab"], 2],
    ["Was gilt bei der Reflexion am ebenen Spiegel?", "Cosa vale per la riflessione su uno specchio piano?", "Einfallswinkel = Reflexionswinkel", ["Einfallswinkel ist doppelt so groß", "Das Licht wird verschluckt", "Das Licht ändert die Farbe"], 3],
    ["Wann gibt es eine Sonnenfinsternis?", "Quando c'è un'eclissi di Sole?", "Wenn der Mond zwischen Sonne und Erde steht", ["Wenn die Erde zwischen Sonne und Mond steht", "Wenn der Mond neu entsteht", "Wenn Wolken die Sonne verdecken"], 3],
    ["Wann gibt es eine Mondfinsternis?", "Quando c'è un'eclissi di Luna?", "Wenn die Erde zwischen Sonne und Mond steht", ["Wenn der Mond zwischen Sonne und Erde steht", "Bei Vollmond immer", "Wenn Wolken den Mond verdecken"], 3],
  ]),

  // ── Biologie: Zelle und Lebewesen ─────────────────────────────────────────────
  pairs("nt5_merkmale", "nt5.bio.lebewesen", ["Kennzeichen des Lebendigen", "Caratteristiche degli esseri viventi"], [
    ["Eine Sonnenblume dreht sich zur Sonne", "Reizbarkeit", "un girasole si volge verso il Sole"],
    ["Ein Hund frisst und verdaut", "Stoffwechsel", "un cane mangia e digerisce"],
    ["Aus einer Raupe wird ein Schmetterling", "Wachstum und Entwicklung", "da un bruco nasce una farfalla"],
    ["Ein Hase bekommt Junge", "Fortpflanzung", "una lepre ha dei piccoli"],
    ["Eine Katze springt auf den Baum", "Bewegung", "un gatto salta su un albero"],
  ], { q: (a, it) => [`Welches Kennzeichen des Lebendigen zeigt sich hier? ${a}.`, `Quale caratteristica dei viventi si vede qui? ${it}.`] }),

  mc("nt5_lebewesen", "nt5.bio.lebewesen", ["Lebewesen oder nicht?", "Vivente o no?"], [
    ["Was ist ein Lebewesen?", "Quale è un essere vivente?", "Ein Eichhörnchen", ["Ein Stein", "Ein Auto", "Eine Wolke"]],
    ["Was ist KEIN Lebewesen?", "Quale NON è un essere vivente?", "Ein Stein", ["Ein Pilz", "Eine Tulpe", "Ein Regenwurm"]],
    ["Woraus bestehen alle Lebewesen?", "Da cosa sono formati tutti gli esseri viventi?", "Aus Zellen", ["Aus Steinen", "Aus Luft", "Aus Metallen"]],
    ["Was bedeutet Stoffwechsel?", "Cosa significa metabolismo?", "Aufnahme, Umwandlung und Abgabe von Stoffen", ["Nur Wachsen", "Nur Schlafen", "Das Wechseln der Kleidung"], 2],
  ]),

  pairs("nt5_zelle", "nt5.bio.zelle", ["Bausteine der Zelle", "Parti della cellula"], [
    ["der Zellkern", "enthält die Erbinformation und steuert die Zelle", "il nucleo"],
    ["die Zellmembran", "umgibt die Zelle und lässt Stoffe kontrolliert durch", "la membrana cellulare"],
    ["die Zellwand", "gibt der Pflanzenzelle Festigkeit", "la parete cellulare"],
    ["die Chloroplasten", "Ort der Fotosynthese in Pflanzenzellen", "i cloroplasti"],
    ["die Vakuole", "speichert Zellsaft", "il vacuolo"],
  ], { q: (a, it) => [`Was gilt für ${a}?`, `Cosa vale per ${it}?`] }),

  mc("nt5_zelle_vergleich", "nt5.bio.zelle", ["Pflanzenzelle und Tierzelle", "Cellula vegetale e animale"], [
    ["Welche Zellbestandteile hat NUR die Pflanzenzelle?", "Quali parti ha SOLO la cellula vegetale?", "Zellwand und Chloroplasten", ["Zellkern und Zellmembran", "Nur den Zellkern", "Nur die Zellmembran"]],
    ["Was haben Tierzellen und Pflanzenzellen gemeinsam?", "Cosa hanno in comune cellule animali e vegetali?", "Zellkern und Zellmembran", ["Zellwand und Chloroplasten", "Nichts", "Nur Chloroplasten"]],
    ["Womit untersucht man Zellen?", "Con cosa si osservano le cellule?", "Mit dem Mikroskop", ["Mit einem Fernglas", "Mit dem Thermometer", "Mit einer Waage"]],
    ["Was ist das Okular beim Mikroskop?", "Che cos'è l'oculare del microscopio?", "Die Linse, durch die man hineinsieht", ["Der Tisch für das Präparat", "Die Lampe", "Der Fuß"], 2],
    ["Wozu dient der Objekttisch?", "A cosa serve il tavolino portaoggetti?", "Auf ihm liegt das Präparat", ["Er vergrößert das Bild", "Er erzeugt Licht", "Er schützt das Auge"], 2],
  ]),

  def("nt5_vergroesserung", "nt5.bio.zelle", ["Mikroskop: Vergrößerung", "Microscopio: ingrandimento"], (level, rng) => {
    const c = { type: "nt5_vergroesserung", block: "nt5.bio.zelle", level };
    const oc = pick(rng, level === 1 ? [5, 10] : [5, 10, 15, 20]);
    const ob = pick(rng, level === 1 ? [2, 4, 5, 10] : [4, 10, 20, 40]);
    return numEx(c, { oc, ob }, {
      prompt: [`Das Okular vergrößert ${oc}-fach, das Objektiv ${ob}-fach. Wie stark vergrößert das Mikroskop insgesamt?`, `L'oculare ingrandisce ${oc} volte, l'obiettivo ${ob} volte. Quanto ingrandisce in tutto il microscopio?`],
      answer: oc * ob, unit: "-fach", hint: ["Gesamtvergrößerung = Okular · Objektiv.", "Ingrandimento totale = oculare · obiettivo."],
      solution: [[`${oc} · ${ob} = ${oc * ob}.`, `${oc} · ${ob} = ${oc * ob}.`]],
    });
  }),

  // ── Der Mensch ───────────────────────────────────────────────────────────────
  pairs("nt5_sinne", "nt5.bio.mensch", ["Sinnesorgane", "Organi di senso"], [
    ["das Auge", "Sehen", "l'occhio"],
    ["das Ohr", "Hören", "l'orecchio"],
    ["die Nase", "Riechen", "il naso"],
    ["die Zunge", "Schmecken", "la lingua"],
    ["die Haut", "Tasten und Fühlen", "la pelle"],
  ], { q: (a, it) => [`Mit welchem Sinn ist ${a} verbunden?`, `A quale senso è collegato/a ${it}?`] }),

  pairs("nt5_auge", "nt5.bio.mensch", ["Das Auge", "L'occhio"], [
    ["die Pupille", "lässt Licht ins Auge", "la pupilla"],
    ["die Iris (Regenbogenhaut)", "regelt, wie groß die Pupille ist", "l'iride"],
    ["die Linse", "bündelt das Licht", "il cristallino"],
    ["die Netzhaut", "enthält die Lichtsinneszellen", "la retina"],
    ["der Sehnerv", "leitet Signale zum Gehirn", "il nervo ottico"],
  ], { q: (a, it) => [`Was gilt für ${a}?`, `Cosa vale per ${it}?`] }),

  seq("nt5_ohr", "nt5.bio.mensch", ["Der Weg des Schalls", "Il percorso del suono"],
    ["Der Weg des Schalls im Ohr", "Il percorso del suono nell'orecchio"],
    ["Ohrmuschel", "Gehörgang", "Trommelfell", "Gehörknöchelchen", "Hörschnecke"]),

  mc("nt5_skelett", "nt5.bio.mensch", ["Skelett und Muskeln", "Scheletro e muscoli"], [
    ["Welcher Knochen ist der längste im menschlichen Körper?", "Qual è l'osso più lungo del corpo umano?", "Der Oberschenkelknochen", ["Das Schienbein", "Das Brustbein", "Der Oberarmknochen"]],
    ["Was schützt der Schädel?", "Cosa protegge il cranio?", "Das Gehirn", ["Das Herz", "Die Lunge", "Den Magen"]],
    ["Was schützen die Rippen?", "Cosa proteggono le costole?", "Herz und Lunge", ["Das Gehirn", "Den Magen allein", "Die Knie"]],
    ["Welches Gelenk ist in Schulter und Hüfte?", "Quale articolazione c'è nella spalla e nell'anca?", "Kugelgelenk", ["Scharniergelenk", "Sattelgelenk", "Es gibt dort kein Gelenk"], 2],
    ["Welches Gelenk ist im Knie und im Ellenbogen?", "Quale articolazione c'è nel ginocchio e nel gomito?", "Scharniergelenk", ["Kugelgelenk", "Drehgelenk im Kopf", "Es sind starre Verbindungen"], 2],
    ["Was verbinden Sehnen?", "Cosa collegano i tendini?", "Muskeln mit Knochen", ["Knochen mit Knochen", "Haut mit Haaren", "Nerven mit dem Gehirn"], 2],
    ["Wie nennt man die Gegenspieler zum Beugen und Strecken des Arms?", "Come si chiamano i muscoli antagonisti per piegare e stendere il braccio?", "Bizeps und Trizeps", ["Herz und Lunge", "Magen und Darm", "Schädel und Rippen"], 2],
    ["Was passiert mit dem Bizeps beim Beugen des Arms?", "Cosa succede al bicipite quando si piega il braccio?", "Er zieht sich zusammen", ["Er wird länger", "Er wird zu Knochen", "Er ist ohne Funktion"], 3],
  ]),

  seq("nt5_atemweg", "nt5.bio.mensch", ["Der Weg der Atemluft", "Il percorso dell'aria"],
    ["Der Weg der Atemluft", "Il percorso dell'aria respirata"],
    ["Nase", "Luftröhre", "Bronchien", "Lungenbläschen"]),

  mc("nt5_atmung", "nt5.bio.mensch", ["Atmung und Kreislauf", "Respirazione e circolazione"], [
    ["Wo findet der Gasaustausch in der Lunge statt?", "Dove avviene lo scambio di gas nei polmoni?", "In den Lungenbläschen", ["In der Luftröhre", "Im Zwerchfell", "In der Nase"], 2],
    ["Welches Gas nimmt das Blut in der Lunge auf?", "Quale gas assorbe il sangue nei polmoni?", "Sauerstoff", ["Kohlenstoffdioxid", "Stickstoff", "Wasserdampf"]],
    ["Was pumpt das Blut durch den Körper?", "Cosa pompa il sangue nel corpo?", "Das Herz", ["Die Lunge", "Der Magen", "Das Zwerchfell"]],
    ["Wie nennt man Blutgefäße, die vom Herzen wegführen?", "Come si chiamano i vasi che portano via il sangue dal cuore?", "Arterien", ["Venen", "Sehnen", "Nerven"], 2],
    ["Wie nennt man Blutgefäße, die zum Herzen hinführen?", "Come si chiamano i vasi che portano il sangue al cuore?", "Venen", ["Arterien", "Bänder", "Bronchien"], 2],
    ["Was transportieren die roten Blutkörperchen?", "Cosa trasportano i globuli rossi?", "Sauerstoff", ["Nur Wasser", "Nur Zucker", "Nur Licht"], 2],
    ["Welcher Muskel unter der Lunge hilft beim Atmen?", "Quale muscolo sotto i polmoni aiuta a respirare?", "Das Zwerchfell", ["Der Bizeps", "Das Schienbein", "Der Magen"], 3],
    ["Was schädigt beim Rauchen vor allem die Lunge?", "Cosa danneggia i polmoni quando si fuma?", "Teer und andere Schadstoffe", ["Frische Luft", "Sauerstoff", "Wasser"], 2],
  ]),

  seq("nt5_verdauung", "nt5.bio.mensch", ["Der Weg der Nahrung", "Il percorso del cibo"],
    ["Der Weg der Nahrung", "Il percorso del cibo"],
    ["Mund", "Speiseröhre", "Magen", "Dünndarm", "Dickdarm"]),

  pairs("nt5_verdauungsorgane", "nt5.bio.mensch", ["Organe der Verdauung", "Organi della digestione"], [
    ["der Mund", "zerkleinert die Nahrung und mischt Speichel bei", "la bocca"],
    ["die Speiseröhre", "befördert den Bissen zum Magen", "l'esofago"],
    ["der Magen", "durchmischt den Speisebrei mit Magensaft", "lo stomaco"],
    ["der Dünndarm", "nimmt Nährstoffe ins Blut auf", "l'intestino tenue"],
    ["der Dickdarm", "entzieht dem Rest Wasser", "l'intestino crasso"],
  ], { q: (a, it) => [`Welche Aufgabe hat ${a}?`, `Che compito ha ${it}?`] }),

  // ── Pflanzen und Wiese ───────────────────────────────────────────────────────
  pairs("nt5_bluete", "nt5.bio.pflanzen", ["Teile der Blüte", "Parti del fiore"], [
    ["das Kelchblatt", "schützt die Knospe", "il sepalo"],
    ["das Kronblatt", "ist bunt und lockt Insekten an", "il petalo"],
    ["das Staubblatt", "bildet den Pollen", "lo stame"],
    ["das Fruchtblatt", "enthält die Samenanlagen", "il carpello"],
  ], { q: (a, it) => [`Welche Aufgabe hat ${a}?`, `Che compito ha ${it}?`] }),

  mc("nt5_pflanzen", "nt5.bio.pflanzen", ["Bau der Pflanze", "Struttura della pianta"], [
    ["Welche Aufgabe hat die Wurzel?", "Che compito ha la radice?", "Sie hält die Pflanze fest und nimmt Wasser auf", ["Sie bildet Samen", "Sie macht Fotosynthese", "Sie lockt Bienen an"]],
    ["Was versteht man unter Bestäubung?", "Cosa si intende per impollinazione?", "Pollen gelangt auf die Narbe einer Blüte", ["Die Pflanze wird gegossen", "Die Wurzel wächst", "Der Samen fällt auf den Boden"], 2],
    ["Wer bestäubt viele Blüten?", "Chi impollina molti fiori?", "Bienen und andere Insekten", ["Fische", "Regenwürmer", "Fledermäuse nur im Winter"]],
    ["Wo findet die Fotosynthese hauptsächlich statt?", "Dove avviene soprattutto la fotosintesi?", "In den grünen Blättern", ["In der Wurzel", "In der Blüte allein", "Im Boden"], 2],
    ["Was braucht die Pflanze für die Fotosynthese?", "Di cosa ha bisogno la pianta per la fotosintesi?", "Licht, Wasser und Kohlenstoffdioxid", ["Nur Dunkelheit", "Nur Steine", "Nur Sauerstoff"], 3],
  ]),

  seq("nt5_nahrungskette", "nt5.bio.wiese", ["Nahrungskette", "Catena alimentare"],
    ["Eine Nahrungskette auf der Wiese", "Una catena alimentare del prato"],
    ["Gras", "Heuschrecke", "Frosch", "Storch"]),

  pairs("nt5_ernaehrung", "nt5.bio.wiese", ["Wer frisst was?", "Chi mangia cosa?"], [
    ["der Hase", "Pflanzenfresser", "la lepre"],
    ["der Fuchs", "Fleischfresser", "la volpe"],
    ["das Wildschwein", "Allesfresser", "il cinghiale"],
    ["der Regenwurm", "Zersetzer (frisst Totes)", "il lombrico"],
    ["das Gras", "Erzeuger (Produzent)", "l'erba"],
  ], { q: (a, it) => [`Wie nennt man ${a} nach seiner Rolle in der Nahrungskette?`, `Come si chiama ${it} per il suo ruolo nella catena alimentare?`] }),

  mc("nt5_wiese", "nt5.bio.wiese", ["Ökosystem Wiese", "Ecosistema prato"], [
    ["Was gehört zu den Umweltfaktoren (nicht belebt)?", "Quale è un fattore ambientale non vivente?", "Licht und Temperatur", ["Hase und Fuchs", "Gras und Klee", "Biene und Hummel"], 2],
    ["Warum müssen Wiesen regelmäßig gemäht werden?", "Perché i prati vanno falciati regolarmente?", "Sonst wachsen Büsche und Bäume und es wird Wald", ["Damit der Boden zu Eis wird", "Damit Gras verschwindet", "Damit Regen ausbleibt"], 3],
    ["Was ist ein Ökosystem?", "Che cos'è un ecosistema?", "Lebensraum mit seinen Lebewesen, die zusammenwirken", ["Ein einzelnes Tier", "Nur der Boden", "Nur die Luft"], 2],
    ["Wie nennt man Lebewesen, die sich von anderen ernähren?", "Come si chiamano gli esseri viventi che si nutrono di altri?", "Verbraucher (Konsumenten)", ["Erzeuger", "Gestein", "Gestein"], 3],
    ["Welche Lebewesen stellen auf der Wiese selbst Nahrung her?", "Quali esseri viventi del prato producono da sé il nutrimento?", "Die grünen Pflanzen", ["Die Füchse", "Die Regenwürmer", "Die Mäuse"], 2],
    ["Was macht der Regenwurm für den Boden?", "Che cosa fa il lombrico per il terreno?", "Er lockert ihn und macht ihn fruchtbar", ["Er macht ihn hart", "Er frisst die Wurzeln weg", "Er trocknet ihn aus"], 1],
    ["Womit bestäubt die Biene Blüten?", "Con che cosa l'ape impollina i fiori?", "Mit Pollen, der an ihrem Körper hängt", ["Mit Wassertropfen", "Mit Erde", "Mit Wachs allein"], 1],
    ["Wer ist in der Kette «Gras → Heuschrecke → Frosch» der Pflanzenfresser?", "Nella catena «erba → cavalletta → rana», chi è l'erbivoro?", "Die Heuschrecke", ["Der Frosch", "Das Gras", "Niemand"], 2],
    ["Wer zersetzt abgestorbene Pflanzen?", "Chi decompone le piante morte?", "Pilze und Bakterien", ["Vögel und Hasen", "Bienen und Hummeln", "Nur die Sonne"], 3],
  ]),
];
