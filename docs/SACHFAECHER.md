# Sachfächer: NuT, Biologie, Geographie (Gymnasium Bayern, G9)

Esercizi a scelta multipla, vero/falso, abbinamenti e ordinamenti (tutti convertiti in domande a scelta, corrette dal server) più alcuni calcoli (scala, densità, ingrandimento, fusi orari). Contenuti in **tedesco**, domande e suggerimenti anche in **italiano**.

| Materia | Classi | Codice | Cartella |
|---|---|---|---|
| Natur und Technik (biologia + un po' di informatica) | 5, 6 | `nt5_…`, `nt6_…` | `lib/subjects/nt5.ts`, `nt6.ts` |
| Biologie | 7, 8 | `bio7_…`, `bio8_…` | `lib/subjects/bio.ts` |
| Geographie | 5, 6, 7, 8 | `geo5_…` … `geo8_…` | `lib/subjects/geo.ts` |

Architettura: come la matematica. Il registro `lib/subjects/index.ts` dà i tipi per (materia, classe); `pickExercise(level, random, grade, subject)` sceglie un esercizio; `submitAttempt` rigenera l'esercizio da (tipo, livello, seed) e accetta **solo i tipi della classe del bambino** (la materia sta nel prefisso del tipo). 3 livelli: il livello 1 ha 3 opzioni e più vero/falso, i livelli 2-3 hanno 4 opzioni e domande più difficili.

## Da verificare a campione

Il sito LehrplanPLUS non era raggiungibile da questo ambiente, quindi i temi seguono i contenuti consueti e `docs/CURRICULUM-ALTRE-MATERIE.md`. Controllare soprattutto:

- **Biologie 7 e 8**: l'assegnazione dei temi alle classi (la pagina ufficiale era «da verificare»). Bio 7 = animali invertebrati, cellula/organizzazione, ecologia/bosco, funghi e batteri; Bio 8 = alimentazione, sangue/cuore, respirazione, difesa immunitaria, nervi/ormoni, pubertà.
- **Geographie 6 e 8**: temi scelti perché stabili (capitali europee e mondiali, fiumi, Germania; clima e zone del mondo), non confermati sul programma.
- **NuT 6**: la parte di informatica (file, grafica, diritto d'autore) segue il riassunto del programma.
- Fatti con cifre: 27 Stati UE, Hauptstädte, Zugspitze, Chiemsee (lago interamente bavarese più grande), 4 Landessprachen della Svizzera.
