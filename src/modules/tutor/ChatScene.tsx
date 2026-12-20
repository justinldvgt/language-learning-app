import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { recordAnswer } from "../../core/activity.ts";
import { getAllWords, withArticle } from "../../core/content/index.ts";
import { isListeningSupported, listenOnce, stopListening } from "../../core/listening.ts";
import { getName } from "../../core/profile.ts";
import { isSpeechSupported, speak } from "../../core/speech.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { fillBlank, fillReaction, matchReply, nextStepIndex, suggestReply } from "./dialogue.ts";
import { lookupGlossary, splitWords } from "./glossary.ts";
import { BLANK, type Phrase, type Scenario } from "./scenarios.ts";

type Message =
  | { id: number; from: "tutor"; phrase: Phrase; confused?: boolean }
  | { id: number; from: "me"; text: string; tip: string | null };

type Stats = { replies: number; tips: number; unclear: number; rescues: number };

const CONFUSED: Phrase = { de: "Entschuldigung, wie bitte?", en: "Sorry, could you say that again?" };

type Props = {
  scenario: Scenario;
  readAloud: boolean;
  onReadAloudChange: (value: boolean) => void;
  /** Called once when the scene is finished. */
  onFinish: () => void;
  onBack: () => void;
  onRestart: () => void;
};

/** Meaning of a tapped word: the tutor glossary first, then the app's word lists. */
function useWordLookup() {
  const words = useMemo(() => getAllWords(), []);
  return (word: string): { title: string; en: string; note?: string } | null => {
    const entry = lookupGlossary(word);
    if (entry) return { title: word, en: entry.en, note: entry.note };
    const found = words.find((w) => w.german.toLowerCase() === word.toLowerCase());
    if (found) return { title: withArticle(found), en: found.english };
    return null;
  };
}

/** A tutor message: every word can be tapped for its meaning, plus 🔊 and an English toggle. */
function TutorBubble({ message, lookup }: { message: Extract<Message, { from: "tutor" }>; lookup: ReturnType<typeof useWordLookup> }) {
  const [tapped, setTapped] = useState<number | null>(null);
  const [showEnglish, setShowEnglish] = useState(false);
  const parts = splitWords(message.phrase.de);
  const info = tapped !== null ? lookup(parts[tapped].text) : null;

  return (
    <div className="flex max-w-[85%] flex-col items-start gap-1">
      <div className="rounded-2xl rounded-tl-sm bg-stone-100 px-4 py-2.5 dark:bg-stone-800">
        <div className="flex items-start gap-2">
          <p lang="de" className="text-lg leading-relaxed">
            {parts.map((part, i) =>
              part.isWord ? (
                <button
                  key={i}
                  type="button"
                  onClick={() => setTapped(tapped === i ? null : i)}
                  className={`rounded underline decoration-stone-400 decoration-dotted underline-offset-4 hover:bg-amber-100 dark:hover:bg-amber-900/40 ${
                    tapped === i ? "bg-amber-200 dark:bg-amber-800/60" : ""
                  }`}
                >
                  {part.text}
                </button>
              ) : (
                <span key={i}>{part.text}</span>
              ),
            )}
          </p>
          <SpeakButton text={message.phrase.de} size="sm" />
        </div>
        {showEnglish && <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{message.phrase.en}</p>}
      </div>

      {tapped !== null && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm dark:border-amber-700 dark:bg-amber-950/40" role="status">
          {info ? (
            <>
              <span lang="de" className="font-semibold">
                {info.title}
              </span>{" "}
              = {info.en}
              {info.note && <span className="block text-stone-600 dark:text-stone-400">{info.note}</span>}
            </>
          ) : (
            <>
              <span className="font-semibold">{parts[tapped].text}</span>: not in the word list yet. Tap “Translate” for the whole sentence.
            </>
          )}
        </div>
      )}

      <button type="button" onClick={() => setShowEnglish(!showEnglish)} className="px-1 text-xs text-stone-500 hover:underline">
        {showEnglish ? "Hide translation" : "Translate"}
      </button>
    </div>
  );
}

/** The learner's message, with a collapsible one-line tip if something could be better. */
function MyBubble({ message }: { message: Extract<Message, { from: "me" }> }) {
  return (
    <div className="flex max-w-[85%] flex-col items-end gap-1 self-end">
      <p lang="de" className="rounded-2xl rounded-tr-sm bg-amber-500 px-4 py-2.5 text-lg text-stone-950">
        {message.text}
      </p>
      {message.tip && (
        <details className="max-w-full rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-sm dark:border-sky-800 dark:bg-sky-950/40">
          <summary className="cursor-pointer text-sky-800 dark:text-sky-300">💡 Tip</summary>
          <p className="mt-1">{message.tip}</p>
        </details>
      )}
    </div>
  );
}

