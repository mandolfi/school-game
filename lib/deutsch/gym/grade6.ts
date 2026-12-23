// Deutsch Gymnasium 6 (LehrplanPLUS Bayern, G9): Satzbau, Nebensätze, Passiv, Fälle, Wortbildung, Dialekt, Lesen.
import type { ExerciseDef, ExerciseLevel } from "./util.ts";
import { bankDef, labelDef, remap, textDef, tr, type LabelItem } from "./util.ts";
import { KOMMA } from "./grammatik.ts";
import {
  DIALEKT_SATZ, DIALEKT_WORT, KASUS, KASUS_POOL, NEBENSATZART, NEBENSATZART_POOL, NEBENSATZ_STELLUNG, PRAEP_KASUS, RELATIVPRONOMEN,
  SATZBAU, SATZBAU_POOL, WORTBILDUNG,
} from "./grammatik2.ts";
import { DAS_DASS, FREMDWORT } from "./rechtschreibung.ts";
import { TEXTE6 } from "./texte.ts";
import {
  BLOCK, CAPS, capsDef, kommaDef, passivErkennenDef, passivUmformenDef, redeDef, satzgliedDef, tenseIdDef, verbFormDef,
} from "./gen.ts";

const UP = { 1: 2, 2: 3, 3: 3 } as const;
const fill = tr("Welches Wort gehört in die Lücke?", "Quale parola va nello spazio?", "Which word fits the gap?");

