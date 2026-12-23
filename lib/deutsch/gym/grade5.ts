// Deutsch Gymnasium 5 (LehrplanPLUS Bayern, G9): Wortarten, Rechtschreibung, Satzglieder, Zeiten, Wortschatz, Lesen.
import type { ExerciseDef, ExerciseLevel } from "./util.ts";
import { bankDef, labelDef, textDef, tr, type LabelItem } from "./util.ts";
import { WORTART, WORTART_POOL } from "./grammatik.ts";
import { ABLEITEN, DAS_DASS, DEHNUNG, DOPPEL, S_LAUTE } from "./rechtschreibung.ts";
import { TEXTE5 } from "./texte.ts";
import {
  BLOCK, CAPS, aussenseiterDef, capsDef, duFormDef, gegenteilDef, genusDef, kommaDef, kompositaArtikelDef, kompositaGrundDef,
  oberbegriffDef, pluralDef, redeDef, satzgliedDef, steigerungDef, tenseIdDef, verbFormDef,
} from "./gen.ts";

const spellHint = (de: string, it: string, en: string) => tr(de, it, en);
const spell = (type: string, name: ReturnType<typeof tr>, ins: ReturnType<typeof tr>, hint: ReturnType<typeof tr>, items: Parameters<typeof bankDef>[5]) =>
  bankDef(type, BLOCK.spell, name, ins, hint, items);
const WHICH_RIGHT = tr("Wie schreibt man das Wort richtig?", "Come si scrive correttamente la parola?", "How is the word spelled correctly?");

const wortartItems: LabelItem[] = WORTART.map((w) => ({ lvl: w.lvl, stem: w.s, label: w.w }));

export const GRADE5_DEFS: ExerciseDef<ExerciseLevel>[] = [
  labelDef("de5_wortart", BLOCK.gram, tr("Wortarten", "Parti del discorso", "Word classes"),
    tr("Welche Wortart hat das markierte Wort?", "Di che parte del discorso è la parola evidenziata?", "Which word class is the marked word?"),
    tr("Nomen: Dinge, Lebewesen (mit Artikel). Verb: sagt, was jemand tut. Adjektiv: sagt, wie etwas ist.", "Nomen: cose, esseri viventi (con articolo). Verb: dice cosa si fa. Adjektiv: dice com'è qualcosa.", "Nomen: things, living beings (with an article). Verb: says what someone does. Adjektiv: says what something is like."),
    wortartItems, WORTART_POOL),
  capsDef("de5_gross_klein", CAPS),
  spell("de5_doppelkonsonant", tr("Doppelte Mitlaute", "Consonanti doppie", "Double consonants"), WHICH_RIGHT,
    spellHint("Nach einem kurzen Vokal steht meist ein doppelter Konsonant: Sonne, Mutter.", "Dopo una vocale breve di solito c'è una consonante doppia: Sonne, Mutter.", "After a short vowel there is usually a double consonant: Sonne, Mutter."), DOPPEL),
  spell("de5_dehnung", tr("Lange Vokale (ie, h, aa/ee/oo)", "Vocali lunghe (ie, h, aa/ee/oo)", "Long vowels (ie, h, aa/ee/oo)"), WHICH_RIGHT,
    spellHint("Lange Vokale schreibt man oft mit ie, mit Dehnungs-h oder doppelt: Liebe, Zahn, Boot.", "Le vocali lunghe si scrivono spesso con ie, h muta o raddoppiate: Liebe, Zahn, Boot.", "Long vowels are often written with ie, a silent h or doubled: Liebe, Zahn, Boot."), DEHNUNG),
  spell("de5_s_laute", tr("s, ss oder ß", "s, ss o ß", "s, ss or ß"), WHICH_RIGHT,
    spellHint("Nach kurzem Vokal ss (Fluss), nach langem Vokal oder Doppellaut ß (Fuß, heißen), sonst s (Hase).", "Dopo vocale breve ss (Fluss), dopo vocale lunga o dittongo ß (Fuß, heißen), altrimenti s (Hase).", "ss after a short vowel (Fluss), ß after a long vowel or diphthong (Fuß, heißen), otherwise s (Hase)."), S_LAUTE),
  spell("de5_ableiten", tr("Ableiten: ä oder e, äu oder eu", "Derivare: ä o e, äu o eu", "Deriving: ä or e, äu or eu"), WHICH_RIGHT,
    spellHint("Suche ein verwandtes Wort mit a oder au: Hände – Hand, Bäume – Baum.", "Cerca una parola imparentata con a o au: Hände – Hand, Bäume – Baum.", "Find a related word with a or au: Hände – Hand, Bäume – Baum."), ABLEITEN),
  spell("de5_das_dass", tr("das oder dass", "das o dass", "das or dass"), tr("Welches Wort gehört in die Lücke?", "Quale parola va nello spazio?", "Which word fits the gap?"),
    spellHint("Ersatzprobe: Kannst du «dieses», «welches» oder «jenes» einsetzen? Dann «das». Sonst «dass».", "Prova di sostituzione: puoi mettere «dieses», «welches» o «jenes»? Allora «das». Altrimenti «dass».", "Substitution test: can you put «dieses», «welches» or «jenes»? Then «das». Otherwise «dass»."), DAS_DASS),
  satzgliedDef("de5_satzglieder"),
  tenseIdDef("de5_zeitform"),
  verbFormDef("de5_praeteritum", "prat"),
  verbFormDef("de5_perfekt", "perfekt"),
  duFormDef("de5_du_form"),
  pluralDef("de5_plural"),
  genusDef("de5_artikel"),
  steigerungDef("de5_steigerung"),
  kompositaArtikelDef("de5_komposita_artikel"),
  kompositaGrundDef("de5_komposita_grundwort"),
  aussenseiterDef("de5_aussenseiter"),
  oberbegriffDef("de5_oberbegriff"),
  gegenteilDef("de5_gegenteil"),
  kommaDef("de5_komma"),
  redeDef("de5_woertliche_rede"),
  textDef("de5_textverstaendnis", BLOCK.read, tr("Texte verstehen", "Capire i testi", "Understanding texts"), TEXTE5),
];
