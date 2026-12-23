// Deutsch Gymnasium 7 (LehrplanPLUS Bayern, G9): Konjunktiv, indirekte Rede, Satzgliedteile, Wortbedeutung, Textsorten.
import type { ExerciseDef, ExerciseLevel } from "./util.ts";
import { bankDef, labelDef, remap, textDef, tr } from "./util.ts";
import { KOMMA } from "./grammatik.ts";
import {
  ADVERBIALE, ADVERBIALE_POOL, ATTRIBUT, ATTRIBUT_POOL, IRREALIS, KASUS, KASUS_POOL, NEBENSATZART, NEBENSATZART_POOL, PARTIZIP, PLUSQUAM,
  SATZBAU, SATZBAU_POOL, TEXTSORTE, TEXTSORTE_POOL, UMGANGSSPRACHE,
} from "./grammatik2.ts";
import { FREMDWORT, ZEITANGABEN, ZUSAMMEN_GETRENNT } from "./rechtschreibung.ts";
import { TEXTE7 } from "./texte.ts";
import {
  BLOCK, indirekteRedeDef, kommaDef, konjunktiv1Def, konjunktiv2Def, passivUmformenDef, tenseIdDef,
} from "./gen.ts";

const UP = { 1: 2, 2: 3, 3: 3 } as const;
const fill = tr("Welches Wort gehört in die Lücke?", "Quale parola va nello spazio?", "Which word fits the gap?");
const right = tr("Wie schreibt man richtig?", "Come si scrive correttamente?", "Which spelling is correct?");

