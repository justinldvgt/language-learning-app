import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { recordAnswer } from "../../core/activity.ts";
import { getAllWords, isGermanWord, withArticle } from "../../core/content/index.ts";
import { getCourse, pairIn } from "../../core/course.ts";
import { meaningsOf } from "../../core/english.ts";
import { isListeningSupported, listenOnce, stopListening } from "../../core/listening.ts";
import { createChatSession, promptJSON, translateOnDevice, type ChatSession } from "../../core/onDeviceAI.ts";
import { getName } from "../../core/profile.ts";
import { isSpeechSupported, speak } from "../../core/speech.ts";
import { Button } from "../../core/ui/Button.tsx";
import { Card } from "../../core/ui/Card.tsx";
import { SpeakButton } from "../../core/ui/SpeakButton.tsx";
import { AI_TURN_SCHEMA, parseAiTurn, systemPrompt, turnPrompt } from "./aiTutor.ts";
import { fillBlank, fillReaction, matchReply, nextStepIndex, suggestReply } from "./dialogue.ts";
import { lookupGlossary, splitWords } from "./glossary.ts";
import { BLANK, type Phrase, type Scenario } from "./scenarios.ts";
import { t } from "../../core/i18n/index.ts";
import { Rich } from "../../core/ui/Rich.tsx";

type Message =
  | { id: number; from: "tutor"; phrase: Phrase; confused?: boolean; ai?: boolean }
  | { id: number; from: "me"; text: string; tip: string | null };

type Stats = { replies: number; tips: number; unclear: number; rescues: number };

/** The line in the language you learn, and its meaning in your own. */
const learned = (phrase: Phrase) => pairIn(phrase).learned;
const meaning = (phrase: Phrase) => pairIn(phrase).meaning;

const CONFUSED: Phrase = { de: "Entschuldigung, wie bitte?", sv: "Ursäkta, vad sa du?", en: "Sorry, could you say that again?" };

type Props = {
  scenario: Scenario;
  /** Use the free on-device AI for answers the script doesn't recognise. */
  ai: boolean;
  /** The browser can translate words on the device. */
  canTranslate: boolean;
  readAloud: boolean;
  onReadAloudChange: (value: boolean) => void;
  /** Called once when the scene is finished. */
  onFinish: () => void;
  onBack: () => void;
  onRestart: () => void;
};

/** Meaning of a tapped word: the tutor glossary first, then the app's word lists. */
function useWordLookup() {
  // The Swedish glossary has every word the tutor says, so only the other courses need the word lists.
  const words = useMemo(() => getAllWords().filter(isGermanWord), []);
  return (word: string): { title: string; meaning: string; note?: string } | null => {
    const entry = lookupGlossary(word);
    if (entry) return { title: word, meaning: entry.meaning, note: entry.note && t(entry.note) };
    const same = (text: string) => text.toLowerCase() === word.toLowerCase();
    if (getCourse() === "en") {
      const found = words.find((w) => meaningsOf(w.english).some(same));
      return found ? { title: word, meaning: withArticle(found) } : null;
    }
    const found = words.find((w) => same(w.german));
    return found ? { title: withArticle(found), meaning: found.english } : null;
  };
}

/** A tutor message: every word can be tapped for its meaning, plus 🔊 and a translation. */
function TutorBubble({
  message,
  lookup,
  canTranslate,
}: {
  message: Extract<Message, { from: "tutor" }>;
  lookup: ReturnType<typeof useWordLookup>;
  canTranslate: boolean;
}) {
  const [tapped, setTapped] = useState<number | null>(null);
  const [showMeaning, setShowMeaning] = useState(false);
  // On-device translations of words that aren't in our lists ("" = still translating).
  const [machine, setMachine] = useState<Record<string, string | null>>({});
  const parts = splitWords(learned(message.phrase));
  const tappedWord = tapped !== null ? parts[tapped].text : "";
  const info = tapped !== null ? lookup(tappedWord) : null;

  useEffect(() => {
    if (!tappedWord || info || !canTranslate || tappedWord in machine) return;
    setMachine((m) => ({ ...m, [tappedWord]: "" }));
    translateOnDevice(tappedWord).then((translated) => setMachine((m) => ({ ...m, [tappedWord]: translated })));
  }, [tappedWord, info, canTranslate, machine]);
  const machineText = machine[tappedWord];

  return (
    <div className="flex max-w-[85%] flex-col items-start gap-1">
      <div className="rounded-2xl rounded-tl-sm glass-solid px-4 py-2.5">
        <div className="flex items-start gap-2">
          <p lang={getCourse()} className="text-lg leading-relaxed">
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
          <SpeakButton text={learned(message.phrase)} size="sm" />
        </div>
        {showMeaning && <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{meaning(message.phrase)}</p>}
      </div>

      {tapped !== null && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm dark:border-amber-700 dark:bg-amber-950" role="status">
          {info ? (
            <>
              <span lang={getCourse()} className="font-semibold">
                {info.title}
              </span>{" "}
              = {info.meaning}
              {info.note && <span className="block text-stone-600 dark:text-stone-400">{info.note}</span>}
            </>
          ) : machineText ? (
            <>
              <span lang={getCourse()} className="font-semibold">
                {tappedWord}
              </span>{" "}
              = {machineText} <span className="text-stone-500">{t("(✨ on-device translation)")}</span>
            </>
          ) : machineText === "" ? (
            <span className="text-stone-500">{t("Translating…")}</span>
          ) : (
            <>
              <span className="font-semibold">{tappedWord}</span>{t(": not in the word list yet. Tap “Translate” for the whole sentence.")}
            </>
          )}
        </div>
      )}

      <span className="on-backdrop flex gap-2 text-xs text-stone-500">
        <button type="button" onClick={() => setShowMeaning(!showMeaning)} className="hover:underline">
          {showMeaning ? t("Hide translation") : t("Translate")}
        </button>
        {message.ai && <span title={t("Written by the free AI on your device")}>{t("✨ AI")}</span>}
      </span>
    </div>
  );
}

