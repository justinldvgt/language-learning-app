import { useEffect, useState } from "react";
import { getAppLanguage, onAppLanguageChange, type AppLanguage } from "./index.ts";

/** The app language; updates when the learner switches. */
export function useAppLanguage(): AppLanguage {
  const [language, setLanguage] = useState(getAppLanguage);
  useEffect(() => {
    const stop = onAppLanguageChange(() => setLanguage(getAppLanguage()));
    return () => {
      stop();
    };
  }, []);
  // Screen readers and the browser's own translator need to know the language, too.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  return language;
}
