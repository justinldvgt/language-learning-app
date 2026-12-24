/**
 * The irregular English verbs for A1–A2: go, went, gone.
 * Used by the module "irregular-verbs" and by the notes in grammarEnglish.ts.
 */
export type VerbForm = "past" | "participle";

export type IrregularVerb = {
  base: string;
  past: string;
  participle: string;
  german: string;
  /** One sentence per form; ___ is the gap. */
  sentences: Record<VerbForm, string>;
  /** Other right forms, e.g. British "got". Never offered as a wrong answer. */
  alsoRight?: string[];
};

const verb = (forms: string, german: string, past: string, participle: string, alsoRight?: string[]): IrregularVerb => {
  const [base, second, third] = forms.split(" ");
  return { base, past: second, participle: third, german, sentences: { past, participle }, ...(alsoRight ? { alsoRight } : {}) };
};

export const IRREGULAR_VERBS: IrregularVerb[] = [
  verb("be was been", "sein", "I ___ tired yesterday.", "She has never ___ to London.", ["were"]),
  verb("have had had", "haben", "We ___ a lot of fun last night.", "I have already ___ breakfast."),
  verb("do did done", "machen, tun", "He ___ his homework yesterday.", "I have ___ everything."),
  verb("go went gone", "gehen, fahren", "They ___ home an hour ago.", "Everyone has ___ home."),
  verb("get got gotten", "bekommen, werden", "I ___ a letter yesterday.", "It has ___ very cold.", ["got"]),
  verb("make made made", "machen, herstellen", "Grandma ___ a cake last Sunday.", "Have you ___ coffee?"),
  verb("come came come", "kommen", "She ___ to Berlin in 2020.", "Spring has ___ early this year."),
  verb("see saw seen", "sehen", "We ___ a movie last night.", "Have you ___ my keys?"),
  verb("say said said", "sagen", "He ___ goodbye and left.", "She has not ___ a word."),
  verb("tell told told", "erzählen", "She ___ me a funny story yesterday.", "Have you ___ your parents?"),
  verb("know knew known", "wissen, kennen", "I ___ the answer yesterday.", "I have ___ him for years."),
  verb("think thought thought", "denken", "I ___ about you last night.", "Have you ___ about it?"),
  verb("give gave given", "geben, schenken", "He ___ me flowers last week.", "She has ___ me good advice."),
  verb("take took taken", "nehmen", "We ___ the bus yesterday.", "Someone has ___ my umbrella."),
  verb("find found found", "finden", "I ___ ten euros yesterday.", "Have you ___ your phone?"),
  verb("eat ate eaten", "essen", "We ___ pizza last night.", "I have never ___ sushi."),
  verb("drink drank drunk", "trinken", "He ___ two coffees this morning.", "Have you ___ enough water?"),
  verb("sleep slept slept", "schlafen", "I ___ badly last night.", "The baby has ___ for ten hours."),
  verb("speak spoke spoken", "sprechen", "She ___ to her boss yesterday.", "I have ___ to the doctor."),
  verb("read read read", "lesen", "I ___ this book last year.", "Have you ___ the news today?"),
  verb("write wrote written", "schreiben", "He ___ a long email yesterday.", "She has ___ three books."),
  verb("hear heard heard", "hören", "I ___ a loud noise last night.", "Have you ___ this song?"),
  verb("understand understood understood", "verstehen", "I ___ every word yesterday.", "Have you ___ the question?"),
  verb("meet met met", "treffen, kennenlernen", "They ___ in 2015.", "Have you ___ my brother?"),
  verb("buy bought bought", "kaufen", "We ___ a new car last month.", "I have ___ the tickets."),
  verb("pay paid paid", "bezahlen", "She ___ the check last night.", "Have you ___ already?"),
  verb("cost cost cost", "kosten", "The shoes ___ fifty dollars last year.", "The repair has ___ a lot of money."),
  verb("sell sold sold", "verkaufen", "They ___ their house last year.", "We have ___ all the tickets."),
  verb("bring brought brought", "bringen, mitbringen", "He ___ a cake to the party last week.", "Have you ___ your passport?"),
  verb("send sent sent", "schicken", "I ___ you a message yesterday.", "Have you ___ the email?"),
  verb("drive drove driven", "fahren (Auto)", "We ___ to Munich last weekend.", "Have you ever ___ a truck?"),
  verb("fly flew flown", "fliegen", "They ___ to Canada last summer.", "I have never ___ before."),
  verb("leave left left", "verlassen, abfahren", "The train ___ five minutes ago.", "She has already ___ the office."),
  verb("begin began begun", "anfangen", "The movie ___ an hour ago.", "The lesson has already ___."),
  verb("wear wore worn", "tragen (Kleidung)", "She ___ a red dress yesterday.", "I have never ___ a tie."),
  verb("put put put", "legen, stellen", "I ___ the keys on the table last night.", "Where have you ___ my glasses?"),
  verb("cut cut cut", "schneiden", "He ___ his finger yesterday.", "Have you ___ the bread?"),
  verb("break broke broken", "kaputt machen, brechen", "I ___ a glass yesterday.", "He has ___ his leg."),
  verb("lose lost lost", "verlieren", "We ___ the game last Saturday.", "I have ___ my wallet."),
  verb("win won won", "gewinnen", "Our team ___ last week.", "She has ___ a prize."),
  verb("forget forgot forgotten", "vergessen", "I ___ her birthday last year.", "I have ___ my password.", ["forgot"]),
  verb("feel felt felt", "fühlen", "He ___ sick last night.", "I have never ___ better."),
  verb("sit sat sat", "sitzen", "We ___ in the garden yesterday.", "I have ___ here for an hour."),
  verb("stand stood stood", "stehen", "He ___ at the door a minute ago.", "We have ___ in line for an hour."),
  verb("swim swam swum", "schwimmen", "We ___ in the lake last summer.", "Have you ever ___ in the sea?"),
  verb("sing sang sung", "singen", "They ___ a song last night.", "She has ___ in many cities."),
  verb("run ran run", "laufen, rennen", "He ___ ten kilometers yesterday.", "I have never ___ so far."),
  verb("wake woke woken", "aufwachen", "I ___ up at six this morning.", "Has the baby ___ up yet?"),
  verb("grow grew grown", "wachsen", "She ___ up in a small town in the 1990s.", "The tree has ___ a lot."),
  verb("teach taught taught", "unterrichten", "He ___ me chess last year.", "She has ___ English for ten years."),
  verb("hurt hurt hurt", "wehtun, verletzen", "My back ___ last night.", "He has ___ his knee."),
  verb("lie lay lain", "liegen", "We ___ on the beach yesterday.", "The snow has ___ there for weeks."),
  verb("shine shone shone", "scheinen, leuchten", "The sun ___ all day yesterday.", "The sun has ___ all week.", ["shined"]),
  verb("freeze froze frozen", "frieren, gefrieren", "The lake ___ last winter.", "The lake has ___."),
];

