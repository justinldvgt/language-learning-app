import { useState } from "react";
import { OnDeviceAiCard, useOnDeviceAI } from "../../core/ui/OnDeviceAiCard.tsx";
import { toDayKey } from "../../core/dates.ts";
import { getLevelFilter } from "../../core/settings.ts";
import { readJSON, writeJSON } from "../../core/storage.ts";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { useStoredState } from "../../core/useStoredState.ts";
import { ChatScene } from "./ChatScene.tsx";
import { SCENARIOS, type Scenario } from "./scenarios.ts";

/** How often each scene was finished, saved per scenario id. */
type DoneLog = Record<string, { count: number; lastDay: string }>;
const DONE_KEY = "tutor:done";

function markDone(id: string) {
  const log = readJSON<DoneLog>(DONE_KEY, {});
  writeJSON(DONE_KEY, { ...log, [id]: { count: (log[id]?.count ?? 0) + 1, lastDay: toDayKey() } });
}

/** Tutor chat: pick a micro-scenario, then talk through it. */
export default function TutorPage() {
  const [playing, setPlaying] = useState<{ scenario: Scenario; id: number } | null>(null);
  const [readAloud, setReadAloud] = useStoredState<boolean>("tutor:read-aloud", true);
  const [done, setDone] = useState<DoneLog>(() => readJSON<DoneLog>(DONE_KEY, {}));
  const ai = useOnDeviceAI();
  const levels = getLevelFilter();
  // Scenes at the learner's level first.
  const scenarios = [...SCENARIOS].sort((a, b) => Number(!levels.includes(a.level)) - Number(!levels.includes(b.level)));

  const header = <PageHeader icon="💬" title="Tutor chat" description="Short, guided conversations for real situations. No open chat: the tutor leads, you answer." />;

  if (playing) {
    return (
      <div key={playing.id}>
        {header}
        <ChatScene
          scenario={playing.scenario}
          ai={ai.active}
          canTranslate={ai.canTranslate}
          readAloud={readAloud}
          onReadAloudChange={setReadAloud}
          onFinish={() => {
            markDone(playing.scenario.id);
            setDone(readJSON<DoneLog>(DONE_KEY, {}));
          }}
          onBack={() => setPlaying(null)}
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
          <strong className="text-stone-800 dark:text-stone-200">How it works:</strong> the tutor says something in German. Answer by typing, by voice 🎙️,
          or tap a reply idea and fill the blank. Tap any German word to see what it means. Stuck? 🛟 <strong>Rescue me</strong> translates and suggests an
          answer. Small mistakes are fine: the chat goes on and you get a 💡 tip.
        </p>
      </Card>
      <OnDeviceAiCard
        ai={ai}
        uses="When the tutor doesn't recognise your answer, the AI built into your browser understands it, replies naturally and gives a tip."
        fallback="Tutor chat works fully without it."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {scenarios.map((scenario) => {
          const count = done[scenario.id]?.count ?? 0;
          const fits = levels.includes(scenario.level);
          return (
            <button
              key={scenario.id}
              type="button"
              onClick={() => setPlaying({ scenario, id: Date.now() })}
              className="flex gap-3 rounded-2xl border border-stone-200 bg-white p-4 text-left shadow-sm transition hover:border-amber-400 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-amber-500 dark:border-stone-800 dark:bg-stone-900 dark:hover:bg-stone-800"
            >
              <span className="text-3xl" aria-hidden="true">
                {scenario.icon}
              </span>
              <span className="flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{scenario.title}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      fits ? "bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200" : "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400"
                    }`}
                  >
                    {scenario.level}
                  </span>
                  {count > 0 && <span className="text-xs text-green-700 dark:text-green-400">✓ done {count}×</span>}
                </span>
                <span className="mt-1 block text-sm text-stone-600 dark:text-stone-400">{scenario.goal}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