export const GRADE6_DEFS: ExerciseDef<ExerciseLevel>[] = [
  labelDef("de6_satzbau", BLOCK.gram, tr("Einfacher Satz, Satzreihe, Satzgefüge", "Frase semplice, serie, periodo", "Simple sentence, compound, complex"),
    tr("Was für ein Satz ist das?", "Che tipo di frase è?", "What kind of sentence is this?"),
    tr("Satzreihe: Hauptsätze nebeneinander. Satzgefüge: Hauptsatz + Nebensatz (Verb am Ende).", "Satzreihe: proposizioni principali affiancate. Satzgefüge: principale + subordinata (verbo in fondo).", "Satzreihe: main clauses side by side. Satzgefüge: main clause + subordinate clause (verb at the end)."),
    SATZBAU, SATZBAU_POOL),
  bankDef("de6_nebensatz_wortstellung", BLOCK.gram, tr("Wortstellung im Nebensatz", "Ordine delle parole nella subordinata", "Word order in subordinate clauses"),
    tr("Welcher Satz ist richtig gebaut?", "Quale frase è costruita bene?", "Which sentence is built correctly?"),
    tr("Im Nebensatz steht das konjugierte Verb am Ende.", "Nella subordinata il verbo coniugato sta in fondo.", "In a subordinate clause the finite verb goes at the end."), NEBENSATZ_STELLUNG),
  labelDef("de6_nebensatzart", BLOCK.gram, tr("Arten von Nebensätzen", "Tipi di subordinate", "Types of subordinate clauses"),
    tr("Was für ein Nebensatz folgt auf das markierte Wort?", "Che tipo di subordinata introduce la parola evidenziata?", "What kind of subordinate clause does the marked word introduce?"),
    tr("weil/da = Grund · wenn/falls = Bedingung · als/während/nachdem = Zeit · obwohl = Einräumung · damit = Zweck · sodass/so … dass = Folge", "weil/da = causa · wenn/falls = condizione · als/während/nachdem = tempo · obwohl = concessione · damit = scopo · so … dass = conseguenza", "weil/da = reason · wenn/falls = condition · als/während/nachdem = time · obwohl = concession · damit = purpose · so … dass = result"),
    NEBENSATZART, NEBENSATZART_POOL),
  bankDef("de6_relativpronomen", BLOCK.gram, tr("Relativpronomen", "Pronomi relativi", "Relative pronouns"), fill,
    tr("Das Relativpronomen richtet sich in Geschlecht und Zahl nach dem Bezugswort; der Fall hängt vom Nebensatz ab.", "Il pronome relativo concorda per genere e numero con la parola a cui si riferisce; il caso dipende dalla subordinata.", "The relative pronoun agrees in gender and number with the noun it refers to; its case depends on the clause."), RELATIVPRONOMEN),
  labelDef("de6_kasus", BLOCK.gram, tr("Fälle bestimmen", "Riconoscere i casi", "Identifying cases"),
    tr("In welchem Fall steht das markierte Satzglied?", "In che caso è il complemento evidenziato?", "Which case is the marked part in?"),
    tr("Wer/Was? Nominativ · Wessen? Genitiv · Wem? Dativ · Wen/Was? Akkusativ.", "Wer/Was? Nominativ · Wessen? Genitiv · Wem? Dativ · Wen/Was? Akkusativ.", "Wer/Was? Nominative · Wessen? Genitive · Wem? Dative · Wen/Was? Accusative."),
    KASUS, KASUS_POOL),
  bankDef("de6_praeposition_kasus", BLOCK.gram, tr("Präpositionen und Fälle", "Preposizioni e casi", "Prepositions and cases"), fill,
    tr("mit, zu, aus, von + Dativ · durch, für, gegen + Akkusativ · auf, in, über (Wechsel): wohin? Akkusativ, wo? Dativ · trotz, wegen, während + Genitiv.", "mit, zu, aus, von + dativo · durch, für, gegen + accusativo · auf, in, über: wohin? accusativo, wo? dativo · trotz, wegen, während + genitivo.", "mit, zu, aus, von + dative · durch, für, gegen + accusative · auf, in, über: wohin? accusative, wo? dative · trotz, wegen, während + genitive."), PRAEP_KASUS),
  passivErkennenDef("de6_passiv_erkennen"),
  passivUmformenDef("de6_passiv_umformen"),
  bankDef("de6_wortbildung", BLOCK.word, tr("Wörter bilden", "Formare parole", "Word formation"),
    tr("Welches Wort ist richtig gebildet?", "Quale parola è formata correttamente?", "Which word is formed correctly?"),
    tr("Nachsilben: -ung (aus Verben), -heit/-keit (aus Adjektiven), -ig/-lich (aus Nomen).", "Suffissi: -ung (da verbi), -heit/-keit (da aggettivi), -ig/-lich (da nomi).", "Suffixes: -ung (from verbs), -heit/-keit (from adjectives), -ig/-lich (from nouns)."), WORTBILDUNG),
  bankDef("de6_dialekt_wort", BLOCK.word, tr("Dialekt und Standardsprache: Wörter", "Dialetto e lingua standard: parole", "Dialect and standard language: words"),
    tr("Was bedeutet das bairische Wort in der Standardsprache?", "Che cosa significa la parola bavarese in lingua standard?", "What does the Bavarian word mean in standard German?"),
    tr("Frage dich: Wie würde man es in der Tagesschau sagen?", "Chiediti: come lo direbbero al telegiornale?", "Ask yourself: how would a TV news reader say it?"), DIALEKT_WORT),
  bankDef("de6_dialekt_satz", BLOCK.word, tr("Dialekt und Standardsprache: Sätze", "Dialetto e lingua standard: frasi", "Dialect and standard language: sentences"),
    tr("Welcher Satz ist Standardsprache?", "Quale frase è in lingua standard?", "Which sentence is standard German?"),
    tr("Standardsprache schreibt man, wie man sie in Büchern findet.", "La lingua standard è quella che si trova nei libri.", "Standard German is what you find in books."), DIALEKT_SATZ),
  tenseIdDef("de6_zeitform"),
  verbFormDef("de6_praeteritum", "prat"),
  verbFormDef("de6_perfekt", "perfekt"),
  satzgliedDef("de6_satzglieder"),
  capsDef("de6_gross_klein", remap(CAPS, UP)),
  bankDef("de6_das_dass", BLOCK.spell, tr("das oder dass", "das o dass", "das or dass"), fill,
    tr("Ersatzprobe: «dieses/welches» geht → «das». Sonst «dass».", "Prova di sostituzione: «dieses/welches» va bene → «das». Altrimenti «dass».", "Substitution test: «dieses/welches» fits → «das». Otherwise «dass»."), remap(DAS_DASS, UP)),
  bankDef("de6_fremdwoerter", BLOCK.spell, tr("Fremdwörter schreiben", "Scrivere parole straniere", "Spelling foreign words"),
    tr("Wie schreibt man das Wort richtig?", "Come si scrive correttamente la parola?", "How is the word spelled correctly?"),
    tr("Fremdwörter muss man sich oft merken: Rhythmus, Physik, Theater.", "Le parole straniere spesso vanno memorizzate: Rhythmus, Physik, Theater.", "Foreign words often have to be learned by heart: Rhythmus, Physik, Theater."), FREMDWORT),
  kommaDef("de6_komma", remap(KOMMA, UP)),
  redeDef("de6_woertliche_rede"),
  textDef("de6_textverstaendnis", BLOCK.read, tr("Texte verstehen", "Capire i testi", "Understanding texts"), TEXTE6),
];
export type { LabelItem };
