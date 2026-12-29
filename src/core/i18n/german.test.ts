/**
 * Checks that the whole app exists in German: every text passed to t() or msg(), every module
 * name, every topic and every grammar explanation. Also finds texts in screens without t().
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { parseSync } from "vite";
import { SCENES } from "../../modules/describe/scenes.ts";
import { ENGLISH_STORIES } from "../../modules/listening/storiesEnglish.ts";
import { SWEDISH_STORIES } from "../../modules/listening/storiesSwedish.ts";
import { SWEDISH_TOPICS } from "../../modules/grammar/topicsSwedish.ts";
import { TOPICS } from "../../modules/grammar/topics.ts";
import { CHAPTERS } from "../../modules/guidebook/chapters.ts";
import { GLOSSARY } from "../../modules/tutor/glossary.ts";
import { ENGLISH_GLOSSARY } from "../../modules/tutor/glossaryEnglish.ts";
import { SCENARIOS } from "../../modules/tutor/scenarios.ts";
import { ENGLISH_SCENARIOS } from "../../modules/tutor/scenariosEnglish.ts";
import { SWEDISH_GLOSSARY } from "../../modules/tutor/glossarySwedish.ts";
import { SWEDISH_SCENARIOS } from "../../modules/tutor/scenariosSwedish.ts";
import { ENGLISH_TOPICS } from "../../modules/grammar/topicsEnglish.ts";
import { ENGLISH_CHAPTERS } from "../../modules/guidebook/chaptersEnglish.ts";
import { SWEDISH_CHAPTERS } from "../../modules/guidebook/chaptersSwedish.ts";
import { LESSON_PAIRS } from "./both.ts";
import { GERMAN } from "./german.ts";
import { GERMAN_LESSONS } from "./germanLessons.ts";

type Node = { type: string; start: number; [key: string]: unknown };
const SRC = fileURLToPath(new URL("../../", import.meta.url));
const files = (readdirSync(SRC, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !f.includes(".test."));

/** Texts that are the same for everyone or shown in both languages at once. */
const NOT_TRANSLATED = new Set(["Was möchtest du lernen?", "Richtig! ✓", "What do you want to learn?", "Da ist …"]);

const used = new Map<string, string>();
const untranslated: string[] = [];
const notText: string[] = [];
const tooEarly: string[] = [];

function literals(node: Node): string[] | null {
  if (node.type === "Literal" && typeof node.value === "string") return [node.value];
  if (node.type === "ConditionalExpression") {
    const [a, b] = [literals(node.consequent as Node), literals(node.alternate as Node)];
    return a && b ? [...a, ...b] : null;
  }
  return null;
}

/** t() outside a function runs only once, so the text would not change with the app language. Use msg() there. */
function callsTooEarly(node: Node): boolean {
  if (/Function/.test(node.type)) return false;
  if (node.type === "CallExpression" && (node.callee as Node).name === "t") return true;
  return Object.values(node).some((child) =>
    Array.isArray(child) ? child.some((c) => c && typeof c === "object" && callsTooEarly(c as Node)) : !!child && typeof child === "object" && callsTooEarly(child as Node),
  );
}

function visit(value: unknown, file: string, see: (node: Node) => void): void {
  if (Array.isArray(value)) value.forEach((v) => visit(v, file, see));
  else if (value && typeof value === "object") {
    const node = value as Node;
    if (typeof node.type === "string") see(node);
    for (const key of Object.keys(node)) visit(node[key], file, see);
  }
}

for (const file of files) {
  const code = readFileSync(SRC + file, "utf8");
  const { program } = parseSync(file, code);
  const translates = code.includes("i18n/index.ts");
  if (translates && callsTooEarly(program as unknown as Node)) tooEarly.push(file);
  const isModuleInfo = /^modules\/[^/]+\/index\.ts$/.test(file);
  visit(program, file, (node) => {
    if (translates && node.type === "CallExpression" && ["t", "msg"].includes((node.callee as Node).name as string)) {
      const texts = literals((node.arguments as Node[])[0]);
      if (texts) texts.forEach((text) => used.set(text, file));
      else if ((node.arguments as Node[])[0].type === "TemplateLiteral") notText.push(file);
    }
    if (isModuleInfo && node.type === "Property" && ["title", "navTitle", "description"].includes((node.key as Node).name as string)) {
      literals(node.value as Node)?.forEach((text) => used.set(text, file));
    }
    if (node.type === "JSXAttribute" && ["alt", "aria-label", "description", "label", "placeholder", "title"].includes((node.name as Node).name as string)) {
      const text = (node.value as Node | null)?.value;
      if (typeof text === "string" && /\p{L}{2}/u.test(text) && !NOT_TRANSLATED.has(text)) untranslated.push(`${file}: ${text}`);
    }
    if (node.type === "JSXText") {
      const text = (node.value as string).replace(/\s+/g, " ").trim();
      if (/\p{L}{2}/u.test(text) && !NOT_TRANSLATED.has(text)) untranslated.push(`${file}: ${text}`);
    }
  });
}
for (const file of readdirSync(SRC + "content").filter((f) => f.endsWith(".json"))) {
  used.set((JSON.parse(readFileSync(SRC + "content/" + file, "utf8")) as { title: string }).title, file);
}
for (const folder of ["content/en/", "content/sv/"]) {
  for (const file of readdirSync(SRC + folder)) used.set((JSON.parse(readFileSync(SRC + folder + file, "utf8")) as { title: string }).title, file);
}
for (const type of ["noun", "verb", "adjective", "adverb", "number", "phrase", "conjunction"]) used.set(type, "word types");
for (const s of SCENARIOS) [s.title, s.role, s.goal].forEach((text) => used.set(text, "scenarios.ts"));
for (const s of SCENES) [s.title, s.alt].forEach((text) => used.set(text, "scenes.ts"));

