import { useMemo, useState } from "react";
import { IRREGULAR_VERBS, type IrregularVerb } from "../../core/irregularVerbs.ts";
import { loadQuizStats, ROUND_SIZE } from "../../core/quizStats.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { RoundSummary } from "../../core/ui/RoundSummary.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { Stat } from "../../core/ui/Stat.tsx";
import { msg, t } from "../../core/i18n/index.ts";
import { countKnown, pickQuestions, STATS_KEY, type VerbQuestion } from "./questions.ts";
import { VerbRound, type VerbAnswer } from "./VerbRound.tsx";

type Screen = { name: "start" } | { name: "quiz"; questions: VerbQuestion[]; round: number } | { name: "result"; answers: VerbAnswer[] };

/** Verbs that change in the same way are easier to learn together. */
const GROUPS: { title: string; has: (v: IrregularVerb) => boolean }[] = [
  { title: msg("All three forms are the same"), has: (v) => v.base === v.past && v.past === v.participle },
  { title: msg("The last two forms are the same"), has: (v) => v.base !== v.past && v.past === v.participle },
  { title: msg("The first and the last form are the same"), has: (v) => v.base === v.participle && v.base !== v.past },
  { title: msg("All three forms are different"), has: (v) => new Set([v.base, v.past, v.participle]).size === 3 },
];

function VerbTable({ verbs }: { verbs: IrregularVerb[] }) {
  return (
    <ul className="divide-y divide-stone-200 dark:divide-stone-700">
      {verbs.map((v) => (
        <li key={v.base} className="flex items-center gap-3 py-2">
          <span className="min-w-0 flex-1">
            <span lang="en" className="block font-semibold break-words">
              {v.base} – {v.past} – {v.participle}
            </span>
            <span lang="de" className="block text-sm text-stone-600 dark:text-stone-400">{v.german}</span>
          </span>
          <SpeakButton text={`${v.base}, ${v.past}, ${v.participle}`} size="sm" />
        </li>
      ))}
    </ul>
  );
}

/** Start screen with the numbers and all verbs → round of 10 gaps → result. */
export default function IrregularVerbsPage() {
  const [screen, setScreen] = useState<Screen>({ name: "start" });
  const known = useMemo(() => countKnown(loadQuizStats(STATS_KEY)), [screen]);

  function startRound() {
    setScreen({ name: "quiz", questions: pickQuestions(loadQuizStats(STATS_KEY), ROUND_SIZE), round: Date.now() });
  }

  return (
    <div>
      <PageHeader
        icon="🔀"
        title={t("Irregular verbs")}
        description={t("*go, went, gone:* learn the **most common irregular verbs** and fill the gaps.")}
      />

      {screen.name === "start" && (
        <div className="space-y-4">
          <Card>
            <div className="grid grid-cols-2 gap-2">
              <Stat value={IRREGULAR_VERBS.length} label={t("Verbs")} />
              <Stat value={known} label={t("Both forms right")} />
            </div>
          </Card>
          <Button className="w-full" onClick={startRound}>{t("Start · {n} questions", { n: ROUND_SIZE })}</Button>
          <p className="on-backdrop text-center text-xs text-stone-500">{t("Forms you get wrong come back more often.")}</p>
          {GROUPS.map((group) => (
            <Card key={group.title}>
              <h2 className="mb-1 font-bold">{t(group.title)}</h2>
              <VerbTable verbs={IRREGULAR_VERBS.filter(group.has)} />
            </Card>
          ))}
        </div>
      )}

      {screen.name === "quiz" && (
        <VerbRound
          key={screen.round}
          questions={screen.questions}
          onFinish={(answers) => setScreen({ name: "result", answers })}
          onQuit={() => setScreen({ name: "start" })}
        />
      )}

      {screen.name === "result" && (
        <RoundSummary
          score={screen.answers.filter((a) => a.correct).length}
          total={screen.answers.length}
          mistakes={screen.answers
            .filter((a) => !a.correct)
            .map(({ question: { key, verb }, given }) => ({ key, answer: `${verb.base} – ${verb.past} – ${verb.participle}`, given }))}
          onPlayAgain={startRound}
          onBack={() => setScreen({ name: "start" })}
          backLabel={t("All verbs")}
        />
      )}
    </div>
  );
}
