import { useEffect, useState } from "react";
import { createChatSession, languageModelAvailability, translatorAvailability, type AIAvailability } from "../../core/onDeviceAI.ts";
import { Button } from "../../core/ui/Button.tsx";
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

/** Shows whether free on-device AI can be used, offers the one-time download and the on/off switch. */
function AiCard({
  status,
  enabled,
  onEnabledChange,
  onDownload,
  progress,
}: {
  status: AIAvailability | "checking";
  enabled: boolean;
  onEnabledChange: (value: boolean) => void;
  onDownload: () => void;
  progress: number | null;
}) {
  if (status === "checking") return null;
  const box = "mb-4 !p-4 text-sm text-stone-600 dark:text-stone-400";
  if (status === "unavailable") {
    return (
      <Card className={box}>
        <strong className="text-stone-800 dark:text-stone-200">✨ Free on-device AI: not available in this browser.</strong> Tutor chat works fully
        without it. On a computer, Chrome 148 or newer has free AI built in that can make the tutor understand freer answers. It never costs anything.
      </Card>
    );
  }
  if (status === "available") {
    return (
      <Card className={box}>
        <label className="flex items-start gap-3">
          <input type="checkbox" checked={enabled} onChange={(e) => onEnabledChange(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-amber-500" />
          <span>
            <strong className="text-stone-800 dark:text-stone-200">✨ Use free on-device AI</strong>
            <span className="block">
              When the tutor doesn't recognise your answer, the AI built into your browser understands it, replies naturally and gives a tip.
              It runs on your computer: free, private, nothing is sent anywhere. Answers marked ✨ AI were written by it.
            </span>
          </span>
        </label>
      </Card>
    );
  }
  // downloadable / downloading
  return (
    <Card className={box}>
      <p>
        <strong className="text-stone-800 dark:text-stone-200">✨ Free on-device AI is available in this browser.</strong> It needs a one-time download
        by your browser (a few GB, best on Wi-Fi), then it runs on your computer: free, private, nothing is sent anywhere. Optional: Tutor chat also
        works without it.
      </p>
      {progress !== null || status === "downloading" ? (
        <div className="mt-3">
          <div className="h-2 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800" role="progressbar" aria-valuenow={Math.round((progress ?? 0) * 100)} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full bg-amber-500 transition-all" style={{ width: `${Math.round((progress ?? 0) * 100)}%` }} />
          </div>
          <p className="mt-1">Downloading… {Math.round((progress ?? 0) * 100)}%. You can keep practising meanwhile.</p>
        </div>
      ) : (
        <Button variant="secondary" className="mt-3 !min-h-10 text-sm" onClick={onDownload}>
          Download free AI
        </Button>
      )}
    </Card>
  );
}

/** Tutor chat: pick a micro-scenario, then talk through it. */
export default function TutorPage() {
  const [playing, setPlaying] = useState<{ scenario: Scenario; id: number } | null>(null);
  const [readAloud, setReadAloud] = useStoredState<boolean>("tutor:read-aloud", true);
  const [done, setDone] = useState<DoneLog>(() => readJSON<DoneLog>(DONE_KEY, {}));
  const [aiEnabled, setAiEnabled] = useStoredState<boolean>("tutor:ai", true);
  const [aiStatus, setAiStatus] = useState<AIAvailability | "checking">("checking");
  const [canTranslate, setCanTranslate] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    languageModelAvailability().then(setAiStatus);
    translatorAvailability().then((status) => setCanTranslate(status !== "unavailable"));
  }, []);

  async function download() {
    setProgress(0);
    // Creating a session starts the browser's download; we close it again right away.
    const session = await createChatSession("You are a helpful assistant.", setProgress);
    session?.destroy();
    setProgress(null);
    setAiStatus(await languageModelAvailability());
  }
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
          ai={aiEnabled && aiStatus === "available"}
          canTranslate={canTranslate}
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
      <AiCard status={aiStatus} enabled={aiEnabled} onEnabledChange={setAiEnabled} onDownload={download} progress={progress} />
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
