import { useEffect, useState } from "react";
import { createChatSession, languageModelAvailability, translatorAvailability, type AIAvailability } from "../onDeviceAI.ts";
import { readJSON } from "../storage.ts";
import { useStoredState } from "../useStoredState.ts";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { t } from "../i18n/index.ts";

/** One switch for all modules. (Earlier builds saved it as "tutor:ai"; that value is used as the start value.) */
const SETTING_KEY = "settings:on-device-ai";

export type OnDeviceAI = {
  status: AIAvailability | "checking";
  enabled: boolean;
  setEnabled: (value: boolean) => void;
  /** AI is ready and switched on. */
  active: boolean;
  /** Translation from the language of the course works on this device. */
  canTranslate: boolean;
  /** 0–1 while downloading, else null. */
  progress: number | null;
  download: () => Promise<void>;
};

/** Checks the browser's free built-in AI once and keeps the on/off switch. */
export function useOnDeviceAI(): OnDeviceAI {
  const [enabled, setEnabled] = useStoredState<boolean>(SETTING_KEY, readJSON<boolean>("tutor:ai", true));
  const [status, setStatus] = useState<AIAvailability | "checking">("checking");
  const [canTranslate, setCanTranslate] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    languageModelAvailability().then(setStatus);
    translatorAvailability().then((result) => setCanTranslate(result !== "unavailable"));
  }, []);

  async function download() {
    setProgress(0);
    // Creating a session starts the browser's download; it is closed again right away.
    const session = await createChatSession("You are a helpful assistant.", setProgress);
    session?.destroy();
    setProgress(null);
    setStatus(await languageModelAvailability());
  }

  return { status, enabled, setEnabled, active: enabled && status === "available", canTranslate, progress, download };
}

/**
 * Shows whether free on-device AI can be used, offers the one-time download and the on/off switch.
 * `uses` says what the AI does in this module; `fallback` what happens without it.
 */
export function OnDeviceAiCard({ ai, uses, fallback }: { ai: OnDeviceAI; uses: string; fallback: string }) {
  const { status, enabled, setEnabled, progress, download } = ai;
  if (status === "checking") return null;
  const box = "mb-4 !p-4 text-sm text-stone-600 dark:text-stone-400";
  const strong = "text-stone-800 dark:text-stone-200";

  if (status === "unavailable") {
    return (
      <Card className={box}>
        <strong className={strong}>{t("✨ Free on-device AI: not available in this browser.")}</strong> {fallback} {t("On a computer, Chrome 148 or newer has free AI built in. It never costs anything.")}
      </Card>
    );
  }
  if (status === "available") {
    return (
      <Card className={box}>
        <label className="flex items-start gap-3">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-amber-500" />
          <span>
            <strong className={strong}>{t("✨ Use free on-device AI")}</strong>
            <span className="block">{t("{uses} It runs on your computer: free, private, nothing is sent anywhere. Parts marked ✨ AI were written by it.", { uses })}</span>
          </span>
        </label>
      </Card>
    );
  }
  const percent = Math.round((progress ?? 0) * 100);
  return (
    <Card className={box}>
      <p>
        <strong className={strong}>{t("✨ Free on-device AI is available in this browser.")}</strong> {uses} {t("It needs a one-time download by your browser (a few GB, best on Wi-Fi), then it runs on your computer: free, private, nothing is sent anywhere. Optional: {fallback}", { fallback })}
      </p>
      {progress !== null || status === "downloading" ? (
        <div className="mt-3">
          <div className="h-2 overflow-hidden rounded-full glass-inset" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full bar-fill transition-all" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-1">{t("Downloading… {percent}%. You can keep practising meanwhile.", { percent })}</p>
        </div>
      ) : (
        <Button variant="secondary" className="mt-3 !min-h-10 text-sm" onClick={download}>{t("Download free AI")}</Button>
      )}
    </Card>
  );
}
