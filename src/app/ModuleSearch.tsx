import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { getCourse } from "../core/course.ts";
import { hasLevelTest } from "../core/placement.ts";
import { search } from "../core/search.ts";
import { getPaths, PATHS } from "./path/steps.ts";
import { getModules } from "../modules/registry.ts";
import { inAppLanguage } from "../modules/types.ts";
import { msg, t } from "../core/i18n/index.ts";

type Item = { title: string; description: string; keywords?: string; icon: string; color?: string; route: string };

/** Pages that aren't modules. */
const PAGES: Item[] = [
  { title: msg("Get started"), description: msg("A short guide to all features."), keywords: "guide help how tutorial anleitung hilfe", icon: "🚀", route: "/guide" },
  { title: msg("Level test"), description: msg("12 quick questions to find your level."), keywords: "placement a1 a2 einstufungstest", icon: "🧭", route: "/level-test" },
  { title: msg("A1 → A2 path"), description: msg("Twelve steps with words, grammar and a text each."), keywords: "learning path steps course beginner lernpfad plan anfänger", icon: "🗺️", route: "/path" },
  { title: msg("B1 → B2 path"), description: msg("Six steps with words, grammar and a text each."), keywords: "learning path steps course lernpfad plan", icon: "🧗", route: "/path" },
  { title: msg("Business Swedish"), description: msg("Job interview, emails, meetings and your contract."), keywords: "work job office career beruf arbeit büro wirtschaft jobb", icon: "👔", route: "/business" },
  { title: msg("Practice history"), description: msg("Your last sessions with every answer."), keywords: "sessions review answers verlauf", icon: "🕘", route: "/progress/history" },
];

/** Level test and paths belong to different courses. */
function isAvailable(page: Item): boolean {
  if (page.route === "/level-test") return hasLevelTest();
  const isPage = (path: { title: string }) => path.title === page.title;
  return !PATHS.some(isPage) || getPaths(getCourse()).some(isPage);
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

/**
 * Search in the header: first only the 🔍 button; it expands into a field over the header.
 * Keys: ↑/↓ choose, Enter opens (the best match if none is chosen), Escape closes.
 */
export function ModuleSearch({ onOpen }: { onOpen: () => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // Everything that can be found in this course.
  const items = useMemo<Item[]>(
    () => [...getModules(), ...PAGES.filter(isAvailable).map(inAppLanguage)],
    [],
  );
  const results = search(items, query);
  const typed = query.trim() !== "";

  function close(returnFocus = false) {
    setOpen(false);
    setQuery("");
    setActive(0);
    if (returnFocus) button.current?.focus();
  }

  // Close when the page changes or on a click outside.
  useEffect(() => close(), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) close();
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function onKeyDown(event: KeyboardEvent) {
    // The exercises listen for 1–4, Space and Enter: typing here must not answer a question.
    event.stopPropagation();
    if (event.key === "Escape") close(true);
    if (event.target instanceof HTMLButtonElement || results.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((active + step + results.length) % results.length);
    }
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      navigate(results[active].route);
      close();
    }
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => {
          onOpen();
          setOpen(true);
        }}
        aria-label={t("Search modules")}
        aria-expanded={open}
        title={t("Search modules")}
        className="flex size-10 shrink-0 items-center justify-center rounded-full border border-stone-300 dark:border-white/20"
      >
        <SearchIcon />
      </button>

      {open && (
        <div
          ref={box}
          role="search"
          onKeyDown={onKeyDown}
          onBlur={(event) => {
            // Tab moved on to something outside.
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
          }}
          className="search-expand glass-solid absolute inset-y-0 right-0 flex w-full items-center gap-2 rounded-full pr-2 pl-4 sm:w-96"
        >
          <SearchIcon />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            role="combobox"
            aria-label={t("Search modules")}
            aria-expanded={typed}
            aria-controls="search-results"
            aria-autocomplete="list"
            aria-activedescendant={results.length > 0 ? `search-result-${active}` : undefined}
            placeholder={t("Search modules…")}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            className="h-full min-w-0 flex-1 rounded-full bg-transparent px-2 -outline-offset-4 text-base placeholder:text-stone-500 dark:placeholder:text-stone-400"
          />
          <button type="button" onClick={() => close(true)} aria-label={t("Close search")} className="size-10 shrink-0 rounded-full font-bold">
            ✕
          </button>

          {typed && (
            <div className="glass-solid absolute inset-x-0 top-full mt-2 max-h-[70svh] overflow-y-auto rounded-3xl p-2">
              {results.length === 0 && (
                <p role="status" className="p-3 text-sm">
                  {t("Nothing found. Try “words”, “typing” or “grammar”.")}
                </p>
              )}
              <ul id="search-results" role="listbox" aria-label={t("Search results")}>
                {results.map((item, i) => (
                  <li key={item.route} id={`search-result-${i}`} role="option" aria-selected={i === active}>
                    <Link
                      to={item.route}
                      tabIndex={-1}
                      ref={(link) => {
                        if (i === active) link?.scrollIntoView({ block: "nearest" });
                      }}
                      onClick={() => close()}
                      onMouseMove={() => i !== active && setActive(i)}
                      style={item.color ? ({ "--accent": item.color } as CSSProperties) : undefined}
                      className={`flex min-h-12 items-center gap-3 rounded-2xl p-2 ${i === active ? "bg-(--inset-fill)" : ""}`}
                    >
                      <span aria-hidden="true" className="gel icon-tile flex size-10 shrink-0 items-center justify-center rounded-xl text-xl">
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block leading-tight font-bold">{item.title}</span>
                        <span className="block truncate text-sm text-stone-600 dark:text-stone-400">{item.description.replaceAll("*", "")}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </>
  );
}
