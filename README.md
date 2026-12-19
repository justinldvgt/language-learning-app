# Canamany – learn German

**Canamany** (Canada + Germany) is a free, simple web app for learning German, made for English speakers at levels A1–A2.

- **No backend, no login, no accounts, no paid services.** All progress stays in your browser (localStorage).
- **Modular:** each learning mode (flashcards, article quiz, multiple choice, …) is a self-contained module that can be added without touching the others.
- **Built with** Vite, React, TypeScript, Tailwind CSS and React Router.
- **Hosted for free** on GitHub Pages.

**Live app:** https://justinldvgt.github.io/language-learning-app/

> Status: in development (Phase 9 of 10 done). See [PLAN.md](PLAN.md) for progress.

## License

[MIT](LICENSE)

---

## Project instructions

These are the original instructions this project is built from. New instructions and rules are added at the end of this section.

```text
You are my development partner. This is my first coding project, so explain each step briefly in plain English and ask before installing or deleting anything. All code, comments, file names, docs and commit messages must be in English.

GOAL
A free, simple web app for learning German (learners with English as native language, levels A1–A2). No backend, no login, no accounts, no paid services. All data stays in the browser. Hosted for free on GitHub Pages.

PHASE 0 – SETUP AND GITHUB REPO (do this first)
1. Check that git, Node.js (LTS) and the GitHub CLI (gh) are installed. If something is missing, explain it and install it with Homebrew after asking me (install Homebrew first if needed).
2. Check `gh auth status`. If I'm not logged in, tell me to run `gh auth login` (GitHub.com, HTTPS, login with browser) and wait until I confirm.
3. In the current (empty) folder: run `git init`, set the default branch to main, add a Node .gitignore and an MIT license.
4. Create README.md and save this ENTIRE prompt in it under a section "Project instructions", plus a short project summary at the top.
5. Create PLAN.md with all phases as a checklist.
6. Make the first commit, then create a PUBLIC GitHub repo with `gh repo create german-learning-app --public --source=. --remote=origin --push --description "A free, modular web app for learning German."`
7. Show me the repo URL.

TECH
Vite + React + TypeScript, Tailwind CSS, React Router (HashRouter for GitHub Pages), localStorage for progress. Keep dependencies minimal. Clean, readable code with short comments.

ARCHITECTURE (most important)
The app must be modular so I can add new learning modes and features over time without touching existing ones:
- src/core/ — shared building blocks: content loader, progress storage, spaced-repetition engine, text-to-speech helper, answer checking (accept ae/oe/ue/ss for ä/ö/ü/ß), shared UI components.
- src/content/ — learning content as JSON files, one per topic, with a typed schema. Adding a topic = adding a JSON file.
- src/modules/<module-name>/ — each learning mode is a self-contained folder with an index.ts exporting { id, title, description, icon, route, component, enabled }.
- src/modules/registry.ts — the single list of modules. Home screen and navigation are generated from it. Adding a mode = new folder + one line in the registry.
- src/modules/_template/ — a copyable example module.
- docs/ADDING_A_MODULE.md — step-by-step guide for adding a new mode.

PHASES
After EACH phase: run the app locally, give me the link and a short test checklist, update PLAN.md, commit with a clear message and push to GitHub, then STOP and wait for me to say "continue".

Phase 1 – Skeleton: project setup, folder structure above, module registry, home screen generated from the registry, mobile-first layout.
Phase 2 – Content: ~300 words across topics (greetings, family, food, numbers, time, home, travel, work). Each entry: German word, article (der/die/das), plural, English meaning, example sentence with translation, level.
Phase 3 – Module "flashcards": spaced repetition (Leitner or SM-2), flip card, rate "knew it / hard / didn't know".
Phase 4 – Module "articles-quiz": der/die/das practice.
Phase 5 – Modules "multiple-choice" and "type-the-answer".
Phase 6 – Text-to-speech: German pronunciation via the Web Speech API, available to all modules through src/core.
Phase 7 – Module "progress": daily goal, streak, words learned per topic.
Phase 8 – Settings: daily goal, level filter, dark mode, export/import progress as a JSON file (backup without accounts).
Phase 9 – Deploy: GitHub Actions workflow that deploys to GitHub Pages on every push. Enable Pages with source "GitHub Actions" via gh if possible, otherwise walk me through Settings → Pages. Give me the public URL.
Phase 10 – Docs: extend README.md with what the app does, how to run it, how to add content and modules. Keep the "Project instructions" section.

RULES
Small, understandable steps. If an error appears, explain it simply and fix it. Whenever I give you a new instruction or rule, add it to the "Project instructions" section of README.md. Keep PLAN.md up to date so any new session can continue from it.
```

### Additional instructions

New instructions and rules given during the project are added here.

- The project lives in `~/Developer/language-learning-app`. The original folder name contained a colon (`:`), which breaks npm scripts.
- The GitHub repo is named `language-learning-app` (not `german-learning-app` as in Phase 0, step 6).
- Feature ideas (added before Phase 7) — note them separately or fold them into the next phases:
  - Save practice sessions to review later (requires login).
  - See progress over time with metrics like streak counts and improvement scores.
  - A dashboard with practice streak, total practice time (e.g. "5h across 12 practice sessions, avg. X minutes per session"), most common mistakes, and a progress chart showing improvement over time.
  - Generate flashcards from corrections that users can review in a separate section.

  How they were handled: the dashboard and progress-over-time ideas became part of Phase 7. The other two are in the "Ideas backlog" in PLAN.md.
- The progress dashboard shows the total of words learned, split into A1 and A2 words (added in Phase 9).
- Multiple choice may use words from any level as wrong options; only the questions follow the level setting (confirmed by the user).
- No automatic jump to the next question after a correct answer: always a manual "Next" button (Enter also works).
- Wherever it makes sense, show very brief grammar explanations, especially after a mistake.
- "Words learned" must count answers from all modes, not only flashcards.
- Navigation tabs in one row: on desktop the page may be wider; on mobile use a compact solution (menu).
- The app is named **Canamany** (a fusion of Canada and Germany). The user will design a logo later; until then an emoji placeholder is used.
