import { Link } from "react-router";
import { getCourse } from "../course.ts";
import { parseEmphasis } from "../emphasis.ts";

/** Shows a text with **bold**, *italic* and [link](/page) marks as highlighted words and links. */
export function Rich({ text }: { text: string }) {
  return parseEmphasis(text).map((part, i) =>
    part.kind === "strong" ? (
      <strong key={i}>{part.text}</strong>
    ) : part.kind === "em" ? (
      <em key={i} lang={getCourse()}>
        {part.text}
      </em>
    ) : part.kind === "link" ? (
      <Link key={i} to={part.to} className="font-medium underline underline-offset-2">
        {part.text}
      </Link>
    ) : (
      part.text
    ),
  );
}
