import { useMemo, useState } from "react";
import { getWords, type Level, type Topic, type Word } from "./content/index.ts";
import { getLevelFilter, getModuleLevels, hasModuleLevels, setModuleLevels } from "./settings.ts";
import { getRefreshWords } from "./levelFit.ts";
import { useStoredState } from "./useStoredState.ts";

/** The level of one module: its own choice, or (choice = null) the learner's level from Settings. */
export function useModuleLevel(moduleId: string) {
  const [choice, setChoice] = useState(() => getModuleLevels(moduleId));
  const levels = useMemo(() => choice ?? getLevelFilter(), [choice]);
  function choose(next: Level[] | null) {
    setModuleLevels(moduleId, next);
    setChoice(next);
  }
  return { choice, levels, choose };
}

/** Level, topic and words of a vocabulary module, all remembered between visits. */
export function useWordChoice(moduleId: string, topics: Topic[]) {
  const level = useModuleLevel(moduleId);
  const { choice, levels } = level;
  const [storedTopic, setTopicId] = useStoredState<string | null>(`${moduleId}:topic`, null);
  // After a change of level, a topic without words at that level would leave nothing to practise.
  const isEmpty = hasModuleLevels() && !topics.find((topic) => topic.id === storedTopic)?.words.some((word) => levels.includes(word.level));
  const topicId = isEmpty ? null : storedTopic;
  const words = useMemo(() => getWords({ levels, ...(topicId ? { topicIds: [topicId] } : {}) }), [levels, topicId]);
  /** A2 words to mix in. Only for "My level" with all topics: who picks a level or a topic gets exactly that. */
  const refreshWords = useMemo((): Word[] => (choice === null && topicId === null ? getRefreshWords() : []), [choice, topicId]);
  return { level, levels, topicId, setTopicId, words, refreshWords };
}