/** The learner's message, with a collapsible one-line tip if something could be better. */
function MyBubble({ message }: { message: Extract<Message, { from: "me" }> }) {
  return (
    <div className="flex max-w-[85%] flex-col items-end gap-1 self-end">
      <p lang={getCourse()} className="rounded-2xl rounded-tr-sm gel px-4 py-2.5 text-lg text-stone-950">
        {message.text}
      </p>
      {message.tip && (
        <details className="max-w-full rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-sm dark:border-sky-800 dark:bg-sky-950">
          <summary className="cursor-pointer text-sky-800 dark:text-sky-300">{t("💡 Tip")}</summary>
          <p className="mt-1">{message.tip}</p>
        </details>
      )}
    </div>
  );
}

/** One scripted conversation: chat bubbles, reply chips, Rescue me, voice input. */
export function ChatScene({ scenario, ai, canTranslate, readAloud, onReadAloudChange, onFinish, onBack, onRestart }: Props) {
  const nextId = useRef(1);
  const makeTutor = (phrase: Phrase, confused = false, byAi = false): Message => ({ id: nextId.current++, from: "tutor", phrase, confused, ai: byAi });

  const [messages, setMessages] = useState<Message[]>(() => [makeTutor(scenario.steps[0].tutor)]);
  const [stepIndex, setStepIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [input, setInput] = useState("");
  const [openChip, setOpenChip] = useState<number | null>(null);
  const [rescue, setRescue] = useState(false);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState("");
  const [stats, setStats] = useState<Stats>({ replies: 0, tips: 0, unclear: 0, rescues: 0 });
  const [thinking, setThinking] = useState(false);
  const session = useRef<ChatSession | null>(null);

  // Start the on-device AI for this scene (if switched on); close it when leaving.
  useEffect(() => {
    if (!ai) return;
    let cancelled = false;
    createChatSession(systemPrompt(scenario)).then((created) => {
      if (cancelled) created?.destroy();
      else session.current = created;
    });
    return () => {
      cancelled = true;
      session.current?.destroy();
      session.current = null;
    };
  }, [ai, scenario]);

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
    if (readAloud) speak(learned(scenario.steps[0].tutor));
    // Only once per scene (a new scene remounts this component).
  }, []);

  function say(lines: Phrase[]) {
    if (readAloud && lines.length > 0) speak(lines.map((line) => learned(line)).join(" "));
  }

  /** Shows the tutor's lines and moves to step `next` (-1 = scene over). */
  function advance(newMessages: Message[], lines: Phrase[], next: number) {
    setMessages((list) => [...list, ...newMessages]);
    say(lines);
    if (next >= 0) {
      setStepIndex(next);
    } else {
      setFinished(true);
      onFinish();
    }
  }

  /** For the practice history: the tutor's line, the reply and the tip. */
  const detailFor = (given: string, tip?: string | null) => ({ question: learned(step.tutor), given, note: tip ?? undefined });

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || finished || thinking) return;
    const match = matchReply(step, trimmed);
    setInput("");
    setOpenChip(null);
    setRescue(false);

    if (!match.ok) {
      if (session.current) {
        askAi(trimmed, session.current);
        return;
      }
      const mine: Message = { id: nextId.current++, from: "me", text: trimmed, tip: null };
      recordAnswer({ moduleId: "tutor", correct: false, detail: detailFor(trimmed) });
      setMessages((list) => [...list, mine, makeTutor(CONFUSED, true)]);
      setStats((s) => ({ ...s, replies: s.replies + 1, unclear: s.unclear + 1 }));
      say([CONFUSED]);
      return;
    }

    const mine: Message = { id: nextId.current++, from: "me", text: trimmed, tip: match.tip };
    recordAnswer({ moduleId: "tutor", correct: !match.tip, detail: detailFor(trimmed, match.tip) });
    const reply = step.replies[match.replyIndex];
    const lines: Phrase[] = [];
    if (reply.reaction) lines.push(fillReaction(reply.reaction, match.fill));
    const next = nextStepIndex(scenario, stepIndex, reply);
    if (next >= 0) lines.push(scenario.steps[next].tutor);
    setStats((s) => ({ ...s, replies: s.replies + 1, tips: s.tips + (match.tip ? 1 : 0) }));
    advance([mine, ...lines.map((line) => makeTutor(line))], lines, next);
  }

  /** The script didn't recognise the answer: let the on-device AI understand it and reply. */
  async function askAi(text: string, chat: ChatSession) {
    const mineId = nextId.current++;
    setMessages((list) => [...list, { id: mineId, from: "me", text, tip: null }]);
    setThinking(true);
    const turn = parseAiTurn(await promptJSON(chat, turnPrompt(step, text), AI_TURN_SCHEMA));
    setThinking(false);
    const withTip = (tip: string | null) =>
      setMessages((list) => list.map((m) => (m.id === mineId && m.from === "me" ? { ...m, tip } : m)));

    if (!turn) {
      // The AI failed: same as without AI.
      recordAnswer({ moduleId: "tutor", correct: false, detail: detailFor(text) });
      setStats((s) => ({ ...s, replies: s.replies + 1, unclear: s.unclear + 1 }));
      setMessages((list) => [...list, makeTutor(CONFUSED, true)]);
      say([CONFUSED]);
      return;
    }

    withTip(turn.tip);
    recordAnswer({ moduleId: "tutor", correct: turn.understood && !turn.tip, detail: detailFor(text, turn.tip) });
    setStats((s) => ({
      ...s,
      replies: s.replies + 1,
      tips: s.tips + (turn.tip ? 1 : 0),
      unclear: s.unclear + (turn.understood ? 0 : 1),
    }));

    if (!turn.understood) {
      // Ask again, more simply; stay on this step.
      setMessages((list) => [...list, makeTutor(turn.reply, true, true)]);
      say([turn.reply]);
      return;
    }
    // Understood: the AI reacts, then the scene goes on as written.
    const next = stepIndex + 1 < scenario.steps.length ? stepIndex + 1 : -1;
    const lines: Phrase[] = [turn.reply];
    if (next >= 0) lines.push(scenario.steps[next].tutor);
    advance(lines.map((line, i) => makeTutor(line, false, i === 0)), lines, next);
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
    if (!learned(reply).includes(BLANK)) {
      putInField(learned(reply));
      setOpenChip(null);
    } else {
      setOpenChip(openChip === index ? null : index);
      putInField(learned(reply));
    }
  }

  function openRescue() {
    if (!rescue) setStats((s) => ({ ...s, rescues: s.rescues + 1 }));
    setRescue(!rescue);
    if (!rescue) speak(learned(suggestion));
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
      else setMicError(t("I didn't hear anything. Try again, a bit closer to the microphone."));
    } catch (error) {
      setMicError(error instanceof Error ? error.message : t("The microphone didn't work."));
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
              {scenario.icon} {t(scenario.title)}
            </span>{" "}
            · {t("The tutor is {role}. Tap any {language} word to see what it means.", { role: t(scenario.role) })}{ai && t(" ✨ Free on-device AI is on.")}
          </p>
          {isSpeechSupported() && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={readAloud} onChange={(e) => onReadAloudChange(e.target.checked)} className="size-4 accent-amber-500" />
              {t("Read aloud")}
            </label>
          )}
        </div>
      </Card>

      <div className="flex flex-col gap-3" aria-live="polite">
        {messages.map((message) =>
          message.from === "tutor" ? <TutorBubble key={message.id} message={message} lookup={lookup} canTranslate={canTranslate} /> : <MyBubble key={message.id} message={message} />,
        )}
        {thinking && (
          <p className="w-fit animate-pulse rounded-2xl rounded-tl-sm glass-solid px-4 py-2.5 text-stone-500" aria-label={t("The tutor is thinking")}>
            ✨ …
          </p>
        )}
        {lastTutor?.confused && messages.at(-1) === lastTutor && (
          <p className="on-backdrop text-sm text-stone-500">
            {lastTutor.ai ? t("Not quite yet. Try again, use a reply chip below, or tap 🛟 Rescue me.") : t("I couldn't match that to this scene. Try a reply chip below, or tap 🛟 Rescue me.")}
          </p>
        )}
        <div ref={endRef} />
      </div>

      {finished ? (
        <Card className="space-y-3 text-center">
          <p className="text-3xl" aria-hidden="true">
            🎉
          </p>
          <h2 className="text-xl font-bold">{t("Scene complete!")}</h2>
          <p className="text-stone-600 dark:text-stone-400">{t(scenario.goal)}</p>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {t("Replies: {replies} · Tips: {tips} · Not understood: {unclear} · Rescues: {rescues}", stats)}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={onRestart}>{t("Play again")}</Button>
            <Button variant="secondary" onClick={onBack}>{t("Choose another scene")}</Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {rescue && (
            <Card className="!border-sky-300 !bg-sky-50 space-y-2 !p-4 dark:!border-sky-800 dark:!bg-sky-950/40">
              <p className="text-sm">
                <span className="font-semibold">{t("🛟 The tutor said:")}</span> <span lang={getCourse()}>“{lastTutor && learned(lastTutor.phrase)}”</span> = {lastTutor && meaning(lastTutor.phrase)}
              </p>
              {lastTutor?.confused && (
                <p className="text-sm"><Rich text={t("The question was: *“{line}”* = {meaning}", { line: learned(step.tutor), meaning: meaning(step.tutor) })} /></p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm">
                  <span className="font-semibold">{t("You could say:")}</span>{" "}
                  <span lang={getCourse()} className="font-medium">
                    {learned(suggestion)}
                  </span>{" "}
                  <span className="text-stone-500">({meaning(suggestion)})</span>
                </p>
                <SpeakButton text={learned(suggestion)} size="sm" />
                <Button variant="secondary" className="!min-h-9 !px-3 text-sm" onClick={() => putInField(learned(suggestion))}>{t("Use this")}</Button>
              </div>
            </Card>
          )}

          <div className="flex flex-wrap gap-2" aria-label={t("Reply ideas")}>
            {step.replies.slice(0, 3).map((reply, index) => (
              <button
                key={learned(reply)}
                type="button"
                onClick={() => chooseChip(index)}
                title={meaning(reply)}
                className={`rounded-full border px-3 py-1.5 text-left text-sm transition ${
                  openChip === index
                    ? "border-amber-500 bg-amber-100 dark:bg-amber-900/40"
                    : "border-stone-300 glass-field dark:border-white/20"
                }`}
              >
                <span lang={getCourse()} className="font-medium">
                  {learned(reply)}
                </span>
                <span className="block text-xs text-stone-500">{meaning(reply)}</span>
              </button>
            ))}
          </div>

          {openChip !== null && learned(step.replies[openChip]).includes(BLANK) && (
            <div className="on-backdrop flex flex-wrap items-center gap-2 text-sm">
              <span className="text-stone-500">{t("Fill the blank:")}</span>
              {(step.replies[openChip].fill?.length ? step.replies[openChip].fill! : name ? [{ de: name, en: name, sv: name }] : []).map((fill) => (
                <button
                  key={learned(fill)}
                  type="button"
                  onClick={() => {
                    setInput(fillBlank(learned(step.replies[openChip]), learned(fill)));
                    setOpenChip(null);
                    inputRef.current?.focus();
                  }}
                  className="rounded-full border border-amber-400 bg-amber-50 px-3 py-1 dark:bg-amber-950"
                >
                  <span lang={getCourse()}>{learned(fill)}</span> <span className="text-xs text-stone-500">{meaning(fill)}</span>
                </button>
              ))}
              <span className="text-stone-500">{t("or type your own word.")}</span>
            </div>
          )}

          <form onSubmit={onSubmit} className="flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              lang={getCourse()}
              autoComplete="off"
              autoCapitalize="sentences"
              spellCheck={false}
              placeholder={t("Type your answer in {language}…")}
              aria-label={t("Your answer in {language}")}
              className="min-h-12 min-w-0 flex-1 rounded-xl border border-stone-300 glass-field px-4 text-lg focus:border-amber-500 focus:outline-none dark:border-white/20"
            />
            {isListeningSupported() && (
              <Button
                variant="secondary"
                onClick={listen}
                aria-label={listening ? t("Stop listening") : t("Answer by voice")}
                title={t("Answer by voice")}
                className={`!px-4 ${listening ? "animate-pulse !border-amber-500" : ""}`}
              >
                🎙️
              </Button>
            )}
            <Button type="submit" disabled={!input.trim() || hasBlankInInput || thinking}>{t("Send")}</Button>
          </form>
          {hasBlankInInput && <p className="on-backdrop text-sm text-stone-500">{t("Replace ___ with a word first.")}</p>}
          {micError && <p className="on-backdrop text-sm text-red-700 dark:text-red-400">{micError}</p>}

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={openRescue} className="!min-h-10 text-sm">{t("🛟 Rescue me")}</Button>
            <Button variant="secondary" onClick={onBack} className="!min-h-10 text-sm">{t("Leave scene")}</Button>
          </div>
        </div>
      )}
    </div>
  );
}
