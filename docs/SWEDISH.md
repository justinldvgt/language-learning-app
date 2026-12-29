# Swedish course: reference for phase 23

Taken from the handoff in the `swedish-sprint` repo (Lagom), written December 29, 2026. Progress is tracked in [PLAN.md](../PLAN.md), section 19.
Phase 19 already did: progress per course, word type, loader, levels, `core/words.ts`, `core/difficulty.ts`, `core/levelFit.ts`, answer checking (`core/answersSwedish.ts`) and the `courses` list of every module.

Phase 20 did: course switch, en/ett trainer, daily plan, word of the day, texts and badges, å ä ö buttons, quiz directions.

Phase 21 did: Grammar (`topicsSwedish.ts`) and Reading (`textsSwedish.ts`), 4 exercises in the daily plan.

Phase 22 did: the B1 → B2 path (`src/app/path/`). Business Swedish (PLAN.md, section 20) uses the same page with 4 more topics (`sv-business-…`) and texts. Its steps use the ids of the word topics, grammar topics and texts, so never change those ids.

Tutor chat has 6 conversations at work (`scenariosSwedish.ts`, `glossarySwedish.ts`). `aiTutor.ts` stays German and English, because the browser's AI doesn't know Swedish.

Listening has 30 sentences (`sentencesSwedish.ts`) and 8 spoken texts with questions (`storiesSwedish.ts`).

## Places without Swedish content

These modules are hidden in the Swedish course by their `courses` list. They return the German lessons if they are shown without Swedish content.

| File | Do this |
|---|---|
| `core/placement.ts`, `app/PlacementPage.tsx` | The level test knows A1 and A2 only; `hasLevelTest()` hides it |
| `core/ownWords.ts`, `core/onDeviceAI.ts` | German and English only (My exercises and AI) |

Modules without Swedish lessons use `getLessonCourse()` from `core/course.ts`. When one gets Swedish content, change it back to `getCourse()`: TypeScript then lists what is missing.

## Word format

One file per topic in `src/content/sv/`. Lagom's 14 themes stay 14 topics, because the B1 → B2 path depends on them.

| Field | Meaning |
|---|---|
| `id` | Lowercase ASCII (`å ä ö` → `a a o`). Never change it later; progress is saved as `sv-work:lon` |
| `swedish` | Without *en*, *ett* or *att*: `lön`, `ansöka` |
| `article` | `"en"`, `"ett"` or `null` |
| `definite`, `plural` | `lönen`, `löner`. `plural: null` = no usual plural. `null` for other word types |
| `english` | Several meanings separated by ` / ` |
| `synonyms` | Other Swedish answers that count as right |
| `type` | As in Canamany, plus the new `"conjunction"` (5 words such as *eftersom*) |
| `level` | `"B1"` or `"B2"` |
| `example` | `{ "swedish", "english" }` |

## Topics

The word counts are the original ones from Lagom. Since December 29, 2026 every topic has 24 words, and there are 11 more topics (housing, travel, food, relationships, particle verbs, money, technology, personality, authorities, culture, presentations & negotiation) plus the four `sv-business-…` ones: 696 words in 29 topics. The new ones were written by AI.

| Lagom theme | New topic | Words | German title |
|---|---|---|---|
| Work | `sv-work` 💼 Jobs & applications | 12 B1 | Jobs & Bewerbungen |
| Society | `sv-society` 🏛️ Society | 12 B1 | Gesellschaft |
| Feelings | `sv-feelings` 💛 Feelings & opinions | 13 B1 | Gefühle & Meinungen |
| Everyday life | `sv-everyday-life` 🧺 Everyday life | 12 B1 | Alltag |
| Nature and climate | `sv-nature-climate` 🌲 Nature & climate | 12 B1 | Natur & Klima |
| Health | `sv-health` 🩺 Health | 10 B1 | Gesundheit |
| Linking words | `sv-linking-words` 🔗 Linking words | 12 B1 | Verbindungswörter |
| Key verbs | `sv-key-verbs` ⚡ Key verbs | 12 B1 | Wichtige Verben |
| Working life | `sv-working-life` 📈 Working life | 12 B2 | Arbeitsleben |
| Media and information | `sv-media` 📰 Media & information | 12 B2 | Medien & Information |
| Consumption and sustainability | `sv-consumption` ♻️ Consumption & sustainability | 12 B2 | Konsum & Nachhaltigkeit |
| Education and learning | `sv-education` 🎓 Education & learning | 12 B2 | Bildung & Lernen |
| Mind and wellbeing | `sv-wellbeing` 🧘 Mind & wellbeing | 12 B2 | Psyche & Wohlbefinden |
| Debate and opinion | `sv-debate` 🗣️ Debate | 12 B2 | Debatte |

**Don't move over:** everything else in Lagom, especially `src/integrations/`, `src/routes/`, `src/hooks/`, `src/lib/`, `drizzle/`, `supabase/` and `.lovable/`. Canamany already has its own version of these features.
