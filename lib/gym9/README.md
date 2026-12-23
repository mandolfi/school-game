# Matematica Gymnasium, classi 9–13 (G9, LehrplanPLUS Bayern)

Esercizi generati dal programma (parametrici): ogni esercizio nasce da `(tipo, livello, seed)`, la risposta è calcolata
e il server la rigenera per valutarla (stesso contratto di `lib/math5` e `lib/grade1`). 3 livelli (1 base, 2 standard,
3 sfida), testi in tedesco e italiano, formule in testo leggibile (², √, ·, −), risposte numeriche (virgola decimale,
`tolerance` dove si chiede un arrotondamento) o a scelta multipla.

| Classe | File | Temi |
|---|---|---|
| 9 | `grade9.ts` | Quadratwurzeln, quadratische Gleichungen/Diskriminante/Scheitelpunkt, Pythagoras, Strahlensatz, Ähnlichkeit, Trigonometrie, Vierfeldertafel, Potenzen |
| 10 | `grade10.ts` | exponentielles Wachstum, Logarithmus, Bogenmaß, Sinus/Kosinus, ganzrationale Funktionen, Körper, Baumdiagramm |
| 11 | `grade11.ts` | Grenzwerte, Ableitung, Tangente, Extrema, Wendepunkte, Asymptoten, Symmetrie, Transformationen, bedingte Wahrscheinlichkeit, Newton |
| 12 | `grade12.ts` | Integralrechnung, Flächen, Mittelwert, Rotationsvolumen, Bestandsänderung, Normalverteilung, Signifikanztest |
| 13 | `grade13.ts` | Vektoren, Geraden, Ebenen, Kugeln, uneigentliche Integrale, stetige Zufallsvariablen |

## Da verificare (LehrplanPLUS 11–13 in aggiornamento)

- Le pagine ufficiali per le classi 11, 12 e 13 sono in transizione G8→G9: la ripartizione degli argomenti tra 12ª e 13ª
  è una **scelta nostra** (12ª: Analysis + Stochastik; 13ª: analytische Geometrie, uneigentliche Integrale, stetige Zufallsvariablen).
- Funzione esponenziale (e^x) e funzioni trigonometriche derivate/integrate non sono coperte: da aggiungere quando il piano è chiaro.
- Livello «erhöhtes Anforderungsniveau» (13ª): solo accennato (integrali impropri, densità).
- Gli esercizi con rappresentazione grafica (grafici, figure) non ci sono ancora: la UI mostra solo testo.

## Test

`tests/gym9.test.ts` verifica ogni risposta in modo indipendente dal generatore: il testo del prompt viene riletto come formula
(`toFn`) e ricalcolato con derivate/integrali numerici, ricerca di zeri/estremi, classificazione di rette e piani.
