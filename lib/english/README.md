English (prima lingua straniera) Gymnasium classi 5–8, LehrplanPLUS Bayern G9.

- Un file per area: `vocab.ts` (+ `vocab-data.ts`), `grammar.ts` (+ `verbs.ts`), `listening.ts`, `reading.ts`; registro in `index.ts` (`englishDefs(grade)`).
- Tipi con prefisso `eng5_` … `eng8_`, 3 livelli, consegne DE/IT/EN, contenuto in inglese. Tutte le risposte sono **scelte multiple** su liste curate (nessuna traduzione libera).
- 🔊: `ttsEn` (voce inglese del browser). Negli esercizi di grammatica il testo svelerebbe la risposta, quindi `ttsAfterAnswer` mostra 🔊 solo dopo aver risposto. L'ascolto si salta se il browser non ha la sintesi vocale.
- Il server (`submitAttempt`) accetta un tipo `engN_` solo dal bambino di classe N.
- Dati da controllare a campione (scritti a mano): traduzioni in `vocab-data.ts`, tabella verbi in `verbs.ts`, testi in `reading.ts`, frasi curate in `grammar.ts` (fine file).
- Programma 6–8: gli argomenti seguono l'indicazione di progetto (will-future in 6, present perfect/if-clauses/gerundio in 7, passivo/if type 2 in 8) e **vanno confrontati con LehrplanPLUS** (pagine 6–8 non lette).
- Test: `tests/english.test.ts` (ricalcolo indipendente delle forme verbali).
