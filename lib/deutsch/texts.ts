// Testi brevi per la comprensione (Lesen mit Verständnisfragen). Ogni domanda ha una sola risposta
// giusta, scritta nel testo; le risposte sbagliate sono chiaramente contraddette dal testo.
import type { Reading } from "./util.ts";

export const TEXTS2: Reading[] = [
  { text: "Tim hat einen kleinen Hund. Der Hund heißt Max. Max spielt gern mit dem Ball.", qs: [
    { q: "Wie heißt der Hund?", qIt: "Come si chiama il cane?", right: "Max", wrong: ["Tim", "Ben"] },
    { q: "Womit spielt Max gern?", qIt: "Con che cosa gioca volentieri Max?", right: "mit dem Ball", wrong: ["mit dem Seil", "mit der Katze"] },
    { q: "Wer hat einen Hund?", qIt: "Chi ha un cane?", right: "Tim", wrong: ["Max", "Papa"] },
  ] },
  { text: "Es ist Winter. Draußen liegt viel Schnee. Lea zieht Mütze und Handschuhe an.", qs: [
    { q: "Welche Jahreszeit ist es?", qIt: "Che stagione è?", right: "Winter", wrong: ["Sommer", "Herbst"] },
    { q: "Was zieht Lea an?", qIt: "Che cosa indossa Lea?", right: "Mütze und Handschuhe", wrong: ["Badeanzug und Sandalen", "Sonnenbrille und Shorts"] },
  ] },
  { text: "Mama backt einen Kuchen. Dazu braucht sie Eier, Mehl und Zucker. Der Kuchen riecht gut.", qs: [
    { q: "Was backt Mama?", qIt: "Che cosa cuoce la mamma?", right: "einen Kuchen", wrong: ["ein Brot", "Kekse"] },
    { q: "Wie riecht der Kuchen?", qIt: "Che odore ha la torta?", right: "gut", wrong: ["schlecht", "nach Fisch"] },
  ] },
  { text: "Am Morgen geht Ben zur Schule. Er nimmt seine Tasche mit. In der Tasche sind ein Heft und ein Stift.", qs: [
    { q: "Wohin geht Ben?", qIt: "Dove va Ben?", right: "zur Schule", wrong: ["zum Spielplatz", "zum Arzt"] },
    { q: "Was ist in der Tasche?", qIt: "Che cosa c'è nella cartella?", right: "ein Heft und ein Stift", wrong: ["ein Ball und ein Buch", "ein Apfel und eine Flasche"] },
  ] },
  { text: "Im Garten wächst ein großer Apfelbaum. Im Herbst sind die Äpfel reif. Oma pflückt die Äpfel.", qs: [
    { q: "Was wächst im Garten?", qIt: "Che cosa cresce in giardino?", right: "ein Apfelbaum", wrong: ["ein Kirschbaum", "ein Birnbaum"] },
    { q: "Wann sind die Äpfel reif?", qIt: "Quando le mele sono mature?", right: "im Herbst", wrong: ["im Frühling", "im Winter"] },
    { q: "Wer pflückt die Äpfel?", qIt: "Chi raccoglie le mele?", right: "Oma", wrong: ["Opa", "Mama"] },
  ] },
  { text: "Der Zug fährt um acht Uhr ab. Anna und Papa steigen ein. Sie fahren zur Oma.", qs: [
    { q: "Wann fährt der Zug ab?", qIt: "Quando parte il treno?", right: "um acht Uhr", wrong: ["um neun Uhr", "um zwei Uhr"] },
    { q: "Zu wem fahren Anna und Papa?", qIt: "Da chi vanno Anna e papà?", right: "zur Oma", wrong: ["zum Opa", "zur Tante"] },
  ] },
];