export const GRADE7_DEFS: ExerciseDef<ExerciseLevel>[] = [
  konjunktiv1Def("de7_konjunktiv1"),
  konjunktiv2Def("de7_konjunktiv2"),
  indirekteRedeDef("de7_indirekte_rede"),
  bankDef("de7_irrealis", BLOCK.gram, tr("Wenn … würde/wäre/hätte", "Periodo ipotetico irreale", "Unreal conditions"), fill,
    tr("Wünsche und Unmögliches drückt man mit dem Konjunktiv II aus: wäre, hätte, käme, würde.", "I desideri e le cose impossibili si esprimono col Konjunktiv II: wäre, hätte, käme, würde.", "Wishes and impossible things use Konjunktiv II: wäre, hätte, käme, würde."), IRREALIS),
  bankDef("de7_plusquamperfekt", BLOCK.gram, tr("Vorzeitigkeit: Plusquamperfekt", "Anteriorità: Plusquamperfekt", "Earlier events: past perfect"), fill,
    tr("Was zuerst geschah, steht im Plusquamperfekt: hatte/war + Partizip II.", "Ciò che è accaduto prima sta al Plusquamperfekt: hatte/war + participio II.", "What happened first uses the Plusquamperfekt: hatte/war + past participle."), PLUSQUAM),
  tenseIdDef("de7_zeitform"),
  passivUmformenDef("de7_passiv"),
  labelDef("de7_adverbiale", BLOCK.gram, tr("Adverbiale Bestimmungen", "Complementi avverbiali", "Adverbials"),
    tr("Welche Art von adverbialer Bestimmung ist markiert?", "Che tipo di complemento avverbiale è evidenziato?", "Which kind of adverbial is marked?"),
    tr("Wann? temporal · Wo? lokal · Wie? modal · Warum? kausal · Trotz welchen Umstands? konzessiv.", "Wann? temporale · Wo? locale · Wie? modale · Warum? causale · Trotz welchen Umstands? concessivo.", "Wann? temporal · Wo? local · Wie? modal · Warum? causal · Trotz welchen Umstands? concessive."),
    ADVERBIALE, ADVERBIALE_POOL),
  labelDef("de7_attribut", BLOCK.gram, tr("Attribute", "Attributi", "Attributes"),
    tr("Was ist das markierte Satzgliedteil?", "Che cos'è la parte di frase evidenziata?", "What is the marked part?"),
    tr("Ein Attribut gehört zu einem Nomen und lässt sich mit ihm verschieben; eine adverbiale Bestimmung gehört zum Verb.", "Un attributo appartiene a un nome e si sposta con lui; il complemento avverbiale appartiene al verbo.", "An attribute belongs to a noun and moves with it; an adverbial belongs to the verb."),
    ATTRIBUT, ATTRIBUT_POOL),
  labelDef("de7_nebensatzart", BLOCK.gram, tr("Arten von Nebensätzen", "Tipi di subordinate", "Types of subordinate clauses"),
    tr("Was für ein Nebensatz folgt auf das markierte Wort?", "Che tipo di subordinata introduce la parola evidenziata?", "What kind of subordinate clause does the marked word introduce?"),
    tr("weil = Grund · wenn = Bedingung · als = Zeit · obwohl = Einräumung · damit = Zweck · sodass = Folge", "weil = causa · wenn = condizione · als = tempo · obwohl = concessione · damit = scopo · sodass = conseguenza", "weil = reason · wenn = condition · als = time · obwohl = concession · damit = purpose · sodass = result"),
    NEBENSATZART, NEBENSATZART_POOL[3]),
  labelDef("de7_satzbau", BLOCK.gram, tr("Satzreihe und Satzgefüge", "Serie e periodo", "Compound and complex sentences"),
    tr("Was für ein Satz ist das?", "Che tipo di frase è?", "What kind of sentence is this?"),
    tr("Satzreihe: Hauptsätze nebeneinander. Satzgefüge: Hauptsatz + Nebensatz.", "Satzreihe: principali affiancate. Satzgefüge: principale + subordinata.", "Satzreihe: main clauses side by side. Satzgefüge: main + subordinate clause."), SATZBAU, SATZBAU_POOL),
  labelDef("de7_kasus", BLOCK.gram, tr("Fälle bestimmen", "Riconoscere i casi", "Identifying cases"),
    tr("In welchem Fall steht das markierte Satzglied?", "In che caso è il complemento evidenziato?", "Which case is the marked part in?"),
    tr("Wer/Was? Nominativ · Wessen? Genitiv · Wem? Dativ · Wen/Was? Akkusativ.", "Wer/Was? Nominativ · Wessen? Genitiv · Wem? Dativ · Wen/Was? Akkusativ.", "Wer/Was? Nominative · Wessen? Genitive · Wem? Dative · Wen/Was? Accusative."), remap(KASUS, UP), KASUS_POOL),
  bankDef("de7_partizip", BLOCK.gram, tr("Partizip I und II", "Participio I e II", "Participles I and II"), fill,
    tr("Partizip I: -end (lachend) = etwas geschieht gerade. Partizip II: ge-…-t/-en (gebacken) = etwas ist geschehen.", "Partizip I: -end (lachend) = succede ora. Partizip II: ge-…-t/-en (gebacken) = è già successo.", "Partizip I: -end (lachend) = happening now. Partizip II: ge-…-t/-en (gebacken) = already happened."), PARTIZIP),
  bankDef("de7_getrennt_zusammen", BLOCK.spell, tr("Getrennt oder zusammen", "Scritto separato o unito", "One word or two"), right,
    tr("Verbindungen mit einem Nomen schreibt man meist getrennt (Auto fahren), feste Verbindungen mit Vorsilbe zusammen (teilnehmen).", "Le combinazioni con un nome si scrivono di solito separate (Auto fahren), quelle con prefisso unite (teilnehmen).", "Combinations with a noun are usually written separately (Auto fahren), fixed ones with a prefix together (teilnehmen)."), ZUSAMMEN_GETRENNT),
  bankDef("de7_zeitangaben", BLOCK.spell, tr("Zeitangaben schreiben", "Scrivere le indicazioni di tempo", "Writing time expressions"), right,
    tr("«heute Abend», «am Montag» (Nomen groß); «abends», «montags» (Adverbien klein).", "«heute Abend», «am Montag» (nomi maiuscoli); «abends», «montags» (avverbi minuscoli).", "«heute Abend», «am Montag» (nouns capitalised); «abends», «montags» (adverbs lower-case)."), ZEITANGABEN),
  bankDef("de7_fremdwoerter", BLOCK.spell, tr("Fremdwörter schreiben", "Scrivere parole straniere", "Spelling foreign words"), right,
    tr("Fremdwörter muss man sich oft merken.", "Le parole straniere spesso vanno memorizzate.", "Foreign words often have to be learned by heart."), remap(FREMDWORT, UP)),
  bankDef("de7_umgangssprache", BLOCK.word, tr("Umgangssprache und Standardsprache", "Lingua colloquiale e standard", "Colloquial and standard language"),
    tr("Welches Wort der Standardsprache bedeutet dasselbe?", "Quale parola della lingua standard significa lo stesso?", "Which standard word means the same?"),
    tr("Umgangssprache findet man im Gespräch, aber nicht in Aufsätzen.", "La lingua colloquiale si usa parlando, non nei temi.", "Colloquial language is used in conversation, not in essays."), UMGANGSSPRACHE),
  labelDef("de7_textsorte", BLOCK.read, tr("Textsorten erkennen", "Riconoscere i tipi di testo", "Recognising text types"),
    tr("Welche Textsorte ist das?", "Che tipo di testo è?", "What text type is this?"),
    tr("Fabel: Tiere mit Lehre · Märchen: «Es war einmal», Zauber · Sage: an einen Ort gebunden · Bericht: sachlich, W-Fragen · Anleitung: Schritte · Gedicht: Verse, oft Reim.", "Fabel: animali con morale · Märchen: «Es war einmal», magia · Sage: legata a un luogo · Bericht: oggettivo, W-Fragen · Anleitung: passi · Gedicht: versi, spesso rime.", "Fabel: animals with a moral · Märchen: «Es war einmal», magic · Sage: tied to a place · Bericht: factual, W-questions · Anleitung: steps · Gedicht: verse, often rhymed."),
    TEXTSORTE, TEXTSORTE_POOL),
  kommaDef("de7_komma", remap(KOMMA, UP)),
  textDef("de7_textverstaendnis", BLOCK.read, tr("Texte verstehen", "Capire i testi", "Understanding texts"), TEXTE7),
];
