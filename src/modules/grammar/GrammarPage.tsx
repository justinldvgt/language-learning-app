import { Link, Route, Routes, useParams } from "react-router";
import { getBest, percentOf } from "../../core/bestResults.ts";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { Rich } from "../../core/ui/Rich.tsx";
import { BEST_KEY, isPassed } from "./progress.ts";
import { getTopicOfDay } from "./suggestion.ts";
import { TopicPage } from "./TopicPage.tsx";
import { getGrammarTopics } from "./courseTopics.ts";
import { t } from "../../core/i18n/index.ts";

/** "/grammar" = all topics, "/grammar/verb-second" = one topic. */
export default function GrammarPage() {
  return (
    <Routes>
      <Route index element={<Overview />} />
      <Route path=":topicId" element={<TopicRoute />} />
      <Route path="*" element={<Overview />} />
    </Routes>
  );
}

function TopicRoute() {
  const { topicId } = useParams();
  const topics = getGrammarTopics();
  const index = topics.findIndex((t) => t.id === topicId);
  if (index === -1) return <Overview />;
  // The key starts every topic with a fresh exercise.
  return <TopicPage key={topicId} topic={topics[index]} next={topics[index + 1]} />;
}

function Overview() {
  const topics = getGrammarTopics();
  const best = getBest(BEST_KEY);
  const topicOfDay = getTopicOfDay();
  const passed = topics.filter((t) => isPassed(best[t.id])).length;
  return (
    <div>
      <PageHeader
        icon="🧩"
        title={t("Grammar")}
        description={t("{topics} topics that build your foundation. Score **80% or more** to pass a topic.", { topics: topics.length })}
      />
      <p className="on-backdrop mb-3 w-fit text-sm font-bold">{t("{passed} of {topics} topics passed", { passed, topics: topics.length })}</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {topics.map((topic, i) => {
          const result = best[topic.id];
          return (
            <li key={topic.id}>
              <Link
                to={`/grammar/${topic.id}`}
                className="glass flex h-full flex-col rounded-3xl p-5 transition hover:-translate-y-0.5 hover:border-(--accent) focus-visible:outline-2 focus-visible:outline-(--accent) motion-reduce:hover:translate-y-0"
              >
                <span className="flex items-center justify-between gap-2 text-sm font-bold">
                  <span className="text-(--accent-text) tabular-nums">
                    {String(i + 1).padStart(2, "0")} · {topic.level}
                    {topic.id === topicOfDay?.id && t(" · ⭐ Today")}
                  </span>
                  {result && (
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 tabular-nums ${isPassed(result) ? "bg-emerald-700 text-white" : "glass-inset"}`}
                    >
                      {isPassed(result) && (
                        <>
                          <span aria-hidden="true">✓ </span>
                          <span className="sr-only">{t("Passed.")}{" "}</span>
                        </>
                      )}
                      {t("Best: {percent}%", { percent: percentOf(result) })}
                    </span>
                  )}
                </span>
                <span className="mt-2 block text-lg leading-tight font-extrabold">{t(topic.title)}</span>
                <span className="mt-1 block text-sm text-stone-700 dark:text-stone-300">
                  <Rich text={t(topic.summary)} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
