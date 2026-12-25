// Percorso della 5ª Gymnasium. Matematica: ordine dei Lernbereiche del LehrplanPLUS (lezioni da Mathe Teacher);
// per le altre materie l'ordine è una nostra proposta.
import { findLesson } from "../lessons/content.ts";
import { chapters, step, T, type Draft } from "./build.ts";
import type { SubjectPath } from "./types.ts";

/** Tappa di matematica con la lezione di Mathe Teacher. */
const mt = (lesson: string, types: string, title?: string): Draft => ({
  id: lesson, mt: lesson, types: types.split(" "), title: title ? T(title) : findLesson(lesson)!.lesson.title,
});

export const PATH5: SubjectPath = {
  math: chapters("math", "5m", [
    ["Natürliche und ganze Zahlen|Numeri naturali e interi", [
      mt("grosse-zahlen", "placeValue"),
      mt("zahlengerade", "compare m5_act_line"),
      mt("runden", "rounding"),
      mt("ganze-zahlen-betrag", "betrag order orderTap lineTap"),
    ]],
    ["Addieren und Subtrahieren|Addizione e sottrazione", [
      mt("512-schriftlich", "sachStadium"),
      mt("512-vorzeichen-konto", "addSubSign sachAddSub"),
      mt("512-gleichungen", "equationAddSub"),
      mt("512-gesetze-klammern", "bracketSign sachElevator"),
    ]],
    ["Geometrie|Geometria", [
      mt("52-koordinatensystem", "m5_act_coord sachTreasureMap"),
      mt("52-parallel-senkrecht", "m5_parallel"),
      mt("52-winkel", "matchAngles"),
      mt("52-vierecke-kreis", "m5_vierecke"),
    ]],
    ["Multiplizieren und Dividieren|Moltiplicazione e divisione", [
      mt("531-schriftlich-mal-geteilt", "sachClassParty sachCinema"),
      mt("531-teilbarkeit-primzahlen", "divisibility primeFactor"),
      mt("531-vorzeichen-potenzen", "powers"),
      mt("531-zaehlprinzip-gleichungen", "counting"),
    ]],
    ["Terme|Espressioni", [
      mt("532-punkt-vor-strich", "matchTerms m5_act_steps"),
      mt("532-klammern", "bracketSign"),
      mt("532-distributivgesetz", "m5_act_steps"),
      mt("532-ueberschlag-rueckwaerts", "backward estimateSize"),
    ]],
    ["Größen und Einheiten|Grandezze e unità", [
      mt("541-geld-laenge", "moneyCalc m5_act_table"),
      mt("541-masse-zeit", "timeConvert sachTrainTime"),
      mt("541-dreisatz", "tableDreisatz"),
      mt("541-massstab-schaetzen", "estimateSize sachTreasureMap"),
    ]],
    ["Flächen|Aree", [
      mt("542-rechteck-flaecheninhalt", "tableRect"),
      mt("542-flaecheneinheiten", "m5_act_table"),
      mt("542-zerlegen-ergaenzen", "sachTiles"),
      mt("542-quader-oberflaeche", "tableRect sachTiles"),
      step("brueche", "Ausblick: Brüche|Sguardo avanti: le frazioni", "m5_act_fraction", "Ein Stück vom Ganzen (Stoff der 6. Klasse).|Un pezzo dell'intero (programma di 6ª).", "Unten: in wie viele Teile. Oben: wie viele davon.|Sotto: in quante parti. Sopra: quante ne prendi."),
    ]],
  ]),
  deutsch: chapters("deutsch", "5d", [
    ["Wörter|Parole", [
      step("wortart", "Wortarten|Parti del discorso", "de5_wortart de5_act_match", "Jedes Wort hat einen Beruf.|Ogni parola ha un mestiere.", "Nomen: Dinge. Verb: Tun. Adjektiv: wie?|Nome: cose. Verbo: azioni. Aggettivo: com'è?"),
      step("artikel", "Artikel und Mehrzahl|Articoli e plurali", "de5_artikel de5_plural de5_komposita_artikel de5_komposita_grundwort", "der, die oder das?|der, die o das?", "Bei zusammengesetzten Nomen zählt das letzte Wort.|Nei nomi composti conta l'ultima parola."),
      step("wortschatz", "Wortschatz|Lessico", "de5_oberbegriff de5_aussenseiter de5_gegenteil de5_steigerung", "Wörter sind miteinander verwandt.|Le parole sono parenti.", "Oberbegriff: ein Wort für alle.|Iperonimo: una parola per tutte.", "schön – schöner – am schönsten|schön – schöner – am schönsten"),
    ]],
    ["Richtig schreiben|Ortografia", [
      step("gross", "Groß und klein|Maiuscole e minuscole", "de5_gross_klein", "Wann schreibt man groß?|Quando si scrive maiuscolo?", "Nomen und Satzanfänge schreibt man groß.|I nomi e l'inizio frase vanno maiuscoli."),
      step("laute", "Lange und kurze Vokale|Vocali lunghe e brevi", "de5_doppelkonsonant de5_dehnung de5_s_laute", "Hör genau hin: lang oder kurz?|Ascolta: lunga o breve?", "Kurzer Vokal: oft doppelter Mitlaut.|Vocale breve: spesso consonante doppia.", "ß nach langem Vokal, ss nach kurzem.|ß dopo vocale lunga, ss dopo breve."),
      step("ableiten", "Ableiten und das/dass|Derivare e das/dass", "de5_ableiten de5_das_dass", "Ein verwandtes Wort hilft.|Una parola parente aiuta.", "Häuser kommt von Haus: äu.|Häuser viene da Haus: äu.", "Passt «dieses/welches»? Dann das.|Se ci sta «dieses/welches», allora das."),
    ]],
    ["Verben und Zeiten|Verbi e tempi", [
      step("zeiten", "Zeitformen|I tempi", "de5_du_form de5_zeitform de5_act_table", "Wann passiert es?|Quando succede?", "Präsens: jetzt. Präteritum und Perfekt: früher.|Präsens: ora. Präteritum e Perfekt: prima."),
      step("vergangen", "Vergangenheit bilden|Formare il passato", "de5_praeteritum de5_perfekt", "Gufo erzählt von gestern.|Gufo racconta di ieri.", "Perfekt: haben/sein + Partizip.|Perfekt: haben/sein + participio."),
    ]],
    ["Satz und Text|Frase e testo", [
      step("glieder", "Satzglieder|Elementi della frase", "de5_satzglieder", "Wer tut was?|Chi fa cosa?", "Subjekt: Wer oder was? Prädikat: Was tut es?|Soggetto: chi? Predicato: cosa fa?"),
      step("zeichen", "Komma und wörtliche Rede|Virgole e discorso diretto", "de5_komma de5_woertliche_rede", "Zeichen ordnen den Satz.|La punteggiatura mette ordine.", "Komma vor weil, dass, aber.|Virgola prima di weil, dass, aber.", "Rede in „…“, davor ein Doppelpunkt.|Discorso diretto tra „…“, dopo i due punti."),
      step("lesen", "Texte verstehen|Capire un testo", "de5_textverstaendnis", "Lies wie ein Detektiv.|Leggi come un detective.", "Die Antwort steht im Text.|La risposta è nel testo."),
    ]],
  ]),
  english: chapters("english", "5e", [
    ["Words|Parole", [
      step("vocab", "Vocabulary|Vocaboli", "eng5_vocab_to_native eng5_vocab_to_english eng5_vocab_emoji eng5_act_match", "Gufo lernt Englisch.|Gufo impara l'inglese.", "Sprich jedes neue Wort laut.|Di' ad alta voce ogni parola nuova."),
      step("words2", "Spelling|Come si scrive", "eng5_spelling eng5_odd_one_out eng5_false_friends", "Achtung, falsche Freunde!|Attenti ai falsi amici!", "gift = Geschenk, nicht Gift.|gift = regalo, non veleno."),
      step("nouns", "a, an, plurals|a, an e plurali", "eng5_articles eng5_plural_nouns eng5_pronouns", "Ein Apfel oder a apple?|«an apple» o «a apple»?", "an vor a, e, i, o, u.|an davanti a vocale.", "Plural meist mit -s.|Il plurale di solito con -s."),
    ]],
    ["Present|Presente", [
      step("tobe", "to be|to be", "eng5_to_be", "I am Gufo!|I am Gufo!", "I am, you are, he/she/it is.|I am, you are, he/she/it is."),
      step("simple", "Simple Present|Simple Present", "eng5_present_simple eng5_act_table eng5_act_order", "Was machst du jeden Tag?|Cosa fai tutti i giorni?", "he, she, it – das -s muss mit.|he, she, it: ci vuole la -s."),
      step("neg", "Questions and negation|Domande e negazioni", "eng5_negation eng5_question_auxiliary", "Do you like Gufo?|Do you like Gufo?", "Frage mit do/does, Verneinung mit don't/doesn't.|Domanda con do/does, negazione con don't/doesn't."),
      step("prog", "Present Progressive|Present Progressive", "eng5_present_progressive eng5_prepositions", "Was passiert gerade?|Cosa sta succedendo?", "am/is/are + Verb-ing.|am/is/are + verbo-ing.", "at 7 o'clock, on Monday, in May.|at 7 o'clock, on Monday, in May."),
    ]],
    ["Past and modals|Passato e modali", [
      step("past", "Simple Past|Simple Past", "eng5_past_simple eng5_past_question_base", "Yesterday…|Yesterday…", "Regelmäßig: -ed. Frage: Did + Grundform.|Regolari: -ed. Domanda: Did + forma base."),
      step("modal", "can, must, may|can, must, may", "eng5_modal_form eng5_modal_meaning", "Darf ich? Kann ich?|Posso? Riesco?", "Nach can/must: Verb ohne to und ohne -s.|Dopo can/must: verbo senza to e senza -s."),
    ]],
    ["Listen and read|Ascolto e lettura", [
      step("listen", "Listening|Ascolto", "eng5_listen_sentence eng5_listen_number eng5_listen_time eng5_listen_reply", "Ohren auf!|Orecchie aperte!", "Hör zuerst auf die bekannten Wörter.|Ascolta prima le parole che conosci."),
      step("read", "Reading|Lettura", "eng5_reading", "Kurze Geschichten auf Englisch.|Piccole storie in inglese.", "Du musst nicht jedes Wort kennen.|Non serve conoscere ogni parola."),
    ]],
  ]),
  nt: chapters("nt", "5n", [
    ["Forschen und messen|Ricercare e misurare", [
      step("lab", "Im Fachraum|In laboratorio", "nt5_sicherheit nt5_forschen nt5_methode", "Forschen wie Gufo.|Fare ricerca come Gufo.", "Vermutung, Versuch, Beobachtung, Erklärung.|Ipotesi, esperimento, osservazione, spiegazione."),
      step("measure", "Messen und Einheiten|Misure e unità", "nt5_messgeraete nt5_einheiten nt5_umrechnen", "Womit misst man was?|Con che cosa si misura?", "Länge: Meter. Masse: Kilogramm. Zeit: Sekunde.|Lunghezza: metro. Massa: chilogrammo. Tempo: secondo."),
    ]],
    ["Stoffe|Le sostanze", [
      step("water", "Wasser und Teilchen|Acqua e particelle", "nt5_aggregat nt5_wasser nt5_kreislauf_wasser nt5_teilchen", "Eis, Wasser, Dampf.|Ghiaccio, acqua, vapore.", "Fest, flüssig, gasförmig: die Teilchen bewegen sich immer mehr.|Solido, liquido, gas: le particelle si muovono sempre di più."),
      step("matter", "Eigenschaften und Trennen|Proprietà e separazioni", "nt5_eigenschaften nt5_dichte nt5_gemische nt5_trennen", "Wie trennt man Sand und Salz?|Come si separano sabbia e sale?", "Dichte = Masse : Volumen.|Densità = massa : volume.", "Filtrieren, verdampfen, absetzen.|Filtrare, evaporare, decantare."),
      step("air", "Luft und Licht|Aria e luce", "nt5_luft nt5_licht", "Was ist in der Luft?|Che cosa c'è nell'aria?", "Luft: meist Stickstoff, dann Sauerstoff.|Aria: soprattutto azoto, poi ossigeno."),
    ]],
    ["Leben|La vita", [
      step("cell", "Lebewesen und Zellen|Viventi e cellule", "nt5_merkmale nt5_lebewesen nt5_zelle nt5_zelle_vergleich nt5_vergroesserung", "Alles Lebende besteht aus Zellen.|Ogni vivente è fatto di cellule.", "Pflanzenzellen haben Zellwand und Chloroplasten.|Le cellule vegetali hanno parete e cloroplasti."),
      step("body", "Der Körper|Il corpo", "nt5_sinne nt5_auge nt5_ohr nt5_skelett", "Wie siehst und hörst du?|Come vedi e senti?", "Sinnesorgane melden alles ans Gehirn.|Gli organi di senso avvisano il cervello."),
      step("organs", "Atmung und Verdauung|Respirazione e digestione", "nt5_atemweg nt5_atmung nt5_verdauung nt5_verdauungsorgane nt5_act_order nt5_act_match", "Die Reise eines Butterbrots.|Il viaggio di un panino.", "Sauerstoff geht in der Lunge ins Blut.|L'ossigeno passa nel sangue nei polmoni."),
    ]],
    ["Pflanzen und Ökosystem|Piante ed ecosistema", [
      step("plants", "Pflanzen|Le piante", "nt5_bluete nt5_pflanzen", "Was macht eine Blüte?|Cosa fa un fiore?", "Wurzel trinkt, Blatt macht Nahrung, Blüte macht Samen.|La radice beve, la foglia produce cibo, il fiore fa i semi."),
      step("eco", "Die Wiese|Il prato", "nt5_nahrungskette nt5_ernaehrung nt5_wiese", "Wer frisst wen?|Chi mangia chi?", "Die Nahrungskette beginnt bei den Pflanzen.|La catena alimentare parte dalle piante."),
    ]],
  ]),
  geo: chapters("geo", "5g", [
    ["Die Erde im All|La Terra nello spazio", [
      step("space", "Sonnensystem|Sistema solare", "geo5_planeten geo5_sonnensystem geo5_act_order", "Wo wohnen wir im All?|Dove abitiamo nell'universo?", "8 Planeten kreisen um die Sonne.|8 pianeti girano intorno al Sole."),
      step("earth", "Kontinente und Gradnetz|Continenti e reticolato", "geo5_erde geo5_kontinente geo5_gradnetz", "Einmal um die Welt!|Giro del mondo!", "Breitenkreise laufen quer, Längenkreise von Pol zu Pol.|I paralleli vanno di traverso, i meridiani da polo a polo."),
    ]],
    ["Karten|Le carte", [
      step("maps", "Karten lesen|Leggere le carte", "geo5_himmelsrichtungen geo5_karte geo5_massstab", "Finde den Schatz!|Trova il tesoro!", "Norden ist oben.|Il nord è in alto.", "Maßstab 1 : 100 000 heißt: 1 cm sind 1 km.|Scala 1 : 100 000: 1 cm è 1 km."),
    ]],
    ["Deutschland und Bayern|Germania e Baviera", [
      step("germany", "Deutschland|La Germania", "geo5_deutschland geo5_bundeslaender geo5_landschaften geo5_act_match", "16 Länder, viele Landschaften.|16 Länder, tanti paesaggi.", "Von Nord nach Süd: Küste, Tiefland, Mittelgebirge, Alpen.|Da nord a sud: costa, pianura, medie montagne, Alpi."),
      step("bavaria", "Bayern|La Baviera", "geo5_bayern geo5_regierungsbezirke geo5_fluesse", "Unser Zuhause.|Casa nostra.", "7 Regierungsbezirke. Die Donau fließt nach Osten.|7 distretti. Il Danubio scorre verso est."),
      step("use", "Raum und Natur|Territorio e natura", "geo5_landwirtschaft geo5_raeume geo5_naturraeume", "Stadt oder Land?|Città o campagna?", "Boden und Klima bestimmen, was wächst.|Suolo e clima decidono cosa cresce."),
    ]],
  ]),
};
