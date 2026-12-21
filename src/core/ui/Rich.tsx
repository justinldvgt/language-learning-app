import { parseEmphasis } from "../emphasis.ts";

/** Shows a text with **bold** and *italic* marks as highlighted words. */
export function Rich({ text }: { text: string }) {
  return parseEmphasis(text).map((part, i) =>
    part.kind === "strong" ? (
      <strong key={i}>{part.text}</strong>
    ) : part.kind === "em" ? (
      <em key={i} lang="de">
        {part.text}
      </em>
    ) : (
      part.text
    ),
  );
}
