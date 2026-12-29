import { Link, Route, Routes, useParams } from "react-router";
import { getBest, percentOf } from "../../core/bestResults.ts";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { TextPage } from "./TextPage.tsx";
import { getCourse } from "../../core/course.ts";
import { getTexts } from "./courseTexts.ts";
import { BEST_KEY } from "./progress.ts";
import { minutesFor } from "./texts.ts";
import { t } from "../../core/i18n/index.ts";

/** "/reading" = all texts, "/reading/cafe" = one text. */
export default function ReadingPage() {
  return (
    <Routes>
      <Route index element={<Overview />} />
      <Route path=":textId" element={<TextRoute />} />
      <Route path="*" element={<Overview />} />
    </Routes>
  );
}

function TextRoute() {
  const { textId } = useParams();
  const texts = getTexts();
  const index = texts.findIndex((t) => t.id === textId);
  if (index === -1) return <Overview />;
  return <TextPage key={textId} text={texts[index]} next={texts[index + 1]} bestKey={BEST_KEY} />;
}

function Overview() {
  const best = getBest(BEST_KEY);
  const texts = getTexts();
  const read = texts.filter((t) => best[t.id]).length;
  return (
    <div>
      <PageHeader
        icon="📰"
        title={t("Reading")}
        description={t("Short texts that get a little harder each time. Read, then answer **three questions**.")}
      />
      <p className="on-backdrop mb-3 w-fit text-sm font-bold">{t("{read} of {texts} texts read", { read, texts: texts.length })}</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {texts.map((text) => {
          const result = best[text.id];
          return (
            <li key={text.id}>
              <Link
                to={`/reading/${text.id}`}
                className="glass flex h-full flex-col rounded-3xl p-5 transition hover:-translate-y-0.5 hover:border-(--accent) focus-visible:outline-2 focus-visible:outline-(--accent) motion-reduce:hover:translate-y-0"
              >
                <span className="flex items-center gap-2 text-sm font-bold">
                  <span className="gel rounded-full px-2.5 py-0.5 text-stone-950">{text.level}</span>
                  {result && (
                    <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-white tabular-nums">
                      <span aria-hidden="true">✓ </span>
                      <span className="sr-only">{t("Read.")}{" "}</span>
                      {t("Best: {percent}%", { percent: percentOf(result) })}
                    </span>
                  )}
                  <span className="ml-auto font-medium text-stone-700 dark:text-stone-300">{t("{text} min", { text: minutesFor(text) })}</span>
                </span>
                <span lang={getCourse()} className="mt-3 block text-lg leading-tight font-extrabold">
                  {text.title}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
