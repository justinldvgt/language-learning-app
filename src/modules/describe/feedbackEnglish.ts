/**
 * Feedback on an English picture description (English course), without AI. Same result as feedback.ts.
 *
 * It looks for the mistakes German speakers often make, and only where it can be sure:
 * - "a" / "an", "there is" / "there are", "It gives a tree", "On the picture I see …"
 * - The verb: "The dog run" (runs), "The sun is shine" (shining), "A man sitting …" (is sitting)
 * - Nouns are written small ("a Tree"), "I" and the first word of a sentence with a capital letter
 * - Small spelling slips in known words
 */
import { editDistance } from "../../core/answers.ts";
import { t } from "../../core/i18n/index.ts";
import { splitText, type Correction, type Feedback } from "./feedback.ts";
import type { Scene } from "./scenes.ts";
import { ALL_PICTURE_WORDS, englishThing, englishVerbs, namesOf } from "./scenesEnglish.ts";

/** Words from the app's lists. `nouns` maps a noun to whether it is a plural. */
export type EnglishVocabulary = { nouns: Map<string, boolean>; words: string[] };

/** Verbs for pictures: base form → [he/she/it, -ing]. */
const VERBS: Record<string, [string, string]> = {
  sit: ["sits", "sitting"], sleep: ["sleeps", "sleeping"], play: ["plays", "playing"], run: ["runs", "running"],
  walk: ["walks", "walking"], drive: ["drives", "driving"], fly: ["flies", "flying"], stand: ["stands", "standing"],
  shine: ["shines", "shining"], eat: ["eats", "eating"], hang: ["hangs", "hanging"], lie: ["lies", "lying"],
  sail: ["sails", "sailing"], rain: ["rains", "raining"], ride: ["rides", "riding"], hold: ["holds", "holding"],
  drink: ["drinks", "drinking"], read: ["reads", "reading"], swim: ["swims", "swimming"], wear: ["wears", "wearing"],
  carry: ["carries", "carrying"], jump: ["jumps", "jumping"], wait: ["waits", "waiting"], look: ["looks", "looking"],
};
const THIRD = new Map(Object.entries(VERBS).map(([base, [third]]) => [third, base]));
const ING = new Set(Object.values(VERBS).map(([, ing]) => ing));
const BE = new Set(["am", "is", "are", "was", "were", "isn't", "aren't"]);
const OTHER_VERBS = new Set(["has", "have", "can", "see", "sees", "like", "likes", "love", "loves", "want", "wants", "think", "go", "goes", "come", "comes", "live", "lives", "work", "works", "make", "makes", "need", "needs", "do", "does", "must", "will", "say", "says"]);
const isBe = (word: string | undefined) => word !== undefined && (BE.has(word) || /'(s|re|m)$/.test(word));

/** Plurals that don't exist → the right ones. */
const WRONG_PLURALS: Record<string, string> = { childs: "children", childrens: "children", mans: "men", womans: "women", peoples: "people", foots: "feet", tooths: "teeth", leafs: "leaves", knifes: "knives" };
/** "two trees are …", so "there are". */
const SEVERAL = new Set(["two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "many", "several"]);
const DETERMINERS = new Set(["a", "an", "the", "one", "my", "this"]);
/** Small words that can follow a finished noun ("a bread on the plate"). */
const AFTER_NOUN = new Set(["and", "or", "but", "on", "in", "at", "is", "are", "with", "under", "next", "near", "behind", "beside", "between", "for", "from"]);

/** Always fine for the spelling check. */
const COMMON = (
  "a an the and or but because with without in on at to of for from by near next behind beside between under over above below across around into through front left right middle top bottom side background " +
  "i you he she it we they his her its their my your this that these those there here who which what where when while also too very really some any many much few lot lots both all each other another " +
  "one two three four five six seven eight nine ten first second not no yes maybe probably just only still together alone away down up out " +
  "red blue green yellow white black brown grey gray orange pink purple dark light bright colorful colourful big small little large tall short long high old young new nice beautiful pretty cute happy sad tired hungry thirsty " +
  "warm cold hot cool wet dry sunny rainy cloudy windy quiet busy empty full round good great delicious tasty fresh healthy open closed parked " +
  "sky grass field garden nature countryside village town city road way path roof door chimney wall floor ground room corner leaf leaves branch trunk wheel wheels waves wave water ocean lake island " +
  "breakfast morning evening afternoon today day weather summer spring autumn fall winter holiday vacation people person man men woman women boy girl kid kids lady someone somebody nobody something " +
  "food fruit knife fork spoon slice piece toast jam butter cheese milk tea juice shell brown boiled fried hat coat jacket boots shoes dress shirt shorts pants trousers bag hair tail " +
  "couch pillow cushion carpet frame painting shelf furniture animal pet sails sailboat ship towel parasol shade lights signal sidewalk crossing puddle puddles raindrops drops building buildings " +
  "think thinks maybe looks seems seem relax relaxes relaxing enjoy enjoys enjoying cross crosses crossing sleeps shines image picture photo scene drawing it's there's he's she's that's i'm don't doesn't isn't aren't can't"
).split(" ");

const capitalise = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
const startsVowel = (word: string) => (/^[aeiou]/.test(word) && !/^(uni|use|usu|eu|one|once)/.test(word)) || /^(hour|honest)/.test(word);

/** Right words that look like one of the words above. Without this list they would be taken for spelling mistakes. */
const LOOK_ALIKES = (
  "almost alone batter beautify bedside before better bite biting bitter blanket block blow blowing blown blonde boiling boost booth bought brought brunch busy bush bushy butcher button " +
  "calm careful caring cart carved carving casting cause chat cheer cheering cheerful cheesy choose choosing clean cleaning climb climbing close clothes coach coal coast cola coil cook cooking cord corn cost couple cream crowd cry crying cube cure curry cut cutting cycling " +
  "daily dance dancing darling dawn dealing deep dive diving door doll doom double dream dressed drift drifting drip dripping drop dropping drove drunk during dust eastern easy eighth else even ever every " +
  "face fame fast feather feel feeling fell fence fight fill filled filling fine fire firm fish fishing flag flame flat float floating flood flour flowing fluffy fold folding font fool foot force forest fork found fountain foam freeze fridge friend frog fruits fuel full fur " +
  "garage gate gift glad glass goal gold gone goose grab grain grape grapes gravel greet greeting grill ground group grow growing guard guest hail hall handle handling happen happily hard harbor hill hire hole holy home honey hood hook hope horizon horse horses hose hospital hour hug hugging huge hung hunting " +
  "hero health herb juicy jogging joy lace lake lamb land lane large last late laugh laughing lawn lay laying lazy lead leap lean leaning learn leash leather leave leaving lemon less lift lifting lime line lion list lock long loose lose lost loud loving low lunch " +
  "magazine main mane many map mark market mask mat match meal meat meet melt melting mess mind mine mint mirror mood moon mop motor mountain mouse mouth move moving much mud muddy music nail name napkin narrow nature near neat neck need nest never newspaper nine noisy none nose note number " +
  "ocean older onto open orange oranges order oven over own pack paddle paddling page paint pair palm pants paper parking part party pass passing past path patio pavement paws peace peaceful pear pebble peel people pepper petals phone piano pine place plain plan plane plant planted plants plastic play player pocket point pointing pole pool post posture pour pouring powder power pray present pretty proud pull pulling pure push pushing " +
  "race racket rail railing raindrop raise reach reaching ready real rear relaxed resting rest restaurant rice ridge ripe rise rising river roast rock rocks rode roll rolling root rope rose roses rough round row rubbing rug rush rushing " +
  "safe sailor salad salt same sandals sandcastle sandwich sandy sauce saucer save scarf scene scenery school seagull seat seats seashell setting shade shadow shake shaking shall shape shaped share sharing sharp sheep sheet shell shells shin shiny shining shone shop shopping shore shoulder shout show showing shower shut side sideways sign silent silver simple since sing singing single sink sister site size skating skin skip skipping sleepy sleeve slice sliced slide sliding slim slippers slow small smell smells smile smiles smiling smoke smooth snack snail snow soap soccer soft some song soon sort sound soup south space sparkling speed spend spill splash splashing sport spot spread square squirrel stage stairs stall star stare staring stars start station stay staying steam steaming steel steep steering step stepping stick sticks still stone stones stool stop stopped store storm stormy story stove straight strand strap straw strawberry stream striped stripes strong style suit sunbathing sunglasses sunlight sunset sunshade surf surfing sweater sweep sweet swim swimmer swimsuit swing swinging " +
  "tail take taking talk talking tall tan taste taxi teapot television thank thanks then therefore thick thin thing things this though thought through throw throwing throws tide tidy tie tile tiles time tiny tire tires toast together tomato tongue took tour toward towards tower toys track traffic trail train tram trash travel tray trip trouser truck true trunk trying turn turning twig twins " +
  "ample bail bale banker basic bass blanch boiler bored bred bunch butte carpenter casket chile chill chock click cluck cock cocker conker cooper dig dowdy fidget fringe gill hanger haul knit lade liking lining loan market moaning mourn panting perk persona raid rail rein ripe roan sacks sang sapling seller sealer shove sleet slender snob sped spitting stale stall stalk stem stole stoke stow stove stool strove swedge thee thorn toon town trait trout twee vender vendor wafer waltz weaving wether windrow woven " +
  "aground bald balm beat beech bide bleach boar boast bolt bout brass bread breed brook bull butler cape carp carried carrier cast child chili cite cleaner clock cloak clover coffer cream crouch dodge doom driven easing fling grasp gross inland lame leaven limp loop looping lump meddle mourning muddle palate park parka party person personal petty plating pork probable rally regal reins ridge ridging roam roar roots ruin sane sank shapes simmer skimming slip snip soda sole soy sparing sprang sprint sprung strip summed swiss tale tart task thirst thorough torn tree trek trough trout wader wail walker waltz wasting weaving widow winner " +
  "upstairs using valley vase vegetables vehicle very vest view visit voice waist waiter waking wallpaper wander warmth wash washing waste watch watching water waving weather wear weather week weekend well west wheat whether while whistle whole whose wide width wife wild wind windmill windshield wine wing wings wish within wood wooden wool word work working world worn worry worse wrap write writing wrong yard yellow young"
).split(" ");

export function checkEnglishDescription(text: string, scene: Scene, vocabulary: EnglishVocabulary = { nouns: new Map(), words: [] }): Feedback {
  const { words, gaps } = splitText(text, "en");
  const lower = words.map((word) => word.toLowerCase().replace("’", "'"));
  const things = scene.things.flatMap((thing) => {
    const english = englishThing(thing);
    return english ? [{ thing, english }] : [];
  });

  // Nouns (true = plural). "living room" also counts as "room".
  const nouns = new Map(vocabulary.nouns);
  for (const { english } of things) {
    for (const name of namesOf(english)) nouns.set(name.split(" ").at(-1)!, name !== english.word && !english.also.includes(name));
  }
  const uncountable = new Set(things.filter(({ english }) => english.article === "").map(({ english }) => english.word));
  uncountable.delete("coffee"); // "a coffee" is fine

  const pictureWords = things.flatMap(({ english }) => namesOf(english)).flatMap((name) => name.split(" "));
  const known = new Set([
    ...COMMON, ...LOOK_ALIKES, ...ALL_PICTURE_WORDS, ...nouns.keys(), ...vocabulary.words, ...OTHER_VERBS, ...BE,
    ...Object.entries(VERBS).flatMap(([base, forms]) => [base, ...forms]),
    ...[...scene.solution, ...englishVerbs(scene)].flatMap((phrase) => splitText(phrase.en, "en").words.map((word) => word.toLowerCase())),
  ]);
  /** Known, also with an ending: "bigger", "slowly", "walked". */
  const isKnown = (word: string) =>
    known.has(word) || word.includes("'") || ["s", "es", "d", "ed", "r", "er", "est", "ly", "ing", "y"].some((end) => word.endsWith(end) && known.has(word.slice(0, -end.length)));

  const sentenceStart = words.map((_, i) => i === 0 || /[.!?]/.test(gaps[i]));
  const sentenceOf: number[] = [];
  words.forEach((_, i) => sentenceOf.push(i === 0 ? 0 : sentenceOf[i - 1] + (sentenceStart[i] ? 1 : 0)));
  /** The word at `i` directly follows the one before it: same sentence, no comma. */
  const follows = (i: number) => i > 0 && i < words.length && gaps[i].trim() === "";

  const corrections: Correction[] = [];
  const fixed = new Set<number>();
  function add(index: number, to: string, kind: Correction["kind"], why: string) {
    const right = sentenceStart[index] ? capitalise(to) : to;
    if (fixed.has(index) || words[index] === right) return;
    fixed.add(index);
    corrections.push({ index, from: words[index], to: right, kind, why });
  }

  // 1. Spelling of unknown words that are very close to one that fits the picture or is very common.
  // Short everyday words have too many right look-alikes, so only longer ones are suggested.
  const targets = [
    ...new Set([...pictureWords.filter((word) => word.length >= 4), ...COMMON.filter((word) => word.length >= 6), ...[...THIRD.keys(), ...ING].filter((word) => word.length >= 5)]),
  ].filter((word) => !word.includes("'"));
  words.forEach((word, i) => {
    const w = lower[i];
    if (WRONG_PLURALS[w]) {
      lower[i] = WRONG_PLURALS[w];
      add(i, lower[i], "grammar", t("Irregular plural: “{word}”.", { word: lower[i] }));
      return;
    }
    if (w.length < 4 || isKnown(w)) return;
    // A name like "Berlin" or "Anna".
    if (!sentenceStart[i] && word !== w && !targets.some((target) => editDistance(w, target) === 1)) return;
    const limit = w.length >= 9 ? 2 : 1;
    const best = targets
      .filter((target) => target[0] === w[0] && Math.abs(target.length - w.length) <= limit)
      .map((target) => ({ target, distance: editDistance(w, target) - (pictureWords.includes(target) ? 0.5 : 0) }))
      .filter(({ distance }) => distance <= limit)
      .sort((a, b) => a.distance - b.distance)[0];
    if (!best) return;
    lower[i] = best.target;
    add(i, best.target, "spelling", t("Spelling: “{word}”.", { word: best.target }));
  });

  // 2. Whole expressions that are different in German.
  lower.forEach((w, i) => {
    if (sentenceStart[i] && w === "on" && lower[i + 1] === "the" && ["picture", "photo", "image"].includes(lower[i + 2]) && follows(i + 1)) {
      add(i, "in", "grammar", t("In English you say “in the picture”, not “on”."));
    }
    if (w === "it" && lower[i + 1] === "gives" && follows(i + 1)) {
      const be = ["a", "an", "one", "the"].includes(lower[i + 2]) || uncountable.has(lower[i + 2]) ? "is" : "are";
      add(i, "there", "grammar", t("“Es gibt” is “there is” or “there are” in English."));
      add(i + 1, be, "grammar", t("“Es gibt” is “there is” or “there are” in English."));
      lower[i] = "there";
      lower[i + 1] = be;
    }
  });

  // 3. "there is" + one thing, "there are" + several things.
  lower.forEach((w, i) => {
    if (w !== "there" || !follows(i + 1)) return;
    const next = lower[i + 2];
    const nextIsPlural = SEVERAL.has(next) || (next === "some" && nouns.get(lower[i + 3]) === true);
    if (lower[i + 1] === "is" && nextIsPlural) add(i + 1, "are", "grammar", t("Use “there are” for several things."));
    const one = ["a", "an", "one"].includes(next) && !["lot", "few", "couple", "bunch"].includes(lower[i + 3]);
    if (lower[i + 1] === "are" && one) add(i + 1, "is", "grammar", t("Use “there is” for one thing."));
  });

  // 4. a / an, and no a / an with plurals and things you can't count.
  lower.forEach((w, i) => {
    const next = lower[i + 1];
    if ((w !== "a" && w !== "an") || !follows(i + 1)) return;
    const nounEnds = !follows(i + 2) || AFTER_NOUN.has(lower[i + 2]);
    if (nounEnds && nouns.get(next) === true) add(i, "some", "article", t("“{word}” is plural, so no “a” or “an”.", { word: next }));
    else if (nounEnds && uncountable.has(next)) add(i, "some", "article", t("You can't count “{word}”, so no “a” or “an”.", { word: next }));
    else if (w === "a" && startsVowel(next)) add(i, "an", "article", t("Before a vowel sound, “a” becomes “an”."));
    else if (w === "an" && !startsVowel(next)) add(i, "a", "article", t("Use “a”: “{word}” doesn't start with a vowel sound.", { word: next }));
  });

  // "two house" → "two houses": only for things in the picture, right before a pause or a small word.
  lower.forEach((w, i) => {
    const thing = things.find(({ english }) => english.word === w && english.plural)?.english;
    if (!thing || !SEVERAL.has(lower[i - 1]) || !follows(i) || (follows(i + 1) && !AFTER_NOUN.has(lower[i + 1]))) return;
    lower[i] = thing.plural!;
    add(i, thing.plural!, "grammar", t("Several things need the plural: “{word}”.", { word: thing.plural! }));
  });

  // 5. Verbs. Only right after the subject at the start of a sentence, where it is clear who does what.
  lower.forEach((w, i) => {
    if (sentenceStart[i]) {
      const subject = readSubject(i);
      if (subject) {
        const { verbAt, plural } = subject;
        const verb = lower[verbAt];
        const sentence = lower.filter((_, k) => sentenceOf[k] === sentenceOf[i]);
        if (!plural && verb in VERBS) add(verbAt, VERBS[verb][0], "grammar", t("With he, she, it or one thing, the verb ends in -s: “{word}”.", { word: VERBS[verb][0] }));
        else if (plural && THIRD.has(verb)) add(verbAt, THIRD.get(verb)!, "grammar", t("No -s with several people or things: “{word}”.", { word: THIRD.get(verb)! }));
        else if (ING.has(verb) && !sentence.some(isBe)) {
          const to = `${plural ? "are" : "is"} ${verb}`;
          add(verbAt, to, "grammar", t("What is happening right now: is or are + verb with -ing: “{word}”.", { word: to }));
        }
      }
    }
    // "is play" → "is playing"
    if (["is", "are", "it's", "he's", "she's"].includes(w) && lower[i - 1] !== "there" && follows(i + 1) && lower[i + 1] in VERBS) {
      const ing = VERBS[lower[i + 1]][1];
      add(i + 1, ing, "grammar", t("What is happening right now: is or are + verb with -ing: “{word}”.", { word: `${w.includes("'") ? "is" : w} ${ing}` }));
    }
  });

  // 6. Capital letters.
  words.forEach((word, i) => {
    if (/^i($|['’])/.test(word)) add(i, capitalise(word), "capital", t("“I” always has a capital letter."));
    else if (sentenceStart[i] && word !== capitalise(word)) add(i, word, "capital", t("Start each sentence with a capital letter."));
    else if (!sentenceStart[i] && nouns.has(lower[i]) && word === capitalise(word) && word !== lower[i]) {
      add(i, lower[i], "capital", t("Nouns start with a small letter in English: “{word}”.", { word: lower[i] }));
    }
  });

  corrections.sort((x, y) => x.index - y.index);
  const corrected = gaps.map((gap, i) => gap + (corrections.find((c) => c.index === i)?.to ?? words[i] ?? "")).join("");

  // Content and general tips.
  const sentences = words.length === 0 ? 0 : sentenceOf[words.length - 1] + 1;
  const line = ` ${lower.join(" ")} `;
  const named = things.filter(({ english }) => namesOf(english).some((name) => line.includes(` ${name} `)));
  const mentioned = named.map(({ thing }) => thing);
  const missing = scene.things.filter((thing) => !mentioned.includes(thing));
  const notes: string[] = [];
  if (sentences === 1) notes.push(t("Write 2–3 sentences: say what you see, where it is, and what is happening."));
  if (sentences > 0 && !/[.!?]["”’)]*\s*$/.test(text)) notes.push(t("End each sentence with a full stop (.)."));
  for (let s = 0; s < sentences; s++) {
    const inSentence = lower.filter((_, i) => sentenceOf[i] === s);
    const hasVerb = inSentence.some((w) => isBe(w) || OTHER_VERBS.has(w) || w in VERBS || THIRD.has(w) || ING.has(w) || (/(s|ed|ing|n't)$/.test(w) && !nouns.has(w) && !COMMON.includes(w)) || w === "looks" || w === "seems");
    if (!hasVerb) {
      notes.push(t("Every sentence needs a verb, e.g. “is”, “are”, “has”. Check sentence {n}.", { n: s + 1 }));
      break;
    }
  }
  if (mentioned.length === 0) notes.push(t("Name things you can see, e.g. {things}.", { things: things.slice(0, 2).map(({ english }) => `${english.article} ${english.word}`.trim()).join(", ") }));
  else if (mentioned.length === 1) notes.push(t("Try to mention 2–3 things in the picture."));

  const verdict = corrections.length === 0 && notes.length === 0 ? "great" : corrections.length <= 2 && sentences >= 2 ? "good" : "keep-going";
  return { sentences, mentioned, missing, corrections, corrected, notes, verdict };

  /** The subject that starts at `start` ("The small dog", "Two birds", "He") and where its verb is, or null if unclear. */
  function readSubject(start: number): { verbAt: number; plural: boolean } | null {
    if (["he", "she", "it"].includes(lower[start])) return follows(start + 1) ? { verbAt: start + 1, plural: false } : null;
    const several = SEVERAL.has(lower[start]) || lower[start] === "some";
    if (!several && !DETERMINERS.has(lower[start])) return null;
    // Up to two adjectives, then the noun, then the verb.
    for (let i = start + 1; i <= start + 3; i++) {
      if (!follows(i) || !follows(i + 1)) return null;
      const plural = nouns.get(lower[i]);
      if (plural === undefined) continue;
      if (nouns.has(lower[i + 1]) && !(lower[i + 1] in VERBS)) continue; // "the traffic light", "the park bench"
      return several && !plural ? null : { verbAt: i + 1, plural };
    }
    return null;
  }
}
