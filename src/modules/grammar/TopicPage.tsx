import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { Card } from "../../core/ui/Card.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { Rich } from "../../core/ui/Rich.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { Exercise } from "./Exercise.tsx";
import type { GrammarTopic } from "./topics.ts";
import { getCourse, pairIn } from "../../core/course.ts";
import { t } from "../../core/i18n/index.ts";

/**
 * One topic. The rule and the examples always stay visible; only the exercise moves on.
 * Computers: side by side (wider than other pages). Phones: one below the other.
 */
export function TopicPage({ topic, next }: { topic: GrammarTopic; next: GrammarTopic | undefined }) {
  const course = getCourse();
  const exercise = useRef<HTMLDivElement>(null);
  // Start at the top, also when the link was far down on the previous page.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="lg:-mx-36">
      <Link to="/grammar" className="on-backdrop mb-3 inline-block text-sm font-medium underline-offset-2 hover:underline">{t("← All grammar topics")}</Link>
      <PageHeader icon="🧩" title={t(topic.title)} description={t(topic.summary)} />

      <button
        type="button"
        onClick={() => exercise.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
        className="gel mb-4 min-h-12 w-full rounded-2xl px-5 font-bold text-stone-950 lg:hidden"
      >{t("Go to the exercise ↓")}</button>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card className="sm:p-6">
          <h2 className="text-xl font-extrabold">{t("The rule")}</h2>
          <ul className="mt-3 space-y-3">
            {topic.rules.map((rule) => (
              <li key={rule} className="border-l-4 border-[#ffb800] pl-4">
                <Rich text={t(rule)} />
              </li>
            ))}
          </ul>

          <h2 className="mt-6 text-xl font-extrabold">{t("Examples")}</h2>
          <ul className="mt-3 space-y-3">
            {topic.examples.map((example) => pairIn(example, course)).map(({ learned, meaning }) => (
              <li key={learned} className="flex items-center gap-3">
                <span className="flex-1">
                  <span lang={course} className="block text-lg font-medium">
                    <Rich text={learned} />
                  </span>
                  <span className="block text-sm text-stone-600 dark:text-stone-400">{meaning}</span>
                </span>
                <SpeakButton text={learned.replaceAll("*", "")} size="sm" />
              </li>
            ))}
          </ul>
        </Card>

        {/* scroll-mt keeps the card clear of the sticky header. */}
        <div ref={exercise} className="scroll-mt-20 lg:sticky lg:top-20">
          <Exercise topic={topic} next={next} />
        </div>
      </div>
    </div>
  );
}
