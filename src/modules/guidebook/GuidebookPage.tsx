import { useState } from "react";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { CHAPTERS, type Chapter } from "./chapters.ts";
import { ENGLISH_CHAPTERS } from "./chaptersEnglish.ts";
import { SWEDISH_CHAPTERS } from "./chaptersSwedish.ts";
import { getCourse, otherLanguage, pairIn, type Course } from "../../core/course.ts";
import { msg, t } from "../../core/i18n/index.ts";
import { Rich } from "../../core/ui/Rich.tsx";

type Part = Chapter["part"];

const COURSE_CHAPTERS: Record<Course, Chapter[]> = { de: CHAPTERS, en: ENGLISH_CHAPTERS, sv: SWEDISH_CHAPTERS };

const PARTS: { id: Part; label: string }[] = [
  { id: "grammar", label: msg("📐 Grammar") },
  { id: "pronunciation", label: msg("🗣️ Pronunciation") },
];

/** One chapter, opened and closed like an accordion. */
function ChapterCard({ chapter }: { chapter: Chapter }) {
  const course = getCourse();
  return (
    <details className="group rounded-3xl glass open:border-amber-400">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-3xl p-5">
        <span className="flex-1">
          <span className="block font-semibold">{t(chapter.title)}</span>
          <span className="block text-sm text-stone-600 dark:text-stone-400">{t(chapter.summary)}</span>
        </span>
        <span className="text-2xl" aria-hidden="true">
          {chapter.icon}
        </span>
        <span aria-hidden="true" className="text-stone-400 transition-transform group-open:rotate-90">
          ›
        </span>
      </summary>

      <div className="space-y-4 px-5 pb-5">
        <ul className="list-inside list-disc space-y-1 text-stone-700 dark:text-stone-300">
          {chapter.rules.map((rule) => (
            <li key={rule}>{t(rule)}</li>
          ))}
        </ul>

        {chapter.table && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 dark:border-stone-700">
                  {chapter.table.head.map((cell, i) => (
                    <th key={i} className="py-1.5 pr-3 font-semibold">
                      {t(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chapter.table.rows.map((row) => (
                  <tr key={row[0]} className="border-b border-stone-100 last:border-0 dark:border-stone-800">
                    {row.map((cell, i) => (
                      <td key={i} className={`py-1.5 pr-3 ${i === 0 ? "text-stone-500" : "font-medium"}`} lang={i === 0 ? undefined : course}>
                        {i === 0 ? t(cell) : cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div>
          <h3 className="mb-1 text-sm font-semibold text-stone-500">{t("Examples")}</h3>
          <ul className="space-y-2">
            {chapter.examples.map((example) => pairIn(example, course)).map(({ learned, meaning }) => (
              <li key={learned} className="flex items-center gap-2 rounded-xl glass-inset px-3 py-2">
                <span className="flex-1">
                  <span lang={course} className="block font-medium">
                    {learned}
                  </span>
                  <span lang={otherLanguage(course)} className="block text-sm text-stone-500">{meaning}</span>
                </span>
                <SpeakButton text={learned} size="sm" />
              </li>
            ))}
          </ul>
        </div>

        {chapter.tip && (
          <p className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm dark:border-amber-800 dark:bg-amber-950">
            ⚠️ {t(chapter.tip)}
          </p>
        )}
      </div>
    </details>
  );
}

/** Guidebook: bite-sized grammar and pronunciation notes. */
export default function GuidebookPage() {
  const [part, setPart] = useState<Part>("grammar");
  const chapters = COURSE_CHAPTERS[getCourse()].filter((c) => c.part === part);

  return (
    <div className="space-y-4">
      <PageHeader
        icon="📖"
        title={t("Guidebook")}
        description={t("Bite-sized notes on **sentence structure, verbs and sounds**. Tap a chapter to open it, 🔊 to hear examples.")}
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
            {t(p.label)}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {chapters.map((chapter) => (
          <ChapterCard key={chapter.id} chapter={chapter} />
        ))}
      </div>
      {part === "grammar" && (
        <Card className="text-sm text-stone-600 dark:text-stone-400"><Rich text={t("Want to practise the rules? [Go to 🧩 Grammar](/grammar) for topics with exercises.")} /></Card>
      )}
      {part === "pronunciation" && (
        <Card className="text-sm text-stone-600 dark:text-stone-400">{t("Want feedback on your own pronunciation? Try 🎧 Listen & speak → 🎙️ Speak.")}</Card>
      )}
    </div>
  );
}
