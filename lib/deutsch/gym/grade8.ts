// Deutsch Gymnasium 8 (LehrplanPLUS Bayern, G9): Stilmittel, Reim, Zeitungstexte, indirekte Rede, Passiv, Tempus und Modus.
import type { ExerciseDef, ExerciseLevel } from "./util.ts";
import { bankDef, labelDef, remap, textDef, tr } from "./util.ts";
import {
  ADVERBIALE, ADVERBIALE_POOL, ATTRIBUT, ATTRIBUT_POOL, INDIREKT_ERSATZ, NEBENSATZART, NEBENSATZART_POOL, PRESSE, PRESSE_POOL, STILMITTEL,
  STILMITTEL_POOL, TEMPUS_MODUS, TEMPUS_MODUS_POOL, TEXTSORTE, TEXTSORTE_POOL, UMGANGSSPRACHE, ZUSTANDSPASSIV, ZUSTANDSPASSIV_POOL,
} from "./grammatik2.ts";
import { TEXTE8 } from "./texte.ts";
import { BLOCK, indirekteRedeDef, kommaDef, konjunktiv1Def, konjunktiv2Def, passivUmformenDef, reimDef, tenseIdDef } from "./gen.ts";
import { items } from "./util.ts";

const UP = { 1: 2, 2: 3, 3: 3 } as const;

/** Virgole obbligatorie: apposizioni, relative e doppie subordinate. */
const KOMMA8 = [
  { lvl: 1 as const, s: "Herr Müller, unser Nachbar, wohnt im ersten Stock." }, { lvl: 1 as const, s: "Berlin, die Hauptstadt Deutschlands, ist sehr groß." },
  { lvl: 1 as const, s: "Mein Bruder, der gern liest, besucht die Bibliothek." }, { lvl: 2 as const, s: "Ich weiß, dass du kommst, weil du es versprochen hast." },
  { lvl: 2 as const, s: "Wenn es regnet, bleibe ich zu Hause, weil ich nicht nass werden will." }, { lvl: 2 as const, s: "Das Mädchen, das neben mir sitzt, sagt, dass es müde ist." },
  { lvl: 3 as const, s: "Frau Berger, die Leiterin der Schule, hat angekündigt, dass es einen Ausflug gibt." }, { lvl: 3 as const, s: "Als der Zug einfuhr, wusste sie, dass ihr Bruder, der lange weg war, wieder da ist." },
  { lvl: 3 as const, s: "Der Film, den wir gesehen haben, war so spannend, dass wir kaum atmeten." },
];
void items;

