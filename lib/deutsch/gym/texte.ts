// Brevi testi originali con domande di comprensione (Lernbereich «Lesen»). Ogni risposta si trova nel testo:
// livello 1 = informazione esplicita, 2 = collegare due frasi, 3 = senso complessivo / scopo del testo.
import type { TextItem } from "./util.ts";

export const TEXTE5: TextItem[] = [
  {
    title: "Der Igel",
    text: "Der Igel ist ein kleines Säugetier. Auf seinem Rücken trägt er mehrere tausend Stacheln. Wenn er sich bedroht fühlt, rollt er sich zu einer Kugel zusammen. Im Winter hält er Winterschlaf in einem Laubhaufen. Tagsüber schläft er meist, erst abends wird er munter und sucht Käfer, Schnecken und Würmer.",
    qs: [
      { lvl: 1, q: "Was macht der Igel, wenn er sich bedroht fühlt?", correct: "Er rollt sich zu einer Kugel zusammen.", wrong: ["Er läuft schnell weg.", "Er versteckt sich im Wasser.", "Er klettert auf einen Baum."] },
      { lvl: 1, q: "Wann wird der Igel munter?", correct: "Abends", wrong: ["Morgens", "Mittags", "Nur im Winter"] },
      { lvl: 2, q: "Was frisst der Igel laut Text?", correct: "Käfer, Schnecken und Würmer", wrong: ["Äpfel und Nüsse", "Gras und Blätter", "Fische und Frösche"] },
      { lvl: 3, q: "Welche Überschrift passt am besten zum Text?", correct: "Der Igel – ein Tier mit Stacheln", wrong: ["Wie man einen Igel fängt", "Winterschlaf bei Bären", "Käfer im Garten"] },
    ],
  },
  {
    title: "Ein Tag am See",
    text: "Am Samstag fuhr Jonas mit seiner Familie zum See. Es war heiß, und die Sonne schien. Sofort sprang seine Schwester Lisa ins Wasser. Jonas zögerte, denn er hatte Angst vor dem tiefen Wasser. Da kam sein Vater und sagte: „Ich schwimme neben dir.“ Mutig ging Jonas ins Wasser. Am Abend war er stolz auf sich.",
    qs: [
      { lvl: 1, q: "Wohin fuhr Jonas am Samstag?", correct: "Zum See", wrong: ["Ins Kino", "Zur Schule", "In die Berge"] },
      { lvl: 1, q: "Wer sprang sofort ins Wasser?", correct: "Lisa", wrong: ["Jonas", "Der Vater", "Die Mutter"] },
      { lvl: 2, q: "Warum zögerte Jonas?", correct: "Er hatte Angst vor dem tiefen Wasser.", wrong: ["Er hatte seine Badehose vergessen.", "Es war ihm zu heiß.", "Er wollte lieber lesen."] },
      { lvl: 3, q: "Wie fühlte sich Jonas am Ende des Tages?", correct: "Stolz", wrong: ["Traurig", "Wütend", "Gelangweilt"] },
    ],
  },
  {
    title: "Das Fahrrad aufpumpen",
    text: "Zuerst stellst du das Fahrrad auf den Ständer. Dann schraubst du die Kappe vom Ventil ab. Danach setzt du die Luftpumpe auf das Ventil und pumpst, bis der Reifen fest ist. Zum Schluss schraubst du die Kappe wieder auf.",
    qs: [
      { lvl: 1, q: "Was machst du zuerst?", correct: "Das Fahrrad auf den Ständer stellen", wrong: ["Die Kappe abschrauben", "Die Luftpumpe aufsetzen", "Das Fahrrad waschen"] },
      { lvl: 2, q: "Was machst du direkt nach dem Abschrauben der Kappe?", correct: "Die Luftpumpe auf das Ventil setzen", wrong: ["Die Kappe wieder aufschrauben", "Das Fahrrad auf den Ständer stellen", "Das Fahrrad waschen"] },
      { lvl: 3, q: "Woran merkst du, dass du aufhören kannst zu pumpen?", correct: "Der Reifen ist fest.", wrong: ["Die Kappe ist weg.", "Der Ständer wackelt.", "Die Pumpe ist warm."] },
    ],
  },
  {
    title: "Die Honigbiene",
    text: "Honigbienen leben in großen Völkern. In einem Volk gibt es eine Königin, viele Arbeiterinnen und im Sommer einige hundert Drohnen. Die Arbeiterinnen sammeln Nektar und Pollen von Blüten. Aus dem Nektar machen die Bienen Honig. Die Königin legt Eier, aus denen neue Bienen schlüpfen.",
    qs: [
      { lvl: 1, q: "Was sammeln die Arbeiterinnen?", correct: "Nektar und Pollen", wrong: ["Blätter und Gras", "Samen und Nüsse", "Wasser und Sand"] },
      { lvl: 2, q: "Wer legt die Eier?", correct: "Die Königin", wrong: ["Die Arbeiterinnen", "Die Drohnen", "Der Imker"] },
      { lvl: 3, q: "Woraus machen die Bienen Honig?", correct: "Aus Nektar", wrong: ["Aus Eiern", "Aus Wachs", "Aus Blättern"] },
    ],
  },
  {
    title: "Die Schulbücherei",
    text: "Unsere Schulbücherei ist montags und donnerstags in der großen Pause geöffnet. Jedes Kind darf zwei Bücher ausleihen und sie drei Wochen behalten. Wer ein Buch zu spät zurückbringt, muss beim Einräumen helfen. Im Mai wird ein neues Regal nur für Comics aufgestellt.",
    qs: [
      { lvl: 1, q: "Wie viele Bücher darf man ausleihen?", correct: "Zwei", wrong: ["Drei", "Eins", "Fünf"] },
      { lvl: 1, q: "Wie lange darf man die Bücher behalten?", correct: "Drei Wochen", wrong: ["Zwei Wochen", "Einen Monat", "Eine Woche"] },
      { lvl: 2, q: "Was passiert, wenn man ein Buch zu spät zurückbringt?", correct: "Man muss beim Einräumen helfen.", wrong: ["Man muss Geld bezahlen.", "Man darf nie wieder kommen.", "Man muss ein neues Buch kaufen."] },
      { lvl: 3, q: "Wozu dient der Text vor allem?", correct: "Er informiert über die Regeln der Bücherei.", wrong: ["Er erzählt ein Märchen.", "Er wirbt für ein Kino.", "Er erklärt, wie man Comics zeichnet."] },
    ],
  },
  {
    title: "Honig",
    text: "Bienen sammeln Nektar aus Blüten und tragen ihn in den Stock. Dort geben sie ihn von Biene zu Biene weiter. Dabei verliert er Wasser und wird dicker. Dann füllen die Bienen ihn in Waben und verschließen diese mit Wachs. So haben sie im Winter genug zu fressen.",
    qs: [
      { lvl: 1, q: "Was sammeln die Bienen aus Blüten?", correct: "Nektar", wrong: ["Wachs", "Wasser", "Blätter"] },
      { lvl: 1, q: "Womit verschließen die Bienen die Waben?", correct: "Mit Wachs", wrong: ["Mit Honig", "Mit Erde", "Mit Blättern"] },
      { lvl: 2, q: "Warum wird der Nektar dicker?", correct: "Weil er Wasser verliert.", wrong: ["Weil es kalt ist.", "Weil Wachs hineinkommt.", "Weil die Bienen Mehl dazugeben."] },
      { lvl: 3, q: "Warum machen Bienen Honig?", correct: "Als Vorrat für den Winter", wrong: ["Um ihn zu verkaufen", "Um Blüten zu füttern", "Um den Stock zu färben"] },
    ],
  },
];

