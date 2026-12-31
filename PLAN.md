# Plan

This file tracks progress so any new session can pick up where the last one stopped.
The full instructions are in the "Project instructions" section of [README.md](README.md).

**Workflow after each phase:** run the app locally → share link + test checklist → update this file → commit and push to the `develop` branch → stop and wait. When the user approves, merge `develop` into `main`: that publishes the live app.

## Current status

- **Phase:** 19 – groundwork for a Swedish course, still hidden (built on the local `develop` branch, not published; see section 19). Phase 18 is the latest one in the live app.
- **Live app:** https://justinldvgt.github.io/language-learning-app/
- **Next step:** phase 20, when the user says "continue".

## Environment notes

- Project folder: `~/Developer/language-learning-app`
- Tools: Homebrew, Node.js 26 LTS, npm 11, GitHub CLI (`gh`), git
- Homebrew is loaded in new terminals through `~/.zprofile`
- Run locally: `npm run dev` → http://localhost:5173 (also defined as "dev" in `.claude/launch.json`)
- Type-check + build: `npm run build`
- Check content files: `npm run check-content`, and `node scripts/check-content-sv.ts` for Swedish
- Run tests: `npm test` (Node's built-in test runner, `src/**/*.test.ts`; excluded from `tsc`)
- Package versions at Phase 1: Vite 8, React 19, React Router 8, TypeScript 7, Tailwind CSS 4

## Phases

### Phase 0 – Setup and GitHub repo
- [x] Check git, Node.js (LTS) and GitHub CLI; install missing tools with Homebrew
- [x] Log in to GitHub with `gh auth login`
- [x] `git init` with default branch `main`
- [x] Node `.gitignore` and MIT license
- [x] README.md with project summary and "Project instructions"
- [x] PLAN.md with all phases
- [x] First commit
- [x] Create public GitHub repo `language-learning-app` and push
- [x] Share the repo URL: https://github.com/justinldvgt/language-learning-app

### Phase 1 – Skeleton
- [x] Vite + React + TypeScript project
- [x] Tailwind CSS and React Router (HashRouter)
- [x] Folder structure: `src/core/`, `src/content/`, `src/modules/`
- [x] Module registry (`src/modules/registry.ts`)
- [x] Home screen and navigation generated from the registry
- [x] Template module (`src/modules/_template/`)
- [x] `docs/ADDING_A_MODULE.md`
- [x] Mobile-first layout
- Notes: app shell lives in `src/app/` (App, Layout, HomePage, NotFoundPage). The module type is in `src/modules/types.ts`. The template module is only enabled in development.

### Phase 2 – Content
- [x] Typed content schema
- [x] 310 words across topics: greetings, family, food, numbers, time, home, travel, work
- [x] Each entry: German word, article, plural, English meaning, example sentence + translation, level
- [x] Content loader in `src/core/`
- Notes: schema in `src/core/content/types.ts`; loader in `src/core/content/loader.ts` (auto-finds `src/content/*.json`); word key for progress = `"<topicId>:<wordId>"`. Non-nouns have `article`/`plural` = null; only nouns go into the der/die/das quiz (`getWords({ nounsOnly: true })`). The template module shows a random word and the topic list.

### Phase 3 – Module "flashcards"
- [x] Spaced-repetition engine in `src/core/` (Leitner, 5 boxes)
- [x] Flip card UI
- [x] Rating: knew it / hard / didn't know
- [x] Progress saved in localStorage
- Notes: engine `src/core/srs/leitner.ts` (box intervals 0/1/3/7/14 days; new word starts in box 1; "learned" = box ≥ 3), storage `src/core/srs/store.ts` (localStorage key `lla:srs`, by word key). `src/core/activity.ts` counts answers per day (`lla:activity`) for Phase 7. Sessions: up to 30 due + 10 new; "Didn't know" cards return 3 cards later. Keyboard: Space flips, 1/2/3 rate.

### Phase 4 – Module "articles-quiz"
- [x] der/die/das practice
- [x] Rounds of 10 nouns; words with the lowest correct-in-a-row streak first (mistakes come back)
- [x] Gender colors (der blue, die red, das green) and grammar hints (-ung → die, -chen → das, …)
- [x] Shared `TopicPicker`, `Stat`, `useStoredState`, `shuffle` moved to `src/core/`
- Notes: stats per word in localStorage `lla:articles-quiz:stats` (separate from flashcards SRS). Correct answers auto-advance after 0.9 s; wrong answers wait for "Next". Keyboard: 1/2/3 = der/die/das, Enter = next. Hints only show when the rule matches the real article (55 of 200 nouns).

### Phase 5 – Modules "multiple-choice" and "type-the-answer"
- [x] Multiple-choice module (4 options, German → English or English → German)
- [x] Type-the-answer module (English shown, type German; ä/ö/ü/ß buttons)
- [x] Answer checking in `src/core/answers.ts` (accept ae/oe/ue/ss for ä/ö/ü/ß; article optional but wrong article caught; 1 typo forgiven, 2 for 10+ letters; swapped letters = 1 typo)
- [x] Shared quiz pieces in core: `quizStats.ts`, `ui/QuizStart.tsx`, `ui/RoundSummary.tsx` (articles quiz now uses them too)
- Notes: distractors (`multiple-choice/distractors.ts`) never share a meaning with the answer or each other; prefer same type + topic. Stats keys: `lla:multiple-choice:stats`, `lla:type-the-answer:stats`. Nav scrolls the active link into view on phones and wraps on wider screens.

### Phase 6 – Text-to-speech
- [x] TTS helper in `src/core/speech.ts` using the Web Speech API (German voice)
- [x] Available to all modules (`SpeakButton`, `ExampleSentence` in `src/core/ui/`)
- [x] Used in flashcards (word + example), articles quiz (after answering), multiple choice, type the answer, template
- Notes: picks the best German voice (de-DE, premium/enhanced first, robotic Apple novelty voices last); rate 0.9, tapping the same text again within 5 s plays it at 0.6. 🔊 is never shown before answering when it would reveal the answer. If a device has no German voice, `lang="de-DE"` is still set and the browser does its best. Possible idea for Phase 8: an "auto-play pronunciation" setting.

### Phase 7 – Module "progress" (dashboard)
- [x] Daily goal (default 20 answers/day, stored as `lla:settings:daily-goal` in `src/core/goal.ts`)
- [x] Streak (current and best)
- [x] Words learned per topic (flashcard words in box 3 or higher)
- [x] Total practice time, number of sessions, average minutes per session
- [x] Accuracy trend / improvement score (this week vs. last week)
- [x] Progress chart over time (last 14 days: answers with goal line, minutes, accuracy; hover readout and table view)
- [x] Most common mistakes (top 8, with 🔊)
- Notes: `recordAnswer({ moduleId, correct, wordKey })` now stores answers, correct answers, practice time and sessions per day (`lla:activity`) and wrong answers per word (`lla:mistakes`). Practice time = gaps between answers, max 1 min each; a gap over 10 min or a module switch starts a new session (first answer counts 10 s). A day counts for the streak with ≥ 1 answer; today without practice doesn't break it yet. Improvement score needs ≥ 10 answers in both weeks. Flashcards: "Knew it"/"Hard" count as correct, "Didn't know" as a mistake. Old pre-Phase-7 activity entries (only on the dev machine) are ignored.

### Phase 8 – Settings
- [x] Daily goal (presets 10/20/30/50 or custom 1–500; `src/core/goal.ts`)
- [x] Level filter (A1, A2 or both; `getWords()` applies it in every module; topic pickers show "Level: A1 only")
- [x] Dark mode (Device / Light / Dark; applied by a tiny script in index.html before load, so no white flash)
- [x] Export/import progress as a JSON file (`src/core/backup.ts`; checks the file and asks before replacing data)
- [x] Extra: "Delete all progress" (asks first, removes only `lla:` keys)
- Notes: settings keys are `lla:settings:daily-goal`, `lla:settings:levels`, `lla:settings:theme`. Backup format: `{ app: "language-learning-app", version: 1, exportedAt, data: { key: value } }`. The progress dashboard still shows all levels (words learned per topic counts every word). Multiple choice wrong options come from all words, whatever the level.

### Phase 9 – Deploy
- [x] GitHub Actions workflow deploying to GitHub Pages on every push (`.github/workflows/deploy.yml`: npm ci → check-content → test → build → deploy; can also be started by hand in the Actions tab)
- [x] Enable Pages with source "GitHub Actions" (done with `gh api -X POST repos/justinldvgt/language-learning-app/pages -f build_type=workflow`)
- [x] Share the public URL: https://justinldvgt.github.io/language-learning-app/
- [x] Extra (user request): Progress dashboard shows words learned in total and split into A1 / A2
- Notes: if tests or the content check fail, nothing is deployed and the live site keeps the last good version. `base: "./"` in vite.config.ts and the HashRouter make the app work under the /language-learning-app/ sub-path. The template module is hidden in the live build (enabled only in dev).

### Changes after Phase 9 (user feedback)
- [x] No automatic jump after a correct answer: a "Next" button in all quiz modes (Enter works too)
- [x] Brief grammar notes (💡) after answering, with extra explanation after mistakes: der/die/das rules and gender, plural, verb forms (regular, vowel change, separable), numbers, formal/informal phrases, adjectives, word order with time adverbs, umlauts. Also under flipped flashcards. Code: `src/core/grammar.ts`
- [x] "Words learned" counts all modes (bug: only flashcards counted). Learned = correct on 2 different days without a mistake in between; "in progress" shown as a lighter bar. Code: `src/core/wordProgress.ts` (`lla:words`; filled once from the quiz stats so earlier practice isn't lost)
- [x] Navigation in one row from 1280 px wide; narrower screens/phones get a "Menu" button showing the current page, which opens a list of all modes
- [x] App renamed to **Canamany** (Canada + Germany); name and placeholder icon 🇨🇦🇩🇪 in `src/app/brand.ts`, title in index.html. Logo by the user later (favicon still 🇩🇪)

### Phase 10 – Docs
- [x] README: what the app does, how to run it, how to add content and modules (plus data/backup, project structure, publishing)
- [x] Keep the "Project instructions" section
- [x] Extra (user request): original Canamany logo, inspired by the user's idea (ring in German flag colours around a maple leaf, deliberately not a copy of the example). `public/logo.svg`, used in the header, on the home page, as the browser tab icon and in the README
- [x] Extra (user request): home-screen app icon. `public/icon.svg` (logo on a full square, because phones round the corners themselves), PNGs made from it with macOS Quick Look + `sips`: `apple-touch-icon.png` (180 px, iPhone), `icon-192.png`, `icon-512.png` (Android). `public/manifest.webmanifest` makes the app open full-screen ("standalone") from the home screen. If the logo changes, re-create the PNGs from `icon.svg`.

### Christmas update (December 2026, user request)

- [x] Content: `christmas.json`, 36 words (26 nouns, verbs, adjectives, phrases like "Guten Rutsch"), A1/A2, with examples. Total now 346 words in 9 topics. It also shows up as a topic in every other mode.
- [x] Shared engine `src/core/exercises/`: `planMixedRound()` picks words and spreads the 4 exercise types evenly (der/die/das only for nouns). `MixedSession` plays the round: flashcard, der/die/das, multiple choice, type the answer, each with 🔊, example, 💡 note, a Next button and number keys. Then `RoundSummary`.
- [x] `pickDistractors` moved from multiple-choice to `src/core/distractors.ts`, so the shared engine can use it.
- [x] Module `christmas`: start screen (words, practised, learned) and a 10-exercise mixed round. **Seasonal:** `enabled` only from 25 Nov to 6 Jan (`season.ts`, tested), always in dev. It comes back by itself next year.
- [x] Module `my-exercises`: create, rename and delete lists; add words (type, der/die/das for nouns, "der Apfel" is understood, optional example) and remove them; practise with `MixedSession`. Saved in `lla:my-exercises:sets`, so it's in backups. Answers count for the daily goal, streak and time; "words learned" counts built-in words only.
- [x] Get started guide at `#/guide` (`src/app/GuidePage.tsx`) with modes (from the registry), practice tips, progress, data/backup and "add to home screen". Banner on the home page between "Pick a learning mode…" and the module cards.
- [x] Navigation: with more modules, the tab row is shown only when it measurably fits (else the Menu button). Modules can set a short `navTitle` ("Christmas", "Typing").
- [x] Tested in the browser (phone size): Christmas round with all 4 types, own list create → add → practise 5/5, errors, number keys, backup contains own lists. 52 tests pass.

### Design update (December 2026, user request)

- [x] Vivid colours, liquid glass panels, highlighted words and Roboto. All in `src/index.css` (tokens + `.glass`, `.glass-solid`, `.glass-field`, `.glass-inset`, `.gel`); works in light and dark mode.
- [x] Roboto is bundled (`@fontsource-variable/roboto`), so nothing is loaded from Google.
- [x] Each module has an optional `color`; `Layout.tsx` sets it as `--accent` for the whole page (icon tile, highlights, one cloud in the sky).
- [x] `src/app/Backdrop.tsx` + `src/app/Skyline.tsx`: the Frankfurt skyline as hand-drawn SVG, softened with `--skyline` in `index.css` (Commerzbank Tower, Messeturm, Main Tower, Westend Tower, Twin Towers, Europaturm, ECB, Omniturm, Trianon, Silberturm, Kaiserdom) under a blurry sky; separate arrangements for phones and wide screens. Text directly on the background needs the `on-backdrop` class.
- [x] `**bold**` / `*italic*` marks in titles and descriptions (`src/core/ui/Rich.tsx`). Grammar notes and the practised word in example sentences are highlighted automatically (`src/core/emphasis.ts`, tested).

## Feature list v2 (user's "last feature list", December 2026)

Rule from the user: build what is **quick and easy now**; the rest waits until the user says so.
Sorted by that rule. "Later" items keep the user's wording so nothing gets lost.

### Now (no backend, no paid services)

- [x] **Speech exercises** (new module "Listen & speak"):
  - Text to speech: listening/dictation (hear German, type what you hear).
  - Speech to text: pronunciation trainer (say the word, the browser's speech recognition gives an instant score), plus an ungraded practice mode for nervous speakers. Works in Chrome, Edge and Safari; other browsers see a friendly message.
  - Audio-first: a hands-free ~5-minute audio lesson (German, pause, English, example sentence), for commutes. This is the simple, non-AI version of "5 min podcast creation".
- [x] **Grammar & pronunciation guidebook** (new module): bite-sized notes on sentence structure, conjugation, articles and sound rules, with 🔊 examples.
- [x] **Placement test:** a quick check (A1 and A2 questions) that recommends and sets your levels, e.g. skips A1 basics if you know them.
- [x] **Flexible pacing:** choose practice days per week (e.g. 3) instead of a daily streak; Progress shows a weekly goal and a weekly streak.
- [x] **Reminders:** download a repeating calendar reminder (.ics) for your practice days and time. Works on phones without a backend.
- [x] **Your name:** an optional name on this device, for "Hallo, [Name]!" on the home page. Moves into the account once login exists.

How it was built (all done, 67 tests pass):
- `src/core/listening.ts`: `listenOnce()` (SpeechRecognition / webkitSpeechRecognition, de-DE, 5 guesses), `pronunciationScore()` 0–100 (edit distance; article optional), `scoreLabel()`. `speech.ts` got options `{ language: "en", rate }`.
- Module `listen-speak`: 🎧 dictation (word spoken automatically, 🔊/🐢 replay, typo-tolerant check), 🎙️ speak (score; first try counts for progress from 70; "Show scores" off = relaxed, nothing counted), 🚶 audio lesson (`lesson.ts`: 25 words ≈ 5 min; German → your turn → English → German slowly → example; pause, previous/next; a safety timer so it never stalls when a browser doesn't report the end of speech).
- Module `guidebook`: `chapters.ts` with 10 grammar and 6 pronunciation chapters (rules, tables, 🔊 examples, tips).
- Level test at `#/level-test` (`src/app/PlacementPage.tsx`, `src/core/placement.ts`): 6 A1 + 6 A2 multiple-choice questions → A2 only / A1 + A2 / A1 only; one tap applies it. Doesn't count for progress. Linked from home (until taken), guide and Settings.
- `src/core/pacing.ts`: practice days (Mon–Sun) and time in `lla:settings:plan`; `getWeekStats()` weekly streak (weeks start Monday); `buildReminderIcs()` repeating calendar reminder, starting on the first planned day.
- `src/core/profile.ts`: name in `lla:profile:name`; home says "Hallo, [Name]! 👋".
- Tested in the browser at phone size: level test (all right → A2), settings (name, 3 days, 07:30 reminder file), Progress weekly view, greeting, dictation 9/10 with one wrong on purpose, audio lesson sequence, pause/skip, speak screen, guidebook. Speech recognition itself needs a real microphone: check it on your phone.

### Level fit (user request, December 2026)

- [x] Home: the level test is a banner of the same size as "Get started" (side by side on wide screens, stacked on phones). It never disappears: after the test it shows "Your level: …", the test date and a retake link.
- [x] `src/core/difficulty.ts` (pure, tested): `fitWords(ordered, count, fit)` keeps each mode's own priority but (1) leaves learned words out except about 20 % review places, (2) with A1 + A2 mixes A2 in by `a2Share`: 10 % for beginners (40 % if the level test showed ≥ 4/6 A1), growing with the share of A1 words learned, up to 75 %. `src/core/levelFit.ts` builds the context from word progress, flashcard progress and the level test.
- [x] Used everywhere: der/die/das, multiple choice and typing (`pickQuizWords(…, fit)`), Christmas and My exercises (`planMixedRound(…, fit)`), Listen & speak, and new flashcards (A1 first for beginners; words learned elsewhere skipped). Multiple-choice wrong options now come only from the learner's levels too.
- [x] Checked over 200 simulated rounds: beginner ≈ 1 A2 word per 10 (before ≈ 2), good A1 in the test ≈ 4, after learning 150 A1 words ≈ 5 plus 2 review words; "A1 only" never shows A2; "A2 only" only A2. 72 tests pass.

### Later (when the user says so)

- **Simple backend with login**, so several people can use the app with their own progress; then personalised content ("Hi [Username], …"). ⚠️ Conflicts with the original rule "no backend, no login, no accounts, no paid services". A free tier (e.g. Supabase or Firebase) could work; needs a decision.
- **Smart flashcard decks:** auto-categorised decks by CEFR level and topic (travel, business); image-backed prompts (needs images with a free licence); custom cards (partly done: My exercises). Real push reminders need a backend (the calendar reminder above is the free version).
- **AI roleplay & voice challenges:** scenario chats, accent/dialect toggles, blind translation prompts. ⚠️ Only with free on-device AI, otherwise scripted (no money ever). Planned in detail below as the **AI tutor for beginners**.
- **Post-session feedback reports:** summaries of recurring grammar slips, word choice and phrases worth saving. A simple non-AI version (from the mistake log) is possible without a backend.
- **Parallel reading & audio:** short stories/news with tap-to-lookup translations and synced audio (browser voice). Mostly content writing; news and podcasts need sources with a licence.
- **Phrase-to-story generator:** a personal phrasebook (save phrases while practising) → review cards (no backend) or short AI stories (only with free on-device AI).
- **AI podcast creation:** a real 5-minute podcast written by AI from your words. ⚠️ Only with free on-device AI; the "Now" audio lesson is the free version.

### AI tutor for beginners (Steps 1 and 2 done, December 2026)

Why guardrails: absolute beginners don't know enough words for an open chat. The tutor must lead them.

- **Micro-scenario selector:** no open prompt. 3–5 very specific beginner cards, e.g. "Order an espresso", "Ask for the bathroom", "Say your name and where you're from". Each card fixes the AI's role, the goal, the words allowed (A1, matched to the learner's level) and when the scene is finished.
- **Scaffolded reply chips:** below the chat input, 3 tappable reply templates with blanks (e.g. "Ich möchte ___, bitte."). Tap to fill the blank or type your own answer.
- **Tap-to-translate & word breakdown:** every word in an AI message can be tapped to see its meaning (and article/verb form), so beginners never leave the screen. Known words can come from our word lists; others from the AI's answer.
- **"Rescue me" button:** one tap translates the AI's last message into English and suggests a valid reply.
- **Inline gentle corrections:** the AI first replies naturally, then adds a collapsible one-line tip under the learner's message if there was a mistake (e.g. Tip: use "der Apfel" instead of "das Apfel").
- **Also:** 🔊 read every AI message aloud (existing `speak()`), and optionally answer by voice (existing `listenOnce()`). Mistakes go into the mistake log, so they show up in Progress.

How it will be built: **free only, no money ever** (user decision, December 2026):
- **Rule:** every AI feature uses only free AI that runs without a paid account, without a secret key and without a backend. If no free option works, the feature is built without AI. No paid AI API, ever.
- [x] **Step 1 built (module `tutor`, "💬 Tutor chat"):** 5 scenes in `scenarios.ts` (coffee, introduce yourself, bathroom, bakery, train ticket A2), each a small dialogue tree (`next`, loops like "Was kostet das?"). `dialogue.ts` checks replies kindly: any word fits a blank, a one-word answer is understood, a missing "bitte", a wrong article or a typo are accepted with a collapsible 💡 tip; replies too far off get "Entschuldigung, wie bitte?". `glossary.ts` gives every tutor word a meaning and a short breakdown (a test checks coverage; other words fall back to the word lists). Rescue me shows the translation and a reply to use (your name if set). 🔊 read aloud (toggle), 🎙️ voice answers, scenes at your level first, finished scenes saved in `lla:tutor:done`.
- **Step 1, works everywhere (no AI):** scripted micro-scenarios. Each card is a short, hand-written dialogue tree with reply chips, tap-to-translate (from our word lists), "Rescue me" (hand-written translation and suggested reply) and checks using `checkGermanAnswer()` with gentle tips. This is also the fallback whenever free AI is not available.
- [x] **Step 2 built:** `core/onDeviceAI.ts` wraps Chrome's built-in AI (Prompt API `LanguageModel`, on all web pages since Chrome 148, German supported; Translator API since Chrome 138; desktop/laptop only). Every check has a time limit, because some browsers have the functions but never answer. `tutor/aiTutor.ts`: fixed system prompt per scene (role, level, du/Sie, stay in the scene), a turn prompt with the learner's text quoted as data, a JSON schema the browser enforces, and `parseAiTurn()` that drops anything odd. The AI is only asked when the scripted check doesn't recognise an answer: understood → short ✨ AI reaction + tip, then the scene goes on as written; not understood → the AI asks again more simply. If it fails → "Entschuldigung, wie bitte?" as before. The Translator translates tapped words that aren't in the glossary or word lists. Tutor page: status card (not available / one-time download with progress / on-off switch `lla:tutor:ai`, default on). Tested with a simulated model; the real model is untested here (the test browser has none).
- **Step 2, free AI on the learner's own device (optional upgrade):** browsers are adding built-in AI that runs locally and is free (e.g. Chrome's built-in Translator and Prompt APIs). Where the browser supports it, the app uses it: the Translator for tap-to-translate of words not in our lists, and the Prompt API for freer replies inside the same scenario guardrails. Nothing leaves the device, no key, no cost. Where it is not supported, the app quietly uses Step 1. Check which browser AI is available when building.
- **Not used:** hosted AI services (even with a free tier), because they need a key that would have to be hidden on a backend, and free tiers can turn paid. Big downloadable in-browser models (WebGPU) are possible but download 1–2 GB, too heavy for phones; only as an opt-in experiment later.
- The AI would answer in a fixed structure (reply text, word-by-word translations, optional tip, rescue translation, 3 reply chips), the same shape the scripted scenarios use, so both look identical in the app.

### Describe the picture (December 2026, done)

- [x] New module `describe` ("🖼️ Describe the picture"): a picture, the learner writes 2–3 German sentences, gets feedback and corrections, and a "Show possible solution" button appears after checking.
- [x] 6 hand-drawn SVG pictures (`pictures.tsx`, made for the app, no copyright issues): countryside, breakfast, park, living room (A1), rainy town, beach (A2). `scenes.ts` lists the things in each (article + plural), helpful verbs and a 3-sentence solution with English.
- [x] Feedback without AI (`feedback.ts`, always works): articles must fit the noun's gender (all nouns of the word lists are checked); after in/auf/neben … with a verb of being somewhere (liegt, steht, ist …) only the dative fits, after "es gibt" and "Der Hund hat …" the accusative; when unsure it only flags articles that fit no case, so correct German is never "corrected". Also capital letters (nouns, sentence starts), small spelling slips in known words (a missing umlaut first), 2–3 sentences, a verb and a full stop per sentence, and which things were described / are still in the picture. The corrected text highlights every change.
- [x] Optional ✨ AI feedback from the free on-device AI (`aiFeedback.ts`): corrected text, up to 3 tips, praise. The AI gets a text description of the picture. One shared on/off switch for all modules (`core/ui/OnDeviceAiCard.tsx`, `lla:settings:on-device-ai`).
- [x] Word help (things + verbs), ä/ö/ü/ß buttons, 🎙️ speak a sentence, 🔊 for the corrected text and the solution, "✓ described n×" per picture.
- [x] Greeting changed to "Hi [Name], es ist Zeit, Deutsch zu lernen! 👋" (name from Settings, on this device).

### Login with own progress per user (December 2026, done)

Decision: **Supabase free plan**, email + password (no emails are sent, because free email sending is very limited). No new npm package: plain `fetch`.
- Done: `src/core/cloud/` (config, auth, sync, useAccount), 👤 Account page (`#/account`) with log in / create account, sync status, "Save now", name, log out, delete account and a privacy note; 👤 button in the header; Settings name syncs to the account; greeting "Hey [Name], bereit für dein Deutsch-Abenteuer? 🚀" uses the account name. Logging in leads to the start page; creating an account stays on the account page. Logging out never clears the device if the last save failed (it asks first).
- Sync: all `lla:` keys in one row per user (table `progress`, row-level security). Uploads 3 s after a change and when the tab is hidden; on start, the newer side wins; first login with progress on both sides asks which to keep; log out clears the device.
- Tested locally against a fake Supabase server: sign up, upload, log out (device cleared), wrong password message, log in (progress back), "which progress?" choice, delete account, phone layout. 6 new unit tests.
- Connected to the user's free Supabase project (public URL and publishable key in `src/core/cloud/config.ts`). Checked on the real project: sign-up on, email confirmation off, and logged-out visitors can't read, write or call delete.
- Tested by the user on the live site: sign up, save, log out, log in, and a second account that starts empty. Row-level security confirmed in the database: protection is on, and the read / add / change rules all require `auth.uid() = user_id`. "Delete my account" is only tested against the fake server so far.
- Reminder on the start page for users who are not logged in (vivid, animated card in `src/app/LoginReminder.tsx`, rule in `src/core/cloud/reminder.ts`): create account / log in / "Not now" (hidden for 3 days).
- To switch accounts off again, empty both values in `config.ts`.

### Daily learning: plan, XP, levels, word of the day (December 2026, user request)

Done:
- [x] Eye-catching login reminder (red-violet card, moves a few times, shows the XP and streak that could be lost).
- [x] Word of the day on the start page (`src/core/wordOfDay.ts`): new every day, at the learner's level, no repeats until all words were shown; Christmas words in the Christmas season.
- [x] Dashboard on the start page: today's goal, XP level, share of words learned (`src/app/HomeToday.tsx`).
- [x] Start page reworked (user request, December 2026): today's plan comes right after the course buttons, then the login reminder, dashboard, level choice and word of the day (beginners still see level, guide and level test first). Phones: compact greeting and login reminder ("Not now" is a ✕), and the learning modes as two columns with names only.
- [x] Daily plan with four exercises (`src/core/dailyPlan.ts`): vocabulary, articles, one Grammar round (6 questions) and listening/speaking, describing or chatting. Flashcards are not in it because they can run out of due cards.
- [x] XP (`src/core/xp.ts`), calculated from the activity log: **every correct answer = 5 XP, finishing the daily plan = 50 XP, 500 XP = next level** (was 200 at first), start at level 1. (First idea was 5 XP per minute; changed by the user.) Older practice counts too.
- [x] Reward for every level up: a badge that is also a German word (die Brezel, der Käse …), with a message (`src/app/RewardToast.tsx`) and a collection on the Progress page.
- [x] Day streak and XP at the top right of every page.

Later (when the user says so):
- [ ] **German history module.** The most important events in recent German history, each with a short informative text in English and a few German words to learn for that context. Suggested topics: 1918/19 end of the Empire and Weimar Republic, 1933–45 Nazi dictatorship, war and Holocaust, 1945 "Stunde Null" and occupation zones, 1949 two German states, 1950s "Wirtschaftswunder" and guest workers, 1961 Berlin Wall, 1968 and Willy Brandt's Ostpolitik, 1989 fall of the Wall, 1990 reunification, 2002 the euro. Needs careful, fact-checked and respectful texts (check every date with reliable sources). Structure: one JSON file per event (text, year, vocabulary), a timeline as start page, then a short word quiz with the existing exercises, so it earns XP too.
- [ ] Bigger level rewards, e.g. unlockable themes or bonus content.
- [x] Checked that every day is new: the tasks rotate, quiz words from the day before only come back after a mistake, the page notices midnight by itself (`useToday.ts`), and "Describe the picture" opens a new picture each day.
- [x] The plan suggests a new Grammar topic (not passed first) and a new Tutor chat each day and links to it (`src/core/suggestion.ts`, `getSuggestion` in the module). Any other topic or chat counts too.
- [ ] Flashcards in the daily plan (needs a fallback when no cards are due).

### Grammar module (December 2026, done)

- [x] `src/modules/grammar/`: overview with 12 foundation topics (9 × A1, 3 × A2). A topic page shows the rule and the examples, which stay visible, next to an exercise that moves on (below it on phones).
- [x] 6 questions per round, picked at random from 8. 80% passes a topic; the best result is saved (`grammar:best`) and shown in percent on every topic card. Correct answers earn XP.
- [x] Content in `topics.ts` (instructions at the top of the file); tests check every question and that no exercise is already solved in the examples.
- The Guidebook stays as the quick reference (also for pronunciation) and links to Grammar.
- [ ] Later: more topics (two-way prepositions, adjective endings, comparisons, word order with time and place).

### Synonyms (December 2026, done)

- [x] All words checked: optional `synonyms` in `src/content/*.json`. They count as correct in every "type the German" exercise, and the app shows the taught word too ("You can also say: schmücken").
- [x] Multiple choice never offers a synonym as a wrong option. Dictation still needs the exact word that was spoken.

### Reading module (December 2026, done)

- [x] `src/modules/reading/`: 8 texts from A1 to A2+, each with level, minutes (calculated from the length), glossary, "Hear this paragraph" and 3 questions in English. The answer is proven by a quote from the text.
- [x] Content in `texts.ts` (instructions at the top); tests check that every quote is really in the text.
- [x] Best score per text (`reading:best`). Grammar and Reading share `src/core/bestResults.ts`. Correct answers earn XP.
- [ ] Later: more texts, and Reading in the daily plan.

### Listening module (December 2026, done)

- [x] `src/modules/listening/`: 15 sentences (8 × A1, 7 × A2) in `sentences.ts`, "Play sentence" and "Play slowly". Shows the share of right words and underlines the missed ones; 80% counts as understood and earns XP.
- [x] Every sentence comes once, then the ones that weren't understood come back first (`listening:stats`).
- "Listen & speak" stays for single words, pronunciation and the audio lesson.
- [ ] Later: more sentences.

### Ideas backlog, built (December 2026, done)

- [x] **Mistakes deck** (`src/modules/mistakes/`): flashcards from `lla:mistakes` for words of all topics and My exercises. A word leaves the deck once it is learned again (right on 2 different days, any mode); a new mistake brings it back.
- [x] **Practice history** (`src/core/history.ts`, page `src/app/HistoryPage.tsx`, `#/progress/history`): last 30 sessions (up to 400 answers) with question, right answer and the learner's answer; "Mistakes only" filter. Stored in `lla:history`, so it works without login, is in the backup file, and syncs to the account.
- New modules: pass `detail` to `recordAnswer()` so their answers show up in the history.
- Shared code moved to core: flashcard session (`src/core/flashcards/`), own word lists (`src/core/ownWords.ts`).

### XP and streaks only when logged in (December 2026, done)

- [x] Logged out: no XP, level or streak in the header, start page, daily plan, Progress page, login reminder or reward messages. Daily goal, words learned and practice time stay visible.
- [x] Practice is still counted and appears after logging in. Rule: `showsRewards()` in `src/core/cloud/reminder.ts`, hook `useShowsRewards()`. If accounts are switched off in `config.ts`, everyone sees them.

### Module search (December 2026, done)

- [x] 🔍 button at the top right expands into a search field (`src/app/ModuleSearch.tsx`, logic in `src/core/search.ts`). Finds all enabled modules plus the guide, level test and practice history, by title, `keywords` (in each module's `index.ts`) and description. Keys: ↑/↓, Enter, Escape.

## Two courses: German and English (planned December 2026)

Goal: German natives can learn English in the same app. The learner picks the course (German or English) in the menu.

**Decisions by the user (23 December 2026)**
- App language (menu, buttons, explanations) is a **separate setting**: English or German, independent of the course.
- **XP, level and day streak are shared** by both courses. Words learned, level test, mistakes deck, daily plan, history and best scores are kept **per course**.
- Vocabulary grows from 346 to **about 1,000** words and phrases, used by both courses.
- The English course teaches **American English**; British spellings and words also count as correct.

**Defaults chosen by the developer (the user can change them)**
- The first start asks "I want to learn: German / English" and suggests the app language from the browser. Existing learners stay in the German course with all their progress.
- "der, die, das" makes no sense for English. The English course shows **Irregular verbs** (go, went, gone) in its place.
- Grammar, Guidebook, Reading, Listening, Tutor chat and Describe the picture can't be translated one to one: English has other rules and mistakes. They get their own English content.
- The app stays one website with one account.

**Phases** (after each one: test, publish, stop and wait for "continue")
- [x] **11. Vocabulary to about 1,000.** Done: **1,069 entries** (637 A1, 432 A2) in 20 topics. 11 new topics: everyday, feelings, weather, city, shopping, clothes, health, school, hobbies, nature, technology.
  - New optional fields for the English course: `englishSynonyms` (also British words) and `englishPlural` (only irregular or missing plurals; regular ones come from `src/core/english.ts`). Not used in the app yet, except to keep quiz options apart. English meanings and examples are now American first.
  - Every verb has a note about its forms in `src/core/grammar.ts`. Fixed the wrong tense in the note for "gestern".
  - `npm run check-content` also reports words that are in two topics; tests check all real topic files.
  - Topic and level are one-line fields (`core/ui/Picker.tsx`, Astryx's Selector): a sheet from the bottom on phones, a menu on computers. On phones the Start button sticks to the bottom of the screen. Astryx's colours and font: `src/themes/canamany/canamanyTheme.ts`, then `npm run build-theme` (also after updating Astryx).
  - Quiz questions show a progress bar (`core/ui/QuestionProgress.tsx`), and answer buttons show ✓ or ✕ (`core/ui/AnswerMark.tsx`), so right and wrong don't depend on colour alone.
  - The flashcard rating buttons say when the word comes back ("Again soon", "Tomorrow", "In 3 days"), worked out from its box (`daysUntilNext` in `core/srs/leitner.ts`).
  - Progress page: "Coming up in flashcards" shows how many cards are due today and on each of the next 14 days (`src/modules/progress/DueChart.tsx`; both charts share `DayBars.tsx`).
  - Empty screens have a small moving line drawing from Hairline (`core/ui/Figure.tsx`): page not found, mode not in this course, Mistakes deck, Flashcards when all is done, My exercises, Progress and Practice history. It moves for 9 seconds, then only when touched. New drawing: add its name in `core/ui/figures.ts`.
  - A finished path shows our own drawing for the course (`core/ui/drawings/`): a pretzel that unties and ties itself (German), a maple leaf that turns (English) and a moose that grazes (Swedish). They were made with the `hairline-create` skill in `.claude/skills`; `engine.js` is that skill's engine, unchanged.
  - Existing word ids are unchanged, so saved progress is kept.
- [x] **12. Course switch and vocabulary modules.** Done. Flashcards, Mistakes deck, Multiple choice, Type the answer, Listen & speak, My exercises and Christmas work in both directions. The English course is marked "Beta" until phase 16.
  - Switch in the menu and in Settings; new visitors choose first (`app/CourseChoice.tsx`). Existing learners stay in the German course.
  - Progress per course happens in `src/core/storage.ts`: in the English course `words` is stored as `en:words`. German keys keep their old names, so old progress and old backups work unchanged. Shared keys are listed there.
  - Modules use `src/core/words.ts` (`learnText`, `meaningText`, `checkTyped`, …) instead of `word.german`. A module can say `courses: ["de"]` and give other texts in `inEnglishCourse`.
  - Each course has its own daily plan; finishing it gives 50 XP each. English plan: 3 exercises until phase 16.
  - Uploads above 300,000 characters are packed (`src/core/cloud/pack.ts`). A test with both courses completely practised stays below 850 KB.
  - Grammar notes, level test and word notes are hidden in the English course until phase 14. App texts are English until phase 13.
  - Not tested: a real microphone, and packed upload with a real account.
- [x] **13. App language.** All texts of the app in English and German, with a switch in the menu. Done: texts use `t()` from `src/core/i18n/`, German is in `german.ts` and `germanLessons.ts`, grammar notes in `grammarGerman.ts`; tests fail if a German text is missing. The course switch is now at the top of the start page and in the header.
  - Tested after publishing (December 2026) with a pretend account server, a pretend microphone and phone-size emulation: sign-up, login on a second device, logout, server offline, choosing which progress to keep, deleting the account, speaking in both courses, all pages at 375 px. Fixed: loading an account from before the app language no longer resets the chosen language (`keepAppLanguage` in `sync.ts`); number and time fields in Settings are 16 px so iPhones don't zoom in; small buttons are easier to tap. Still to try by the user: a real phone, the real microphone, the real account.
- [x] **14. English grammar.** Done: 12 Grammar topics with 96 questions, a Guidebook with 16 chapters, Irregular verbs (54 verbs, 108 sentences), the level test and short notes after each answer. Everything is available in both app languages.
  - Content: `modules/grammar/topicsEnglish.ts`, `modules/guidebook/chaptersEnglish.ts`, `core/irregularVerbs.ts`, `core/grammarEnglish.ts`. Texts use `both("English", "Deutsch")` (`core/i18n/both.ts`).
  - The level test uses the vocabulary the other way round (English word, German meaning).
  - The learner's own words only get a note if it is surely right (word lists, no guessing).
  - The English daily plan still has 3 vocabulary exercises; Grammar and Irregular verbs join it in phase 16.
  - The content is written by the developer (AI): a spot check by an English native speaker is still open.
- [x] **15. English reading and listening.** Done: 8 texts (A1 to A2+) with a glossary and 3 questions each, and 15 sentences to type.
  - Content: `modules/reading/textsEnglish.ts`, `modules/listening/sentencesEnglish.ts`; `courseTexts.ts` and `courseSentences.ts` pick the course.
  - The questions about English texts are always in German (the learner's own language), also when the app is in English. The German course does the same the other way round.
  - Listening accepts short and long forms ("I'm" = "I am"), digits and missing apostrophes.
  - Written by the developer (AI): a spot check by an English native speaker is still open.
- [x] **16. English chats and pictures.** Done: 5 tutor chats, Describe the picture with English checks, 4 daily exercises for English, "Beta" removed.
  - Chats: `modules/tutor/scenariosEnglish.ts` and `glossaryEnglish.ts`; `courseScenarios.ts` picks the course. "I'm" and "I am" are the same reply.
  - Pictures: the same 6 pictures. `modules/describe/scenesEnglish.ts` has the English words, `feedbackEnglish.ts` the checks. It only corrects what it is sure about; right words that look like picture words are in its `LOOK_ALIKES` list.
  - Daily plan in English: words, irregular verbs, grammar, and one of listening/speaking, picture or chat.
  - Not tested: the optional on-device AI in English (needs Chrome 148 on a computer) and the microphone.
  - Written by the developer (AI): a spot check by an English native speaker is still open.
- [x] **17. More content for both courses.** Done, per course: Grammar 12 questions per topic (was 8), 12 Reading texts (was 8), 30 Listening sentences (was 15), 8 chats (was 5), 10 pictures (was 6, shared by both courses).
  - Listening: avoid English sentences with "we'll", "I'll" or "T-shirt": without the apostrophe or hyphen they look like other words, and a right answer would be marked wrong (a test checks it).
  - Pictures: "wartet auf den Zug" is right, so verbs like *warten* and *schauen* allow both cases after a preposition (`EITHER_CASE_VERBS` in `feedback.ts`).
  - The new content adds no words to the word lists, so the size of the saved progress hardly changes.
  - Written by the developer (AI): a spot check by native speakers of both languages is still open.

**Risks to handle**
- The account table allows at most 1 MB per user. With 1,000 words in two courses, big progress is packed before the upload (done in phase 12). Check the size test again when words are added.
- Moving progress to per-course storage must never lose data: tested with a copy of old data, and old backups must still import.
- The content is written by the developer (AI). The user should spot-check it, best together with native speakers.

## 18. Word of the day for each month (December 2026, user request)

Decisions by the user: delete the Christmas page but keep its 44 words in the course; one word for every day; monthly words only as word of the day, not in the practice modes; holidays of the country whose language you learn.

- [x] Christmas page, its menu entry and `season.ts` removed. Old Christmas rounds still have their name in "My history".
- [x] `src/content/months/german.ts` and `english.ts`: the position in a month's list is the day (word 14 of February = February 14). Holidays that move (Rosenmontag, Easter, Martin Luther King Jr. Day, clock change …) have a date rule from `src/core/holidays.ts` and replace the month's word on that day.
- [x] December uses 31 of the course's Christmas words (`DECEMBER` in `src/core/wordOfDay.ts`), so Nikolaus is on December 6 and Christmas Eve on December 24.
- [x] Step 1: January, February, March (91 words and 6 movable holidays per course).
- [x] Step 2: April, May, June (91 words per course; movable: Mother's Day, Ascension Day, Pentecost and Whit Monday; Mother's Day, Victoria Day, Memorial Day, Father's Day)
- [x] Step 3: July, August, September (92 words per course; movable: German Language Day, opening of Oktoberfest; Labor Day, Grandparents Day)
- [x] Step 4: October, November (61 words per course; movable: clock change, Buß- und Bettag, first Advent; Canadian Thanksgiving, clock change, Election Day, Thanksgiving, Black Friday). The old fallback to normal course words (`pickOfDay`) was removed.

`npm test` checks the number of words, repeats within a year and every example.

## 19. Swedish course (planned December 2026)

Swedish becomes a third course, with the words of the user's other app Lagom (repo `swedish-sprint`). Details for the next phases: [docs/SWEDISH.md](docs/SWEDISH.md).

Decisions by the user: English meanings only; only B1 and B2 words for now; the progress from Lagom is not moved over.

- [x] **19. Foundation.** Swedish stays hidden: `"sv"` is not in `ALL_COURSES`.
  - 167 words in 14 topics in `src/content/sv/` (95 B1, 72 B2), checked by `scripts/check-content-sv.ts`.
  - Progress, daily plan and plan XP are kept apart (`sv:` keys in storage).
  - `Word` is a German or a Swedish word (`isGermanWord()`), so TypeScript reports code that only works for German words.
  - Every module lists its courses. Lesson modules without Swedish content use `getLessonCourse()`.
  - Swedish answer checking is built already (`src/core/answersSwedish.ts`), because `words.ts` needs it.
  - Written by AI: definite and plural forms, the type "conjunction" and 4 synonyms. A check by a Swedish speaker is still open.
- [x] **20. Swedish vocabulary and en/ett trainer.** Swedish is in the course switch (live since December 29, 2026).
  - Flashcards, Mistakes, Multiple choice, Type the answer, Listen & speak and Progress work in Swedish: buttons for å, ä, ö, Swedish praise, badges and greeting, German texts for everything new.
  - **en / ett** replaces der, die, das (moved here from phase 21, user request). Half of each round is *ett*, with short notes (definite form, endings such as -ning).
  - The daily plan has 3 exercises (4 since phase 21): en / ett plus two of Multiple choice, Type the answer and Listen & speak.
  - The word of the day is picked by date from the 167 words. The level test is hidden, because it only knows A1 and A2.
  - Three fully practised courses would be over the 1 MB account limit. Very big progress is therefore uploaded in a tighter format (`packed-v2` in `src/core/cloud/pack.ts`), which older app versions can't read.
- [x] **21. Grammar and Reading.** Both modules are in the Swedish course.
  - 14 grammar topics (8 B1, 6 B2) with 12 questions each. 6 per topic come from Lagom, 6 are new, and every question has an English translation. Explanations are in English and German.
  - Some Lagom questions and examples were changed: a second answer was also possible, or an example gave the answer away.
  - 10 texts from A2+ to B2 with glossary and 3 questions. After answering, the sentence that proves the answer is shown.
  - The daily plan has 4 exercises again: vocabulary, en / ett, Grammar, and Listen & speak or Reading.
  - Written by AI: the new grammar questions. A check by a Swedish speaker is still open.
- [x] **22. B1 → B2 path.** Page `/path` (`src/app/path/`), Swedish course only. Six steps, each with one word topic, one grammar topic and one text.
  - A step is finished with 80% of its words learned (20 of 24), 80% in the grammar topic and 2 of 3 right answers about the text.
  - No new progress is stored: practice outside the path counts too. All steps are open; the first unfinished one is marked.
  - Reached from a banner on the start page (in place of the level test), the search and the guide.
- [x] **23. More.** Tutor chats are done, see section 20.
  - [x] More words: every Swedish topic now has 24 words, 432 in total (before: 215). Then 11 new topics, now **696 words in 29 topics**. They are new topics on purpose, so the steps of the B1 → B2 path and Business Swedish stay the same. Written by AI. A check by a Swedish speaker is still open.
  - [x] Listening: 30 sentences to type (18 B1, 12 B2) and a second mode, "Listen and answer": 8 spoken texts with 3 questions each. The text with its translation is shown after the last question.
    - Not in the daily plan, because a device without a Swedish voice could not finish it.
    - Written by AI. A check by a Swedish speaker is still open.
  - [x] Guidebook: 19 chapters (12 grammar, 7 pronunciation) in `modules/guidebook/chaptersSwedish.ts`. Written by AI. A check by a Swedish speaker is still open.

## 20. Business Swedish (December 2026, user request)

The user is preparing to work in Sweden. This part of the Swedish course teaches the language of the workplace.

- [x] **Step 1: page `/business`.** Works like the B1 → B2 path (same page and rules, `BUSINESS_PATH` in `src/app/path/steps.ts`). Reached from a green banner on the start page, the search and the guide.

  | Step | Words (24 each) | Grammar (existing topic) | Text |
  |---|---|---|---|
  | 1 | Job interview | Did or have done | Elin på arbetsintervju |
  | 2 | Emails & phone calls | If I had … I would have (polite *skulle*, *vore*) | Ett mejl till kunden |
  | 3 | Meetings | Word order after att, eftersom, som | Möten på svenska |
  | 4 | Contract & workplace | The s-passive | Villkor på svenska arbetsplatser |

  The words and 4 texts are also in all practice modes and in Reading.
- [ ] **Check by a Swedish speaker.** Written by AI. Facts in the texts (25 vacation days, collective agreements, probation) are general information, not legal advice.
- [x] **Step 2: conversations.** The Tutor chat is in the Swedish course, with 6 scenes (`src/modules/tutor/scenariosSwedish.ts`): job interview, a customer calls, team meeting, your contract, small talk at fika, call in sick.
  - Each step of `/business` has its own conversation as a fourth part. Fika and calling in sick are extra.
  - Every word the tutor says can be tapped (`glossarySwedish.ts`). Typing a and o for å, ä, ö is fine, and a blank takes longer answers than in the other courses.
  - Scripted only: the free AI built into Chrome doesn't know Swedish. Answers that are very different from the reply ideas are therefore not understood.
  - The daily plan now also suggests a chat ("Send 3 chat replies"), in turn with Listen & speak and Reading.
  - Written by AI. A check by a Swedish speaker is still open.
- [ ] **Step 3: more topics.** Words for presentations, negotiating, money and authorities (personnummer, Skatteverket) are done, as normal word topics. Still open: words for the user's own field.

## 21. English up to B2 (December 2026, user request)

- [x] **Levels.** The English course has A1, A2, B1 and B2. Without a choice, only A1 and A2 are on, so nothing changes for existing learners. B1 and B2 are switched on in Settings or by the level test.
  - **A2 refresher:** with only B1 and/or B2 on, words are B1/B2, and about 1 word in 10 is an A2 word (`refreshLevel` in `core/levels.ts`). Not when the learner picks a topic or a level inside a mode. The level test now recommends B1, B1 + B2 or B2, never A2 + B1.
  - **Choose your level:** a field on the start page sets the general level. Every English mode with levels has its own field (`core/ui/LevelPicker.tsx`), so a learner can read B1 texts and practise A2 flashcards. "My level" follows the general level. Saved in `settings:module-levels`; the level test resets it.
  - The level test (English only) continues with 12 B1/B2 questions when the first 12 go well.
  - The easiest level that is switched on is the starting level; harder words are added step by step.
  - Topic lists hide topics without words at the chosen levels.
- [x] **Words.** 240 new words in 10 topics (24 each) in `src/content/en/`. Only the English course has them; the German course is unchanged.
- [x] **Lessons.** 10 Grammar topics (6 B1, 4 B2; `topicsEnglishB.ts`), 8 Reading texts (`textsEnglishB.ts`), 20 sentences and 6 spoken texts for Listening (`storiesEnglish.ts`), 3 Tutor chats (job interview, hotel complaint, discussion about working from home) and 4 Guidebook chapters.
- [ ] **Check by an English native speaker.** Written by AI.

## 22. A1 → A2 path for German and English (December 2026, user request)

A step-by-step path for beginners, like the B1 → B2 path of the Swedish course. **Twelve steps per course.** Everything in it already exists: each course has exactly 12 grammar topics and 12 texts at A1 and A2.

- [x] **Step 1: German path.** `GERMAN_PATH` in `src/app/path/steps.ts`.

  | Step | Words | Grammar | Text | Chat |
  |---|---|---|---|---|
  | 1 | Greetings | Verb endings (A1) | Hallo, ich bin Lena! (A1) | Say your name and where you're from |
  | 2 | Family | sein and haben (A1) | Im Café (A1) | Order a coffee |
  | 3 | Shopping | der, die, das and ein, eine (A1) | Tim kauft ein (A1) | Find something in the supermarket |
  | 4 | At home | The verb comes second (A1) | Die neue Wohnung (A1+) | – |
  | 5 | Time | Asking questions (A1) | Sonntag in Deutschland (A1+) | Ask for the bathroom |
  | 6 | Everyday words | nicht or kein? (A1) | Das Paket (A1+) | – |
  | 7 | In the city | Accusative: der becomes den (A1) | Pfand – Geld für leere Flaschen (A2) | Buy bread at the bakery |
  | 8 | Hobbies & sports | can, must, want: modal verbs (A1) | Ein Garten in der Stadt (A2) | – |
  | 9 | Food & drink | Verbs that split in two (A1) | Abendbrot – kalt, aber gemütlich (A2) | Eat at a restaurant |
  | 10 | Travel | Dative after mit, bei, zu … (A2) | Der Zug hat Verspätung (A2) | Buy a train ticket |
  | 11 | Nature & animals | Talking about the past (A2) | Ein Jahr in Kanada (A2+) | – |
  | 12 | Work | weil and dass: verb at the end (A2) | Der erste Arbeitstag (A2+) | – |

- [x] **Step 2: English path.** `ENGLISH_PATH` in the same file.

  | Step | Words | Grammar | Text | Chat |
  |---|---|---|---|---|
  | 1 | Greetings | am, is, are (A1) | Hi, I'm Jake! (A1) | Say your name and where you're from |
  | 2 | Food & drink | Present simple: he, she, it (A1) | At the Diner (A1) | Eat at a diner |
  | 3 | Shopping | Plurals, much and many (A1) | At the Farmers' Market (A1) | Order a coffee |
  | 4 | At home | a, an, the – or nothing (A1) | The New Neighbor (A1+) | – |
  | 5 | Everyday words | Questions and “not” with do (A1) | How Are You? (A1+) | – |
  | 6 | Nature & animals | I'm working or I work? (A1) | The Lost Dog (A1+) | – |
  | 7 | Family | Word order (A1) | Thanksgiving (A2) | – |
  | 8 | In the city | can, must, should, want (A2) | Tipping in America (A2) | Ask for directions |
  | 9 | Clothes & colors | Past simple (A2) | The Yard Sale (A2) | Buy clothes |
  | 10 | Time | Talking about the future (A2) | Halloween on Maple Street (A2) | Make plans with a friend |
  | 11 | Feelings & people | Comparing: bigger, more expensive (A2) | A Year in Leipzig (A2+) | – |
  | 12 | Travel | Present perfect (A2) | The Long Way West (A2+) | Check in at a hotel |

- [ ] **Step 3: B1 → B2 path for English.** Later. There are 10 word topics and 10 grammar topics, but only 8 texts and 3 chats, so either 8 steps now or 10 steps with 2 new texts.

**Rules**

- A step is finished with 20 learned words of its topic, 80% in the grammar topic, 2 of 3 right answers about the text and, if it has one, the chat. The Swedish path asks for 80% of the words (20 of 24). Here topics have up to 89 words, so 80% would be far too much. Learners who practise only one level need 80% of the words at that level if that is fewer than 20 (e.g. 13 of the 16 A2 food words), so nobody gets stuck.
- All steps are open, the first unfinished one is suggested, and practice outside the path counts, as in Swedish. Learners who only practise A2 are pointed to step 7 first.
- The texts were not written for this path, so some use a little grammar from a later step, e.g. *weil* in "Das Paket". The glossary helps. Weakest pairs: "Talking about the future" with Halloween, and the city words with Tipping in America.

**Where it goes**

- Page `/path`, which shows the path of the current course. With twelve steps, only the next one is open; the others open with a tap.
- Start page: a path banner. Until the level test is done, it stands next to the level test. After that it takes the place of the "Your level" banner, so the start page doesn't get longer. English learners with only B1 or B2 on don't see the path there.
- Also in the search and the guide.

## 23. Design rules (December 2026, user request)

Seven rules for the whole app, on computers and phones. `src/core/designRules.test.ts` checks the ones marked ✔.

- **Few alignment lines.** Text on a page starts on one line: titles, card texts and small notes. Icons stand on the right. Every card has `p-5`, no indented lists, no centred text next to left-aligned text. Only the question or flashcard itself is centred. On phones the cards are as wide as the header.
- **Link preview.** `index.html` has the Open Graph and Twitter tags, `public/preview.png` is the picture (1200 × 630). After changing it, raise `?v=` in `index.html`.
- **Never under 24 frames per second** ✔. Only `transform` and `opacity` are animated. Bars use `core/ui/BarFill.tsx`. `core/frameRate.ts` measures while something moves; on devices that are too slow it switches blur and moving decoration off.
- **The focus ring is never removed** ✔. One ring for everything, in `index.css`. On coloured backgrounds set `--focus-ring`.
- **Heights in `svh`** ✔, so nothing jumps when a phone hides its address bar.
- **One hue per colour.** All shades of a colour in `@theme` share one hue number. Greys (`stone-*`) have the night blue of the page. Astryx's colours are in `canamanyTheme.ts`.
- **Eased gradients** ✔: seven stops along a smoothstep curve, mixed in oklab.

## Ideas backlog

Empty: both ideas are built. Later ideas are listed in the sections above.
