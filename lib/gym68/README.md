Matematica Gymnasium classi 6, 7, 8 (LehrplanPLUS Bayern, G9): generatori puri e
deterministici da seed, stesso contratto di `lib/math5` (la classe 5). Un file per classe
(`grade6.ts`, `grade7.ts`, `grade8.ts`), tipi con prefisso `g6_`/`g7_`/`g8_`, 3 livelli
(1 base, 2 standard, 3 sfida), testi DE/IT/EN, numeri in formato tedesco.
Il registro è `index.ts` (`gym68DefsForGrade`); `pickExercise` e `submitAttempt` scelgono
i contenuti dalla classe del bambino. Test: `tests/gym68.test.ts` (ricalcolo indipendente).
