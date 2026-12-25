/**
 * Tap-to-translate for the tutor: the meaning of every word the tutor says (English course: glossaryEnglish.ts).
 * Keys are lowercase. `note` is the short "word breakdown" (grammar, word family).
 * Words that aren't here are looked up in the app's word lists instead.
 * A test checks that every word in scenarios.ts is covered.
 */
import { getCourse, type Course } from "../../core/course.ts";
import { ENGLISH_GLOSSARY } from "./glossaryEnglish.ts";

export type GlossaryEntry = { en: string; note?: string };
/** What a tapped word means, in the learner's own language. */
export type MeaningEntry = { meaning: string; note?: string };

export const GLOSSARY: Record<string, GlossaryEntry> = {
  abend: { en: "evening", note: "der Abend. „Guten Abend“ = good evening." },
  alles: { en: "everything / all", note: "„Alles klar“ = all right, got it." },
  auch: { en: "too / also" },
  aus: { en: "from / out of", note: "„Ich komme aus …“ = I'm from …" },
  bar: { en: "cash", note: "„bar zahlen“ = pay cash." },
  bin: { en: "am", note: "From sein (to be): ich bin, du bist, er/sie ist." },
  bis: { en: "until", note: "„Bis morgen!“ = see you tomorrow!" },
  bitte: { en: "please / you're welcome", note: "„Bitte schön!“ = you're welcome / here you go." },
  cool: { en: "cool" },
  danach: { en: "afterwards" },
  danke: { en: "thanks", note: "„Danke schön“ = thank you very much." },
  darf: { en: "may", note: "From dürfen. „Was darf es sein?“ = What can I get you?" },
  das: { en: "that / the", note: "Article for neuter nouns (das Brot), or „that“ (Das macht …)." },
  der: { en: "the", note: "Article for masculine nouns (der Zug). After neben it means „the“ for feminine nouns too: neben der Küche." },
  die: { en: "the", note: "Article for feminine nouns (die Toilette) and all plurals." },
  direkt: { en: "direct / directly" },
  du: { en: "you (informal)", note: "Use du with friends, family, children and classmates." },
  einfach: { en: "one-way / simple", note: "At the station: „einfach“ = a one-way ticket." },
  entschuldigung: { en: "sorry / excuse me", note: "„Entschuldigung, wie bitte?“ = Sorry, could you say that again?" },
  es: { en: "it" },
  etwas: { en: "something" },
  euro: { en: "euro(s)", note: "No plural ending with prices: 3 Euro." },
  fahren: { en: "to go / to travel (by vehicle)", note: "ich fahre, du fährst, er/sie fährt." },
  fahrkarte: { en: "ticket", note: "die Fahrkarte (plural: Fahrkarten)." },
  freut: { en: "pleases", note: "„Freut mich!“ = Nice to meet you!" },
  für: { en: "for" },
  fährt: { en: "goes / leaves", note: "From fahren: er/sie/es fährt." },
  gern: { en: "gladly / sure", note: "„Gern!“ = sure, with pleasure. „Ich lese gern“ = I like reading." },
  genau: { en: "exactly" },
  gleis: { en: "platform / track", note: "das Gleis (plural: Gleise)." },
  groß: { en: "big / large" },
  gut: { en: "good" },
  gute: { en: "good", note: "gut with an ending: „Gute Reise!“ = have a good trip." },
  guten: { en: "good", note: "In greetings: Guten Morgen / Tag / Abend." },
  hallo: { en: "hello / hi" },
  hamburg: { en: "Hamburg", note: "A big city in the north of Germany." },
  heißt: { en: "are called", note: "From heißen. „Wie heißt du?“ = What's your name?" },
  helfen: { en: "to help" },
  hier: { en: "here" },
  hin: { en: "there (going)", note: "„hin und zurück“ = there and back = a return ticket." },
  hinten: { en: "at the back" },
  ich: { en: "I" },
  ihnen: { en: "you (formal)", note: "Form of Sie after some verbs: „Kann ich Ihnen helfen?“" },
  ihre: { en: "your (formal)", note: "„Ihre Fahrkarte“ = your ticket." },
  im: { en: "in the", note: "Short for „in dem“." },
  ist: { en: "is", note: "From sein (to be)." },
  ja: { en: "yes" },
  jetzt: { en: "now" },
  kann: { en: "can", note: "From können: ich kann, du kannst." },
  karte: { en: "card", note: "die Karte. „mit Karte“ = by card." },
  kein: { en: "no / not a", note: "„Kein Problem“ = no problem." },
  klar: { en: "clear / sure", note: "„Ja, klar.“ = Yes, sure." },
  klein: { en: "small" },
  komme: { en: "come", note: "From kommen: ich komme, du kommst." },
  kommst: { en: "(you) come", note: "From kommen. „Woher kommst du?“ = Where are you from?" },
  kommt: { en: "comes", note: "„Kommt sofort!“ = coming right up!" },
  kurs: { en: "course / class", note: "der Kurs." },
  küche: { en: "kitchen", note: "die Küche." },
  lena: { en: "Lena (a girl's name)" },
  links: { en: "(on the) left" },
  macht: { en: "makes / comes to", note: "„Das macht 3 Euro“ = that's 3 euros." },
  machst: { en: "(you) do", note: "From machen. „Was machst du gern?“ = What do you like doing?" },
  mich: { en: "me" },
  mit: { en: "with / by", note: "„mit Karte“ = by card." },
  mitnehmen: { en: "to take away", note: "„zum Mitnehmen“ = to go / take away." },
  morgen: { en: "tomorrow / morning", note: "morgen = tomorrow; der Morgen = the morning („Guten Morgen“)." },
  möchten: { en: "would like", note: "Polite form of mögen. Sie möchten, ich möchte." },
  natürlich: { en: "of course" },
  nein: { en: "no" },
  neben: { en: "next to" },
  noch: { en: "still / else", note: "„Sonst noch etwas?“ = anything else? „Schönen Tag noch!“ = have a nice day!" },
  oder: { en: "or" },
  problem: { en: "problem", note: "das Problem." },
  reise: { en: "trip / journey", note: "die Reise. „Gute Reise!“ = have a good trip." },
  schön: { en: "nice / beautiful", note: "„Danke schön“ = thank you very much." },
  schönen: { en: "nice", note: "schön with an ending: „Schönen Tag noch!“" },
  sein: { en: "be", note: "„Was darf es sein?“ = What can I get you? (literally: what may it be?)" },
  sie: { en: "you (formal) / she / they", note: "Capital Sie = polite „you“, used with strangers and in shops." },
  sofort: { en: "right away" },
  sonst: { en: "else / otherwise" },
  super: { en: "great" },
  tag: { en: "day", note: "der Tag. „Guten Tag“ = hello (daytime)." },
  toilette: { en: "toilet / bathroom", note: "die Toilette (plural: Toiletten)." },
  trinken: { en: "to drink" },
  uhr: { en: "o'clock / clock", note: "„um 10 Uhr“ = at 10 o'clock." },
  um: { en: "at (a time)", note: "„um acht Uhr“ = at eight o'clock." },
  und: { en: "and" },
  vier: { en: "four" },
  von: { en: "from" },
  was: { en: "what" },
  wann: { en: "when" },
  wie: { en: "how", note: "„Wie heißt du?“ = What's your name? (literally: how are you called?)" },
  wo: { en: "where" },
  woher: { en: "where from" },
  wohin: { en: "where to" },
  wohnst: { en: "(you) live", note: "From wohnen: ich wohne, du wohnst." },
  zahlen: { en: "to pay" },
  zug: { en: "train", note: "der Zug (plural: Züge)." },
  zum: { en: "to the / for", note: "Short for „zu dem“. „zum Mitnehmen“ = to take away." },
  zurück: { en: "back", note: "„hin und zurück“ = a return ticket." },
  zwanzig: { en: "twenty" },
};

/** Splits a line into words and the spaces/punctuation between them (for tappable words). */
export function splitWords(text: string): { text: string; isWord: boolean }[] {
  return text.split(/(\p{L}+(?:['’]\p{L}+)*)/u).filter((part) => part !== "").map((part) => ({ text: part, isWord: /\p{L}/u.test(part) }));
}

/** The glossary entry for a word as it appears in a sentence ("Möchten" → möchten). */
export function lookupGlossary(word: string, course: Course = getCourse()): MeaningEntry | undefined {
  const key = word.toLowerCase().replace("’", "'");
  if (course === "en") return ENGLISH_GLOSSARY[key];
  const entry = GLOSSARY[key];
  return entry && { meaning: entry.en, note: entry.note };
}
