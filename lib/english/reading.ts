// Lettura: testo breve + domanda a scelta multipla con una sola risposta giusta (testi originali, scritti per l'app).
import { ask, def, mcEn, pick, same, t, type ExerciseDef, type ExerciseLevel } from "./util.ts";

interface Q { q: string; a: string; w: [string, string, string] }
interface Text { text: string; qs: Q[] }

const TEXTS: Record<number, Text[]> = {
  5: [
    { text: "Hi! My name is Ben. I am eleven years old. I live in Bath with my mum, my dad and my sister Kate. We have a dog. His name is Max. I go to school by bike. I like football and pizza.",
      qs: [{ q: "How old is Ben?", a: "eleven", w: ["ten", "twelve", "nine"] }, { q: "What is the dog's name?", a: "Max", w: ["Ben", "Kate", "Bath"] }, { q: "How does Ben go to school?", a: "by bike", w: ["by bus", "on foot", "by car"] }] },
    { text: "Our classroom is big. There are twenty-four pupils in my class. We have English on Monday and Wednesday. My teacher is Mrs Brown. She is kind. At break we eat our sandwiches and play in the school yard.",
      qs: [{ q: "How many pupils are in the class?", a: "twenty-four", w: ["fourteen", "twenty", "forty-two"] }, { q: "When do they have English?", a: "on Monday and Wednesday", w: ["on Tuesday and Friday", "every day", "on Saturday"] }, { q: "Who is Mrs Brown?", a: "the teacher", w: ["a pupil", "the dog", "the headmaster"] }] },
    { text: "It is Saturday morning. Emma is in the kitchen. She is making a cake for her grandmother. Her brother Luke is not helping. He is playing computer games in his bedroom. It is raining, so they cannot play in the garden.",
      qs: [{ q: "Who is the cake for?", a: "for Emma's grandmother", w: ["for Luke", "for the teacher", "for Emma's mother"] }, { q: "Where is Luke?", a: "in his bedroom", w: ["in the kitchen", "in the garden", "at school"] }, { q: "What is the weather like?", a: "It is raining.", w: ["It is sunny.", "It is snowing.", "It is windy."] }] },
    { text: "Lucy has got a rabbit called Snowy. He is white with one black ear. Snowy lives in a small house in the garden. In the morning Lucy gives him water and carrots. At the weekend he can run around on the grass.",
      qs: [{ q: "What colour is Snowy's ear?", a: "black", w: ["white", "brown", "grey"] }, { q: "Where does Snowy live?", a: "in the garden", w: ["in the kitchen", "in Lucy's bedroom", "at school"] }, { q: "What does Lucy give him?", a: "water and carrots", w: ["milk and bread", "meat and water", "apples and cheese"] }] },
    { text: "Sam's day starts at seven o'clock. He has toast and orange juice for breakfast. Then he walks to the bus stop with his friend Jim. School begins at half past eight. After lunch Sam has his favourite lesson, art.",
      qs: [{ q: "When does Sam's day start?", a: "at seven o'clock", w: ["at six o'clock", "at half past eight", "at nine o'clock"] }, { q: "What does Sam drink?", a: "orange juice", w: ["milk", "tea", "water"] }, { q: "What is Sam's favourite lesson?", a: "art", w: ["maths", "sport", "music"] }] },
    { text: "On Sunday the Miller family went to the zoo. They saw lions, penguins and a very tall giraffe. Little Rosie liked the penguins best. Her dad took lots of photos. In the afternoon they ate ice cream and went home by train.",
      qs: [{ q: "Where did the family go?", a: "to the zoo", w: ["to the beach", "to a museum", "to the park"] }, { q: "Which animals did Rosie like best?", a: "the penguins", w: ["the lions", "the giraffe", "the monkeys"] }, { q: "How did they go home?", a: "by train", w: ["by car", "by bus", "on foot"] }] },
    { text: "There is a new boy in class 5B. His name is Marco and he comes from Italy. He speaks Italian and a little English. He is very good at football. His desk is next to the window, and Paul sits beside him.",
      qs: [{ q: "Where is Marco from?", a: "Italy", w: ["England", "Germany", "Spain"] }, { q: "What is Marco good at?", a: "football", w: ["maths", "singing", "swimming"] }, { q: "Where is Marco's desk?", a: "next to the window", w: ["next to the door", "at the front", "behind the teacher"] }] },
  ],
  6: [
    { text: "Last summer our family went to Cornwall. We stayed in a small hotel near the beach. Every morning we swam in the sea, and in the afternoon we visited little villages. On the last day it rained, so we went to a museum. I bought a postcard for my best friend.",
      qs: [{ q: "Where did the family go last summer?", a: "to Cornwall", w: ["to London", "to Italy", "to Scotland"] }, { q: "What did they do in the morning?", a: "They swam in the sea.", w: ["They visited villages.", "They went to a museum.", "They played football."] }, { q: "What did they do on the last day?", a: "They went to a museum.", w: ["They swam in the sea.", "They bought a hotel.", "They went to the beach."] }] },
    { text: "Tom wants to be a vet. He loves animals and he helps at the animal shelter every Saturday. There are twelve dogs and six cats there. Tom walks the dogs and gives the cats food. His favourite dog is old and very slow, but he is always friendly.",
      qs: [{ q: "What does Tom want to be?", a: "a vet", w: ["a farmer", "a baker", "a pilot"] }, { q: "When does Tom help at the shelter?", a: "on Saturdays", w: ["on Sundays", "every day", "on Mondays"] }, { q: "How many cats are at the shelter?", a: "six", w: ["twelve", "sixteen", "two"] }] },
    { text: "The new library in our town is open from Monday to Saturday. It opens at nine o'clock and closes at six. Children can borrow five books for three weeks. On Wednesday afternoons there is a reading club for pupils from ten to thirteen.",
      qs: [{ q: "When does the library close?", a: "at six o'clock", w: ["at nine o'clock", "at five o'clock", "at three o'clock"] }, { q: "How many books can children borrow?", a: "five", w: ["three", "ten", "six"] }, { q: "When is the reading club?", a: "on Wednesday afternoons", w: ["on Saturday mornings", "on Monday evenings", "every day"] }] },
  ],
  7: [
    { text: "Maria has lived in Dublin since 2021. She moved there with her parents because her mum got a new job. At first Maria was nervous because she didn't know anybody. Now she has made two good friends at her new school, and she has joined the school choir. She has never been so happy.",
      qs: [{ q: "Why did Maria move to Dublin?", a: "Her mum got a new job.", w: ["She wanted to learn Irish.", "Her school was closed.", "Her friends lived there."] }, { q: "How did Maria feel at first?", a: "nervous", w: ["proud", "angry", "bored"] }, { q: "What has Maria joined?", a: "the school choir", w: ["a football team", "a chess club", "a theatre group"] }] },
    { text: "Recycling is important. If we throw away less rubbish, there will be less pollution. In our school we have three bins: one for paper, one for plastic and one for other rubbish. Last month the pupils collected more than two hundred plastic bottles, and they will give them to a recycling company.",
      qs: [{ q: "How many bins are there at the school?", a: "three", w: ["two", "four", "one"] }, { q: "What did the pupils collect last month?", a: "plastic bottles", w: ["paper", "old books", "batteries"] }, { q: "What will happen if we throw away less rubbish?", a: "There will be less pollution.", w: ["There will be more bins.", "The school will close.", "The bottles will disappear."] }] },
  ],
  8: [
    { text: "In 1969 two astronauts walked on the Moon for the first time. Millions of people watched the event on television. The mission was prepared by thousands of scientists and engineers. Today space travel is still exciting, and new rockets are being built to bring people to Mars one day.",
      qs: [{ q: "When did the first people walk on the Moon?", a: "in 1969", w: ["in 1989", "in 1959", "in 2001"] }, { q: "How did millions of people see the event?", a: "on television", w: ["in newspapers only", "on the Moon", "at school"] }, { q: "What are new rockets being built for?", a: "to bring people to Mars", w: ["to visit the Sun", "to stay on Earth", "to find old satellites"] }] },
    { text: "Anna's school has started a project about social media. The pupils discuss how much time they spend online and why it can be a problem if you never switch off your phone. If they follow the rules they have made, they will have a phone-free hour every evening. Most pupils think the idea is good, but some are not sure.",
      qs: [{ q: "What is the school project about?", a: "social media", w: ["healthy food", "sports day", "the environment"] }, { q: "What will the pupils have if they follow the rules?", a: "a phone-free hour every evening", w: ["a longer break", "a new phone", "no homework"] }, { q: "What do most pupils think of the idea?", a: "It is a good idea.", w: ["It is a bad idea.", "They have never heard of it.", "It is too expensive."] }] },
  ],
};

export function readingDefs(grade: number): ExerciseDef<ExerciseLevel>[] {
  const b = `E${grade}.4 Leseverstehen`;
  const texts = TEXTS[grade];
  return [def(`eng${grade}_reading`, b, t("Kurze Texte lesen", "Leggere brevi testi", "Reading short texts"), (level, rng) => {
    const tx = pick(rng, texts); const q = pick(rng, tx.qs);
    return mcEn({
      type: `eng${grade}_reading`, block: b, level, params: { text: tx.text.slice(0, 30), q: q.q }, tts: tx.text,
      prompt: ask("Lies den Text und beantworte die Frage.", "Leggi il testo e rispondi alla domanda.", "Read the text and answer the question.", `${tx.text}\n\n${q.q}`),
      correct: q.a, wrong: q.w,
      hint: t("Suche die Antwort im Text. Tippe auf 🔊, wenn du den Text hören willst.", "Cerca la risposta nel testo. Tocca 🔊 se vuoi ascoltare il testo.", "Find the answer in the text. Tap 🔊 to hear the text."),
      solution: [same(q.a)],
    }, rng);
  })];
}
export const READING_TEXTS = TEXTS;

