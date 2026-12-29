# Adding a new learning module

A **module** is one learning mode (for example flashcards or a quiz). Each module lives in its own folder under `src/modules/` and is switched on by one line in the registry. You never need to change existing modules, the home screen or the navigation: they are generated from the registry.

## How it fits together

```text
src/modules/
├── registry.ts         ← the single list of modules
├── types.ts            ← the LearningModule type every module follows
├── _template/          ← copy this to start a new module
│   ├── index.ts        ← module info: id, title, icon, route, …
│   └── TemplatePage.tsx← the module's screen
└── your-module/        ← your new module
```

The registry produces three things for every module with `enabled: true`:

1. a card on the home screen
2. a link in the top navigation
3. a route (URL), for example `/#/your-module`

## Step by step

### 1. Copy the template

Copy `src/modules/_template/` and give the copy your module's name in kebab-case (lowercase words joined with dashes), for example `src/modules/word-match/`.

```bash
cp -R src/modules/_template src/modules/word-match
```

### 2. Rename the screen component

In the new folder, rename `TemplatePage.tsx` to something that fits, for example `WordMatchPage.tsx`, and rename the function inside it to `WordMatchPage`.

### 3. Fill in the module info in `index.ts`

```ts
import type { LearningModule } from "../types.ts";
import WordMatchPage from "./WordMatchPage.tsx";

export const wordMatchModule: LearningModule = {
  id: "word-match",                 // unique, same as the folder name
  title: "Word match",              // shown on the home screen and in the nav
  description: "**Match** German words to their English meaning.", // **bold** and *italic* are highlighted
  keywords: "words connect",         // optional: more words that find it in the search
  icon: "🔗",                       // any emoji
  color: "#ff3d8b",                 // optional: the module's own vivid colour
  route: "/word-match",             // unique, starts with "/"
  component: WordMatchPage,
  courses: ["de", "en"],            // the courses that have this module ("sv" = Swedish, still hidden)
  inEnglishCourse: { description: "…" }, // optional: other texts for the English course
  enabled: true,                    // false hides the module
};
```

Also update the import inside your page component (`import { templateModule } from "./index.ts"` → `import { wordMatchModule } from "./index.ts"`).

### 4. Add one line to the registry

Open `src/modules/registry.ts`, import your module and add it to the `modules` array. The order in the array is the order on the home screen.

```ts
import { templateModule } from "./_template/index.ts";
import { wordMatchModule } from "./word-match/index.ts";

export const modules: LearningModule[] = [
  templateModule,
  wordMatchModule,
];
```

### 5. Build your screen

Replace the example content in your page component with your learning mode. Use the shared pieces from `src/core/` instead of writing your own:

| Need | Use |
|---|---|
| Box around content | `Card` from `src/core/ui/Card.tsx` |
| Button | `Button` from `src/core/ui/Button.tsx` |
| Screen title | `PageHeader` from `src/core/ui/PageHeader.tsx` |
| Topic buttons ("All topics", "Food", …) | `TopicPicker` from `src/core/ui/TopicPicker.tsx` |
| Any text on the screen | `t("Your score: {n}", { n: score })` from `src/core/i18n/index.ts`; see "German texts" below |
| Big number with a label | `Stat` from `src/core/ui/Stat.tsx` |
| Quiz start screen / end-of-round screen | `QuizStart`, `RoundSummary` from `src/core/ui/` |
| Pronunciation | `<SpeakButton text="der Apfel" />`, `<ExampleSentence word={word} />` from `src/core/ui/`, or `speak(text)` from `src/core/speech.ts` |
| Short grammar explanation | `<GrammarNote notes={getGrammarNotes(word, { mistake })} />` (`src/core/grammar.ts`, `src/core/ui/GrammarNote.tsx`). Show it after answering, especially after a mistake. Don't jump to the next question automatically: always a "Next" button. |
| A whole round mixing all exercise types | `<MixedSession words={words} pool={[...words, ...getAllWords()]} moduleId="my-module" onBack={…} />` from `src/core/exercises/MixedSession.tsx`. It counts answers, shows notes and the results. |
| Shorter name in the navigation | `navTitle: "Short"` in the module's `index.ts` |
| Listen to the learner (speech to text) | `listenOnce()` and `pronunciationScore(heard, "der Apfel")` from `src/core/listening.ts`; check `isListeningSupported()` first |
| Pick words at the learner's level (not too easy, not too hard) | `fitWords(candidates, count, getLevelFit())` from `src/core/difficulty.ts` / `src/core/levelFit.ts`. Every mode should use it (or `pickQuizWords(…, getLevelFit())`). |
| Show a word in every course | `learnText(word)`, `meaningText(word)`, `exampleOf(word)` from `src/core/words.ts` |
| Check a typed answer | `checkTyped(input, word, getAllWords())` from `src/core/words.ts` |
| Quiz rounds that repeat mistakes | `pickQuizWords()`, `recordQuizResult()` from `src/core/quizStats.ts` |
| Words and topics | `getTopics()`, `getWords({ topicIds, levels, nounsOnly })` from `src/core/content/index.ts`. Use `getWords` (not `getAllWords`) for practice words, so the learner's level setting applies. Anything saved via `storage.ts` is included in backups automatically. |
| Spaced repetition | `rateCard(word.key, "good")`, `getAllCardStates()` from `src/core/srs/index.ts` |
| Remember a choice between visits | `useStoredState("my-module:topic", null)` from `src/core/useStoredState.ts` |
| Save other module data | `readJSON("my-module:data", fallback)` / `writeJSON(...)` from `src/core/storage.ts` |
| Shuffle a list | `shuffle()` / `pickRandom()` from `src/core/random.ts` |
| Count an answer (daily goal, streak, practice time, mistakes) | `recordAnswer({ moduleId: "my-module", correct, wordKey: word.key, detail: { question, answer, given } })` from `src/core/activity.ts` (`detail` fills the practice history) |

See [src/core/README.md](../src/core/README.md) for everything that exists. For complete real examples, see `flashcards` (spaced repetition) and `type-the-answer` (a quiz built from the shared quiz pieces) in `src/modules/`.

### 6. Add the German texts

The app is available in English and German. Write every text in English inside `t("…")`, then add the German version to `src/core/i18n/german.ts`:

```ts
"Your score: {n}": "Deine Punkte: {n}",
```

- Texts in constants outside a function use `msg("…")` there and `t(…)` where they are shown.
- The title and description in `index.ts` need a German version too, but no `t()`.
- `{language}` is filled in by itself: the language of the course.

`npm test` lists every text that is missing.

### 7. Check it

```bash
npm run dev
```

Open the link it prints. Your module should appear on the home screen and in the navigation. Then run the type check and tests:

```bash
npm run build
npm test
```

## Rules for modules

- **Self-contained:** keep everything the module needs inside its own folder.
- **Don't import from other modules.** If two modules need the same thing, move it to `src/core/`.
- **Storage keys start with your module id**, e.g. `"word-match:topic"`.
- **Unique `id` and `route`.** In development the console warns about duplicates.
- **Sub-pages are allowed.** A module's route matches `/your-module/*`, so it can use `<Routes>` inside its page for screens like `/your-module/results`.
- **To hide a module,** set `enabled: false` instead of deleting it.
- The template module is only visible in development (`enabled: import.meta.env.DEV`).
