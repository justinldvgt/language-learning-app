import { APP_LANGUAGES, getAppLanguage, setAppLanguage, t } from "../i18n/index.ts";

/** "App language: English | Deutsch". Independent of the course. */
export function LanguageSwitch({ onSwitch }: { onSwitch?: () => void }) {
  const current = getAppLanguage();
  return (
    <div role="group" aria-label={t("App language")} className="grid grid-cols-2 gap-2">
      {APP_LANGUAGES.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          lang={id}
          aria-pressed={id === current}
          onClick={() => {
            onSwitch?.();
            if (id !== current) setAppLanguage(id);
          }}
          className={`min-h-11 rounded-xl border px-2 text-sm font-medium ${
            id === current ? "gel border-transparent text-stone-950" : "border-stone-300 glass-field dark:border-white/20"
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
