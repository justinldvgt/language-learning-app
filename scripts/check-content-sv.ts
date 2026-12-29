/**
 * Checks the Swedish topic files in src/content/sv/.
 * Run with: npm run check-content
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

type Entry = {
  id: string; swedish: string; article: string | null; definite: string | null; plural: string | null;
  english: string; synonyms?: string[]; type: string; level: string; example: { swedish: string; english: string };
};

const dir = join(import.meta.dirname, "..", "src", "content", "sv");
const TYPES = ["noun", "verb", "adjective", "adverb", "number", "phrase", "conjunction"];
const LEVELS = ["A1", "A2", "B1", "B2"];
const isText = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
const problems: string[] = [];
const seen = new Map<string, string>();
let count = 0;

const files = readdirSync(dir).filter((name) => name.endsWith(".json"));
for (const file of files) {
  const topic = JSON.parse(readFileSync(join(dir, file), "utf8")) as { id: string; title: string; icon: string; description: string; words: Entry[] };
  if (`${topic.id}.json` !== file) problems.push(`${file}: "id" must match the file name`);
  if (![topic.title, topic.icon, topic.description].every(isText)) problems.push(`${file}: title, icon or description is missing`);
  const ids = new Set<string>();
  for (const w of topic.words) {
    const add = (message: string) => problems.push(`${file}: ${w.swedish}: ${message}`);
    count++;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(w.id) || ids.has(w.id)) add("bad or duplicate id");
    ids.add(w.id);
    if (![w.swedish, w.english, w.example?.swedish, w.example?.english].every(isText)) add("a text is missing");
    if (!TYPES.includes(w.type)) add(`unknown type "${w.type}"`);
    if (!LEVELS.includes(w.level)) add(`unknown level "${w.level}"`);
    if (w.type === "noun") {
      if (w.article !== "en" && w.article !== "ett") add("nouns need the article en or ett");
      if (!isText(w.definite)) add("nouns need the definite form");
      if (w.plural !== null && !isText(w.plural)) add("plural must be text or null");
    } else if (w.article !== null || w.definite !== null || w.plural !== null) add("only nouns have article, definite and plural");
    if (/^(att|en|ett) /.test(w.swedish)) add('write the word without "att", "en" or "ett"');
    if (w.synonyms && (w.synonyms.length === 0 || !w.synonyms.every(isText))) add("synonyms must be a list of texts");
    if (w.type === "noun" && w.synonyms?.some((s) => !/^(en|ett) \S/.test(s))) add("synonyms of nouns need their article");
    const key = `${w.type}:${w.article}:${w.swedish}`;
    if (seen.has(key)) add(`already in ${seen.get(key)}`);
    seen.set(key, file);
  }
}

if (problems.length > 0) {
  console.error(`✗ Found ${problems.length} problem(s):\n  - ${problems.join("\n  - ")}`);
  process.exit(1);
}
console.log(`✓ Swedish: ${files.length} topics, ${count} words. All good.`);
