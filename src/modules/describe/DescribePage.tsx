import { useEffect, useMemo, useRef, useState } from "react";
import { recordAnswer } from "../../core/activity.ts";
import { getLessonCourse, otherLanguage } from "../../core/course.ts";
import { getEnglishPlural, meaningsOf } from "../../core/english.ts";
import { getAllWords, isGermanWord } from "../../core/content/index.ts";
import { toDayKey } from "../../core/dates.ts";
import { isListeningSupported, listenOnce, stopListening } from "../../core/listening.ts";
import { createChatSession, promptJSON } from "../../core/onDeviceAI.ts";
import { LevelPicker } from "../../core/ui/LevelPicker.tsx";
import { useModuleLevel } from "../../core/useModuleLevel.ts";
import { atLevels } from "../../core/levels.ts";
import { getCourseLevels, getLevelFilter, hasModuleLevels } from "../../core/settings.ts";
import type { Level } from "../../core/content/types.ts";
import { readJSON, writeJSON } from "../../core/storage.ts";
import type { DoneLog } from "../../core/suggestion.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { OnDeviceAiCard, useOnDeviceAI } from "../../core/ui/OnDeviceAiCard.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { useStoredState } from "../../core/useStoredState.ts";
import { AI_FEEDBACK_SCHEMA, feedbackPrompt, parseAiFeedback, systemPrompt, type AiFeedback } from "./aiFeedback.ts";
import { checkDescription, splitText, type Feedback, type Noun } from "./feedback.ts";
import { checkEnglishDescription, type EnglishVocabulary } from "./feedbackEnglish.ts";
import { ScenePicture } from "./pictures.tsx";
import { pickScene, SCENES, type Thing } from "./scenes.ts";
import { englishThing, englishVerbs } from "./scenesEnglish.ts";
import { msg, t } from "../../core/i18n/index.ts";
import { Rich } from "../../core/ui/Rich.tsx";

const SPECIAL_LETTERS = { de: ["ä", "ö", "ü", "ß"], en: [] };
const DONE_KEY = "describe:done";

const VERDICT = {
  great: { title: { de: "Sehr gut! 🎉", en: "Very good! 🎉" }, text: msg("No mistakes found.") },
  good: { title: { de: "Gut gemacht! 👍", en: "Well done! 👍" }, text: msg("Just a few things to polish.") },
  "keep-going": { title: null, text: msg("Let's fix a few things together.") },
};

/** "der Baum" or "a tree": a thing in the language you learn. */
function nameOf(thing: Thing): string {
  const english = getLessonCourse() === "en" ? englishThing(thing) : undefined;
  return english ? `${english.article} ${english.word}`.trim() : `${thing.article} ${thing.de}`;
}
/** The same in your own language. */
const meaningOf = (thing: Thing) => (getLessonCourse() === "en" ? `${thing.article} ${thing.de}` : thing.en);

/** The learner's text with corrected words highlighted. */
function CorrectedText({ text, feedback }: { text: string; feedback: Feedback }) {
  const { words, gaps } = splitText(text, getLessonCourse());
  return (
    <p lang={getLessonCourse()} className="text-lg leading-relaxed">
      {gaps.map((gap, i) => {
        const fix = feedback.corrections.find((c) => c.index === i);
        return (
          <span key={i}>
            {gap}
            {i < words.length &&
              (fix ? (
                <span title={t("You wrote “{from}”", { from: fix.from })} className="rounded bg-green-100 px-0.5 font-semibold text-green-900 underline decoration-green-600 decoration-2 dark:bg-green-900/40 dark:text-green-200">
                  {fix.to}
                </span>
              ) : (
                words[i]
              ))}
          </span>
        );
      })}
    </p>
  );
}

