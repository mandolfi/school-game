// Vocabolario curato per temi (en | de | it | tema | classe in cui compare | emoji opzionale).
// Una riga = una parola: le traduzioni sono uniche per lingua (verificato dai test).
export type Theme = "family" | "school" | "food" | "animals" | "house" | "body" | "clothes" | "hobby"
  | "town" | "weather" | "travel" | "jobs" | "health" | "nature" | "tech" | "feelings" | "media" | "society";
export interface Word { en: string; de: string; it: string; theme: Theme; g: 5 | 6 | 7 | 8; emoji?: string }

const RAW = `
family|5|mother|Mutter|madre
family|5|father|Vater|padre
family|5|brother|Bruder|fratello
family|5|sister|Schwester|sorella
family|5|grandmother|Großmutter|nonna
family|5|grandfather|Großvater|nonno
family|5|uncle|Onkel|zio
family|5|aunt|Tante|zia
family|5|cousin|Cousin/Cousine|cugino/cugina
family|5|baby|Baby|neonato
family|5|parents|Eltern|genitori
school|5|teacher|Lehrer/Lehrerin|insegnante
school|5|pupil|Schüler/Schülerin|alunno/alunna
school|5|classroom|Klassenzimmer|aula
school|5|desk|Schreibtisch|scrivania
school|5|pencil|Bleistift|matita
school|5|ruler|Lineal|righello
school|5|bag|Tasche|borsa
school|5|book|Buch|libro
school|5|homework|Hausaufgaben|compiti
school|5|lesson|Unterrichtsstunde|lezione
food|5|bread|Brot|pane|🍞
food|5|apple|Apfel|mela|🍎
food|5|milk|Milch|latte|🥛
food|5|cheese|Käse|formaggio|🧀
food|5|banana|Banane|banana|🍌
food|5|egg|Ei|uovo|🥚
food|5|rice|Reis|riso|🍚
food|5|soup|Suppe|zuppa
food|5|cake|Kuchen|torta|🍰
food|5|breakfast|Frühstück|colazione
food|5|lunch|Mittagessen|pranzo
food|5|dinner|Abendessen|cena
food|5|pizza|Pizza|pizza|🍕
food|5|carrot|Karotte|carota|🥕
food|5|tomato|Tomate|pomodoro|🍅
animals|5|dog|Hund|cane|🐶
animals|5|cat|Katze|gatto|🐱
animals|5|horse|Pferd|cavallo|🐴
animals|5|rabbit|Kaninchen|coniglio|🐰
animals|5|mouse|Maus|topo|🐭
animals|5|bird|Vogel|uccello|🐦
animals|5|fish|Fisch|pesce|🐟
animals|5|cow|Kuh|mucca|🐄
animals|5|pig|Schwein|maiale|🐷
animals|5|sheep|Schaf|pecora|🐑
animals|5|elephant|Elefant|elefante|🐘
animals|5|lion|Löwe|leone|🦁
animals|5|frog|Frosch|rana|🐸
animals|5|monkey|Affe|scimmia|🐵
house|5|kitchen|Küche|cucina
house|5|bedroom|Schlafzimmer|camera da letto
house|5|bathroom|Badezimmer|bagno
house|5|garden|Garten|giardino
house|5|window|Fenster|finestra
house|5|door|Tür|porta
house|5|stairs|Treppe|scale
house|5|roof|Dach|tetto
house|5|table|Tisch|tavolo
house|5|chair|Stuhl|sedia
house|5|bed|Bett|letto|🛏️
house|5|sofa|Sofa|divano|🛋️
body|5|head|Kopf|testa
body|5|hand|Hand|mano
body|5|foot|Fuß|piede
body|5|arm|Arm|braccio
body|5|leg|Bein|gamba
body|5|eye|Auge|occhio|👁️
body|5|ear|Ohr|orecchio|👂
body|5|nose|Nase|naso|👃
body|5|mouth|Mund|bocca|👄
body|5|finger|Finger|dito
clothes|5|shirt|Hemd|camicia
clothes|5|trousers|Hose|pantaloni
clothes|5|jacket|Jacke|giacca
clothes|5|shoes|Schuhe|scarpe|👟
clothes|5|socks|Socken|calzini|🧦
clothes|5|hat|Mütze|cappello
clothes|5|dress|Kleid|vestito|👗
clothes|5|skirt|Rock|gonna
clothes|5|sweater|Pullover|maglione
clothes|5|scarf|Schal|sciarpa|🧣
hobby|5|football|Fußball|calcio|⚽
hobby|5|swimming|Schwimmen|nuoto|🏊
hobby|5|dancing|Tanzen|ballo|💃
hobby|5|cycling|Radfahren|ciclismo|🚴
hobby|5|music|Musik|musica|🎵
hobby|5|painting|Malen|pittura|🎨
hobby|5|chess|Schach|scacchi|♟️
hobby|5|skiing|Skifahren|sci|⛷️
hobby|5|guitar|Gitarre|chitarra|🎸
hobby|5|cinema|Kino|cinema|🎬
town|6|library|Bibliothek|biblioteca
town|6|supermarket|Supermarkt|supermercato
town|6|station|Bahnhof|stazione
town|6|bridge|Brücke|ponte|🌉
town|6|church|Kirche|chiesa|⛪
town|6|museum|Museum|museo
town|6|street|Straße|strada
town|6|park|Park|parco
town|6|bank|Bank|banca
town|6|hospital|Krankenhaus|ospedale|🏥
town|6|swimming pool|Schwimmbad|piscina
weather|6|sunny|sonnig|soleggiato|☀️
weather|6|rainy|regnerisch|piovoso|🌧️
weather|6|windy|windig|ventoso|💨
weather|6|cloudy|bewölkt|nuvoloso|☁️
weather|6|snowy|verschneit|innevato|❄️
weather|6|foggy|neblig|nebbioso|🌫️
weather|6|storm|Sturm|tempesta|⛈️
weather|6|thunder|Donner|tuono
weather|6|rainbow|Regenbogen|arcobaleno|🌈
travel|6|ticket|Fahrkarte|biglietto|🎫
travel|6|suitcase|Koffer|valigia|🧳
travel|6|airport|Flughafen|aeroporto
travel|6|train|Zug|treno|🚆
travel|6|passport|Reisepass|passaporto
travel|6|hotel|Hotel|albergo|🏨
travel|6|holiday|Urlaub|vacanza
travel|6|beach|Strand|spiaggia|🏖️
travel|6|map|Landkarte|mappa|🗺️
jobs|6|doctor|Arzt/Ärztin|medico
jobs|6|nurse|Krankenpfleger/Krankenpflegerin|infermiere/infermiera
jobs|6|farmer|Landwirt/Landwirtin|contadino/contadina
jobs|6|pilot|Pilot/Pilotin|pilota
jobs|6|baker|Bäcker/Bäckerin|panettiere/panettiera
jobs|6|engineer|Ingenieur/Ingenieurin|ingegnere
jobs|6|firefighter|Feuerwehrmann/Feuerwehrfrau|pompiere
jobs|6|waiter|Kellner/Kellnerin|cameriere/cameriera
jobs|6|dentist|Zahnarzt/Zahnärztin|dentista
health|6|headache|Kopfschmerzen|mal di testa
health|6|fever|Fieber|febbre|🤒
health|6|cough|Husten|tosse
health|6|medicine|Medikament|medicina|💊
health|6|healthy|gesund|sano
health|6|ill|krank|malato
health|6|tired|müde|stanco|😴
health|6|hungry|hungrig|affamato
health|6|thirsty|durstig|assetato
nature|7|forest|Wald|bosco|🌲
nature|7|river|Fluss|fiume
nature|7|mountain|Berg|montagna|⛰️
nature|7|island|Insel|isola|🏝️
nature|7|desert|Wüste|deserto|🏜️
nature|7|ocean|Ozean|oceano|🌊
nature|7|pollution|Umweltverschmutzung|inquinamento
nature|7|recycle|recyceln|riciclare|♻️
nature|7|energy|Energie|energia
nature|7|rubbish|Müll|rifiuti
tech|7|computer|Computer|computer|💻
tech|7|keyboard|Tastatur|tastiera|⌨️
tech|7|screen|Bildschirm|schermo|🖥️
tech|7|password|Passwort|password
tech|7|website|Webseite|sito web
tech|7|download|herunterladen|scaricare
tech|7|email|E-Mail|e-mail|📧
tech|7|mobile phone|Handy|cellulare|📱
tech|7|battery|Akku|batteria|🔋
tech|7|camera|Kamera|fotocamera|📷
feelings|7|happy|glücklich|felice|😀
feelings|7|sad|traurig|triste|😢
feelings|7|angry|wütend|arrabbiato|😠
feelings|7|nervous|nervös|nervoso
feelings|7|proud|stolz|orgoglioso
feelings|7|jealous|eifersüchtig|geloso
feelings|7|excited|aufgeregt|emozionato
feelings|7|lonely|einsam|solo
feelings|7|afraid|ängstlich|spaventato|😨
feelings|7|surprised|überrascht|sorpreso|😲
media|8|newspaper|Zeitung|giornale|📰
media|8|magazine|Zeitschrift|rivista
media|8|advert|Werbung|pubblicità
media|8|headline|Schlagzeile|titolo
media|8|journalist|Journalist/Journalistin|giornalista
media|8|documentary|Dokumentarfilm|documentario
media|8|channel|Fernsehsender|canale televisivo
media|8|episode|Folge|episodio
media|8|programme|Sendung|programma
media|8|audience|Publikum|pubblico
society|8|government|Regierung|governo
society|8|election|Wahl|elezioni
society|8|citizen|Bürger/Bürgerin|cittadino/cittadina
society|8|law|Gesetz|legge
society|8|neighbour|Nachbar/Nachbarin|vicino/vicina
society|8|community|Gemeinschaft|comunità
society|8|charity|Wohltätigkeitsorganisation|ente benefico
society|8|volunteer|Freiwilliger/Freiwillige|volontario/volontaria
society|8|society|Gesellschaft|società
society|8|protest|Protest|protesta
`;

