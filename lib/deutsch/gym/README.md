# Deutsch Gymnasium 5–8 (LehrplanPLUS Bayern, G9)

Esercizi della materia «Deutsch» per le classi 5–8, stessa architettura della matematica:
ogni esercizio è generato da `(tipo, livello, seed)`, il server lo rigenera e lo valuta
(`lib/study.ts`) e accetta solo i tipi della classe del bambino (`de5_…` … `de8_…`).
Registro: `index.ts` (`gymDeutschDefs`), collegato in `../index.ts` e in `lib/subjects/index.ts`.

- **Tutte le risposte sono scelte multiple** con una sola risposta giusta, prese da liste/testi scritti a mano
  (`rechtschreibung.ts`, `grammatik.ts`, `grammatik2.ts`, `texte.ts`) o da regole formali verificate
  (virgole, maiuscole, tempi verbali, rime, Konjunktiv). Niente domande aperte o interpretative.
- `util.ts`: motore comune (`bankDef` banche con testo, `labelDef` classificazioni, `textDef` comprensione).
  Le righe dei dati sono `livello|[testo=>]giusta|sbagliata|…` (banche) o `livello|frase|etichetta` (classificazioni).
- `gen.ts`: generatori (tempi, plurali, Steigerung, virgole, Satzglieder, Passiv, Konjunktiv, rime …).
- Livelli: 1 base, 2 standard, 3 sfida. Consegne DE/IT/EN, il materiale linguistico resta tedesco.
- Classe 5: Wortarten, Rechtschreibung (Doppelkonsonant, Dehnung, s/ss/ß, Ableiten, das/dass), Satzglieder, Zeitformen,
  Plural/Artikel/Steigerung, Wortschatz, Komma, wörtliche Rede, Texte.
- Classe 6: Satzreihe/-gefüge, Nebensätze, Relativpronomen, Fälle, Präpositionen, Passiv, Wortbildung, Dialekt (bairisch).
- Classe 7: Konjunktiv I/II, indirekte Rede, Irrealis, Plusquamperfekt, Adverbiale, Attribute, Partizip, Textsorten.
- Classe 8: Stilmittel, Reimschema, Ersatzformen der indirekten Rede, Zustandspassiv, Tempus/Modus, Zeitungstexte.

Test: `tests/deutsch-gym.test.ts` (struttura, coerenza dei dati, ricalcolo indipendente, server).
Per aggiungere una parola o una frase basta una riga nella lista giusta e `npm test`.

## Da controllare a campione (contenuto, non codice)
- Ortografia: parole «sbagliate» plausibili ma mai valide (es. «Schiffahrt» per «Schifffahrt», «Fus» per «Fuß»).
- Stilmittel classe 8: Personifikation/Metapher si sovrappongono un poco; gli esempi sono scelti per essere chiari.
- Indirekte Rede: la risposta giusta è sempre Konjunktiv I (o la forma sostitutiva se identica all'Indikativ), come a scuola.
- Dialekt (classe 6) e Umgangssprache (7–8): significati verificati, ma l'uso varia da regione a regione.
- Testi di lettura: originali, brevi; le risposte sbagliate contraddicono il testo.
- I programmi di 7–8 (LehrplanPLUS) sono stati letti solo in sintesi (vedi `docs/CURRICULUM-ALTRE-MATERIE.md`): da confrontare con la pagina ufficiale.
