import { useState } from "react";
import { readJSON, writeJSON } from "./storage.ts";

/**
 * Like React's useState, but the value is also saved in localStorage
 * and restored on the next visit. Good for small settings like the chosen topic.
 *
 *   const [topicId, setTopicId] = useStoredState<string | null>("flashcards:topic", null);
 */
export function useStoredState<T>(key: string, fallback: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => readJSON(key, fallback));

  function update(next: T) {
    setValue(next);
    writeJSON(key, next);
  }

  return [value, update];
}