/** "stop" → "stopped", "try" → "tried", "like" → "liked": the regular past. */
export function regularPast(base: string): string {
  if (/e$/.test(base)) return `${base}d`;
  if (/[^aeiou]y$/.test(base)) return `${base.slice(0, -1)}ied`;
  // One short vowel and one consonant: the consonant doubles.
  if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(base) || base === "unwrap") return `${base}${base.at(-1)}ed`;
  return `${base}ed`;
}

/** "make" → "making", "sit" → "sitting", "lie" → "lying". */
export function ingForm(base: string): string {
  if (/ie$/.test(base)) return `${base.slice(0, -2)}ying`;
  if (/[^e]e$/.test(base) && base !== "be") return `${base.slice(0, -1)}ing`;
  if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(base) || ["forget", "begin", "unwrap"].includes(base)) return `${base}${base.at(-1)}ing`;
  return `${base}ing`;
}

/** The right form and two wrong ones: the other form or typical mistakes like "goed". */
export function formOptions(v: IrregularVerb, form: VerbForm): string[] {
  const other = form === "past" ? v.participle : v.past;
  const wrong = [other, v.base === "be" ? "beed" : regularPast(v.base), v.base, ingForm(v.base)];
  const right = [v[form], ...(v.alsoRight ?? [])];
  return [v[form], ...new Set(wrong.filter((option) => !right.includes(option)))].slice(0, 3);
}