export const TEXTE6: TextItem[] = [
  {
    title: "Der Schatz im Burgberg",
    text: "Hoch über dem Dorf thront eine alte Burgruine. Die Dorfbewohner erzählen sich, dass ein Ritter dort einen goldenen Schatz versteckt habe. Wer in der Johannisnacht um Mitternacht auf den Berg steige, sehe an einer Felswand ein blaues Licht. Doch niemand habe den Schatz je gefunden, denn jeder, der danach gegraben habe, sei vom Geist des Ritters vertrieben worden.",
    qs: [
      { lvl: 1, q: "Was soll der Ritter versteckt haben?", correct: "Einen goldenen Schatz", wrong: ["Ein Schwert", "Ein Buch", "Ein Pferd"] },
      { lvl: 1, q: "Wo soll man nachts ein blaues Licht sehen?", correct: "An einer Felswand", wrong: ["Im Dorf", "Am See", "Auf dem Friedhof"] },
      { lvl: 2, q: "Warum hat niemand den Schatz gefunden?", correct: "Der Geist des Ritters vertrieb alle Schatzsucher.", wrong: ["Der Schatz wurde längst gestohlen.", "Die Burg ist zu weit weg.", "Niemand wusste, dass es ihn gibt."] },
      { lvl: 3, q: "Woran erkennt man, dass der Text eine Sage ist?", correct: "Man erzählt sich die Geschichte, und sie ist an einen bestimmten Ort gebunden.", wrong: ["Sie hat ein Happy End mit einer guten Fee.", "Sprechende Tiere geben eine Lehre.", "Sie berichtet genau über ein Ereignis von gestern."] },
    ],
  },
  {
    title: "Fledermäuse",
    text: "Fledermäuse sind die einzigen Säugetiere, die richtig fliegen können. Tagsüber hängen sie mit dem Kopf nach unten in Höhlen oder auf Dachböden. Nachts jagen sie Insekten. Dabei orientieren sie sich mit Ultraschall: Sie stoßen hohe Töne aus und hören das Echo, das von Beutetieren zurückkommt. Im Winter halten sie Winterschlaf.",
    qs: [
      { lvl: 1, q: "Wann jagen Fledermäuse?", correct: "Nachts", wrong: ["Morgens", "Mittags", "Nur im Winter"] },
      { lvl: 2, q: "Wie orientieren sich Fledermäuse beim Jagen?", correct: "Mit Ultraschall und Echo", wrong: ["Mit einem sehr guten Geruchssinn", "Mit dem Licht des Mondes", "Mit Hilfe der Sterne"] },
      { lvl: 3, q: "Was ist besonders an Fledermäusen?", correct: "Sie sind die einzigen Säugetiere, die richtig fliegen können.", wrong: ["Sie sind Vögel mit Fell.", "Sie schlafen nachts und jagen tagsüber.", "Sie leben nur im Wasser."] },
    ],
  },
  {
    title: "Der Neue in der Klasse",
    text: "Am Montag kam ein neuer Schüler in die 6b. Er hieß Emre und war erst vor Kurzem mit seiner Familie in die Stadt gezogen. In der Pause stand er allein am Rand des Schulhofs. Mara bemerkte das und fragte ihn, ob er mit Fußball spielen wolle. Emre nickte schüchtern, doch bald lachte er laut, als er ein Tor schoss.",
    qs: [
      { lvl: 1, q: "In welche Klasse kam Emre?", correct: "In die 6b", wrong: ["In die 5a", "In die 6a", "In die 7b"] },
      { lvl: 2, q: "Wer lud Emre zum Fußballspielen ein?", correct: "Mara", wrong: ["Der Lehrer", "Seine Schwester", "Ein Junge aus der 7b"] },
      { lvl: 2, q: "Warum stand Emre in der Pause allein am Rand?", correct: "Er war neu und kannte noch niemanden.", wrong: ["Er mochte keinen Fußball.", "Er war krank.", "Er hatte ein Tor geschossen."] },
      { lvl: 3, q: "Was zeigt der Schluss der Geschichte?", correct: "Emre fühlt sich jetzt wohl in der Gruppe.", wrong: ["Emre will die Klasse wechseln.", "Mara ist traurig.", "Das Spiel wurde abgesagt."] },
    ],
  },
];

