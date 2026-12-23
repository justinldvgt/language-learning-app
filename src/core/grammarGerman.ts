/**
 * The short grammar notes (grammar.ts) in German, for learners who use the app in German.
 * Most notes follow a few patterns, so each English phrase is replaced by its German one.
 * grammarGerman.test.ts checks every word of the course for leftover English.
 */
import { getAppLanguage } from "./i18n/index.ts";

/** Order matters: longer phrases first. */
const PHRASES: [string | RegExp, string][] = [
  // Nouns
  ["This word is plural, and the plural article is always die.", "Dieses Wort steht im Plural, und da ist der Artikel immer **die**."],
  ["Nouns ending in -chen or -lein are always das.", "Nomen auf **-chen** oder **-lein** sind immer **das**."],
  ["Nouns ending in -ung are always die.", "Nomen auf **-ung** sind immer **die**."],
  ["Nouns ending in -heit, -keit or -schaft are always die.", "Nomen auf **-heit**, **-keit** oder **-schaft** sind immer **die**."],
  ["Nouns ending in -ion or -tät are die.", "Nomen auf **-ion** oder **-tät** sind **die**."],
  ["Female forms ending in -in (plural -innen) are die.", "Weibliche Formen auf **-in** (Plural **-innen**) sind **die**."],
  ["Days of the week, months and seasons are der.", "Wochentage, Monate und Jahreszeiten sind **der**."],
  ["Nouns ending in -ling or -ismus are der.", "Nomen auf **-ling** oder **-ismus** sind **der**."],
  ["Nouns from Latin ending in -um are usually das.", "Nomen aus dem Lateinischen auf **-um** sind meistens **das**."],
  ["Most nouns ending in -e are die (but watch out: der Junge, der Name …).", "Die meisten Nomen auf **-e** sind **die** (aber Achtung: der Junge, der Name …)."],
  [/Every noun has a gender: .*/, "Jedes Nomen hat ein Genus: **der** (maskulin), **die** (feminin), **das** (neutral). Oft gibt es keine Regel, also lerne jedes Nomen mit seinem Artikel."],
  ["In the plural the article is always die.", "Im Plural ist der Artikel immer **die**."],
  [/Watch the special letters .*/, "Achte auf die Buchstaben **ä, ö, ü, ß**. Wenn du sie nicht tippen kannst: ae, oe, ue, ss."],
  // Verbs
  [/Vowel change (\S+ → \S+):/, "Vokalwechsel $1:"],
  [/After (ß|z|ss|s) the du-form only adds -t\./, "Nach $1 bekommt die du-Form nur ein **-t**."],
  ["It takes the dative:", "Danach steht der Dativ:"],
  ["aus + country or city:", "aus + Land oder Stadt:"],
  [/^(\p{L}+)- never splits off:/u, "Die Vorsilbe $1- bleibt immer am Verb:"],
  [/The stem ends in -(\w), so add an e:/, "Der Stamm endet auf -$1, also kommt ein e dazu:"],
  ["With auf:", "Mit auf:"],
  ["Verbs ending in -ern add only -n for wir:", "Verben auf -ern haben bei wir nur ein -n:"],
  ["Verbs ending in -eln:", "Verben auf -eln:"],
  ["(older forms:", "(ältere Formen:"],
  ["Separable and reflexive:", "Trennbar und reflexiv:"],
  ["(vor goes to the end)", "(**vor** steht am Ende)"],
  [/Separable, and (\S+ → \S+):/, "Trennbar und $1:"],
  ["Separable:", "Trennbar:"],
  [/The prefix (\p{L}+) does not split off here\./u, "Die Vorsilbe **$1** bleibt hier am Verb."],
  [/^(\p{L}+) does not split off here:/u, "Die Vorsilbe $1 bleibt hier am Verb:"],
  [/The prefix (\p{L}+) goes to the end( of the sentence)?\./u, "Die Vorsilbe **$1** steht am Ende."],
  ["The part kennen goes to the end.", "Der Teil **kennen** steht am Ende."],
  [/The opposite is (\p{L}+)\./u, "Das Gegenteil ist **$1**."],
  ["The other verb goes to the end:", "Das andere Verb steht am Ende:"],
  ["Careful: ich will = I want, not I will.", "Achtung: Das englische „I will“ bedeutet etwas anderes."],
  ["Modal verb:", "Modalverb:"],
  ["Irregular:", "Unregelmäßig:"],
  ["Regular in the present tense:", "Regelmäßig im Präsens:"],
  ["Reflexive, with an: Ich erinnere mich an dich = I remember you.", "Reflexiv, mit an: Ich erinnere mich an dich."],
  ["Reflexive, with um:", "Reflexiv, mit um:"],
  [/Reflexive, and (\S+ → \S+):/, "Reflexiv und $1:"],
  ["Reflexive:", "Reflexiv:"],
  ["Only gehen changes, and spazieren goes to the end:", "Nur gehen ändert sich, spazieren steht am Ende:"],
  ["Usually only er/es and sie:", "Meistens nur mit er/es und sie:"],
  ["Add an e so you can say it:", "Mit einem e lässt es sich sprechen:"],
  [/Only used with es: (.*) = .*/, "Nur mit es: $1."],
  ["Only used for things: Was passiert? = What's happening?", "Nur für Dinge und Ereignisse: Was passiert?"],
  ["Used for things:", "Für Dinge:"],
  [/^Ich kündige = .*/, "Ich kündige = Ich gebe meine Arbeit auf. Ich kündige den Vertrag = Ich beende den Vertrag."],
  [/^This is the infinitive .*/, "Das ist der Infinitiv (die Form im Wörterbuch). Die meisten deutschen Verben enden auf **-en**."],
  // Numbers
  ["Counting: eins. Before a noun:", "Beim Zählen: eins. Vor einem Nomen:"],
  [/^(\d+) drops the s:/, "Bei $1 fällt das s weg:"],
  [/^(\d+) drops -en:/, "Bei $1 fällt -en weg:"],
  ["Tens end in -zig:", "Zehner enden auf -zig:"],
  ["(but 30 = dreißig)", "(aber 30 = dreißig)"],
  ["30 is the exception: dreißig with ß, not -zig.", "30 ist die Ausnahme: dreißig mit ß, nicht -zig."],
  [/^You can say (\p{L}+) or (\p{L}+)\./u, "Man kann **$1** oder **$2** sagen."],
  ["hundertzwanzig, one word.", "hundertzwanzig, ein Wort."],
  ["Numbers are written as one word.", "Solche Zahlen schreibt man als ein Wort."],
  [/^21–99: .*/, "21–99: Die Einer kommen zuerst, verbunden mit **und**: einundzwanzig = ein + und + zwanzig."],
  ["the number + zehn:", "die Zahl + zehn:"],
  // Phrases
  [/^German uses haben \(to have\): (.*) = .*/, "Im Deutschen mit haben: $1."],
  [/^Bitte means both .*/, "**Bitte** sagt man, wenn man um etwas bittet, und als Antwort auf „Danke“."],
  [/^Entschuldigung = .*/, "**Entschuldigung** sagt man, um jemanden anzusprechen. **Es tut mir leid** sagt man, wenn man etwas bedauert."],
  [/^Es tut mir leid = .*/, "**Es tut mir leid** sagt man, wenn man etwas bedauert. **Entschuldigung** sagt man, um jemanden anzusprechen."],
  [/^wie viel for .*/, "**wie viel** bei Dingen, die man nicht zählen kann (wie viel Geld?), **wie viele** bei Dingen, die man zählen kann (wie viele Äpfel?)."],
  [/^wie viele for .*/, "**wie viele** bei Dingen, die man zählen kann (wie viele Äpfel?), **wie viel** bei Dingen, die man nicht zählen kann (wie viel Geld?)."],
  ["Ich heiße Anna = My name is Anna. Asking:", "Ich heiße Anna. So fragt man:"],
  [/^Formal: .*/, "Formell: für Fremde, bei der Arbeit und in Geschäften. Die höfliche Anrede ist **Sie** (immer mit großem S)."],
  [/^Informal: .*/, "Informell: für Freunde, Familie und Kinder (du)."],
  // Adjectives and adverbs
  [/^Order numbers add .*/, "Ordnungszahlen haben die Endung **-te**: zweite, vierte … (ab 20 **-ste**: zwanzigste). Unregelmäßig: erste, dritte."],
  ["Always has an ending:", "Hat immer eine Endung:"],
  ["After sein the adjective doesn't change:", "Nach sein ändert sich das Adjektiv nicht:"],
  ["Before a noun it gets an ending:", "Vor einem Nomen bekommt es eine Endung:"],
  [/^The verb is always in 2nd position\. .*? after the verb:/, "Das Verb steht immer an zweiter Stelle. Steht ein Zeitwort am Anfang, rückt das Subjekt hinter das Verb:"],
  ["Question word: it comes first, and the verb follows right after it:", "Fragewort: Es steht am Anfang, und gleich danach kommt das Verb:"],
  [/^wer changes its form: .*/, "**wer** ändert seine Form: Wer ist das? (Nominativ), Wen siehst du? (Akkusativ), Wem hilfst du? (Dativ)."],
  ["nicht makes a sentence negative. With a noun and ein or no article, use kein:", "**nicht** verneint einen Satz. Bei einem Nomen mit ein oder ohne Artikel nimmt man **kein**:"],
  ["Adverbs never change their form.", "Adverbien ändern ihre Form nie."],
];

/** The German version of a note. */
export function germanNote(note: string): string {
  return PHRASES.reduce((text, [from, to]) => text.replace(from, to), note);
}

/** The note in the app language. */
export function noteInAppLanguage(note: string): string {
  return getAppLanguage() === "de" ? germanNote(note) : note;
}
