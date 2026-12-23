import { getCourse } from "../course.ts";
import { markNote } from "../emphasis.ts";
import { getAppLanguage } from "../i18n/index.ts";
import { Rich } from "./Rich.tsx";

type GrammarNoteProps = {
  /** Notes from getGrammarNotes(); renders nothing if empty. */
  notes: string[];
};

/** A small 💡 box with short explanations of German grammar. The English course gets its own notes in phase 14. */
export function GrammarNote({ notes }: GrammarNoteProps) {
  if (notes.length === 0 || getCourse() !== "de") return null;
  return (
    <div className="rounded-xl bg-amber-50 p-3 text-left text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
      {notes.map((note) => (
        <p key={note} className="flex gap-2">
          <span aria-hidden="true">💡</span>
          <span>
            <Rich text={markNote(note, getAppLanguage() === "en")} />
          </span>
        </p>
      ))}
    </div>
  );
}
