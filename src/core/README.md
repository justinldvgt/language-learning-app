# src/core

Shared building blocks that every module can use. Modules import from here; `core` never imports from a module.

| Folder / file | What it is | Added in |
|---|---|---|
| `ui/` | Shared UI components (`Card`, `Button`, `PageHeader`, `Stat`, `TopicPicker`) | Phase 1, 4 |
| `content/` | Content schema (`types.ts`), loader (`getTopics`, `getWords`, …) and validator for `src/content/*.json` | Phase 2 |
| `srs/` | Spaced repetition (Leitner, 5 boxes): `review()` engine + `rateCard()` / `getAllCardStates()` storage | Phase 3 |
| `storage.ts` | `readJSON` / `writeJSON` for localStorage; all keys start with `lla:` | Phase 3 |
| `dates.ts` | Calendar-day helpers (`toDayKey`, `addDays`, `daysBetween`) | Phase 3 |
| `random.ts` | `shuffle()` and `pickRandom()` | Phase 4 |
| `useStoredState.ts` | `useState` that is remembered between visits (e.g. chosen topic) | Phase 4 |
| `activity.ts` | Answers per day (`recordAnswer`); for daily goal and streak | Phase 3 |
| answer checking | Compares typed answers; accepts ae/oe/ue/ss for ä/ö/ü/ß | Phase 5 |
| text-to-speech helper | German pronunciation via the Web Speech API | Phase 6 |

## Rules

- Every answer a learner gives should be counted with `recordAnswer()` (`rateCard()` already does this).
- Save data only through `storage.ts`, so export/import (Phase 8) picks it up automatically.
- Pure logic gets a `*.test.ts` file next to it; run all tests with `npm test`.
