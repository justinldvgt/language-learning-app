# Plan

This file tracks progress so any new session can pick up where the last one stopped.
The full instructions are in the "Project instructions" section of [README.md](README.md).

**Workflow after each phase:** run the app locally → share link + test checklist → update this file → commit and push → stop and wait for "continue".

## Current status

- **Phase:** 2 – Content (done)
- **Next step:** Phase 3 – Flashcards, after the user says "continue".

## Environment notes

- Project folder: `~/Developer/language-learning-app`
- Tools: Homebrew, Node.js 26 LTS, npm 11, GitHub CLI (`gh`), git
- Homebrew is loaded in new terminals through `~/.zprofile`
- Run locally: `npm run dev` → http://localhost:5173 (also defined as "dev" in `.claude/launch.json`)
- Type-check + build: `npm run build`
- Check content files: `npm run check-content`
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
- [ ] Spaced-repetition engine in `src/core/` (Leitner or SM-2)
- [ ] Flip card UI
- [ ] Rating: knew it / hard / didn't know
- [ ] Progress saved in localStorage

### Phase 4 – Module "articles-quiz"
- [ ] der/die/das practice

### Phase 5 – Modules "multiple-choice" and "type-the-answer"
- [ ] Multiple-choice module
- [ ] Type-the-answer module
- [ ] Answer checking in `src/core/` (accept ae/oe/ue/ss for ä/ö/ü/ß)

### Phase 6 – Text-to-speech
- [ ] TTS helper in `src/core/` using the Web Speech API (German voice)
- [ ] Available to all modules

### Phase 7 – Module "progress"
- [ ] Daily goal
- [ ] Streak
- [ ] Words learned per topic

### Phase 8 – Settings
- [ ] Daily goal
- [ ] Level filter
- [ ] Dark mode
- [ ] Export/import progress as a JSON file

### Phase 9 – Deploy
- [ ] GitHub Actions workflow deploying to GitHub Pages on every push
- [ ] Enable Pages with source "GitHub Actions"
- [ ] Share the public URL

### Phase 10 – Docs
- [ ] README: what the app does, how to run it, how to add content and modules
- [ ] Keep the "Project instructions" section
