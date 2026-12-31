import type { ReactNode } from "react";
import { Link } from "react-router";
import { getTopic } from "../../core/content/index.ts";
import { courseInfo, getCourse, type Course } from "../../core/course.ts";
import { msg, t } from "../../core/i18n/index.ts";
import { getCourseLevels, getLevelFilter } from "../../core/settings.ts";
import { writeJSON } from "../../core/storage.ts";
import { Card } from "../../core/ui/Card.tsx";
import { Figure, type FigureName } from "../../core/ui/Figure.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { Rich } from "../../core/ui/Rich.tsx";
import { LEARNED_AFTER_DAYS } from "../../core/wordProgress.ts";
import { getGrammarTopics } from "../../modules/grammar/courseTopics.ts";
import { getTexts } from "../../modules/reading/courseTexts.ts";
import { getScenario } from "../../modules/tutor/courseScenarios.ts";
import { getNextStep, getPathProgress } from "./progress.ts";
import { pathPercent, type Path, type PathStep, type StepProgress } from "./steps.ts";

/** Ways to practise a word topic. The page behind each link remembers its topic under "<id>:topic". */
const WORD_MODES = [
  { id: "flashcards", icon: "🃏", label: msg("Flashcards") },
  { id: "multiple-choice", icon: "✅", label: msg("Multiple choice") },
  { id: "type-the-answer", icon: "⌨️", label: msg("Type the answer") },
];

const LINK =
  "inline-flex min-h-11 items-center gap-2 rounded-xl border border-stone-300 glass-field px-3 py-1.5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-(--accent) dark:border-white/20";

/** The drawing for a finished path. */
const FINISHED_FIGURE: Record<Course, FigureName> = { de: "pretzel", en: "mapleLeaf", sv: "moose" };

/** Longer paths show only the title of the other steps, so the page stays short. Tap one to open it. */
const ALL_OPEN_UP_TO = 6;