/** One scripted conversation: chat bubbles, reply chips, Rescue me, voice input. */
export function ChatScene({ scenario, readAloud, onReadAloudChange, onFinish, onBack, onRestart }: Props) {
  const nextId = useRef(1);
  const makeTutor = (phrase: Phrase, confused = false): Message => ({ id: nextId.current++, from: "tutor", phrase, confused });

  const [messages, setMessages] = useState<Message[]>(() => [makeTutor(scenario.steps[0].tutor)]);
  const [stepIndex, setStepIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [input, setInput] = useState("");
  const [openChip, setOpenChip] = useState<number | null>(null);
  const [rescue, setRescue] = useState(false);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState("");
  const [stats, setStats] = useState<Stats>({ replies: 0, tips: 0, unclear: 0, rescues: 0 });

  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const lookup = useWordLookup();
  const step = scenario.steps[stepIndex];
  const name = getName();
  const suggestion = suggestReply(step, name);

  // Keep the newest message in view.
  // (Braces matter: newer browsers return a Promise from scrollIntoView, which React would treat as a clean-up.)
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [messages, rescue, openChip]);

  // Read the first line aloud when the scene opens (it was started by a tap, so browsers allow it).
  useEffect(() => {
    if (readAloud) speak(scenario.steps[0].tutor.de);
    // Only once per scene (a new scene remounts this component).
  }, []);

  function say(lines: Phrase[]) {
    if (readAloud && lines.length > 0) speak(lines.map((line) => line.de).join(" "));
  }

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || finished) return;
    const match = matchReply(step, trimmed);
    const mine: Message = { id: nextId.current++, from: "me", text: trimmed, tip: match.ok ? match.tip : null };
    recordAnswer({ moduleId: "tutor", correct: match.ok && !match.tip });
    setInput("");
    setOpenChip(null);
    setRescue(false);

    if (!match.ok) {
      setMessages((list) => [...list, mine, makeTutor(CONFUSED, true)]);
      setStats((s) => ({ ...s, replies: s.replies + 1, unclear: s.unclear + 1 }));
      say([CONFUSED]);
      return;
    }

    const reply = step.replies[match.replyIndex];
    const lines: Phrase[] = [];
    if (reply.reaction) lines.push(fillReaction(reply.reaction, match.fill));
    const next = nextStepIndex(scenario, stepIndex, reply);
    if (next >= 0) lines.push(scenario.steps[next].tutor);

    setMessages((list) => [...list, mine, ...lines.map((line) => makeTutor(line))]);
    setStats((s) => ({ ...s, replies: s.replies + 1, tips: s.tips + (match.tip ? 1 : 0) }));
    say(lines);
    if (next >= 0) {
      setStepIndex(next);
    } else {
      setFinished(true);
      onFinish();
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    send(input);
  }

  /** Puts a chip into the text field; a blank gets selected so typing replaces it. */
  function putInField(template: string) {
    setInput(template);
    requestAnimationFrame(() => {
      const field = inputRef.current;
      if (!field) return;
      field.focus();
      const at = template.indexOf(BLANK);
      if (at >= 0) field.setSelectionRange(at, at + BLANK.length);
    });
  }

  function chooseChip(index: number) {
    const reply = step.replies[index];
    if (!reply.de.includes(BLANK)) {
      putInField(reply.de);
      setOpenChip(null);
    } else {
      setOpenChip(openChip === index ? null : index);
      putInField(reply.de);
    }
  }

  function openRescue() {
    if (!rescue) setStats((s) => ({ ...s, rescues: s.rescues + 1 }));
    setRescue(!rescue);
    if (!rescue) speak(suggestion.de);
  }

  async function listen() {
    if (listening) {
      stopListening();
      return;
    }
    setMicError("");
    setListening(true);
    try {
      const heard = await listenOnce();
      // Pick what the browser heard that fits this step best.
      const best = heard.find((text) => matchReply(step, text).ok) ?? heard[0] ?? "";
      if (best) setInput(best);
      else setMicError("I didn't hear anything. Try again, a bit closer to the microphone.");
    } catch (error) {
      setMicError(error instanceof Error ? error.message : "The microphone didn't work.");
    } finally {
      setListening(false);
    }
  }

  const hasBlankInInput = input.includes(BLANK);
  const lastTutor = [...messages].reverse().find((m): m is Extract<Message, { from: "tutor" }> => m.from === "tutor");

  return (
    <div className="space-y-4">
      <Card className="!p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-stone-600 dark:text-stone-400">
            <span className="font-semibold text-stone-800 dark:text-stone-200">
              {scenario.icon} {scenario.title}
            </span>{" "}
            · The tutor is {scenario.role}. Tap any German word to see what it means.
          </p>
          {isSpeechSupported() && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={readAloud} onChange={(e) => onReadAloudChange(e.target.checked)} className="size-4 accent-amber-500" />
              Read aloud
            </label>
          )}
        </div>
      </Card>

      <div className="flex flex-col gap-3" aria-live="polite">
        {messages.map((message) =>
          message.from === "tutor" ? <TutorBubble key={message.id} message={message} lookup={lookup} /> : <MyBubble key={message.id} message={message} />,
        )}
        {lastTutor?.confused && messages.at(-1) === lastTutor && (
          <p className="text-sm text-stone-500">I couldn't match that to this scene. Try a reply chip below, or tap 🛟 Rescue me.</p>
        )}
        <div ref={endRef} />
      </div>

      {finished ? (
        <Card className="space-y-3 text-center">
          <p className="text-3xl" aria-hidden="true">
            🎉
          </p>
          <h2 className="text-xl font-bold">Scene complete!</h2>
          <p className="text-stone-600 dark:text-stone-400">{scenario.goal}</p>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {stats.replies} replies · {stats.tips} {stats.tips === 1 ? "tip" : "tips"} · {stats.unclear} not understood · {stats.rescues} {stats.rescues === 1 ? "rescue" : "rescues"}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={onRestart}>Play again</Button>
            <Button variant="secondary" onClick={onBack}>
              Choose another scene
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {rescue && (
            <Card className="!border-sky-300 !bg-sky-50 space-y-2 !p-4 dark:!border-sky-800 dark:!bg-sky-950/40">
              <p className="text-sm">
                <span className="font-semibold">🛟 The tutor said:</span> <span lang="de">“{lastTutor?.phrase.de}”</span> = {lastTutor?.phrase.en}
              </p>
              {lastTutor?.confused && (
                <p className="text-sm">
                  The question was: <span lang="de">“{step.tutor.de}”</span> = {step.tutor.en}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm">
                  <span className="font-semibold">You could say:</span>{" "}
                  <span lang="de" className="font-medium">
                    {suggestion.de}
                  </span>{" "}
                  <span className="text-stone-500">({suggestion.en})</span>
                </p>
                <SpeakButton text={suggestion.de} size="sm" />
                <Button variant="secondary" className="!min-h-9 !px-3 text-sm" onClick={() => putInField(suggestion.de)}>
                  Use this
                </Button>
              </div>
            </Card>
          )}

          <div className="flex flex-wrap gap-2" aria-label="Reply ideas">
            {step.replies.slice(0, 3).map((reply, index) => (
              <button
                key={reply.de}
                type="button"
                onClick={() => chooseChip(index)}
                title={reply.en}
                className={`rounded-full border px-3 py-1.5 text-left text-sm transition ${
                  openChip === index
                    ? "border-amber-500 bg-amber-100 dark:bg-amber-900/40"
                    : "border-stone-300 bg-white hover:bg-amber-50 dark:border-stone-700 dark:bg-stone-900 dark:hover:bg-stone-800"
                }`}
              >
                <span lang="de" className="font-medium">
                  {reply.de}
                </span>
                <span className="block text-xs text-stone-500">{reply.en}</span>
              </button>
            ))}
          </div>

          {openChip !== null && step.replies[openChip].de.includes(BLANK) && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-stone-500">Fill the blank:</span>
              {(step.replies[openChip].fill?.length ? step.replies[openChip].fill! : name ? [{ de: name, en: name }] : []).map((fill) => (
                <button
                  key={fill.de}
                  type="button"
                  onClick={() => {
                    setInput(fillBlank(step.replies[openChip].de, fill.de));
                    setOpenChip(null);
                    inputRef.current?.focus();
                  }}
                  className="rounded-full border border-amber-400 bg-amber-50 px-3 py-1 dark:bg-amber-950/40"
                >
                  <span lang="de">{fill.de}</span> <span className="text-xs text-stone-500">{fill.en}</span>
                </button>
              ))}
              <span className="text-stone-500">or type your own word.</span>
            </div>
          )}

          <form onSubmit={onSubmit} className="flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              lang="de"
              autoComplete="off"
              autoCapitalize="sentences"
              spellCheck={false}
              placeholder="Type your answer in German…"
              aria-label="Your answer in German"
              className="min-h-12 min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-4 text-lg focus:border-amber-500 focus:outline-none dark:border-stone-700 dark:bg-stone-900"
            />
            {isListeningSupported() && (
              <Button
                variant="secondary"
                onClick={listen}
                aria-label={listening ? "Stop listening" : "Answer by voice"}
                title="Answer by voice"
                className={`!px-4 ${listening ? "animate-pulse !border-amber-500" : ""}`}
              >
                🎙️
              </Button>
            )}
            <Button type="submit" disabled={!input.trim() || hasBlankInInput}>
              Send
            </Button>
          </form>
          {hasBlankInInput && <p className="text-sm text-stone-500">Replace ___ with a word first.</p>}
          {micError && <p className="text-sm text-red-700 dark:text-red-400">{micError}</p>}

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={openRescue} className="!min-h-10 text-sm">
              🛟 Rescue me
            </Button>
            <Button variant="secondary" onClick={onBack} className="!min-h-10 text-sm">
              Leave scene
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