/** Describe the picture: write 2–3 sentences, get corrections and a sample solution. */
export default function DescribePage() {
  const course = getLessonCourse();
  const level = useModuleLevel("describe");
  const { levels } = level;
  const available = getCourseLevels().filter((l) => SCENES.some((s) => s.level === l));
  // With a level picker only the chosen level, otherwise the learner's level first.
  const levelKey = levels.join(",");
  const scenes = useMemo(
    () => [...(hasModuleLevels() ? atLevels(SCENES, levels) : SCENES)].sort((a, b) => Number(!levelKey.includes(a.level)) - Number(!levelKey.includes(b.level))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [levelKey],
  );
  const [sceneId, setSceneId] = useStoredState<string>("describe:scene", scenes[0].id);
  const index = Math.max(0, scenes.findIndex((s) => s.id === sceneId));
  const scene = scenes[index];

  const [text, setText] = useState("");
  const [checkedText, setCheckedText] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [aiFeedback, setAiFeedback] = useState<AiFeedback | "loading" | "failed" | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState("");
  const [done, setDone] = useState<DoneLog>(() => readJSON<DoneLog>(DONE_KEY, {}));
  const field = useRef<HTMLTextAreaElement>(null);

  // A new day starts with a new picture (only when the page opens, never while writing).
  useEffect(() => {
    setSceneId(pickScene(scenes, done, sceneId, toDayKey()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const ai = useOnDeviceAI();

  // The app's word lists: articles of all known nouns are checked, and known words count for spelling.
  const vocabulary = useMemo(() => {
    const all = getAllWords().filter(isGermanWord);
    const nouns: Noun[] = all.filter((w) => w.type === "noun" && w.article).map((w) => ({ de: w.german, article: w.article!, plural: w.plural, en: w.english }));
    const words = all.filter((w) => w.type !== "noun").flatMap((w) => splitText(w.german).words);
    return { nouns, words };
  }, []);
  const englishVocabulary = useMemo((): EnglishVocabulary => {
    const nouns = new Map<string, boolean>();
    const words: string[] = [];
    for (const word of getAllWords().filter(isGermanWord)) {
      words.push(...splitText(`${word.english} ${word.example.english}`, "en").words.map((w) => w.toLowerCase()));
      if (word.type !== "noun") continue;
      const singular = meaningsOf(word.english)[0] ?? "";
      const plural = getEnglishPlural(word);
      // Single words only, and no names ("Monday", "English").
      if (!/^[a-z]+$/.test(singular)) continue;
      if (plural !== singular) nouns.set(singular, false);
      if (plural && plural !== singular) nouns.set(plural, true);
    }
    return { nouns, words };
  }, []);

  function goTo(next: number) {
    const target = scenes[(next + scenes.length) % scenes.length];
    setSceneId(target.id);
    setText("");
    setFeedback(null);
    setAiFeedback(null);
    setShowSolution(false);
    setShowHelp(false);
  }

  /** Another level may show another picture: then start again with an empty text. */
  function chooseLevel(choice: Level[] | null) {
    level.choose(choice);
    if (atLevels(SCENES, choice ?? getLevelFilter()).some((s) => s.id === scene.id)) return;
    setText("");
    setFeedback(null);
    setAiFeedback(null);
    setShowSolution(false);
    setShowHelp(false);
  }

  async function check() {
    const trimmed = text.trim();
    if (!trimmed) return;
    const result = course === "en" ? checkEnglishDescription(trimmed, scene, englishVocabulary) : checkDescription(trimmed, scene, vocabulary);
    setCheckedText(trimmed);
    setFeedback(result);
    setShowSolution(false);
    recordAnswer({ moduleId: "describe", correct: result.verdict === "great", detail: { question: t(scene.title), given: trimmed } });
    const log = readJSON<DoneLog>(DONE_KEY, {});
    const next = { ...log, [scene.id]: { count: (log[scene.id]?.count ?? 0) + 1, lastDay: toDayKey() } };
    writeJSON(DONE_KEY, next);
    setDone(next);

    if (!ai.active) {
      setAiFeedback(null);
      return;
    }
    setAiFeedback("loading");
    const session = await createChatSession(systemPrompt());
    const parsed = session ? parseAiFeedback(await promptJSON(session, feedbackPrompt(scene, trimmed), AI_FEEDBACK_SCHEMA, 30000), trimmed) : null;
    session?.destroy();
    setAiFeedback(parsed ?? "failed");
  }

  function insert(letter: string) {
    const el = field.current;
    if (!el) return setText(text + letter);
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    setText(text.slice(0, start) + letter + text.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + 1, start + 1);
    });
  }

  async function listen() {
    if (listening) return stopListening();
    setMicError("");
    setListening(true);
    try {
      const heard = (await listenOnce())[0];
      if (heard) {
        // Spoken sentences come without a full stop: add one, and start with a capital letter.
        const sentence = heard.charAt(0).toUpperCase() + heard.slice(1) + (/[.!?]$/.test(heard) ? "" : ".");
        setText((current) => (current.trim() ? `${current.trim()} ${sentence}` : sentence));
      } else setMicError(t("I didn't hear anything. Try again, a bit closer to the microphone."));
    } catch (error) {
      setMicError(error instanceof Error ? error.message : t("The microphone didn't work."));
    } finally {
      setListening(false);
    }
  }

  const count = done[scene.id]?.count ?? 0;

  return (
    <div>
      <PageHeader icon="🖼️" title={t("Describe the picture")} description={t("Look at the picture and describe it in **2–3 sentences in {language}**. Then get corrections and see a possible solution.")} />
      <OnDeviceAiCard
        ai={ai}
        uses={t("The AI built into your browser also reads your description and gives extra corrections and tips.")}
        fallback={t("You always get corrections without it.")}
      />

      <LevelPicker choice={level.choice} onChange={chooseLevel} available={available} />
      {hasModuleLevels() && !levels.some((l) => available.includes(l)) && (
        <p className="on-backdrop mb-3 w-fit text-sm font-bold">{t("The pictures are at A1 and A2. You can still write B1 or B2 sentences about them.")}</p>
      )}

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex flex-wrap items-center gap-2 font-semibold">
            {t(scene.title)}
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">{scene.level}</span>
            {count > 0 && <span className="text-xs font-normal text-green-700 dark:text-green-400">{t("✓ described {count}×", { count })}</span>}
          </h2>
          <span className="text-sm text-stone-500">{t("Picture {index} of {scenes}", { index: index + 1, scenes: scenes.length })}</span>
        </div>

        <ScenePicture id={scene.id} alt={t(scene.alt)} />

        <div>
          <button type="button" onClick={() => setShowHelp(!showHelp)} className="min-h-10 text-left text-sm font-medium text-amber-700 underline dark:text-amber-400">
            {showHelp ? t("Hide word help") : t("💡 Need words? Show word help")}
          </button>
          {showHelp && (
            <div className="mt-2 space-y-2 rounded-xl glass-inset p-3 text-sm">
              <p className="flex flex-wrap gap-x-3 gap-y-1">
                {scene.things.map((thing) => (
                  <span key={thing.de}>
                    <span lang={course} className="font-medium">
                      {nameOf(thing)}
                    </span>{" "}
                    <span className="text-stone-500">{meaningOf(thing)}</span>
                  </span>
                ))}
              </p>
              <p className="flex flex-wrap gap-x-3 gap-y-1">
                {(course === "en" ? englishVerbs(scene) : scene.verbs).map((verb) => (
                  <span key={verb.de}>
                    <span lang={course} className="font-medium">
                      {verb[course]}
                    </span>{" "}
                    <span className="text-stone-500">{verb[otherLanguage(course)]}</span>
                  </span>
                ))}
              </p>
              <p className="text-stone-500"><Rich text={course === "en" ? t("Start like this: *“There is …”, “In the picture I can see …”, “Next to the … there is …”*") : t("Start like this: *„Da ist …“, „Auf dem Bild sehe ich …“, „Neben dem … steht …“*")} /></p>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium">{t("Your description (2–3 sentences)")}</label>
          <textarea
            id="description"
            ref={field}
            value={text}
            onChange={(e) => setText(e.target.value)}
            lang={course}
            rows={4}
            spellCheck={false}
            autoCapitalize="sentences"
            placeholder={course === "en" ? "There is …" : "Da ist …"}
            className="w-full rounded-xl border border-stone-300 glass-field px-4 py-3 text-lg focus:border-amber-500 focus:outline-none dark:border-white/20"
          />
          <div className="flex flex-wrap items-center gap-2">
            {SPECIAL_LETTERS[course].map((letter) => (
              <button
                key={letter}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insert(letter)}
                className="size-10 rounded-lg border border-stone-300 glass-field text-lg dark:border-white/20"
                aria-label={t("Insert {letter}", { letter })}
              >
                {letter}
              </button>
            ))}
            {isListeningSupported() && (
              <Button variant="secondary" onClick={listen} className={`!min-h-10 !px-3 text-sm ${listening ? "animate-pulse !border-amber-500" : ""}`}>
                {listening ? t("🎙️ Listening… (tap to stop)") : t("🎙️ Say a sentence")}
              </Button>
            )}
            <Button onClick={check} disabled={!text.trim() || aiFeedback === "loading"} className="ml-auto">{t("Check my description")}</Button>
          </div>
          {micError && <p className="text-sm text-red-700 dark:text-red-400">{micError}</p>}
        </div>
      </Card>

      {feedback && (
        <Card className="mt-4 space-y-4" aria-live="polite">
          <div>
            <h2 className="text-xl font-bold">{VERDICT[feedback.verdict].title?.[course] ?? t("Good try! 💪")}</h2>
            <p className="text-stone-600 dark:text-stone-400">{t(VERDICT[feedback.verdict].text)}</p>
          </div>

          {feedback.corrections.length > 0 ? (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-stone-500">{t("Your text, corrected")}</h3>
              <div className="flex items-start gap-2 rounded-xl glass-inset p-3">
                <CorrectedText text={checkedText} feedback={feedback} />
                <SpeakButton text={feedback.corrected} size="sm" />
              </div>
              <ul className="space-y-1 text-sm">
                {feedback.corrections.map((c) => (
                  <li key={c.index}>
                    <span className="text-red-700 line-through dark:text-red-400">{c.from}</span> → <strong className="text-green-700 dark:text-green-400">{c.to}</strong>: {c.why}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-xl glass-inset p-3">
              <p lang={course} className="text-lg">
                {checkedText}
              </p>
              <SpeakButton text={checkedText} size="sm" />
            </div>
          )}

          {feedback.notes.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {feedback.notes.map((note) => (
                <li key={note}>💡 {note}</li>
              ))}
            </ul>
          )}

          <div className="text-sm">
            {feedback.mentioned.length > 0 && (
              <p>
                <span className="font-semibold">{t("You described:")}</span>{" "}
                {feedback.mentioned.map((t) => (
                  <span key={t.de} lang={course} className="mr-2 text-green-700 dark:text-green-400">
                    ✓ {nameOf(t)}
                  </span>
                ))}
              </p>
            )}
            {feedback.missing.length > 0 && (
              <p className="mt-1 text-stone-600 dark:text-stone-400">
                <span className="font-semibold">{t("Also in the picture:")}</span>{" "}
                {feedback.missing.map((t) => `${nameOf(t)} (${meaningOf(t)})`).join(", ")}
              </p>
            )}
          </div>

          {aiFeedback === "loading" && <p className="animate-pulse text-sm text-stone-500">{t("✨ The on-device AI is reading your text…")}</p>}
          {aiFeedback && typeof aiFeedback === "object" && (
            <div className="space-y-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm dark:border-sky-800 dark:bg-sky-950/40">
              <h3 className="font-semibold text-sky-900 dark:text-sky-200">{t("✨ AI feedback")}</h3>
              {aiFeedback.corrected !== checkedText && (
                <p className="flex items-start gap-2">
                  <span lang={course} className="text-base">
                    {aiFeedback.corrected}
                  </span>
                  <SpeakButton text={aiFeedback.corrected} size="sm" />
                </p>
              )}
              {aiFeedback.tips.length > 0 && (
                <ul className="list-disc space-y-1 pl-5">
                  {aiFeedback.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              )}
              {aiFeedback.praise && <p>{aiFeedback.praise}</p>}
              <p className="text-xs text-stone-500">{t("Written by the free AI on your device. It can make mistakes.")}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setShowSolution(!showSolution)}>
              {showSolution ? t("Hide possible solution") : t("Show possible solution")}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setFeedback(null);
                setAiFeedback(null);
                field.current?.focus();
              }}
            >{t("Edit and check again")}</Button>
            <Button onClick={() => goTo(index + 1)}>{t("Next picture →")}</Button>
          </div>

          {showSolution && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-stone-500">{t("A possible solution")}</h3>
              <ul className="space-y-2">
                {scene.solution.map((sentence) => (
                  <li key={sentence.de} className="flex items-center gap-2 rounded-xl glass-inset px-3 py-2">
                    <span className="flex-1">
                      <span lang={course} className="block font-medium">
                        {sentence[course]}
                      </span>
                      <span className="block text-sm text-stone-500">{sentence[otherLanguage(course)]}</span>
                    </span>
                    <SpeakButton text={sentence[course]} size="sm" />
                  </li>
                ))}
              </ul>
              <p className="text-sm text-stone-500">{t("There are many good ways to describe a picture. This is just one.")}</p>
            </div>
          )}
        </Card>
      )}

      {!feedback && (
        <div className="mt-4 flex justify-between gap-2">
          <Button variant="secondary" onClick={() => goTo(index - 1)}>{t("← Previous picture")}</Button>
          <Button variant="secondary" onClick={() => goTo(index + 1)}>{t("Next picture →")}</Button>
        </div>
      )}
    </div>
  );
}
