import { useRef, useState, type FormEvent } from "react";
import { getWords, type Article } from "../../core/content/index.ts";
import { getCourse } from "../../core/course.ts";
import { learnText, meaningText } from "../../core/words.ts";
import { MixedSession } from "../../core/exercises/MixedSession.tsx";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { Figure } from "../../core/ui/Figure.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { loadSets, makeItem, newId, saveSets, setToWords, type ItemType, type MySet } from "../../core/ownWords.ts";
import { msg, t } from "../../core/i18n/index.ts";

type View = { screen: "list" } | { screen: "edit"; setId: string } | { screen: "practise"; setId: string };

const TYPES: { id: ItemType; label: string }[] = [
  { id: "noun", label: msg("Noun") },
  { id: "verb", label: msg("Verb") },
  { id: "adjective", label: msg("Adjective") },
  { id: "phrase", label: msg("Phrase / other") },
];
const ARTICLES: Article[] = ["der", "die", "das"];

const inputClass =
  "w-full rounded-xl border border-stone-300 glass-field px-3 py-2 outline-none focus:border-amber-500 dark:border-white/20";

/** Create your own word lists and practise them with a mix of all exercise types. */
export default function MyExercisesPage() {
  const [sets, setSets] = useState<MySet[]>(loadSets);
  const [view, setView] = useState<View>({ screen: "list" });

  function update(next: MySet[]) {
    setSets(next);
    saveSets(next);
  }

  const current = "setId" in view ? sets.find((s) => s.id === view.setId) : undefined;

  if (view.screen === "practise" && current) {
    const words = setToWords(current);
    return (
      <div>
        <PageHeader icon="✏️" title={current.name} />
        <MixedSession
          words={words}
          pool={[...words, ...getWords()]}
          moduleId="my-exercises"
          onBack={() => setView({ screen: "list" })}
        />
      </div>
    );
  }

  if (view.screen === "edit" && current) {
    return (
      <SetEditor
        set={current}
        onChange={(changed) => update(sets.map((s) => (s.id === changed.id ? changed : s)))}
        onBack={() => setView({ screen: "list" })}
        onPractise={() => setView({ screen: "practise", setId: current.id })}
      />
    );
  }

  function createSet() {
    const set: MySet = { id: newId(), name: t("My words {sets}", { sets: sets.length + 1 }), items: [] };
    update([...sets, set]);
    setView({ screen: "edit", setId: set.id });
  }

  function deleteSet(set: MySet) {
    if (!window.confirm(t("Delete \"{name}\" with {items} words? This can't be undone.", { name: set.name, items: set.items.length }))) return;
    update(sets.filter((s) => s.id !== set.id));
  }

  return (
    <div className="space-y-4">
      <PageHeader
        icon="✏️"
        title={t("My exercises")}
        description={t("Make **your own word lists**, e.g. words from your {language} class, and practise them with all exercise types.")}
      />

      {sets.length === 0 && (
        <Card className="text-center">
          <Figure name="drawer" />
          <p className="font-medium">{t("No exercises yet.")}</p>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{t("Create a list, add a few {language} words with their meaning, then press Practise.")}</p>
        </Card>
      )}

      {sets.map((set) => (
        <Card key={set.id}>
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-semibold">{set.name}</h2>
            <span className="text-sm text-stone-500">
              {set.items.length} {set.items.length === 1 ? "word" : "words"}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              onClick={() => setView({ screen: "practise", setId: set.id })}
              disabled={set.items.length === 0}
              className="flex-1"
            >{t("▶ Practise")}</Button>
            <Button variant="secondary" onClick={() => setView({ screen: "edit", setId: set.id })} className="flex-1">{t("✏️ Edit")}</Button>
            <button
              type="button"
              onClick={() => deleteSet(set)}
              className="rounded-xl px-3 text-sm text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950"
            >{t("Delete")}</button>
          </div>
        </Card>
      ))}

      <Button variant="secondary" className="w-full" onClick={createSet}>{t("＋ New exercise")}</Button>
      <p className="on-backdrop text-center text-xs text-stone-500">{t("Saved in this browser only. Use Settings → Save backup to keep them safe.")}</p>
    </div>
  );
}

type SetEditorProps = {
  set: MySet;
  onChange: (set: MySet) => void;
  onBack: () => void;
  onPractise: () => void;
};