/** All steps of one path. Every step is open; the first unfinished one is suggested. */
export default function PathPage({ path }: { path: Path }) {
  const progress = getPathProgress(path);
  const levels = getLevelFilter();
  // Levels the path needs, but the learner has switched off in Settings.
  const words = path.steps.flatMap((step) => getTopic(step.topicId)?.words ?? []);
  const off = getCourseLevels().filter((level) => !levels.includes(level) && words.some((word) => word.level === level));
  // With `maxWords`, one of the path's levels is enough to finish it.
  const missing = path.maxWords !== undefined && words.some((word) => levels.includes(word.level)) ? [] : off;
  const current = getNextStep(path, progress);
  const folds = path.steps.length > ALL_OPEN_UP_TO;
  const percent = pathPercent(progress);
  const finished = progress.filter((step) => step.done).length;
  return (
    <div className="space-y-4">
      <PageHeader
        icon={path.icon}
        title={t(path.title)}
        description={t(path.description)}
      />

      <Card>
        {current === -1 && <Figure name={FINISHED_FIGURE[getCourse()]} />}
        <p className={`font-bold ${current === -1 ? "text-center" : ""}`}>
          {current === -1 ? `🏆 ${t("You finished the whole path.")} ${courseInfo().wellDone}` : t("{finished} of {total} steps finished", { finished, total: path.steps.length })}
        </p>
        <div
          className="mt-3 h-3 overflow-hidden rounded-full glass-inset"
          role="progressbar"
          aria-label={t(path.title)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className="h-full rounded-full bar-fill" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
          {t("You can do the steps in any order. What you practise outside the path counts too. A word is learned after right answers on {days} different days, so a step takes a few days.", { days: LEARNED_AFTER_DAYS })}
        </p>
      </Card>

      {missing.length > 0 && (
        <Card>
          <p>
            <Rich text={t("This path has {level} words, but {level} is switched off. [Switch it on in Settings](/settings)", { level: missing.join(" + ") })} />
          </p>
        </Card>
      )}

      <ol className="space-y-4">
        {path.steps.map((step, i) => (
          <li key={step.topicId}>
            <Step step={step} number={i + 1} progress={progress[i]} isCurrent={i === current} folds={folds} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function Step({ step, number, progress, isCurrent, folds }: { step: PathStep; number: number; progress: StepProgress; isCurrent: boolean; folds: boolean }) {
  const topic = getTopic(step.topicId);
  const grammar = getGrammarTopics().find((entry) => entry.id === step.grammarId);
  const text = getTexts().find((entry) => entry.id === step.textId);
  const chat = step.chatId ? getScenario(step.chatId) : undefined;
  if (!topic || !grammar || !text) return null;
  const heading = (
    <div className="flex items-start gap-4">
      <span aria-hidden="true" className="text-4xl">
        {topic.icon}
      </span>
      <div className="flex-1">
        <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
          {t("Step {number}", { number })}
          {progress.done && <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-white">{t("✓ Finished")}</span>}
          {isCurrent && <span className="gel rounded-full px-2.5 py-0.5 text-stone-950">{t("Your next step")}</span>}
        </p>
        <h2 className="mt-1 text-xl leading-tight font-extrabold">{t(topic.title)}</h2>
        <p className="mt-1 text-sm text-stone-700 dark:text-stone-300">{t(step.summary)}</p>
      </div>
      {folds && (
        <span aria-hidden="true" className="self-center text-xl font-bold transition-transform group-open:rotate-180 motion-reduce:transition-none">
          ⌄
        </span>
      )}
    </div>
  );
  const parts = (
    <ul className="mt-4 divide-y divide-stone-300 dark:divide-white/15">
      <Part done={progress.words} title={t("Words")} note={t("{learned} of {total} learned, {needed} finish this part", { learned: progress.learned, total: progress.total, needed: progress.wordsNeeded })}>
        {WORD_MODES.map((mode) => (
          <Link key={mode.id} to={`/${mode.id}`} onClick={() => writeJSON(`${mode.id}:topic`, step.topicId)} className={LINK}>
            <span aria-hidden="true">{mode.icon}</span> {t(mode.label)}
          </Link>
        ))}
      </Part>
      <Part done={progress.grammar} title={t("Grammar")} note={t("Score 80% in one round")}>
        <Link to={`/grammar/${grammar.id}`} className={LINK}>
          <span aria-hidden="true">🧩</span> {t(grammar.title)}
        </Link>
      </Part>
      <Part done={progress.text} title={t("Reading")} note={t("Answer 2 of 3 questions correctly")}>
        <Link to={`/reading/${text.id}`} className={LINK}>
          <span aria-hidden="true">📰</span> <span lang={getCourse()}>{text.title}</span>
        </Link>
      </Part>
      {chat && (
        <Part done={progress.chat === true} title={t("Conversation")} note={t("Finish the chat once")}>
          <Link to={`/tutor?scene=${chat.id}`} className={LINK}>
            <span aria-hidden="true">💬</span> {t(chat.title)}
          </Link>
        </Part>
      )}
    </ul>
  );
  return (
    <Card className={`sm:p-6 ${isCurrent ? "!border-(--accent)" : ""}`}>
      {folds ? (
        <details open={isCurrent} className="group">
          <summary className="cursor-pointer list-none rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent) [&::-webkit-details-marker]:hidden">
            {heading}
          </summary>
          {parts}
        </details>
      ) : (
        <>
          {heading}
          {parts}
        </>
      )}
    </Card>
  );
}

/** One of the parts of a step: what to do, whether it is done, and the links to practise it. */
function Part({ done, title, note, children }: { done: boolean; title: string; note: string; children: ReactNode }) {
  return (
    <li className="py-3">
      <p className="flex items-baseline gap-2">
        <span aria-hidden="true" className={done ? "text-emerald-700 dark:text-emerald-400" : "text-stone-400"}>
          {done ? "✓" : "○"}
        </span>
        <span className="font-bold">{title}</span>
        {done && <span className="sr-only">{t("Done")}</span>}
        <span className="text-sm text-stone-600 dark:text-stone-400">{note}</span>
      </p>
      <div className="mt-2 flex flex-wrap gap-2">{children}</div>
    </li>
  );
}
