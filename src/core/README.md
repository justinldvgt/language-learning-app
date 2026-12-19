# src/core

Shared building blocks that every module can use. Modules import from here; `core` never imports from a module.

| Folder / file | What it is | Added in |
|---|---|---|
| `ui/` | Shared UI components (`Card`, `Button`, `PageHeader`) | Phase 1 |
| `content/` | Content schema (`types.ts`), loader (`getTopics`, `getWords`, …) and validator for `src/content/*.json` | Phase 2 |
| spaced-repetition engine | Decides which word to review next | Phase 3 |
| progress storage | Saves progress in the browser (localStorage) | Phase 3 |
| answer checking | Compares typed answers; accepts ae/oe/ue/ss for ä/ö/ü/ß | Phase 5 |
| text-to-speech helper | German pronunciation via the Web Speech API | Phase 6 |
