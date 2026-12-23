# School Game

App gamificata per aiutare i bambini a studiare, dalle elementari al Gymnasium (Baviera). Gli **XP guadagnati studiando diventano la valuta** con cui i bambini si guadagnano tempo di gioco e premi, decisi dai genitori.

> Stato: **Fase 0 in corso**. Scaffolding Next.js, schema famiglia e sessione bambino con PIN (vedi `docs/PRD.md`).

## Visione

- **Account famiglia**: due genitori e uno o più bambini. I bambini sono profili con PIN, senza account: il loro dispositivo si collega con un codice monouso generato dal genitore sul proprio telefono e non riceve mai una sessione genitore. Il telefono del genitore resta protetto dalla biometria del dispositivo: nessun PIN genitore separato.
- **XP come valuta**: circa 1 XP = 1 minuto di studio attivo. Esempio: 15 minuti di studio sbloccano 45 minuti di gioco, poi 1 minuto di studio vale 1 minuto di gioco. Il credito scade ogni sera.
- **Dashboard genitori**: XP, tempo di studio, materie, argomenti deboli, premi da consegnare. Qui si impostano regole e obiettivi.
- **Dashboard bambini**: XP di oggi, obiettivi fissati dai genitori, livello e badge. Nessuna penalità, nessuna classifica.
- **Materie**: elementari (Deutsch, Mathe, HSU) e Gymnasium 5ª–6ª (Mathe, Deutsch, Natur und Technik, English, Geografie), con moltissimi esercizi generati.
- **Privacy dei minori** e **anti-abuso** come requisiti di prodotto: gli XP si assegnano solo lato server.

## Decisioni provvisorie

Soglie XP, gioco proporzionale sotto i 15 minuti e scadenza serale del credito sono ancora da riconfermare. Dettagli nel [PRD](docs/PRD.md).

## Roadmap

0. **Fondamenta**: schema dati, sessione bambino con PIN, assegnazione XP lato server.
1. **MVP «Famiglia + XP reali»** con la matematica di 5ª (dall'app Mathe Teacher esistente).
2. **Economia completa**: più regole, bonus, riepiloghi settimanali.
3. **Più materie** per 5ª–6ª: tedesco e inglese.
4. **Scuola primaria** 1ª–4ª, con input per i più piccoli (tracciare lettere, abbinamenti, istruzioni vocali).
5. **Gymnasium esteso** e altre materie.

## Origine

Parte dall'app [Mathe Teacher](https://github.com/mandolfi/math_teacher), che copre la matematica di 5ª Gymnasium.

## Sviluppo

```bash
npm install
cp .env.example .env.local   # DATABASE_URL, Neon Auth, SESSION_SECRET
npm run dev                  # http://localhost:3200
npm test                     # test su PGlite in memoria, nessun DB esterno
npm run typecheck
```

Per provare l'app online: [docs/SETUP.md](docs/SETUP.md).

## Lingue (DE / IT)

L'interfaccia è bilingue, **tedesco (predefinito)** e italiano. Testi in `lib/i18n/messages.ts` (ogni chiave in entrambe le lingue, verificato da `tests/i18n.test.ts`). La scelta si fa con il selettore DE | IT: è salvata sul dispositivo (cookie `sg_lang`) e, per i bambini, anche sul profilo (`mt_children.lang`). Gli esercizi di matematica leggono i testi `de`/`it` dei generatori.