export const GRADE8_DEFS: ExerciseDef<ExerciseLevel>[] = [
  labelDef("de8_stilmittel", BLOCK.read, tr("Stilmittel erkennen", "Riconoscere le figure retoriche", "Recognising stylistic devices"),
    tr("Welches Stilmittel steckt im Satz?", "Quale figura retorica c'è nella frase?", "Which stylistic device is in the sentence?"),
    tr("Vergleich: «wie» · Metapher: Bild ohne «wie» · Personifikation: Dinge handeln wie Menschen · Alliteration: gleicher Anlaut · Anapher: gleicher Satzanfang · Klimax: Steigerung.", "Vergleich: «wie» · Metapher: immagine senza «wie» · Personifikation: le cose agiscono come persone · Alliteration: stessa iniziale · Anapher: stesso inizio · Klimax: crescendo.", "Vergleich: «wie» · Metapher: image without «wie» · Personifikation: things act like people · Alliteration: same initial sound · Anapher: same sentence opening · Klimax: build-up."),
    STILMITTEL, STILMITTEL_POOL),
  reimDef("de8_reimschema"),
  bankDef("de8_indirekte_rede_ersatzform", BLOCK.gram, tr("Indirekte Rede: Ersatzformen", "Discorso indiretto: forme sostitutive", "Indirect speech: substitute forms"),
    tr("Wie lautet die indirekte Rede?", "Come suona il discorso indiretto?", "How does the indirect speech read?"),
    tr("Ist der Konjunktiv I gleich dem Indikativ (sie haben), nimmt man den Konjunktiv II (sie hätten).", "Se il Konjunktiv I è uguale all'indicativo (sie haben), si usa il Konjunktiv II (sie hätten).", "If Konjunktiv I looks like the indicative (sie haben), use Konjunktiv II (sie hätten)."), INDIREKT_ERSATZ),
  indirekteRedeDef("de8_indirekte_rede"),
  konjunktiv1Def("de8_konjunktiv1"),
  konjunktiv2Def("de8_konjunktiv2"),
  labelDef("de8_passiv_formen", BLOCK.gram, tr("Aktiv, Vorgangs- und Zustandspassiv", "Attivo, passivo di processo e di stato", "Active, process and state passive"),
    tr("Welche Form liegt vor?", "Quale forma è?", "Which form is it?"),
    tr("Vorgangspassiv: werden + Partizip II (Die Tür wird geschlossen). Zustandspassiv: sein + Partizip II (Die Tür ist geschlossen).", "Passivo di processo: werden + participio II. Passivo di stato: sein + participio II.", "Process passive: werden + past participle. State passive: sein + past participle."),
    ZUSTANDSPASSIV, ZUSTANDSPASSIV_POOL),
  passivUmformenDef("de8_passiv_umformen"),
  labelDef("de8_tempus_modus", BLOCK.gram, tr("Zeitform und Modus", "Tempo e modo", "Tense and mood"),
    tr("Welche Zeitform oder welcher Modus liegt vor?", "Quale tempo o modo è?", "Which tense or mood is it?"),
    tr("Konjunktiv I: sei, habe, gehe · Konjunktiv II: wäre, hätte, käme · Imperativ: Befehl.", "Konjunktiv I: sei, habe, gehe · Konjunktiv II: wäre, hätte, käme · Imperativ: ordine.", "Konjunktiv I: sei, habe, gehe · Konjunktiv II: wäre, hätte, käme · Imperativ: command."),
    TEMPUS_MODUS, TEMPUS_MODUS_POOL),
  tenseIdDef("de8_zeitform"),
  labelDef("de8_attribut", BLOCK.gram, tr("Attribute und Adverbiale", "Attributi e avverbiali", "Attributes and adverbials"),
    tr("Was ist das markierte Satzgliedteil?", "Che cos'è la parte di frase evidenziata?", "What is the marked part?"),
    tr("Ein Attribut gehört zu einem Nomen, eine adverbiale Bestimmung zum Verb.", "Un attributo appartiene a un nome, un avverbiale al verbo.", "An attribute belongs to a noun, an adverbial to the verb."),
    remap(ATTRIBUT, UP), ATTRIBUT_POOL[3]),
  labelDef("de8_adverbiale", BLOCK.gram, tr("Adverbiale Bestimmungen", "Complementi avverbiali", "Adverbials"),
    tr("Welche Art von adverbialer Bestimmung ist markiert?", "Che tipo di complemento avverbiale è evidenziato?", "Which kind of adverbial is marked?"),
    tr("Wann? temporal · Wo? lokal · Wie? modal · Warum? kausal · Trotz welchen Umstands? konzessiv.", "Wann? temporale · Wo? locale · Wie? modale · Warum? causale · Trotz welchen Umstands? concessivo.", "Wann? temporal · Wo? local · Wie? modal · Warum? causal · Trotz welchen Umstands? concessive."),
    remap(ADVERBIALE, UP), ADVERBIALE_POOL[3]),
  labelDef("de8_nebensatzart", BLOCK.gram, tr("Arten von Nebensätzen", "Tipi di subordinate", "Types of subordinate clauses"),
    tr("Was für ein Nebensatz folgt auf das markierte Wort?", "Che tipo di subordinata introduce la parola evidenziata?", "What kind of subordinate clause does the marked word introduce?"),
    tr("weil = Grund · wenn = Bedingung · als = Zeit · obwohl = Einräumung · damit = Zweck · sodass = Folge", "weil = causa · wenn = condizione · als = tempo · obwohl = concessione · damit = scopo · sodass = conseguenza", "weil = reason · wenn = condition · als = time · obwohl = concession · damit = purpose · sodass = result"),
    remap(NEBENSATZART, UP), NEBENSATZART_POOL[3]),
  labelDef("de8_zeitungstexte", BLOCK.read, tr("Zeitungstexte unterscheiden", "Distinguere i testi giornalistici", "Telling newspaper texts apart"),
    tr("Welche Textsorte wird beschrieben?", "Quale tipo di testo è descritto?", "Which text type is described?"),
    tr("Meldung: kurz · Bericht: sachlich und ausführlich · Kommentar: Meinung · Interview: Fragen und Antworten · Reportage: lebendig, erlebt.", "Meldung: breve · Bericht: oggettivo e dettagliato · Kommentar: opinione · Interview: domande e risposte · Reportage: vivace, vissuta.", "Meldung: short · Bericht: factual and detailed · Kommentar: opinion · Interview: questions and answers · Reportage: lively, first-hand."),
    PRESSE, PRESSE_POOL),
  labelDef("de8_textsorte", BLOCK.read, tr("Textsorten erkennen", "Riconoscere i tipi di testo", "Recognising text types"),
    tr("Welche Textsorte ist das?", "Che tipo di testo è?", "What text type is this?"),
    tr("Fabel: Tiere mit Lehre · Märchen: «Es war einmal» · Sage: an einen Ort gebunden · Zeitungsbericht: sachlich · Anleitung: Schritte · Gedicht: Verse.", "Fabel: animali con morale · Märchen: «Es war einmal» · Sage: legata a un luogo · Zeitungsbericht: oggettivo · Anleitung: passi · Gedicht: versi.", "Fabel: animals with a moral · Märchen: «Es war einmal» · Sage: tied to a place · Zeitungsbericht: factual · Anleitung: steps · Gedicht: verse."),
    remap(TEXTSORTE, UP), TEXTSORTE_POOL[3]),
  bankDef("de8_umgangssprache", BLOCK.word, tr("Umgangssprache und Standardsprache", "Lingua colloquiale e standard", "Colloquial and standard language"),
    tr("Welches Wort der Standardsprache bedeutet dasselbe?", "Quale parola della lingua standard significa lo stesso?", "Which standard word means the same?"),
    tr("Umgangssprache findet man im Gespräch, aber nicht in Aufsätzen.", "La lingua colloquiale si usa parlando, non nei temi.", "Colloquial language is used in conversation, not in essays."), remap(UMGANGSSPRACHE, UP)),
  kommaDef("de8_komma", KOMMA8),
  textDef("de8_textverstaendnis", BLOCK.read, tr("Texte verstehen", "Capire i testi", "Understanding texts"), TEXTE8),
];
