import type { Example } from "../content/index.ts";
import { SpeakButton } from "./SpeakButton.tsx";

type ExampleSentenceProps = {
  example: Example;
  className?: string;
};

/** A German example sentence with its translation and a 🔊 button. Renders nothing if empty. */
export function ExampleSentence({ example, className = "" }: ExampleSentenceProps) {
  // Own exercises may have no example sentence.
  if (!example.german.trim()) return null;
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      <div className="text-sm">
        <p className="italic">{example.german}</p>
        <p className="text-stone-500">{example.english}</p>
      </div>
      <SpeakButton text={example.german} size="sm" />
    </div>
  );
}
