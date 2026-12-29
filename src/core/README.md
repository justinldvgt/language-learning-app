# src/core

Shared building blocks that every module can use. Modules import from here; `core` never imports from a module.

| Folder / file | What it is | Added in |
|---|---|---|
| `ui/` | Shared UI components (`Card`, `Button`, `PageHeader`, `Stat`, `TopicPicker`, `QuestionCard`, `QuizStart`, `RoundSummary`, `SpeakButton`, `ExampleSentence`, `GrammarNote`) | Phase 1, 4, 5, 6 |
| `content/` | Content schema (`types.ts`), loader (`getTopics`, `getWords`, …) and validator for `src/content/*.json`. `getWords()` respects the learner's level setting unless you pass `levels` | Phase 2, 8 |
| `srs/` | Spaced repetition (Leitner, 5 boxes): `review()` engine + `rateCard()` / `getAllCardStates()` storage | Phase 3 |
| `storage.ts` | `readJSON` / `writeJSON` for localStorage; all keys start with `lla:`. Keeps progress per course by itself: keys not listed in `SHARED` get `en:` in the English course | Phase 3, 12 |
| `course.ts`, `useCourse.ts` | The course: `getCourse()` ("de" or "en" = the language you learn), `setCourse()`, `courseInfo()` (name, flag, cheers) | Phase 12 |
| `i18n/` | App language: `t("English text", { gaps })` shows a text in English or German, `msg()` marks texts in constants, `getAppLanguage()`, `setAppLanguage()`, `languageName()`, `locale()`. German texts: `german.ts` (screens), `germanLessons.ts` (lessons) | Phase 13 |
| `grammarGerman.ts` | The grammar notes of `grammar.ts` in German | Phase 13 |
| `words.ts` | A word as the course shows it: `learnText()`, `meaningText()`, `sayText()`, `exampleOf()`, `checkTyped()`, `checkDictation()` | Phase 12 |
| `answersEnglish.ts` | Checks typed English: each meaning, synonyms, British spellings, short forms (`expandShortForms()`), small typos | Phase 12 |
| `dates.ts` | Calendar-day helpers (`toDayKey`, `addDays`, `daysBetween`) | Phase 3 |
| `random.ts` | `shuffle()` and `pickRandom()` | Phase 4 |
| `useStoredState.ts` | `useState` that is remembered between visits (e.g. chosen topic) | Phase 4 |
| `activity.ts` | Answers, correct answers, practice time and sessions per day, plus a mistake log per word (`recordAnswer`) | Phase 3, 7 |
| `goal.ts` | The daily goal (`getDailyGoal`, `setDailyGoal`; default 20 answers) | Phase 7 |
| `grammar.ts` | Short grammar notes per word (`getGrammarNotes(word, { mistake })`), incl. der/die/das hints; show them with `ui/GrammarNote` | after Phase 9 |
| `wordProgress.ts` | Per-word progress from all modes; a word is learned after correct answers on 2 different days (`recordAnswer` updates it) | after Phase 9 |
| `settings.ts` | Level filter (`getLevelFilter`; used by `getWords` automatically) and colour theme (`initTheme`, `setTheme`) | Phase 8 |
| `backup.ts` | Save/restore all `lla:` data as a JSON file, delete all data | Phase 8 |
| `irregularVerbs.ts` | The irregular English verbs with sentences; `regularPast()`, `ingForm()`, `formOptions()` | Phase 14 |
| `grammarEnglish.ts` | Notes about the English word for the English course; `getGrammarNotes()` uses it by itself | Phase 14 |
| `grammarSwedish.ts` | Notes about the Swedish word (definite form, en/ett); `getGrammarNotes()` uses it by itself | Phase 20 |
| `i18n/both.ts` | `both("English", "Deutsch")`: lesson texts with both app languages side by side | Phase 14 |
| `english.ts` | English helpers for the English course: `getEnglishPlural()`, `firstMeaning()`, `meaningsOf()`, `withoutNotes()` | Phase 11, 12 |
| `answers.ts` | `checkTranslation()` (English → German, also accepts `synonyms`) and `checkGermanAnswer()` (exactly this word, for dictation): accepts ae/oe/ue/ss for ä/ö/ü/ß, optional article, forgives small typos | Phase 5 |
| `quizStats.ts` | Per-word quiz results (`loadQuizStats`, `recordQuizResult`, `pickQuizWords`, `quizAccuracy`) | Phase 5 |
| `exercises/` | Mixed rounds of all exercise types: `planMixedRound(words)` and `<MixedSession words pool moduleId onBack />` (used by My exercises) | Christmas update |
| `distractors.ts` | `pickDistractors(word, pool)`: wrong options for multiple choice | Phase 5 (moved to core later) |
| `listening.ts` | Speech to text: `listenOnce()`, `pronunciationScore(heard, target)`, `isListeningSupported()` | Feature list v2 |
| `onDeviceAI.ts` | Free AI built into the browser (Chrome): `languageModelAvailability()`, `createChatSession()`, `promptJSON()`, `translateOnDevice()`. No key, no server, no cost; fails softly | AI tutor step 2 |
| `cloud/` | Optional accounts and progress sync with the Supabase free plan: `auth.ts`, `sync.ts`, `useAccount.ts`, `pack.ts` (makes big uploads smaller), `config.ts` (empty = off). See docs/ACCOUNTS.md | Login |
| `suggestion.ts` | `pickForToday(items, done, …)`: one new grammar topic or chat per day; `markDone()` | Daily learning |
| `useToday.ts` | `useToday()`: the current day, updates by itself at midnight | Daily learning |
| `dailyPlan.ts` | `getDailyPlan(day)`: today's 4 exercises; `isPlanDone()` (checked by `activity.ts`) | Daily learning |
| `learned.ts` | `getLearnedCheck(today)`: tells if a word is learned, from all modes and flashcards | Phase 22 |
| `xp.ts` | XP and levels from the activity log: `dayXp()`, `totalXp()`, `getLevel()`, `getReward()` | Daily learning |
| `wordOfDay.ts`, `holidays.ts`, `useActivity.ts` | `getWordOfDay(day, …)`: moving holiday, month word, or Christmas word in December; dates of holidays that move (`easter`, `nthWeekday`, `lastWeekday`); the activity log as a live React hook | Daily learning |
| `ui/OnDeviceAiCard.tsx` | `useOnDeviceAI()` (availability, shared on/off switch, download) and the status card shown in modules that use the free AI | Describe the picture |
| `placement.ts` | Level test: `pickPlacementWords()`, `recommend(answers)`, saved result | Feature list v2 |
| `difficulty.ts`, `levelFit.ts` | Words that fit the learner: `fitWords(ordered, count, getLevelFit())` (few learned words, A2 step by step) | Level fit |
| `pacing.ts` | Practice days and time (`getPracticePlan`), weekly streak (`getWeekStats`), calendar reminder (`buildReminderIcs`) | Feature list v2 |
| `profile.ts` | The learner's optional name (`getName`, `setName`) | Feature list v2 |
| `speech.ts` | Pronunciation in the language of the course via the Web Speech API: `speak(text, { language, rate })`, best voice, tap twice = slower; `speakLong()` for whole paragraphs | Phase 6 |
| `search.ts` | `search(items, query)`: finds modules by title, keywords and description | Module search |
| `history.ts` | Practice history: the last sessions with every answer: `getHistory()`, filled by `recordAnswer({ …, detail })` | Ideas backlog |
| `flashcards/` | `<StudySession>`, `<SessionSummary>`: a flashcard session for any list of words | Flashcards, Mistakes deck |
| `ownWords.ts` | The learner's own word lists: `loadSets()`, `setToWords()` | My exercises, Mistakes deck |
| `bestResults.ts` | Best result per topic or text: `getBest(key)`, `saveResult(key, id, result)`, `percentOf()` | Grammar, Reading |

## Rules

- Every answer a learner gives should be counted with `recordAnswer({ moduleId, correct, wordKey, detail })` (`rateCard()` already does this). The progress dashboard is built from it.
- Show words with `words.ts`, not `word.german` / `word.english`, so the module works in both courses. Otherwise set `courses: ["de"]` in its `index.ts`.
- Save data only through `storage.ts`, so export/import (Phase 8) picks it up automatically.
- Only offer 🔊 for words the learner may already see; never for an answer they still have to give.
- Pure logic gets a `*.test.ts` file next to it; run all tests with `npm test`.
