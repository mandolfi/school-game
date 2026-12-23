# Deutsch (Grundschule, classi 1–4)

Esercizi della materia «Deutsch». Stessa architettura della matematica: ogni esercizio è generato da
`(tipo, livello, seed)`, il server lo rigenera e valuta da solo (`lib/study.ts`) e accetta solo i tipi
della classe del bambino (`de1_…` … `de4_…`).

- `data.ts`, `texts.ts`: liste curate a mano (parole, frasi, testi). Nessuna regola inventata: ogni risposta giusta e ogni risposta sbagliata sono scritte nella lista.
- `grade1.ts`: classe 1, senza lettura (voce + emoji): lettera iniziale, immagine per lettera, sillabe, rime, parola–immagine, maiuscole/minuscole, versi degli animali.
- `kinds.ts`: fabbriche condivise per le classi 2–4 (Wortarten, Artikel, Mehrzahl, Richtig schreiben, ie/ei, Silben, Gegenteile, Oberbegriffe, Wortfamilien, Zeitformen, Verbformen, Steigern, Satzarten, Subjekt, Lesen…).
- La voce legge sempre in tedesco (`say` è lo stesso testo in DE/IT/EN); le istruzioni a schermo sono DE/IT/EN.
- Per aggiungere una parola: inserirla nella lista giusta di `data.ts` e far girare `npm test` (i test controllano per esempio che una parola non abbia due articoli e che nessuna risposta sbagliata sia una forma giusta).
