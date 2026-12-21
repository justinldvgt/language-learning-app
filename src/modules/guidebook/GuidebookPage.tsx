import { useState } from "react";
import { Link } from "react-router";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { CHAPTERS, type Chapter } from "./chapters.ts";

type Part = Chapter["part"];

const PARTS: { id: Part; label: string }[] = [
  { id: "grammar", label: "📐 Grammar" },
  { id: "pronunciation", label: "🗣️ Pronunciation" },
];

/** One chapter, opened and closed like an accordion. */
function ChapterCard({ chapter }: { chapter: Chapter }) {
  return (
    <details className="group rounded-2xl glass open:border-amber-400">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
        <span className="text-2xl" aria-hidden="true">
          {chapter.icon}
        </span>
        <span className="flex-1">
          <span className="block font-semibold">{chapter.title}</span>
          <span className="block text-sm text-stone-600 dark:text-stone-400">{chapter.summary}</span>
        </span>
        <span aria-hidden="true" className="text-stone-400 transition-transform group-open:rotate-90">
          ›
        </span>
      </summary>

      <div className="space-y-4 px-4 pb-4">
        <ul className="list-disc space-y-1 pl-5 text-stone-700 dark:text-stone-300">
          {chapter.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>

        {chapter.table && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 dark:border-stone-700">
                  {chapter.table.head.map((cell, i) => (
                    <th key={i} className="py-1.5 pr-3 font-semibold">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chapter.table.rows.map((row) => (
                  <tr key={row[0]} className="border-b border-stone-100 last:border-0 dark:border-stone-800">
                    {row.map((cell, i) => (
                      <td key={i} className={`py-1.5 pr-3 ${i === 0 ? "text-stone-500" : "font-medium"}`} lang={i === 0 ? undefined : "de"}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div>
          <h3 className="mb-1 text-sm font-semibold text-stone-500">Examples</h3>
          <ul className="space-y-2">
            {chapter.examples.map((example) => (
              <li key={example.de} className="flex items-center gap-2 rounded-xl glass-inset px-3 py-2">
                <span className="flex-1">
                  <span lang="de" className="block font-medium">
                    {example.de}
                  </span>
                  <span className="block text-sm text-stone-500">{example.en}</span>
                </span>
                <SpeakButton text={example.de} size="sm" />
              </li>
            ))}
          </ul>
        </div>

        {chapter.tip && (
          <p className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm dark:border-amber-800 dark:bg-amber-950">
            ⚠️ {chapter.tip}
          </p>
        )}
      </div>
    </details>
  );
}

/** Guidebook: bite-sized grammar and pronunciation notes. */
export default function GuidebookPage() {
  const [part, setPart] = useState<Part>("grammar");
  const chapters = CHAPTERS.filter((c) => c.part === part);

  return (
    <div className="space-y-4">
      <PageHeader
        icon="📖"
        title="Guidebook"
        description="Bite-sized notes on **sentence structure, verbs and sounds**. Tap a chapter to open it, 🔊 to hear examples."
      />
      <div className="grid grid-cols-2 gap-2" role="tablist">
        {PARTS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={part === p.id}
            onClick={() => setPart(p.id)}
            className={`min-h-11 rounded-xl border font-medium ${
              part === p.id
                ? "gel border-transparent text-stone-950"
                : "border-stone-300 glass-field dark:border-white/20"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {chapters.map((chapter) => (
          <ChapterCard key={chapter.id} chapter={chapter} />
        ))}
      </div>
      {part === "grammar" && (
        <Card className="text-sm text-stone-600 dark:text-stone-400">
          Want to practise the rules?{" "}
          <Link to="/grammar" className="font-medium text-amber-700 underline dark:text-amber-400">
            Go to 🧩 Grammar
          </Link>{" "}
          for topics with exercises.
        </Card>
      )}
      {part === "pronunciation" && (
        <Card className="text-sm text-stone-600 dark:text-stone-400">
          Want feedback on your own pronunciation? Try 🎧 Listen & speak → 🎙️ Speak.
        </Card>
      )}
    </div>
  );
}
