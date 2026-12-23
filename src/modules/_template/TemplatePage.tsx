import { useState } from "react";
import { getAllWords, getTopics } from "../../core/content/index.ts";
import { learnText, meaningText, pluralText } from "../../core/words.ts";
import { pickRandom } from "../../core/random.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { ExampleSentence } from "../../core/ui/ExampleSentence.tsx";
import { PageHeader } from "../../core/ui/PageHeader.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { templateModule } from "./index.ts";
import { t } from "../../core/i18n/index.ts";

/**
 * Example module screen. Copy this folder to start a new module,
 * then replace this component with your own learning mode.
 * It shows how to use shared UI (src/core/ui) and content (src/core/content).
 */
export default function TemplatePage() {
  const topics = getTopics();
  const allWords = getAllWords();

  // Local state example: the word currently shown.
  const [word, setWord] = useState(() => pickRandom(allWords));

  return (
    <div className="space-y-4">
      <PageHeader
        icon={templateModule.icon}
        title={t(templateModule.title)}
        description={t(templateModule.description)}
      />

      {/* Example 1: show one word with all its fields. */}
      <Card className="space-y-3">
        <p className="text-sm text-stone-500">
          {t("Random word")} · {word.level} · {t(word.type)}
        </p>
        <p className="flex items-center gap-3 text-3xl font-bold">
          {learnText(word)}
          <SpeakButton text={learnText(word)} />
        </p>
        {pluralText(word) && (
          <p className="text-stone-600 dark:text-stone-400">{pluralText(word)}</p>
        )}
        <p className="text-lg">{meaningText(word)}</p>
        <ExampleSentence word={word} className="justify-start" />
        <Button onClick={() => setWord(pickRandom(allWords))}>{t("Next word")}</Button>
      </Card>

      {/* Example 2: list all topics from src/content/. */}
      <Card>
        <h2 className="mb-3 font-semibold">
          {t("{topics} topics · {words} words", { topics: topics.length, words: allWords.length })}
        </h2>
        <ul className="divide-y divide-stone-200 dark:divide-stone-800">
          {topics.map((topic) => (
            <li key={topic.id} className="flex items-center gap-3 py-2">
              <span className="text-xl" aria-hidden="true">
                {topic.icon}
              </span>
              <span className="flex-1">{t(topic.title)}</span>
              <span className="text-sm text-stone-500">{t("{n} words", { n: topic.words.length })}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
