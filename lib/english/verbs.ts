// Tabella curata dei verbi: base, 3ª persona, -ing, past simple, participio, difficoltà (1-3).
export interface Verb { base: string; s: string; ing: string; past: string; pp: string; lv: 1 | 2 | 3 }

const RAW = `
play plays playing played played 1
walk walks walking walked walked 1
watch watches watching watched watched 1
help helps helping helped helped 1
cook cooks cooking cooked cooked 1
clean cleans cleaning cleaned cleaned 1
open opens opening opened opened 1
wash washes washing washed washed 1
visit visits visiting visited visited 1
listen listens listening listened listened 1
jump jumps jumping jumped jumped 1
call calls calling called called 1
work works working worked worked 1
talk talks talking talked talked 1
want wants wanting wanted wanted 1
need needs needing needed needed 1
start starts starting started started 1
rain rains raining rained rained 1
finish finishes finishing finished finished 1
stay stays staying stayed stayed 1
pass passes passing passed passed 1
miss misses missing missed missed 1
go goes going went gone 1
have has having had had 1
do does doing did done 1
see sees seeing saw seen 1
eat eats eating ate eaten 1
drink drinks drinking drank drunk 1
study studies studying studied studied 2
live lives living lived lived 2
dance dances dancing danced danced 2
carry carries carrying carried carried 2
try tries trying tried tried 2
love loves loving loved loved 2
use uses using used used 2
like likes liking liked liked 2
take takes taking took taken 2
make makes making made made 2
write writes writing wrote written 2
read reads reading read read 2
run runs running ran run 2
swim swims swimming swam swum 2
come comes coming came come 2
give gives giving gave given 2
get gets getting got got 2
buy buys buying bought bought 2
sit sits sitting sat sat 2
sleep sleeps sleeping slept slept 2
sing sings singing sang sung 2
find finds finding found found 2
meet meets meeting met met 2
stop stops stopping stopped stopped 3
plan plans planning planned planned 3
speak speaks speaking spoke spoken 3
begin begins beginning began begun 3
break breaks breaking broke broken 3
know knows knowing knew known 3
leave leaves leaving left left 3
lose loses losing lost lost 3
tell tells telling told told 3
say says saying said said 3
think thinks thinking thought thought 3
bring brings bringing brought brought 3
win wins winning won won 3
fall falls falling fell fallen 3
forget forgets forgetting forgot forgotten 3
send sends sending sent sent 3
build builds building built built 3
fly flies flying flew flown 3
drive drives driving drove driven 3
choose chooses choosing chose chosen 3
wear wears wearing wore worn 3
ride rides riding rode ridden 3
`;

export const VERBS: Verb[] = RAW.trim().split("\n").map((l) => {
  const [base, s, ing, past, pp, lv] = l.split(" ");
  return { base, s, ing, past, pp, lv: Number(lv) as Verb["lv"] };
});
export const V = Object.fromEntries(VERBS.map((v) => [v.base, v])) as Record<string, Verb>;
export const isIrregular = (v: Verb) => v.past !== regularPast(v.base) || v.pp !== v.past;
/** Past «regolarizzato» (sbagliato per gli irregolari): go → goed. */
export function regularPast(base: string): string {
  if (base.endsWith("e")) return base + "d";
  if (/[^aeiou]y$/.test(base)) return base.slice(0, -1) + "ied";
  return base + "ed";
}