export const TEXTE7: TextItem[] = [
  {
    title: "Leben auf einer Ritterburg",
    text: "Im Mittelalter war eine Burg nicht nur der Wohnsitz eines Ritters, sondern auch ein Schutzort. Dicke Mauern, ein tiefer Graben und eine Zugbrücke sollten Feinde abhalten. Der Sohn eines Ritters kam mit etwa sieben Jahren als Page an einen fremden Hof und wurde später Knappe. Erst mit etwa 21 Jahren wurde er in einer feierlichen Zeremonie zum Ritter geschlagen.",
    qs: [
      { lvl: 1, q: "Was sollte Feinde von der Burg abhalten?", correct: "Dicke Mauern, ein Graben und eine Zugbrücke", wrong: ["Ein hoher Zaun und Wachhunde", "Kanonen und Gewehre", "Ein Wald und ein Fluss"] },
      { lvl: 2, q: "Wie nannte man einen Ritterschüler mit etwa sieben Jahren?", correct: "Page", wrong: ["Knappe", "Burgherr", "Fürst"] },
      { lvl: 3, q: "Was war der Ritterschlag?", correct: "Eine feierliche Zeremonie, mit der man zum Ritter wurde", wrong: ["Ein Kampf gegen einen Drachen", "Eine Strafe für ungehorsame Knappen", "Ein Turnier ohne Waffen"] },
    ],
  },
  {
    title: "Der Fuchs und die Trauben",
    text: "Ein Fuchs sah hoch oben an einem Weinstock saftige Trauben hängen. Er sprang und sprang, doch er erreichte sie nicht. Schließlich gab er auf und sagte: „Die Trauben sind ja sowieso noch sauer.“ Und mit erhobener Nase ging er davon.",
    qs: [
      { lvl: 1, q: "Was wollte der Fuchs haben?", correct: "Die Trauben", wrong: ["Ein Huhn", "Honig", "Wasser"] },
      { lvl: 2, q: "Warum gab der Fuchs auf?", correct: "Er kam nicht an die Trauben heran.", wrong: ["Die Trauben waren schon faul.", "Der Winzer verjagte ihn.", "Er war satt."] },
      { lvl: 3, q: "Welche Lehre passt zur Fabel?", correct: "Wer etwas nicht erreicht, redet es oft schlecht.", wrong: ["Hunger ist der beste Koch.", "Ehrlich währt am längsten.", "Wer rastet, der rostet."] },
    ],
  },
  {
    title: "Ein Brief an Oma",
    text: "Liebe Oma, in der Schule läuft es gut. Gestern haben wir in Deutsch ein Gedicht gelernt, und ich durfte es als Erste vortragen. Ich war furchtbar aufgeregt, aber alle haben geklatscht. Am Wochenende möchte ich dich besuchen, wenn Papa uns fährt. Bring bitte Opas Mundharmonika zum Üben mit! Deine Pia",
    qs: [
      { lvl: 1, q: "Wer schreibt den Brief?", correct: "Pia", wrong: ["Oma", "Papa", "Opa"] },
      { lvl: 2, q: "Was geschah gestern im Deutschunterricht?", correct: "Pia trug ein Gedicht vor.", wrong: ["Die Klasse schrieb einen Test.", "Pia wurde ausgeschimpft.", "Die Klasse ging ins Theater."] },
      { lvl: 3, q: "Wie war Pia beim Vortragen zumute?", correct: "Aufgeregt", wrong: ["Gelangweilt", "Wütend", "Müde"] },
    ],
  },
];

