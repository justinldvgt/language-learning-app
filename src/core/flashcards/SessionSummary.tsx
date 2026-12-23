import { Button } from "../ui/Button.tsx";
import { Card } from "../ui/Card.tsx";
import type { SessionResult } from "./StudySession.tsx";
import { t } from "../i18n/index.ts";

type SessionSummaryProps = {
  result: SessionResult;
  onDone: () => void;
};

/** Shown after the last card of a session. */
export function SessionSummary({ result, onDone }: SessionSummaryProps) {
  const rows = [
    { label: t("Knew it"), value: result.good, color: "bg-emerald-500" },
    { label: t("Hard"), value: result.hard, color: "bg-amber-400" },
    { label: t("Didn't know"), value: result.again, color: "bg-rose-500" },
  ];

  return (
    <Card className="space-y-4 text-center">
      <p className="text-4xl" aria-hidden="true">
        🎉
      </p>
      <h2 className="text-xl font-bold">{t("Session complete!")}</h2>
      <ul className="mx-auto max-w-xs space-y-2 text-left">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-3">
            <span className={`size-3 rounded-full ${row.color}`} aria-hidden="true" />
            <span className="flex-1">{row.label}</span>
            <span className="font-semibold tabular-nums">{row.value}</span>
          </li>
        ))}
      </ul>
      <Button className="w-full" onClick={onDone}>{t("Continue")}</Button>
    </Card>
  );
}
