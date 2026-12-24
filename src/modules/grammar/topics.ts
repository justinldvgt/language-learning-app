/**
 * The grammar topics of the German course (English course: topicsEnglish.ts): rule, examples and exercise questions.
 *
 * How to write one:
 * - `text` contains exactly one gap: "___".
 * - `options[0]` is the CORRECT answer (the app shuffles them). Only one option may be right.
 * - `why` explains the answer in one short sentence.
 * - Marks: **bold** = important, *italic* = the language you learn. In examples, bold marks the grammar point.
 */
import type { Level } from "../../core/content/types.ts";

/** `translation`: the solved sentence in the language the learner already speaks. */
export type Question = { text: string; translation: string; options: string[]; why: string };
export type GrammarTopic = {
  /** Never change it: progress is saved by id. */
  id: string;
  level: Level;
  title: string;
  summary: string;
  rules: string[];
  examples: { de: string; en: string }[];
  questions: Question[];
};

export const TOPICS: GrammarTopic[] = [
  {
    id: "present-tense",
    level: "A1",
    title: "Verb endings",
    summary: "The ending of the verb shows who is doing something.",
    rules: [
      "Take the verb without **-en**: *wohnen → wohn-*.",
      "Add the ending: *ich* **-e**, *du* **-st**, *er/sie/es* **-t**, *wir* **-en**, *ihr* **-t**, *sie/Sie* **-en**.",
      "If the stem ends in **-t** or **-d**, *du*, *er/sie/es* and *ihr* need an extra **e**: *du arbeitest, er arbeitet*.",
    ],
    examples: [
      { de: "Ich **wohne** in Berlin.", en: "I live in Berlin." },
      { de: "Du **lernst** Deutsch.", en: "You are learning German." },
      { de: "Wir **spielen** Fußball.", en: "We play football." },
    ],
    questions: [
      { text: "Ich ___ in Hamburg.", translation: "I live in Hamburg.", options: ["wohne", "wohnst", "wohnt"], why: "With *ich*, the ending is **-e**." },
      { text: "Du ___ sehr schnell.", translation: "You learn very quickly.", options: ["lernst", "lerne", "lernt"], why: "With *du*, the ending is **-st**." },
      { text: "Anna ___ Tee.", translation: "Anna drinks tea.", options: ["trinkt", "trinke", "trinken"], why: "*Anna* is *sie* (she), so the ending is **-t**." },
      { text: "Wir ___ in Köln.", translation: "We work in Cologne.", options: ["arbeiten", "arbeitet", "arbeite"], why: "With *wir*, the ending is **-en**." },
      { text: "Er ___ in einer Bank.", translation: "He works in a bank.", options: ["arbeitet", "arbeite", "arbeiten"], why: "*er* needs **-t**. After the *t* in *arbeit-* comes an extra **e**." },
      { text: "___ ihr Fußball?", translation: "Do you play football? (to friends)", options: ["Spielt", "Spielen", "Spielst"], why: "With *ihr*, the ending is **-t**." },
      { text: "Meine Eltern ___ Musik.", translation: "My parents are listening to music.", options: ["hören", "hört", "höre"], why: "*Meine Eltern* are *sie* (they), so the ending is **-en**." },
      { text: "___ Sie Kaffee?", translation: "Do you drink coffee? (formal)", options: ["Trinken", "Trinkt", "Trinkst"], why: "The formal *Sie* always takes **-en**." },
    ],
  },
  {
    id: "sein-haben",
    level: "A1",
    title: "sein and haben",
    summary: "To be and to have: the two most important verbs are irregular.",
    rules: [
      "**sein** (to be): *ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind*.",
      "**haben** (to have): *ich habe, du hast, er/sie/es hat, wir haben, ihr habt, sie/Sie haben*.",
      "Hunger and thirst use **haben**: *Ich habe Durst.* Age uses **sein**, as in English: *Er ist 30.*",
    ],
    examples: [
      { de: "Das Wetter **ist** schön.", en: "The weather is nice." },
      { de: "Sie **hat** einen Bruder.", en: "She has a brother." },
      { de: "Wir **haben** Zeit.", en: "We have time." },
    ],
    questions: [
      { text: "Ich ___ müde.", translation: "I am tired.", options: ["bin", "habe", "ist"], why: "“I am” is *ich bin*." },
      { text: "Ich ___ Hunger.", translation: "I am hungry.", options: ["habe", "bin", "hat"], why: "German says “I have hunger”: *ich habe Hunger*." },
      { text: "Du ___ sehr nett.", translation: "You are very nice.", options: ["bist", "hast", "ist"], why: "“You are” is *du bist*." },
      { text: "Lena ___ einen Hund.", translation: "Lena has a dog.", options: ["hat", "ist", "habe"], why: "“She has” is *sie hat*." },
      { text: "Wir ___ aus Kanada.", translation: "We are from Canada.", options: ["sind", "haben", "seid"], why: "“We are” is *wir sind*." },
      { text: "___ ihr zu Hause?", translation: "Are you at home? (to friends)", options: ["Seid", "Sind", "Habt"], why: "With *ihr*, *sein* becomes **seid**." },
      { text: "Meine Eltern ___ ein Auto.", translation: "My parents have a car.", options: ["haben", "sind", "hat"], why: "*Meine Eltern* are “they”: *sie haben*." },
      { text: "Ich ___ 25 Jahre alt.", translation: "I am 25 years old.", options: ["bin", "habe", "hat"], why: "Age uses *sein*, as in English: *ich bin*." },
    ],
  },
  {
    id: "articles",
    level: "A1",
    title: "der, die, das and ein, eine",
    summary: "Every noun has a gender, and the article shows it.",
    rules: [
      "“The” is **der** (masculine), **die** (feminine) or **das** (neuter). Learn every noun with its article.",
      "“A” is **ein** for *der* and *das* words, and **eine** for *die* words.",
      "In the plural, “the” is always **die**: *die Bücher*.",
      "Some endings help: **-ung**, **-heit** and **-keit** are *die*, **-chen** is *das*.",
    ],
    examples: [
      { de: "**Der** Tisch und **die** Lampe sind neu.", en: "The table and the lamp are new." },
      { de: "Das ist **ein** Tisch und das ist **eine** Lampe.", en: "That is a table and that is a lamp." },
      { de: "**Das** Buch ist gut. **Die** Bücher sind gut.", en: "The book is good. The books are good." },
    ],
    questions: [
      { text: "___ Tisch ist neu.", translation: "The table is new.", options: ["Der", "Die", "Das"], why: "*Tisch* is masculine: **der** Tisch." },
      { text: "___ Lampe ist schön.", translation: "The lamp is beautiful.", options: ["Die", "Der", "Das"], why: "*Lampe* is feminine: **die** Lampe." },
      { text: "___ Kind spielt.", translation: "The child is playing.", options: ["Das", "Der", "Die"], why: "*Kind* is neuter: **das** Kind." },
      { text: "Das ist ___ Frau.", translation: "That is a woman.", options: ["eine", "ein"], why: "*die* Frau, so “a” is **eine**." },
      { text: "Das ist ___ Haus.", translation: "That is a house.", options: ["ein", "eine"], why: "*das* Haus, so “a” is **ein**." },
      { text: "___ Wohnung ist groß.", translation: "The flat is big.", options: ["Die", "Der", "Das"], why: "Nouns with **-ung** are *die*." },
      { text: "___ Mädchen heißt Lena.", translation: "The girl is called Lena.", options: ["Das", "Die", "Der"], why: "Nouns with **-chen** are always *das*, even for a girl." },
      { text: "___ Bücher sind interessant.", translation: "The books are interesting.", options: ["Die", "Das", "Der"], why: "*das Buch*, but in the plural always **die**." },
    ],
  },
  {
    id: "verb-second",
    level: "A1",
    title: "The verb comes second",
    summary: "Start with something other than the subject, and subject and verb swap.",
    rules: [
      "In a statement, the verb is always in **second position**.",
      "Start with a time or a place, and the subject moves **behind the verb**.",
      "Second means the second **idea**, not the second word: *Am Montag* is one idea.",
    ],
    examples: [
      { de: "Ich **gehe** heute ins Kino.", en: "I'm going to the cinema today." },
      { de: "Heute **gehe** ich ins Kino.", en: "Today I'm going to the cinema." },
      { de: "Am Montag **arbeitet** Paul nicht.", en: "On Monday Paul isn't working." },
    ],
    questions: [
      { text: "Morgen ___ nach Berlin.", translation: "Tomorrow I'm going to Berlin.", options: ["fahre ich", "ich fahre"], why: "*Morgen* is in first position, so the verb comes next." },
      { text: "Am Wochenende ___ Fußball.", translation: "At the weekend we play football.", options: ["spielen wir", "wir spielen"], why: "*Am Wochenende* is one idea, so the verb comes next." },
      { text: "Heute ___ Pizza.", translation: "Today I'm eating pizza.", options: ["esse ich", "ich esse"], why: "A time comes first, so the subject moves behind the verb." },
      { text: "Im Sommer ___ oft im See.", translation: "In summer Paul often swims in the lake.", options: ["schwimmt Paul", "Paul schwimmt"], why: "*Im Sommer* takes first position, then comes the verb." },
      { text: "Um acht Uhr ___.", translation: "The film starts at eight.", options: ["beginnt der Film", "der Film beginnt"], why: "*Um acht Uhr* is one idea, so *beginnt* comes second." },
      { text: "Meine Schwester ___.", translation: "My sister lives in Bonn.", options: ["wohnt in Bonn", "in Bonn wohnt"], why: "*Meine Schwester* is the first idea, so *wohnt* comes second." },
      { text: "In Deutschland ___ viel Brot.", translation: "In Germany people eat a lot of bread.", options: ["essen die Leute", "die Leute essen"], why: "A place comes first, so the verb comes next." },
      { text: "Dann ___ nach Hause.", translation: "Then we go home.", options: ["gehen wir", "wir gehen"], why: "*Dann* takes first position, so the verb comes next." },
    ],
  },
  {
    id: "questions",
    level: "A1",
    title: "Asking questions",
    summary: "The verb moves forward, and there is no word for “do”.",
    rules: [
      "Yes/no question: the **verb comes first**. *Kommst du?*",
      "With a question word: **question word, verb, subject**. *Wie alt bist du?*",
      "German has no helper “do”: “Do you live here?” is *Wohnst du hier?*",
      "Careful: **wer** means who, **wo** means where. Also: *was* (what), *wann* (when), *wie* (how), *warum* (why).",
    ],
    examples: [
      { de: "**Kommst** du aus Kanada?", en: "Do you come from Canada?" },
      { de: "**Wo arbeitest** du?", en: "Where do you work?" },
      { de: "**Was trinkst** du?", en: "What are you drinking?" },
    ],
    questions: [
      { text: "___ du aus Österreich?", translation: "Do you come from Austria?", options: ["Kommst", "Tust", "Kommen"], why: "There is no word for “do”. The verb simply comes first." },
      { text: "___ wohnst du?", translation: "Where do you live?", options: ["Wo", "Wer", "Was"], why: "**Wo** means where. *Wer* means who." },
      { text: "___ ist das? – Das ist meine Mutter.", translation: "Who is that? – That's my mother.", options: ["Wer", "Wo", "Wann"], why: "**Wer** asks about a person." },
      { text: "___ heißt du?", translation: "What's your name?", options: ["Wie", "Was", "Wer"], why: "German asks “How are you called?”: **Wie** heißt du?" },
      { text: "Wann ___?", translation: "When does the film start?", options: ["beginnt der Film", "der Film beginnt"], why: "After the question word comes the verb." },
      { text: "Was ___ heute?", translation: "What are you doing today?", options: ["machst du", "du machst"], why: "Question word, verb, subject: *Was machst du …?*" },
      { text: "___ lernst du Deutsch?", translation: "Why are you learning German?", options: ["Warum", "Wann", "Wer"], why: "**Warum** means why." },
      { text: "___ kommst du? – Um sechs Uhr.", translation: "When are you coming? – At six.", options: ["Wann", "Wo", "Wer"], why: "**Wann** asks about the time." },
    ],
  },
  {
    id: "negation",
    level: "A1",
    title: "nicht or kein?",
    summary: "Two ways to say no: kein for “not a”, nicht for the rest.",
    rules: [
      "**kein** means “not a” or “no”. Use it for nouns with *ein* or without an article.",
      "**kein** gets the same endings as *ein*: *kein Auto, keine Zeit, keinen Hund*. In the plural: *keine Kinder*.",
      "**nicht** negates verbs, adjectives, and nouns with *der/die/das* or *mein, dein …*",
    ],
    examples: [
      { de: "Wir haben **kein** Auto.", en: "We don't have a car." },
      { de: "Das Auto ist **nicht** neu.", en: "The car isn't new." },
      { de: "Ich komme heute **nicht**.", en: "I'm not coming today." },
    ],
    questions: [
      { text: "Ich habe ___ Zeit.", translation: "I have no time.", options: ["keine", "nicht"], why: "*Zeit* has no article here, so use **keine**." },
      { text: "Der Kaffee ist ___ heiß.", translation: "The coffee isn't hot.", options: ["nicht", "kein"], why: "*heiß* is an adjective, so use **nicht**." },
      { text: "Das ist ___ Hund.", translation: "That isn't a dog.", options: ["kein", "nicht"], why: "“Not a” is **kein**." },
      { text: "Ich verstehe das ___.", translation: "I don't understand that.", options: ["nicht", "kein"], why: "You negate the verb, so use **nicht**." },
      { text: "Wir haben ___ Kinder.", translation: "We don't have children.", options: ["keine", "nicht", "kein"], why: "A plural without an article takes **keine**." },
      { text: "Das ist ___ mein Buch.", translation: "That isn't my book.", options: ["nicht", "kein"], why: "Before *mein*, use **nicht**." },
      { text: "Er trinkt ___ Bier.", translation: "He doesn't drink beer.", options: ["kein", "nicht", "keine"], why: "*das Bier* has no article here, so use **kein**." },
      { text: "Ich arbeite heute ___.", translation: "I'm not working today.", options: ["nicht", "keine"], why: "You negate the verb, so use **nicht**." },
    ],
  },
  {
    id: "accusative",
    level: "A1",
    title: "Accusative: der becomes den",
    summary: "The object of the sentence changes, but only for der words.",
    rules: [
      "The accusative marks the **direct object**: who or what gets the action?",
      "Only masculine words change: **der → den**, **ein → einen**, **mein → meinen**.",
      "*die*, *das* and the plural stay the same.",
      "The accusative always follows *es gibt* and *für, ohne, durch, gegen, um*.",
    ],
    examples: [
      { de: "Ich sehe **den** Mann.", en: "I see the man." },
      { de: "Er kauft **einen** Apfel und **eine** Banane.", en: "He is buying an apple and a banana." },
      { de: "Es gibt hier **einen** Park.", en: "There is a park here." },
    ],
    questions: [
      { text: "Ich kaufe ___ Apfel.", translation: "I'm buying an apple.", options: ["einen", "ein", "eine"], why: "*der Apfel* is the object: *ein* becomes **einen**." },
      { text: "Siehst du ___ Mann?", translation: "Do you see the man?", options: ["den", "der", "das"], why: "*der Mann* is the object: *der* becomes **den**." },
      { text: "Wir haben ___ Katze.", translation: "We have a cat.", options: ["eine", "einen", "ein"], why: "*die Katze* is feminine, so *eine* stays the same." },
      { text: "Es gibt hier ___ Supermarkt.", translation: "There is a supermarket here.", options: ["einen", "ein", "eine"], why: "After *es gibt* comes the accusative: *der Supermarkt* → **einen**." },
      { text: "Sie liest ___ Buch.", translation: "She is reading the book.", options: ["das", "den", "die"], why: "*das Buch* is neuter, so *das* stays the same." },
      { text: "Das Geschenk ist für ___ Vater.", translation: "The present is for my father.", options: ["meinen", "mein", "meine"], why: "After *für* comes the accusative: *mein Vater* → **meinen** Vater." },
      { text: "Ich trinke ___ Kaffee.", translation: "I'm drinking the coffee.", options: ["den", "der", "das"], why: "*der Kaffee* is the object: *der* becomes **den**." },
      { text: "___ Hund ist braun.", translation: "The dog is brown.", options: ["Der", "Den"], why: "The dog is the **subject** here, so *der* doesn't change." },
    ],
  },
  {
    id: "modal-verbs",
    level: "A1",
    title: "can, must, want: modal verbs",
    summary: "They send the second verb to the end of the sentence.",
    rules: [
      "The modal verb stands in second position, the other verb goes to the **end**, in its basic form.",
      "*ich* and *er/sie/es* have the same form, without an ending: *ich kann, er kann*.",
      "The most useful ones: **können** (can), **müssen** (must), **wollen** (want to), **dürfen** (be allowed to), **möchte** (would like to).",
    ],
    examples: [
      { de: "Ich **kann** gut **kochen**.", en: "I can cook well." },
      { de: "Er **muss** viel **lernen**.", en: "He has to study a lot." },
      { de: "Wir **möchten** Pizza **essen**.", en: "We would like to eat pizza." },
    ],
    questions: [
      { text: "Ich ___ gut schwimmen.", translation: "I can swim well.", options: ["kann", "kannst", "können"], why: "*ich kann*, without an ending." },
      { text: "Er ___ heute arbeiten.", translation: "He has to work today.", options: ["muss", "musst", "müssen"], why: "*er muss* has the same form as *ich muss*." },
      { text: "Ich möchte einen Kaffee ___.", translation: "I would like to drink a coffee.", options: ["trinken", "trinke", "trinkt"], why: "The second verb stands at the end in its basic form." },
      { text: "Wir ___ ins Kino gehen.", translation: "We want to go to the cinema.", options: ["wollen", "will", "wollt"], why: "With *wir*, the form is **wollen**." },
      { text: "Kannst du mir ___?", translation: "Can you help me?", options: ["helfen", "hilfst", "hilft"], why: "After *kannst*, the second verb stays in its basic form." },
      { text: "Anna will ___.", translation: "Anna wants to learn German.", options: ["Deutsch lernen", "lernen Deutsch"], why: "The second verb goes to the very end." },
      { text: "Hier ___ man nicht rauchen.", translation: "You are not allowed to smoke here.", options: ["darf", "darfst", "dürfen"], why: "*man* takes the *er* form: *man darf*." },
      { text: "Du ___ mehr schlafen.", translation: "You must sleep more.", options: ["musst", "muss", "müssen"], why: "With *du*, the ending is **-st**: *du musst*." },
    ],
  },
  {
    id: "separable-verbs",
    level: "A1",
    title: "Verbs that split in two",
    summary: "The little word in front of the verb jumps to the end.",
    rules: [
      "Verbs like **auf**stehen, **ein**kaufen and **an**rufen have a prefix that splits off.",
      "The verb stays in its normal place, the prefix goes to the **end**: *Ich stehe früh auf.*",
      "After a modal verb they stay together: *Ich muss früh aufstehen.*",
    ],
    examples: [
      { de: "Paul **steht** immer früh **auf**.", en: "Paul always gets up early." },
      { de: "Er **ruft** seine Mutter **an**.", en: "He is calling his mother." },
      { de: "Wir müssen heute **einkaufen**.", en: "We have to go shopping today." },
    ],
    questions: [
      { text: "Ich stehe um sieben Uhr ___.", translation: "I get up at seven.", options: ["auf", "an", "ein"], why: "“To get up” is **auf**stehen, so *auf* goes to the end." },
      { text: "___ du heute Abend fern?", translation: "Are you watching TV this evening?", options: ["Siehst", "Fernsiehst", "Sehen"], why: "*fernsehen* splits: *siehst … fern*." },
      { text: "Der Zug ___ um neun Uhr ab.", translation: "The train leaves at nine.", options: ["fährt", "abfährt", "fahren"], why: "*abfahren* splits: *fährt … ab*." },
      { text: "Ich rufe dich morgen ___.", translation: "I'll call you tomorrow.", options: ["an", "auf", "ein"], why: "“To call” is **an**rufen, so *an* goes to the end." },
      { text: "Wir gehen ins Kino. Kommst du ___?", translation: "We're going to the cinema. Are you coming along?", options: ["mit", "ab", "ein"], why: "“To come along” is **mit**kommen." },
      { text: "Wir ___ im Supermarkt ein.", translation: "We shop at the supermarket.", options: ["kaufen", "einkaufen", "kauft"], why: "*einkaufen* splits: *kaufen … ein*." },
      { text: "Ich muss heute ___.", translation: "I have to go shopping today.", options: ["einkaufen", "kaufen ein"], why: "After *muss*, the verb stays together." },
      { text: "___ bitte das Fenster auf!", translation: "Please open the window!", options: ["Mach", "Aufmach", "Machen"], why: "*aufmachen* splits: *mach … auf*." },
    ],
  },
  {
    id: "dative",
    level: "A2",
    title: "Dative after mit, bei, zu …",
    summary: "Some prepositions always change the article.",
    rules: [
      "After **mit, bei, von, zu, aus, nach** and **seit** always comes the dative.",
      "**der** and **das → dem**, **die → der**, plural **die → den**.",
      "*ein → einem*, *eine → einer*. In the plural, *meine → meinen*.",
      "Short forms: *zu dem* = **zum**, *zu der* = **zur**, *bei dem* = **beim**, *von dem* = **vom**.",
    ],
    examples: [
      { de: "Ich fahre mit **dem** Bus.", en: "I go by bus." },
      { de: "Sie wohnt bei **einer** Freundin.", en: "She lives with a friend." },
      { de: "Wir gehen **zum** Bahnhof.", en: "We are walking to the station." },
    ],
    questions: [
      { text: "Ich fahre mit ___ Auto.", translation: "I go by car.", options: ["dem", "das", "den"], why: "*mit* takes the dative: *das Auto* → **dem** Auto." },
      { text: "Er kommt aus ___ Schweiz.", translation: "He comes from Switzerland.", options: ["der", "die", "dem"], why: "*aus* takes the dative: *die Schweiz* → **der** Schweiz." },
      { text: "Wir gehen ___ Schule.", translation: "We are walking to school.", options: ["zur", "zum"], why: "*die Schule*: *zu der* becomes **zur**." },
      { text: "Ich spreche mit ___ Mann.", translation: "I'm talking to the man.", options: ["dem", "den", "der"], why: "*mit* takes the dative: *der Mann* → **dem** Mann." },
      { text: "Sie wohnt bei ___ Eltern.", translation: "She lives with her parents.", options: ["ihren", "ihre", "ihrer"], why: "*bei* takes the dative, and in the plural that is **-en**: *ihren Eltern*." },
      { text: "Das Geschenk ist von ___ Freund.", translation: "The present is from a friend.", options: ["einem", "einen", "ein"], why: "*von* takes the dative: *ein Freund* → **einem** Freund." },
      { text: "Ich muss ___ Arzt.", translation: "I have to go to the doctor.", options: ["zum", "zur"], why: "*der Arzt*: *zu dem* becomes **zum**." },
      { text: "Er lernt seit ___ Jahr Deutsch.", translation: "He has been learning German for a year.", options: ["einem", "ein", "einen"], why: "*seit* takes the dative: *ein Jahr* → **einem** Jahr." },
    ],
  },
  {
    id: "perfect-tense",
    level: "A2",
    title: "Talking about the past",
    summary: "The perfect tense: haben or sein, plus a verb form at the end.",
    rules: [
      "Use **haben** or **sein** in second position, and the past form at the **end**.",
      "Regular verbs: **ge-…-t** (*machen → gemacht*). Many common verbs: **ge-…-en** (*sehen → gesehen*).",
      "Most verbs use **haben**.",
      "Use **sein** for going from A to B (*gehen, fahren, kommen*) and also for *bleiben* (to stay).",
    ],
    examples: [
      { de: "Ich **habe** Pizza **gegessen**.", en: "I ate pizza." },
      { de: "Wir **sind** nach Berlin **gefahren**.", en: "We went to Berlin." },
      { de: "Was **hast** du gestern **gemacht**?", en: "What did you do yesterday?" },
    ],
    questions: [
      { text: "Ich ___ einen Salat gegessen.", translation: "I ate a salad.", options: ["habe", "bin", "hat"], why: "*essen* uses **haben**, like most verbs." },
      { text: "Wir ___ nach Wien gefahren.", translation: "We went to Vienna.", options: ["sind", "haben", "ist"], why: "Going from A to B uses **sein**." },
      { text: "Was hast du heute ___?", translation: "What did you do today?", options: ["gemacht", "machen", "gemachen"], why: "*machen* is regular: **ge-mach-t**." },
      { text: "Er ___ nach Hause gegangen.", translation: "He went home.", options: ["ist", "hat", "sind"], why: "*gehen* means going from A to B, so use **sein**." },
      { text: "Ich habe einen Film ___.", translation: "I watched a film.", options: ["gesehen", "geseht", "sehen"], why: "*sehen* is irregular: **ge-seh-en**." },
      { text: "___ du gut geschlafen?", translation: "Did you sleep well?", options: ["Hast", "Bist", "Hat"], why: "*schlafen* isn't going from A to B, so use **haben**." },
      { text: "Sie ist zu Hause ___.", translation: "She stayed at home.", options: ["geblieben", "gebleibt", "bleiben"], why: "*bleiben* is irregular: **geblieben**. It uses *sein*." },
      { text: "Ich habe viel ___.", translation: "I learned a lot.", options: ["gelernt", "gelernen", "lernen"], why: "*lernen* is regular: **ge-lern-t**." },
    ],
  },
  {
    id: "weil-dass",
    level: "A2",
    title: "weil and dass: verb at the end",
    summary: "Some linking words push the verb to the end.",
    rules: [
      "After **weil** (because), **dass** (that), **wenn** (if, when) and **ob** (whether), the verb goes to the **end**.",
      "There is always a **comma** before these words.",
      "After **und, aber, oder** and **denn**, the word order doesn't change.",
    ],
    examples: [
      { de: "Ich bleibe zu Hause, weil ich müde **bin**.", en: "I'm staying at home because I'm tired." },
      { de: "Ich glaube, dass er heute **kommt**.", en: "I think that he is coming today." },
      { de: "Ich bin müde, aber ich **gehe** ins Kino.", en: "I'm tired, but I'm going to the cinema." },
    ],
    questions: [
      { text: "Ich bleibe zu Hause, weil ich ___.", translation: "I'm staying at home because I'm ill.", options: ["krank bin", "bin krank"], why: "After *weil*, the verb goes to the end." },
      { text: "Ich glaube, dass er ___.", translation: "I think that he is working today.", options: ["heute arbeitet", "arbeitet heute"], why: "After *dass*, the verb goes to the end." },
      { text: "Sie lernt Deutsch, weil sie ___.", translation: "She is learning German because she lives in Berlin.", options: ["in Berlin wohnt", "wohnt in Berlin"], why: "After *weil*, the verb goes to the end." },
      { text: "Ich bin müde, aber ich ___.", translation: "I'm tired, but I have to work.", options: ["muss arbeiten", "arbeiten muss"], why: "*aber* doesn't change the word order." },
      { text: "Wir gehen spazieren, wenn ___.", translation: "We go for a walk when the weather is nice.", options: ["das Wetter schön ist", "das Wetter ist schön"], why: "After *wenn*, the verb goes to the end." },
      { text: "Weißt du, ob Anna ___?", translation: "Do you know whether Anna has time?", options: ["Zeit hat", "hat Zeit"], why: "After *ob*, the verb goes to the end." },
      { text: "Er sagt, dass er ___.", translation: "He says that he isn't hungry.", options: ["keinen Hunger hat", "hat keinen Hunger"], why: "After *dass*, the verb goes to the end." },
      { text: "Ich esse eine Suppe, denn ich ___.", translation: "I'm eating soup because I'm hungry.", options: ["habe Hunger", "Hunger habe"], why: "*denn* also means because, but it doesn't change the word order." },
    ],
  },
];
