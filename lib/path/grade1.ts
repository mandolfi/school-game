// Percorso della 1ª elementare. L'ordine è una NOSTRA proposta sulla base del LehrplanPLUS 1/2
// (che non fissa l'ordine durante l'anno): il genitore segna «in classe siamo qui».
import { chapters, step } from "./build.ts";
import type { SubjectPath } from "./types.ts";

export const PATH1: SubjectPath = {
  math: chapters("math", "1m", [
    ["Zahlen bis 10|Numeri fino a 10", [
      step("count", "Zählen|Contare", "g1_count g1_act_count", "Gufo sammelt Äpfel. Hilf beim Zählen!|Gufo raccoglie mele. Aiutalo a contare!", "Jedes Ding nur einmal zählen.|Conta ogni cosa una volta sola.", "Die letzte Zahl sagt, wie viele es sind.|L'ultimo numero dice quante sono."),
      step("write", "Menge und Zahl|Quantità e numero", "g1_act_match g1_act_memory g1_act_trace", "Zu jeder Zahl gehört eine Menge.|Ogni numero ha la sua quantità.", "3 heißt: drei Dinge.|3 vuol dire: tre cose."),
      step("neighbor", "Nachbarzahlen|Numeri vicini", "g1_neighbor g1_act_line", "Gufo hüpft auf dem Zahlenstrahl.|Gufo salta sulla retta dei numeri.", "Danach: einer mehr.|Dopo: uno in più.", "Davor: einer weniger.|Prima: uno in meno."),
      step("compare", "Größer und kleiner|Più grande e più piccolo", "g1_bigger g1_compare g1_act_order", "Wer hat mehr Nüsse?|Chi ha più noci?", "Das Maul ❮ ❯ frisst die größere Zahl.|La bocca ❮ ❯ mangia il numero più grande."),
    ]],
    ["Formen und Orte|Forme e posizioni", [
      step("shape", "Formen|Forme", "g1_shape", "Überall sind Formen versteckt.|Le forme sono nascoste dappertutto.", "Dreieck: 3 Ecken. Quadrat: 4 Ecken.|Triangolo: 3 angoli. Quadrato: 4 angoli.", "Der Kreis hat keine Ecken.|Il cerchio non ha angoli."),
      step("position", "Links und rechts|Destra e sinistra", "g1_position", "Wo sitzt das Tier?|Dove sta l'animale?", "Links ist die Seite vom Herz.|La sinistra è il lato del cuore."),
    ]],
    ["Plus und Minus bis 10|Più e meno fino a 10", [
      step("add", "Plus|Più", "g1_add g1_double", "Gufo bekommt Kekse dazu.|A Gufo arrivano altri biscotti.", "Plus: es werden mehr.|Più: diventano di più.", "Zähle von der großen Zahl weiter.|Continua a contare dal numero più grande."),
      step("sub", "Minus|Meno", "g1_sub", "Einige Kekse sind weg!|Qualche biscotto è sparito!", "Minus: es werden weniger.|Meno: diventano di meno.", "Zähle rückwärts.|Conta all'indietro."),
      step("missing", "Ergänzen|Completare", "g1_missing g1_pattern", "Wie viele fehlen noch?|Quanti ne mancano?", "Zähle von der ersten Zahl bis zum Ziel.|Conta dal primo numero fino al traguardo."),
    ]],
    ["Uhr und Geld|Orologio e soldi", [
      step("clock", "Die Uhr|L'orologio", "g1_clock g1_act_clock", "Wann klingelt die Schule?|Quando suona la campanella?", "Kurzer Zeiger: Stunde.|Lancetta corta: le ore.", "Langer Zeiger unten: halb.|Lancetta lunga in basso: e mezza."),
      step("money", "Geld|Soldi", "g1_money g1_act_coins", "Gufo geht einkaufen.|Gufo va a fare la spesa.", "Zähle die Euro zusammen.|Somma gli euro.", "Erst die großen Münzen.|Prima le monete grandi."),
    ]],
  ]),
  deutsch: chapters("deutsch", "1d", [
    ["Laute hören|Ascoltare i suoni", [
      step("silben", "Silben|Sillabe", "de1_silben", "Klatsch mit Gufo!|Batti le mani con Gufo!", "Jeder Klatscher ist eine Silbe.|Ogni battito è una sillaba."),
      step("reim", "Reime|Rime", "de1_reim", "Gufo sucht Wörter, die gleich klingen.|Gufo cerca parole che suonano uguali.", "Reime klingen am Ende gleich: Maus – Haus.|Le rime finiscono uguali: Maus – Haus."),
      step("tier", "Tierlaute|Versi degli animali", "de1_tierlaut", "Wer ruft da?|Chi chiama?", "Jedes Tier hat seinen Laut.|Ogni animale ha il suo verso."),
    ]],
    ["Buchstaben|Lettere", [
      step("anlaut", "Anfangsbuchstaben|Lettere iniziali", "de1_anlaut de1_laut_bild de1_act_trace", "Womit fängt das Wort an?|Come comincia la parola?", "Sprich langsam und hör den ersten Laut.|Parla piano e ascolta il primo suono."),
      step("gross", "Groß und klein|Maiuscole e minuscole", "de1_gross_klein", "Jeder Buchstabe hat zwei Gesichter.|Ogni lettera ha due facce.", "A und a sind derselbe Buchstabe.|A e a sono la stessa lettera."),
    ]],
    ["Erste Wörter|Prime parole", [
      step("bauen", "Wörter bauen|Costruire parole", "de1_act_order", "Bau das Wort Buchstabe für Buchstabe.|Costruisci la parola lettera per lettera.", "Sprich das Wort und hör auf die Reihenfolge.|Di' la parola e ascolta l'ordine."),
      step("lesen", "Wort und Bild|Parola e immagine", "de1_wort_bild de1_act_match de1_act_memory", "Jetzt liest du selbst!|Adesso leggi tu!", "Lies Buchstabe für Buchstabe.|Leggi lettera per lettera."),
    ]],
  ]),
  hsu: chapters("hsu", "1h", [
    ["Ich und die anderen|Io e gli altri", [
      step("body", "Mein Körper|Il mio corpo", "hsu1_body hsu1_senses", "Was kann dein Körper?|Cosa sa fare il tuo corpo?", "Fünf Sinne: sehen, hören, riechen, schmecken, fühlen.|Cinque sensi: vista, udito, olfatto, gusto, tatto."),
      step("feel", "Gefühle und Zusammenleben|Emozioni e vivere insieme", "hsu1_feeling hsu1_together", "Wie geht es den anderen?|Come stanno gli altri?", "Wir helfen und hören zu.|Ci aiutiamo e ascoltiamo."),
      step("health", "Gesund bleiben|Restare sani", "hsu1_food hsu1_hygiene hsu1_act_match", "Gufo will fit bleiben.|Gufo vuole restare in forma.", "Obst und Gemüse sind gesund.|Frutta e verdura fanno bene.", "Vor dem Essen Hände waschen.|Lavati le mani prima di mangiare."),
    ]],
    ["Sicher unterwegs|Sicuri per strada", [
      step("traffic", "Verkehr|Traffico", "hsu1_traffic hsu1_vehicle", "Sicher zur Schule!|A scuola in sicurezza!", "Rot: stehen. Grün: schauen und gehen.|Rosso: fermo. Verde: guarda e vai."),
    ]],
    ["Zeit und Wetter|Tempo e meteo", [
      step("day", "Tag und Woche|Giorno e settimana", "hsu1_dayparts hsu1_weekday hsu1_act_order", "Was kommt nach Montag?|Cosa viene dopo lunedì?", "Die Woche hat 7 Tage.|La settimana ha 7 giorni."),
      step("season", "Jahreszeiten und Wetter|Stagioni e meteo", "hsu1_season hsu1_season_order hsu1_weather", "Die Natur ändert sich.|La natura cambia.", "Frühling, Sommer, Herbst, Winter.|Primavera, estate, autunno, inverno."),
    ]],
    ["Tiere|Animali", [
      step("animals", "Tiere kennen|Conoscere gli animali", "hsu1_animal hsu1_animal_find", "Komm mit in den Wald!|Vieni nel bosco!", "Schau auf Form und Farbe.|Guarda forma e colore."),
      step("home", "Wo Tiere leben|Dove vivono", "hsu1_habitat hsu1_odd", "Jedes Tier hat ein Zuhause.|Ogni animale ha una casa.", "Wasser, Wald, Bauernhof, Afrika.|Acqua, bosco, fattoria, Africa."),
    ]],
  ]),
};
