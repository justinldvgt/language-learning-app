/**
 * For lessons written in both app languages side by side (the English course):
 *
 *   title: both("Past simple", "Einfache Vergangenheit")
 *
 * Returns the English text, which works as the key for t(), and remembers the German one.
 */
export const LESSON_PAIRS: Record<string, string> = {};

export function both(english: string, german: string): string {
  if ((LESSON_PAIRS[english] ?? german) !== german) throw new Error(`Two German versions of: ${english}`);
  LESSON_PAIRS[english] = german;
  return english;
}