/** Rename a set, add words and remove words. */
function SetEditor({ set, onChange, onBack, onPractise }: SetEditorProps) {
  const [german, setGerman] = useState("");
  const [english, setEnglish] = useState("");
  const [type, setType] = useState<ItemType>("noun");
  const [article, setArticle] = useState<Article | null>(null);
  const [exampleGerman, setExampleGerman] = useState("");
  const [exampleEnglish, setExampleEnglish] = useState("");
  const [error, setError] = useState<string | null>(null);
  const firstInput = useRef<HTMLInputElement>(null);
  const course = getCourse();

  function add(event: FormEvent) {
    event.preventDefault();
    const result = makeItem({ german, english, type, article, exampleGerman, exampleEnglish });
    if ("error" in result) {
      setError(result.error);
      return;
    }
    onChange({ ...set, items: [...set.items, result.item] });
    setGerman("");
    setEnglish("");
    setArticle(null);
    setExampleGerman("");
    setExampleEnglish("");
    setError(null);
    firstInput.current?.focus();
  }

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="on-backdrop text-sm text-stone-500 underline-offset-2 hover:underline">{t("← All exercises")}</button>

      <label className="on-backdrop block">
        <span className="text-sm text-stone-500">{t("Name")}</span>
        <input
          value={set.name}
          onChange={(event) => onChange({ ...set, name: event.target.value })}
          onBlur={() => !set.name.trim() && onChange({ ...set, name: t("My words") })}
          className={`${inputClass} mt-1 text-lg font-semibold`}
        />
      </label>

      <Card>
        <h2 className="font-semibold">{t("Add a word")}</h2>
        <form onSubmit={add} className="mt-3 space-y-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("Word type")}>
            {TYPES.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={type === id}
                onClick={() => setType(id)}
                className={`rounded-full border px-3 py-1 text-sm ${
                  type === id ? "gel border-transparent text-stone-950" : "border-stone-300 dark:border-stone-700"
                }`}
              >
                {t(label)}
              </button>
            ))}
          </div>

          {course === "de" && type === "noun" && (
            <div className="grid grid-cols-3 gap-2" role="group" aria-label={t("Article")}>
              {ARTICLES.map((a) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={article === a}
                  onClick={() => setArticle(a)}
                  className={`min-h-10 rounded-xl border font-semibold ${
                    article === a ? "gel border-transparent text-stone-950" : "border-stone-300 dark:border-stone-700"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          )}

          {/* The language you learn comes first. */}
          <div className={`flex gap-3 ${course === "de" ? "flex-col" : "flex-col-reverse"}`}>
            <input
              ref={course === "de" ? firstInput : undefined}
              value={german}
              onChange={(event) => setGerman(event.target.value)}
              placeholder={t("German, e.g. {example}", { example: { noun: "Apfel", verb: "laufen", adjective: "müde", phrase: "Wie geht's?" }[type] })}
              lang="de"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              className={inputClass}
              aria-label={t("German")}
            />
            <input
              ref={course === "en" ? firstInput : undefined}
              value={english}
              onChange={(event) => setEnglish(event.target.value)}
              placeholder={t("English, e.g. {example}", { example: { noun: "apple", verb: "to run", adjective: "tired", phrase: "How are you?" }[type] })}
              autoCapitalize="off"
              className={inputClass}
              aria-label={t("English")}
            />
          </div>
          <details>
            <summary className="cursor-pointer text-sm text-stone-500">{t("Example sentence (optional)")}</summary>
            <div className="mt-2 space-y-2">
              <input
                value={exampleGerman}
                onChange={(event) => setExampleGerman(event.target.value)}
                placeholder={t("German sentence")}
                lang="de"
                className={inputClass}
                aria-label={t("Example sentence in German")}
              />
              <input
                value={exampleEnglish}
                onChange={(event) => setExampleEnglish(event.target.value)}
                placeholder={t("English translation")}
                className={inputClass}
                aria-label={t("Example sentence in English")}
              />
            </div>
          </details>
          {error && (
            <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full">{t("＋ Add word")}</Button>
        </form>
      </Card>

      <Card>
        <h2 className="font-semibold">
          {t("Words")} <span className="font-normal text-stone-500">({set.items.length})</span>
        </h2>
        {set.items.length === 0 ? (
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{t("No words yet. Add your first one above.")}</p>
        ) : (
          <ul className="mt-2 divide-y divide-stone-100 dark:divide-stone-800">
            {set.items.map((item) => {
              const shown = learnText(item);
              return (
                <li key={item.id} className="flex items-center gap-2 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{shown}</p>
                    <p className="truncate text-sm text-stone-500">{meaningText(item)}</p>
                  </div>
                  <SpeakButton text={shown} size="sm" />
                  <button
                    type="button"
                    onClick={() => onChange({ ...set, items: set.items.filter((i) => i.id !== item.id) })}
                    aria-label={t("Remove {shown}", { shown })}
                    className="size-8 rounded-full text-stone-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950"
                  >
                    ✕
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Button className="w-full" onClick={onPractise} disabled={set.items.length === 0}>
        {set.items.length === 0 ? t("▶ Practise") : t("▶ Practise · {n} exercises", { n: Math.min(10, set.items.length) })}
      </Button>
      {set.items.length > 0 && set.items.length < 4 && (
        <p className="on-backdrop text-center text-xs text-stone-500">{t("Tip: with 4 or more words, multiple choice uses your own words as options.")}</p>
      )}
    </div>
  );
}
