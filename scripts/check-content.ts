/**
 * Checks every topic file in src/content/ against the schema.
 * Run with: npm run check-content
 * (Node runs this TypeScript file directly; no extra tools needed.)
 */
import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import type { TopicFile } from "../src/core/content/types.ts";
import { findDuplicates, validateTopic } from "../src/core/content/validate.ts";

const contentDir = join(import.meta.dirname, "..", "src", "content");
const list = (folder: string) => readdirSync(join(contentDir, folder)).filter((name) => name.endsWith(".json")).map((name) => join(folder, name));
// en/ holds the B1 and B2 words that only the English course has.
const fileNames = [...list(""), ...list("en")];

let problems: string[] = [];
let wordCount = 0;
const topics: TopicFile[] = [];

for (const fileName of fileNames) {
  try {
    const data = JSON.parse(readFileSync(join(contentDir, fileName), "utf8"));
    const found = validateTopic(data, basename(fileName));
    problems = problems.concat(found);
    if (found.length === 0) topics.push(data);
    wordCount += Array.isArray(data.words) ? data.words.length : 0;
  } catch (error) {
    problems.push(`${fileName}: not valid JSON (${(error as Error).message})`);
  }
}

problems = problems.concat(findDuplicates(topics));

if (problems.length > 0) {
  console.error(`✗ Found ${problems.length} problem(s):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(`✓ ${fileNames.length} topics, ${wordCount} words. All good.`);