export const WORDS: Word[] = RAW.trim().split("\n").map((line) => {
  const [theme, g, en, de, it, emoji] = line.split("|");
  return { theme: theme as Theme, g: Number(g) as Word["g"], en, de, it, emoji };
});

/** Parole disponibili per la classe (quelle della classe e delle precedenti). */
export const wordsFor = (grade: number) => WORDS.filter((w) => w.g <= grade);

/** Falsi amici (Gymnasium 5): parola inglese, significato giusto e sbagliato in tedesco/italiano. */
export interface FalseFriend { en: string; ok: { de: string; it: string }; bad: { de: string; it: string }; ctx: string }
export const FALSE_FRIENDS: FalseFriend[] = [
  { en: "gift", ok: { de: "Geschenk", it: "regalo" }, bad: { de: "Gift", it: "veleno" }, ctx: "This is a gift for you." },
  { en: "become", ok: { de: "werden", it: "diventare" }, bad: { de: "bekommen", it: "ottenere" }, ctx: "I want to become a doctor." },
  { en: "chef", ok: { de: "Koch/Köchin", it: "cuoco/cuoca" }, bad: { de: "Chef/Chefin", it: "capo" }, ctx: "The chef cooks dinner." },
  { en: "library", ok: { de: "Bibliothek", it: "biblioteca" }, bad: { de: "Buchhandlung", it: "libreria" }, ctx: "We read books in the library." },
  { en: "actually", ok: { de: "eigentlich", it: "in realtà" }, bad: { de: "aktuell", it: "attualmente" }, ctx: "Actually, I like fish." },
  { en: "eventually", ok: { de: "schließlich", it: "alla fine" }, bad: { de: "eventuell", it: "eventualmente" }, ctx: "Eventually, we found the way." },
  { en: "sensible", ok: { de: "vernünftig", it: "ragionevole" }, bad: { de: "empfindlich", it: "sensibile" }, ctx: "That is a sensible idea." },
  { en: "fabric", ok: { de: "Stoff", it: "tessuto" }, bad: { de: "Fabrik", it: "fabbrica" }, ctx: "The fabric is very soft." },
  { en: "map", ok: { de: "Landkarte", it: "cartina" }, bad: { de: "Mappe", it: "cartellina" }, ctx: "Look at the map." },
  { en: "brave", ok: { de: "mutig", it: "coraggioso" }, bad: { de: "brav", it: "bravo, ubbidiente" }, ctx: "The brave girl helped him." },
  { en: "also", ok: { de: "auch", it: "anche" }, bad: { de: "also", it: "dunque" }, ctx: "I also like tea." },
  { en: "mobile", ok: { de: "Handy", it: "cellulare" }, bad: { de: "Möbel", it: "mobile" }, ctx: "My mobile is on the table." },
  { en: "rock", ok: { de: "Felsen", it: "roccia" }, bad: { de: "Rock (Kleidung)", it: "gonna" }, ctx: "We sat on a big rock." },
  { en: "fast", ok: { de: "schnell", it: "veloce" }, bad: { de: "fast (beinahe)", it: "quasi" }, ctx: "He is a fast runner." },
  { en: "kind", ok: { de: "nett", it: "gentile" }, bad: { de: "Kind", it: "bambino" }, ctx: "She is very kind." },
  { en: "wand", ok: { de: "Zauberstab", it: "bacchetta magica" }, bad: { de: "Wand", it: "parete" }, ctx: "The wizard has a wand." },
  { en: "hose", ok: { de: "Schlauch", it: "tubo" }, bad: { de: "Hose", it: "pantaloni" }, ctx: "Water the flowers with the hose." },
  { en: "note", ok: { de: "Notiz", it: "appunto" }, bad: { de: "Note (Schulnote)", it: "voto" }, ctx: "She wrote me a note." },
  { en: "bald", ok: { de: "kahl", it: "calvo" }, bad: { de: "bald", it: "presto" }, ctx: "My grandpa is bald." },
  { en: "toast", ok: { de: "Toast/Trinkspruch", it: "toast/brindisi" }, bad: { de: "Trost", it: "consolazione" }, ctx: "I eat toast for breakfast." },
];
