import { useState } from "react";
import { useSearchParams } from "react-router";
import { OnDeviceAiCard, useOnDeviceAI } from "../../core/ui/OnDeviceAiCard.tsx";
import { getCourse } from "../../core/course.ts";
import { toDayKey } from "../../core/dates.ts";
import { LevelPicker } from "../../core/ui/LevelPicker.tsx";
import { useModuleLevel } from "../../core/useModuleLevel.ts";
import { atLevels } from "../../core/levels.ts";
import { hasModuleLevels } from "../../core/settings.ts";
import { getDone, markDone } from "../../core/suggestion.ts";
import { Card } from "../../core/ui/Card.tsx";
import { Rich } from "../../core/ui/Rich.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { useStoredState } from "../../core/useStoredState.ts";
import { ChatScene } from "./ChatScene.tsx";
import { getScenario, getScenarios } from "./courseScenarios.ts";
import type { Scenario } from "./scenarios.ts";
import { DONE_KEY, getScenarioOfDay } from "./suggestion.ts";
import { t } from "../../core/i18n/index.ts";

/** Tutor chat: pick a micro-scenario, then talk through it. "/tutor?scene=coffee" starts one directly. */
export default function TutorPage() {
  const [params, setParams] = useSearchParams();
  const [playing, setPlaying] = useState<{ scenario: Scenario; id: number } | null>(() => {
    const scenario = getScenario(params.get("scene") ?? "");
    return scenario ? { scenario, id: Date.now() } : null;
  });
  const [readAloud, setReadAloud] = useStoredState<boolean>("tutor:read-aloud", true);
  const [done, setDone] = useState(() => getDone(DONE_KEY));
  const ai = useOnDeviceAI();
  // The AI built into browsers doesn't know Swedish.
  const hasAi = getCourse() !== "sv";
  const level = useModuleLevel("tutor");
  const { levels } = level;
  // With a level picker only the chosen level, otherwise the learner's level first.
  const scenarios = [...(hasModuleLevels() ? atLevels(getScenarios(), levels) : getScenarios())].sort((a, b) => Number(!levels.includes(a.level)) - Number(!levels.includes(b.level)));

  const scenarioOfDay = getScenarioOfDay();

  const header = <PageHeader icon="💬" title={t("Tutor chat")} description={t("Short, guided conversations for **real situations**. No open chat: the tutor leads, you answer.")} />;

  if (playing) {
    return (
      <div key={playing.id}>
        {header}
        <ChatScene
          scenario={playing.scenario}
          ai={hasAi && ai.active}
          canTranslate={ai.canTranslate}
          readAloud={readAloud}
          onReadAloudChange={setReadAloud}
          onFinish={() => {
            markDone(DONE_KEY, playing.scenario.id, toDayKey());
            setDone(getDone(DONE_KEY));
          }}
          onBack={() => {
            setPlaying(null);
            setParams({}, { replace: true });
          }}
          onRestart={() => setPlaying({ scenario: playing.scenario, id: Date.now() })}
        />
      </div>
    );
  }

  return (
    <div>
      {header}
      <Card className="mb-4 !p-4 text-sm text-stone-600 dark:text-stone-400">
        <p>
          <Rich text={t("**How it works:** the tutor says something in {language}. Answer by typing, by voice 🎙️, or tap a reply idea and fill the blank. Tap any {language} word to see what it means. Stuck? 🛟 **Rescue me** translates and suggests an answer. Small mistakes are fine: the chat goes on and you get a 💡 tip.")} />
        </p>
      </Card>
      {hasAi && (
        <OnDeviceAiCard
          ai={ai}
          uses={t("When the tutor doesn't recognise your answer, the AI built into your browser understands it, replies naturally and gives a tip.")}
          fallback={t("Tutor chat works fully without it.")}
        />
      )}
      <LevelPicker choice={level.choice} onChange={level.choose} />
      <div className="grid gap-3 sm:grid-cols-2">
        {scenarios.map((scenario) => {
          const count = done[scenario.id]?.count ?? 0;
          const fits = levels.includes(scenario.level);
          return (
            <button
              key={scenario.id}
              type="button"
              onClick={() => setPlaying({ scenario, id: Date.now() })}
              className="flex gap-3 rounded-2xl glass p-4 text-left transition hover:border-amber-400 focus-visible:outline-2 focus-visible:outline-amber-500"
            >
              <span className="text-3xl" aria-hidden="true">
                {scenario.icon}
              </span>
              <span className="flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{t(scenario.title)}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      fits ? "bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200" : "glass-inset text-stone-600 dark:text-stone-400"
                    }`}
                  >
                    {scenario.level}
                  </span>
                  {scenario.id === scenarioOfDay?.id && <span className="text-xs font-bold text-(--accent-text)">{t("⭐ Today")}</span>}
                  {count > 0 && <span className="text-xs text-green-700 dark:text-green-400">{t("✓ done {count}×", { count })}</span>}
                </span>
                <span className="mt-1 block text-sm text-stone-600 dark:text-stone-400">{t(scenario.goal)}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
