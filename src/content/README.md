# src/content

Learning content: one JSON file per topic. The app finds every `*.json` file in this folder automatically.

**Adding a topic = adding one JSON file.** Nothing else needs to change.

## Topics

| File | Topic |
|---|---|
| `greetings.json` | Greetings |
| `family.json` | Family |
| `food.json` | Food & drink |
| `numbers.json` | Numbers |
| `time.json` | Time |
| `home.json` | Home |
| `travel.json` | Travel |
| `work.json` | Work |

## File format

The schema (with comments) is in [`src/core/content/types.ts`](../core/content/types.ts).

```json
{
  "id": "food",
  "title": "Food & drink",
  "icon": "🍎",
  "description": "Food, drinks, meals and eating out.",
  "words": [
    {
      "id": "apfel",
      "german": "Apfel",
      "article": "der",
      "plural": "Äpfel",
      "english": "apple",
      "type": "noun",
      "level": "A1",
      "example": {
        "german": "Der Apfel ist rot.",
        "english": "The apple is red."
      }
    }
  ]
}
```

### Rules

| Field | Rule |
|---|---|
| `id` (topic) | Same as the file name: `food.json` → `"food"` |
| `id` (word) | Unique in the file, lowercase ASCII with dashes: `ä→ae`, `ö→oe`, `ü→ue`, `ß→ss`. **Never change it later**: progress is saved by this id. |
| `german` | The word without its article: `"Apfel"`, not `"der Apfel"` |
| `article` | `"der"`, `"die"` or `"das"` for nouns; `null` for all other types |
| `plural` | Plural without article (`"Äpfel"`); `null` if the noun has no plural (`Milch`) or for non-nouns |
| `english` | Meaning; separate several meanings with `" / "`, e.g. `"please / you're welcome"` |
| `synonyms` | Optional: other German words that are also right for the English, nouns with article, e.g. `["der Lift", "der Fahrstuhl"]`. They count as correct when translating |
| `type` | `noun`, `verb`, `adjective`, `adverb`, `number` or `phrase` |
| `level` | `A1` or `A2` |
| `example` | A short German sentence using the word, plus its English translation |

## Adding a topic

1. Create `src/content/<topic-id>.json` following the format above (copying an existing file is easiest).
2. Run the content check:

   ```bash
   npm run check-content
   ```

   It lists every problem with the file name and word, or prints `All good`.
3. Run `npm run dev`. The new topic appears automatically. During development, content problems also show as warnings in the browser console.

New topics appear after the built-in ones, sorted A–Z. To change the order, edit `TOPIC_ORDER` in `src/core/content/loader.ts`.