export const TEXTS3: Reading[] = [
  { text: "Die Igel halten im Winter einen Winterschlaf. Im Herbst fressen sie viel und werden dick. Dann bauen sie sich ein Nest aus Laub. Erst im Frühling wachen sie wieder auf.", qs: [
    { q: "Was machen Igel im Winter?", qIt: "Che cosa fanno i ricci in inverno?", right: "Sie schlafen.", wrong: ["Sie fliegen weg.", "Sie bauen ein Haus."] },
    { q: "Woraus bauen die Igel ihr Nest?", qIt: "Con che cosa costruiscono il nido i ricci?", right: "aus Laub", wrong: ["aus Steinen", "aus Sand"] },
    { q: "Wann wachen die Igel wieder auf?", qIt: "Quando si risvegliano i ricci?", right: "im Frühling", wrong: ["im Sommer", "im Herbst"] },
  ] },
  { text: "Lena und Tom machen eine Radtour. Sie fahren durch den Wald bis zu einem See. Dort essen sie ihre Brote und trinken Saft. Am Abend sind beide müde.", qs: [
    { q: "Wohin fahren Lena und Tom?", qIt: "Dove vanno Lena e Tom?", right: "zu einem See", wrong: ["in die Stadt", "zu einem Schwimmbad"] },
    { q: "Was trinken die Kinder?", qIt: "Che cosa bevono i bambini?", right: "Saft", wrong: ["Milch", "Tee"] },
    { q: "Wie sind die Kinder am Abend?", qIt: "Come sono i bambini la sera?", right: "müde", wrong: ["traurig", "wütend"] },
  ] },
  { text: "In Bayern gibt es hohe Berge. Sie heißen Alpen. Im Winter fahren viele Menschen dorthin und fahren Ski. Im Sommer kann man dort wandern.", qs: [
    { q: "Wie heißen die hohen Berge in Bayern?", qIt: "Come si chiamano le alte montagne in Baviera?", right: "Alpen", wrong: ["Anden", "Rocky Mountains"] },
    { q: "Was kann man im Sommer in den Bergen machen?", qIt: "Che cosa si può fare in estate in montagna?", right: "wandern", wrong: ["Ski fahren", "Schlitten fahren"] },
  ] },
  { text: "Die Bienen sammeln Nektar aus den Blüten. Daraus machen sie im Stock Honig. Ein Bienenvolk hat viele tausend Bienen. Im Sommer nimmt der Imker einen Teil des Honigs.", qs: [
    { q: "Woraus machen die Bienen Honig?", qIt: "Con che cosa fanno il miele le api?", right: "aus Nektar", wrong: ["aus Wasser", "aus Mehl"] },
    { q: "Wer nimmt den Honig aus dem Stock?", qIt: "Chi toglie il miele dall'arnia?", right: "der Imker", wrong: ["der Bäcker", "der Bauer"] },
  ] },
  { text: "Heute ist Sportfest in der Schule. Alle Kinder laufen, springen und werfen. Mia springt am weitesten und bekommt eine Urkunde. Sie freut sich sehr.", qs: [
    { q: "Was bekommt Mia?", qIt: "Che cosa riceve Mia?", right: "eine Urkunde", wrong: ["einen Pokal", "ein Buch"] },
    { q: "Wo ist das Sportfest?", qIt: "Dove si svolge la festa dello sport?", right: "in der Schule", wrong: ["im Park", "im Stadion"] },
  ] },
  { text: "Der Bäcker steht schon um drei Uhr nachts auf. Er knetet den Teig und heizt den Ofen. Um sechs Uhr duften die Brötchen. Dann kommen die ersten Kunden.", qs: [
    { q: "Wann steht der Bäcker auf?", qIt: "Quando si alza il panettiere?", right: "um drei Uhr", wrong: ["um sechs Uhr", "um zehn Uhr"] },
    { q: "Was duftet um sechs Uhr?", qIt: "Che cosa profuma alle sei?", right: "die Brötchen", wrong: ["der Kaffee", "die Torte"] },
  ] },
];

