import { useEffect, useRef, useState } from "react";
import { recordAnswer } from "../../core/activity.ts";
import { getBest, percentOf, saveResult } from "../../core/bestResults.ts";
import { getCourse, otherLanguage, pairIn } from "../../core/course.ts";
import { t } from "../../core/i18n/index.ts";
import { shuffle } from "../../core/random.ts";
import { NORMAL_RATE, SLOW_RATE, speakLong, stopSpeaking } from "../../core/speech.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { QuestionCard } from "../../core/ui/QuestionCard.tsx";
import { LevelPicker } from "../../core/ui/LevelPicker.tsx";
import { useModuleLevel } from "../../core/useModuleLevel.ts";
import { atLevels } from "../../core/levels.ts";
import { getCourseLevels, hasModuleLevels } from "../../core/settings.ts";
import { getStories } from "./courseSentences.ts";
import { STORIES_KEY, storyText, type Story } from "./stories.ts";

/** "Listen and answer": the list of spoken texts, or the one that was picked. */
export function Stories() {
  const all = getStories();
  const level = useModuleLevel("listening-stories");
  const available = getCourseLevels().filter((l) => all.some((story) => story.level === l));
  const stories = hasModuleLevels() ? atLevels(all, level.levels) : all;
  const [openId, setOpenId] = useState<string | null>(null);
  const index = stories.findIndex((story) => story.id === openId);
  const best = getBest(STORIES_KEY);

  function open(id: string | null) {
    stopSpeaking();
    setOpenId(id);
    window.scrollTo(0, 0);
  }

  if (index >= 0) {
    const next = stories[index + 1];
    return <StoryPage key={openId} story={stories[index]} onBack={() => open(null)} onNext={next && (() => open(next.id))} />;
  }
  return (
    <div>
    <LevelPicker choice={level.choice} onChange={level.choose} available={available} />
    {hasModuleLevels() && !level.levels.some((l) => available.includes(l)) && (
      <p className="on-backdrop mb-3 w-fit text-sm font-bold">{t("Spoken texts start at level {level}. Here are all of them.", { level: available[0] })}</p>
    )}
    <div className="grid gap-3 sm:grid-cols-2">
      {stories.map((story) => (
        <button
          key={story.id}
          type="button"
          onClick={() => open(story.id)}
          className="flex items-center gap-3 rounded-2xl glass p-4 text-left focus-visible:outline-2 focus-visible:outline-amber-500"
        >
          <span className="text-3xl" aria-hidden="true">
            {story.icon}
          </span>
          <span className="flex-1">
            <span className="block font-semibold">{t(story.title)}</span>
            <span className="mt-1 flex flex-wrap items-center gap-2 text-sm">
              <span className="glass-inset rounded-full px-2 py-0.5 font-bold">{story.level}</span>
              {best[story.id] && <span className="text-emerald-700 dark:text-emerald-400">{t("Best: {percent}%", { percent: percentOf(best[story.id]) })}</span>}
            </span>
          </span>
        </button>
      ))}
    </div>
    </div>
  );
}

const newQuestions = (story: Story) => story.questions.map((q) => ({ ...q, options: shuffle(q.options), answer: q.options[0] as string }));

/** One text: play it, answer three questions, then read it with its meaning. */
function StoryPage({ story, onBack, onNext }: { story: Story; onBack: () => void; onNext?: () => void }) {
  const course = getCourse();
  const lines = story.lines.map((line) => pairIn(line, course));
  const [questions, setQuestions] = useState(() => newQuestions(story));
  const [chosen, setChosen] = useState<Record<number, string>>({});
  const [playing, setPlaying] = useState(false);
  const total = questions.length;
  const countCorrect = (answers: Record<number, string>) => questions.filter((q, i) => answers[i] === q.answer).length;
  const correct = countCorrect(chosen);
  const finished = Object.keys(chosen).length === total;

  useEffect(() => () => stopSpeaking(), []);

  /** Counts the plays, so a late "finished" from a stopped one can't end the next one. */
  const playId = useRef(0);

  function play(rate: number) {
    const id = ++playId.current;
    setPlaying(true);
    speakLong(storyText(lines.map((line) => line.learned)), () => playId.current === id && setPlaying(false), rate);
  }

  function stop() {
    playId.current++;
    setPlaying(false);
    stopSpeaking();
  }

  function choose(index: number, option: string) {
    if (chosen[index] !== undefined) return;
    const answers = { ...chosen, [index]: option };
    setChosen(answers);
    const { question, answer } = questions[index];
    recordAnswer({ moduleId: "listening", correct: option === answer, detail: { question: `${t(story.title)}: ${question}`, answer, given: option } });
    if (Object.keys(answers).length === total) saveResult(STORIES_KEY, story.id, { correct: countCorrect(answers), total });
  }

  function restart() {
    stop();
    setQuestions(newQuestions(story));
    setChosen({});
    window.scrollTo(0, 0);
  }

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="on-backdrop inline-block min-h-11 text-sm font-medium underline-offset-2 hover:underline">
        {t("← All texts")}
      </button>
      <Card className="sm:p-6">
        <div className="flex items-start gap-3">
          <span className="text-4xl" aria-hidden="true">
            {story.icon}
          </span>
          <h2 className="flex-1 text-xl font-extrabold">{t(story.title)}</h2>
          <span className="glass-inset rounded-full px-2.5 py-0.5 text-sm font-bold">{story.level}</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {playing ? (
            <Button onClick={stop}>⏹ {t("Stop")}</Button>
          ) : (
            <>
              <Button onClick={() => play(NORMAL_RATE)}>{t("🔊 Play the text")}</Button>
              <Button variant="secondary" onClick={() => play(SLOW_RATE)}>{t("🐢 Play slowly")}</Button>
            </>
          )}
        </div>
        <p className="mt-3 text-sm text-stone-700 dark:text-stone-300">{t("Play it as often as you like. You can read the text after the last question.")}</p>
      </Card>

      {questions.map((question, i) => (
        <QuestionCard key={question.question} question={question} chosen={chosen[i]} onChoose={(option) => choose(i, option)} />
      ))}

      <div role="status">
        {finished && (
          <Card className="sm:p-6">
            <p className="text-center text-xl font-extrabold">
              <span aria-hidden="true">{correct === total ? "🏆" : correct > 0 ? "👍" : "💪"}</span> {t("{correct} of {total} correct", { correct, total })}
            </p>
            <h3 className="mt-5 font-bold">{t("Read what you heard")}</h3>
            <ul className="mt-2 space-y-3">
              {lines.map(({ learned, meaning }) => (
                <li key={learned}>
                  <p lang={course} className="text-lg leading-snug">{learned}</p>
                  <p lang={otherLanguage(course)} className="text-sm text-stone-700 dark:text-stone-300">{meaning}</p>
                </li>
              ))}
            </ul>
            <div className="mx-auto mt-6 grid max-w-md gap-2">
              {onNext && <Button onClick={onNext}>{t("Next text →")}</Button>}
              <Button variant={onNext ? "secondary" : "primary"} onClick={restart}>{t("Listen again")}</Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