export const TEXTE8: TextItem[] = [
  {
    title: "Wanderer nach zwei Tagen gefunden",
    text: "Zwei Tage lang suchten Einsatzkräfte im Landkreis nach einem vermissten Wanderer. Der 58-Jährige war am Freitag zu einer Tour in den Bergen aufgebrochen und nicht zurückgekehrt. Am Sonntagmorgen entdeckte ihn ein Hubschrauberteam unverletzt in einer Almhütte, in der er vor einem Gewitter Schutz gesucht hatte. Er wurde mit Decken und heißem Tee versorgt.",
    qs: [
      { lvl: 1, q: "Wo wurde der Wanderer gefunden?", correct: "In einer Almhütte", wrong: ["Am Gipfel", "Im Tal", "In einem Zelt"] },
      { lvl: 1, q: "Wie lange dauerte die Suche?", correct: "Zwei Tage", wrong: ["Eine Stunde", "Eine Woche", "Einen Monat"] },
      { lvl: 2, q: "Warum war der Mann in die Hütte gegangen?", correct: "Er suchte Schutz vor einem Gewitter.", wrong: ["Er war verletzt und konnte nicht weitergehen.", "Er arbeitete dort als Hüttenwirt.", "Er wartete auf den Hubschrauber."] },
      { lvl: 3, q: "Um welche Textsorte handelt es sich?", correct: "Um einen Zeitungsbericht", wrong: ["Um ein Märchen", "Um eine Anleitung", "Um ein Gedicht"] },
    ],
  },
  {
    title: "Die Prüfung",
    text: "Die Uhr an der Wand tickte laut. Jule starrte auf das leere Blatt vor sich. Hinter ihr kratzten Stifte über das Papier, nur sie schrieb nichts. Ihre Hände waren feucht, ihr Herz schlug schnell. Dann atmete sie tief durch, las die erste Aufgabe noch einmal und begann zu schreiben. Als die Glocke läutete, legte sie den Stift hin und lächelte erleichtert.",
    qs: [
      { lvl: 1, q: "Was tat Jule zuerst?", correct: "Sie starrte auf das leere Blatt.", wrong: ["Sie schrieb sofort los.", "Sie sprach mit ihrer Nachbarin.", "Sie gab das Blatt ab."] },
      { lvl: 2, q: "Woran merkt man, dass Jule nervös ist?", correct: "Ihre Hände sind feucht, ihr Herz schlägt schnell.", wrong: ["Sie lacht laut.", "Sie schläft ein.", "Sie schreibt sehr schnell."] },
      { lvl: 3, q: "Wie fühlt sich Jule am Schluss?", correct: "Erleichtert", wrong: ["Verzweifelt", "Gelangweilt", "Wütend"] },
    ],
  },
  {
    title: "Der Wasserkreislauf",
    text: "Der Wasserkreislauf hält das Wasser auf der Erde in Bewegung. Die Sonne erwärmt Meere, Seen und Flüsse, und das Wasser verdunstet. Der unsichtbare Wasserdampf steigt auf und kühlt in der Höhe ab. Dabei kondensiert er zu winzigen Tröpfchen, die Wolken bilden. Wenn die Tröpfchen zu schwer werden, fallen sie als Regen, Schnee oder Hagel zur Erde zurück.",
    qs: [
      { lvl: 1, q: "Was erwärmt das Wasser der Meere, Seen und Flüsse?", correct: "Die Sonne", wrong: ["Der Wind", "Der Mond", "Die Wolken"] },
      { lvl: 2, q: "Was entsteht, wenn Wasserdampf in der Höhe abkühlt?", correct: "Wolken aus winzigen Tröpfchen", wrong: ["Wind", "Neue Flüsse", "Salz"] },
      { lvl: 3, q: "In welcher Reihenfolge läuft der Kreislauf ab?", correct: "Verdunsten – Aufsteigen und Abkühlen – Wolkenbildung – Niederschlag", wrong: ["Niederschlag – Verdunsten – Wolkenbildung – Abkühlen", "Wolkenbildung – Verdunsten – Niederschlag – Aufsteigen", "Abkühlen – Niederschlag – Verdunsten – Wolkenbildung"] },
    ],
  },
];