const lessons = new Set<string>();
for (const topic of TOPICS) [topic.title, topic.summary, ...topic.rules, ...topic.questions.map((q) => q.why)].forEach((text) => lessons.add(text));
for (const c of CHAPTERS) {
  [c.title, c.summary, ...c.rules, ...(c.tip ? [c.tip] : [])].forEach((text) => lessons.add(text));
  const cells = [...(c.table?.head ?? []), ...(c.table?.rows.map((row) => row[0]) ?? [])];
  cells.filter((cell) => /\(to |ative/.test(cell)).forEach((cell) => lessons.add(cell));
}

// Word notes of the tutor chat. Notes like "„Bis morgen!“ = see you tomorrow!" only show a word and its meaning.
for (const { note } of Object.values(GLOSSARY)) if (note && !/^(„|(der|die|das) \p{Lu}|ich |morgen =)/u.test(note)) lessons.add(note);

const gaps = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
/** "{adj}" is a German form of "{language}". */
const sameGaps = (en: string, de: string) => {
  const all = (text: string) => [...new Set(gaps(text).map((g) => (g === "adj" ? "language" : g)))].sort().join();
  return all(en) === all(de);
};

test("every text of the screens has a German version", () => {
  assert.deepEqual([...used].filter(([text]) => !(text in GERMAN)).map(([text, file]) => `${file}: ${text}`), []);
});

test("every grammar explanation has a German version", () => {
  assert.deepEqual([...lessons].filter((text) => !(text in GERMAN_LESSONS)), []);
});

test("the lessons of the English and Swedish courses are written with both()", () => {
  const texts = [
    ...[...ENGLISH_TOPICS, ...SWEDISH_TOPICS].flatMap((t) => [t.title, t.summary, ...t.rules, ...t.questions.map((q) => q.why)]),
    ...[...ENGLISH_CHAPTERS, ...SWEDISH_CHAPTERS].flatMap((c) => [c.title, c.summary, ...c.rules, ...(c.tip ? [c.tip] : [])]),
  ];
  assert.deepEqual(texts.filter((text) => !(text in LESSON_PAIRS)), []);
  assert.deepEqual([...ENGLISH_STORIES, ...SWEDISH_STORIES].map((s) => s.title).filter((text) => !(text in LESSON_PAIRS)), []);
  const chats = [...[...ENGLISH_SCENARIOS, ...SWEDISH_SCENARIOS].flatMap((s) => [s.title, s.role, s.goal]), ...[ENGLISH_GLOSSARY, SWEDISH_GLOSSARY].flatMap((g) => Object.values(g)).flatMap(({ note }) => note ?? [])];
  assert.deepEqual(chats.filter((text) => !(text in LESSON_PAIRS) && !(text in GERMAN)), []);
  // The same English text must not mean something else on another screen.
  const other = { ...GERMAN, ...GERMAN_LESSONS };
  assert.deepEqual(Object.entries(LESSON_PAIRS).filter(([en, de]) => en in other && other[en] !== de), []);
});

test("no German text is left over from an old version", () => {
  assert.deepEqual(Object.keys(GERMAN).filter((text) => !used.has(text)), []);
  assert.deepEqual(Object.keys(GERMAN_LESSONS).filter((text) => !lessons.has(text)), []);
});

test("both versions have the same gaps and links", () => {
  const links = (text: string) => [...text.matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1]).join();
  const wrong = Object.entries({ ...GERMAN, ...GERMAN_LESSONS, ...LESSON_PAIRS }).filter(([en, de]) => !sameGaps(en, de) || links(en) !== links(de) || de.trim() === "");
  assert.deepEqual(wrong.map(([en]) => en), []);
});

test("screens contain no text without t()", () => {
  assert.deepEqual(untranslated, []);
  assert.deepEqual(notText, []);
});

test("t() is only used inside functions, so texts change with the app language", () => {
  assert.deepEqual(tooEarly, []);
});
