/**
 * Highlighted words in texts.
 *
 *   "Pick a **learning mode** for your *Deutsch*" → **bold** = important, *italic* = German
 *
 * `Rich` (src/core/ui/Rich.tsx) shows the result. The other functions add the marks
 * automatically, to grammar notes and example sentences.
 */
export type Segment = { text: string; kind: "plain" | "strong" | "em" };

/** Splits a text with **bold** and *italic* marks into pieces. */
export function parseEmphasis(text: string): Segment[] {
  return text
    .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)
    .filter((part) => part !== "")
    .map((part): Segment => {
      if (/^\*\*[^*]+\*\*$/.test(part)) return { text: part.slice(2, -2), kind: "strong" };
      if (/^\*[^*]+\*$/.test(part)) return { text: part.slice(1, -1), kind: "em" };
      return { text: part, kind: "plain" };
    });
}

/**
 * Marks the key parts of a grammar note: the rule before a colon ("Regular verb:"),
 * the articles der/die/das, endings (-ung) and prefixes (ver-).
 */
export function markNote(note: string): string {
  const lead = /^[^:.*]{2,45}:/.exec(note)?.[0] ?? "";
  const rest = note
    .slice(lead.length)
    .replace(/(?<![\p{L}\d-])(der|die|das|-\p{L}{1,6}|\p{L}{2,3}-(?=\s))(?![\p{L}-])/gu, "**$1**");
  return (lead && `**${lead}**`) + rest;
}

/** Marks `word` in a sentence, also with a short ending (Apfel → Apfels, walk → walking). */
export function markWord(sentence: string, word: string): string {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const ending = word.length >= 4 ? "(\\p{L}{0,2}|ing)" : "";
  return sentence.replace(new RegExp(`(?<!\\p{L})${escaped}${ending}(?!\\p{L})`, "giu"), "**$&**");
}
