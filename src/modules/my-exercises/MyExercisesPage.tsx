import { useRef, useState, type FormEvent } from "react";
import { getWords, type Article } from "../../core/content/index.ts";
import { courseInfo, getCourse } from "../../core/course.ts";
import { learnText, meaningText } from "../../core/words.ts";
import { MixedSession } from "../../core/exercises/MixedSession.tsx";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { loadSets, makeItem, newId, saveSets, setToWords, type ItemType, type MySet } from "../../core/ownWords.ts";

type View = { screen: "list" } | { screen: "edit"; setId: string } | { screen: "practise"; setId: string };

const TYPES: { id: ItemType; label: string }[] = [
  { id: "noun", label: "Noun" },
  { id: "verb", label: "Verb" },
  { id: "adjective", label: "Adjective" },
  { id: "phrase", label: "Phrase / other" },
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
    const set: MySet = { id: newId(), name: `My words ${sets.length + 1}`, items: [] };
    update([...sets, set]);
    setView({ screen: "edit", setId: set.id });
  }

  function deleteSet(set: MySet) {
    if (!window.confirm(`Delete "${set.name}" with ${set.items.length} words? This can't be undone.`)) return;
    update(sets.filter((s) => s.id !== set.id));
  }

  return (
    <div className="space-y-4">
      <PageHeader
        icon="✏️"
        title="My exercises"
        description={`Make **your own word lists**, e.g. words from your ${courseInfo().language} class, and practise them with all exercise types.`}
      />

      {sets.length === 0 && (
        <Card className="text-center">
          <p className="font-medium">No exercises yet.</p>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Create a list, add a few {courseInfo().language} words with their meaning, then press Practise.
          </p>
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
            >
              ▶ Practise
            </Button>
            <Button variant="secondary" onClick={() => setView({ screen: "edit", setId: set.id })} className="flex-1">
              ✏️ Edit
            </Button>
            <button
              type="button"
              onClick={() => deleteSet(set)}
              className="rounded-xl px-3 text-sm text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950"
            >
              Delete
            </button>
          </div>
        </Card>
      ))}

      <Button variant="secondary" className="w-full" onClick={createSet}>
        ＋ New exercise
      </Button>
      <p className="on-backdrop text-center text-xs text-stone-500">
        Saved in this browser only. Use Settings → Save backup to keep them safe.
      </p>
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
      <button type="button" onClick={onBack} className="on-backdrop text-sm text-stone-500 underline-offset-2 hover:underline">
        ← All exercises
      </button>

      <label className="on-backdrop block">
        <span className="text-sm text-stone-500">Name</span>
        <input
          value={set.name}
          onChange={(event) => onChange({ ...set, name: event.target.value })}
          onBlur={() => !set.name.trim() && onChange({ ...set, name: "My words" })}
          className={`${inputClass} mt-1 text-lg font-semibold`}
        />
      </label>

      <Card>
        <h2 className="font-semibold">Add a word</h2>
        <form onSubmit={add} className="mt-3 space-y-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Word type">
            {TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={type === t.id}
                onClick={() => setType(t.id)}
                className={`rounded-full border px-3 py-1 text-sm ${
                  type === t.id ? "gel border-transparent text-stone-950" : "border-stone-300 dark:border-stone-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {course === "de" && type === "noun" && (
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Article">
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
              placeholder={`German, e.g. ${{ noun: "Apfel", verb: "laufen", adjective: "müde", phrase: "Wie geht's?" }[type]}`}
              lang="de"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              className={inputClass}
              aria-label="German"
            />
            <input
              ref={course === "en" ? firstInput : undefined}
              value={english}
              onChange={(event) => setEnglish(event.target.value)}
              placeholder={`English, e.g. ${{ noun: "apple", verb: "to run", adjective: "tired", phrase: "How are you?" }[type]}`}
              autoCapitalize="off"
              className={inputClass}
              aria-label="English"
            />
          </div>
          <details>
            <summary className="cursor-pointer text-sm text-stone-500">Example sentence (optional)</summary>
            <div className="mt-2 space-y-2">
              <input
                value={exampleGerman}
                onChange={(event) => setExampleGerman(event.target.value)}
                placeholder="German sentence"
                lang="de"
                className={inputClass}
                aria-label="Example sentence in German"
              />
              <input
                value={exampleEnglish}
                onChange={(event) => setExampleEnglish(event.target.value)}
                placeholder="English translation"
                className={inputClass}
                aria-label="Example sentence in English"
              />
            </div>
          </details>
          {error && (
            <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full">
            ＋ Add word
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="font-semibold">
          Words <span className="font-normal text-stone-500">({set.items.length})</span>
        </h2>
        {set.items.length === 0 ? (
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">No words yet. Add your first one above.</p>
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
                    aria-label={`Remove ${shown}`}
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
        ▶ Practise {set.items.length > 0 && `· ${Math.min(10, set.items.length)} exercises`}
      </Button>
      {set.items.length > 0 && set.items.length < 4 && (
        <p className="on-backdrop text-center text-xs text-stone-500">
          Tip: with 4 or more words, multiple choice uses your own words as options.
        </p>
      )}
    </div>
  );
}