export const TEXTS4: Reading[] = [
  { text: "Der Rhein ist einer der längsten Flüsse in Europa. Er beginnt in den Alpen in der Schweiz und fließt durch Deutschland und die Niederlande bis zur Nordsee. Auf dem Rhein fahren viele große Schiffe. Sie transportieren zum Beispiel Kohle, Getreide und Autos.", qs: [
    { q: "Wo beginnt der Rhein?", qIt: "Dove nasce il Reno?", right: "in den Alpen", wrong: ["an der Nordsee", "an der Ostsee"] },
    { q: "Wohin fließt der Rhein?", qIt: "Dove sfocia il Reno?", right: "zur Nordsee", wrong: ["zur Ostsee", "zum Schwarzen Meer"] },
  ] },
  { text: "Frau Meier ist Lehrerin an einer Grundschule. Jeden Morgen kommt sie schon vor sieben Uhr in die Schule. Sie bereitet den Unterricht vor und kopiert Arbeitsblätter. Um acht Uhr beginnt der Unterricht. Am Nachmittag korrigiert sie die Hefte der Kinder.", qs: [
    { q: "Was macht Frau Meier vor dem Unterricht?", qIt: "Che cosa fa la signora Meier prima della lezione?", right: "Sie bereitet den Unterricht vor.", wrong: ["Sie korrigiert die Hefte.", "Sie geht einkaufen."] },
    { q: "Wann beginnt der Unterricht?", qIt: "Quando comincia la lezione?", right: "um acht Uhr", wrong: ["um sieben Uhr", "um neun Uhr"] },
    { q: "Was macht Frau Meier am Nachmittag?", qIt: "Che cosa fa la signora Meier nel pomeriggio?", right: "Sie korrigiert die Hefte.", wrong: ["Sie kopiert Arbeitsblätter.", "Sie beginnt den Unterricht."] },
  ] },
  { text: "Im Sommer baden die Kinder gern im See. Letzte Woche war das Wasser aber noch kalt, nur 16 Grad. Deshalb sind Paul und Jana nur kurz hineingesprungen. Danach haben sie sich in ihre Handtücher gewickelt und warmen Tee getrunken. Nächste Woche soll es heißer werden.", qs: [
    { q: "Wie warm war das Wasser?", qIt: "Quanto era calda l'acqua?", right: "16 Grad", wrong: ["26 Grad", "6 Grad"] },
    { q: "Was haben die Kinder nach dem Baden getrunken?", qIt: "Che cosa hanno bevuto i bambini dopo il bagno?", right: "warmen Tee", wrong: ["kalte Limonade", "Milch"] },
  ] },
  { text: "Marie wünscht sich zum Geburtstag ein Fahrrad. Ihr Vater hat das Rad heimlich in der Garage versteckt. Am Morgen weckt die Familie Marie mit einem Lied. Im Garten wartet das neue Rad mit einer roten Schleife. Marie strahlt vor Freude.", qs: [
    { q: "Wo hat der Vater das Fahrrad versteckt?", qIt: "Dove ha nascosto la bici il papà?", right: "in der Garage", wrong: ["im Keller", "im Garten"] },
    { q: "Welche Farbe hat die Schleife am Fahrrad?", qIt: "Di che colore è il fiocco sulla bici?", right: "rot", wrong: ["blau", "gelb"] },
  ] },
  { text: "Der Wolf lebt in Gruppen, die man Rudel nennt. Ein Rudel besteht meist aus den Eltern und ihren Jungen. Gemeinsam gehen die Wölfe auf die Jagd. Nachts heulen sie, um sich zu verständigen. In Deutschland sind Wölfe selten und geschützt.", qs: [
    { q: "Wie nennt man eine Gruppe von Wölfen?", qIt: "Come si chiama un gruppo di lupi?", right: "Rudel", wrong: ["Herde", "Schwarm"] },
    { q: "Wann heulen die Wölfe?", qIt: "Quando ululano i lupi?", right: "nachts", wrong: ["am Mittag", "am Morgen"] },
  ] },
  { text: "Die Familie Weber macht Urlaub am Meer. Sie wohnen in einem kleinen Ferienhaus in der Nähe des Strandes. Jeden Tag bauen die Kinder Sandburgen und sammeln Muscheln. Abends grillt der Vater Würstchen. Nach zwei Wochen fahren sie wieder nach Hause.", qs: [
    { q: "Wie lange dauert der Urlaub?", qIt: "Quanto dura la vacanza?", right: "zwei Wochen", wrong: ["drei Wochen", "einen Tag"] },
    { q: "Was macht der Vater am Abend?", qIt: "Che cosa fa il papà la sera?", right: "Er grillt Würstchen.", wrong: ["Er baut Sandburgen.", "Er sammelt Muscheln."] },
  ] },
];
