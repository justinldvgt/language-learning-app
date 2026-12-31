import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { Backdrop } from "./Backdrop.tsx";
import { APP_NAME, LOGO_URL } from "./brand.ts";
import { useAccount, useShowsRewards } from "../core/cloud/useAccount.ts";
import { toDayKey } from "../core/dates.ts";
import { useActivity } from "../core/useActivity.ts";
import { getLevel, totalXp } from "../core/xp.ts";
import { getStreaks } from "../modules/progress/stats.ts";
import { courseInfo, getCourse } from "../core/course.ts";
import { getModules } from "../modules/registry.ts";
import { CourseSwitch } from "../core/ui/CourseSwitch.tsx";
import { LanguageSwitch } from "../core/ui/LanguageSwitch.tsx";
import { ModuleSearch } from "./ModuleSearch.tsx";
import { RewardToast } from "./RewardToast.tsx";
import { languageName, t } from "../core/i18n/index.ts";

/** Home plus every module of the current course, in registry order. */
const getNavItems = () => [
  { to: "/", label: t("Home"), icon: "🏠", color: undefined as string | undefined, end: true },
  ...getModules().map((m) => ({ to: m.route, label: m.navTitle ?? m.title, icon: m.icon, color: m.color, end: false })),
];

/** Style for a navigation pill in the desktop row; highlighted when its page is open. */
function pillClass({ isActive }: { isActive: boolean }) {
  const base = "shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors";
  return isActive
    ? `${base} gel text-stone-950`
    : `${base} text-stone-700 hover:bg-(--inset-fill) dark:text-stone-300`;
}

/** Style for a row in the mobile menu. */
function rowClass({ isActive }: { isActive: boolean }) {
  const base = "flex min-h-12 items-center gap-3 rounded-xl px-3 font-medium";
  return isActive
    ? `${base} gel text-stone-950`
    : `${base} hover:bg-(--inset-fill)`;
}

/**
 * The frame around every screen: header, navigation and page content.
 * - If all tabs fit next to the logo: one row of tabs.
 * - Otherwise (phones, narrow windows): a "Menu" button that opens a list of all modes.
 * The course has its own button (with the app language), and is also at the top of the menu.
 * Whether they fit is measured, so this keeps working when modules are added.
 */
export default function Layout() {
  const { pathname } = useLocation();
  const [navItems] = useState(getNavItems); // the app starts fresh when the course changes
  const { flag } = courseInfo();
  const [open, setOpen] = useState<"menu" | "course" | null>(null);
  const menuOpen = open === "menu";
  const menu = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLAnchorElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const courseButton = useRef<HTMLButtonElement>(null);
  const accountButton = useRef<HTMLAnchorElement>(null);
  const statsButton = useRef<HTMLAnchorElement>(null);
  const [fits, setFits] = useState(false);
  const { configured, session, status } = useAccount();
  const showRewards = useShowsRewards();
  const log = useActivity();
  const streak = getStreaks(log, toDayKey()).current;
  const xp = totalXp(log);

  // Measure an invisible copy of the tab row and compare it with the free space.
  useLayoutEffect(() => {
    function check() {
      const row = menu.current;
      if (!row || !logo.current || !measure.current) return;
      const style = getComputedStyle(row);
      const free = row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const GAP = 16; // gap-4 between logo and tabs
      const account = accountButton.current ? accountButton.current.offsetWidth + GAP : 0;
      const stats = statsButton.current ? statsButton.current.offsetWidth + GAP : 0;
      const SEARCH = 40 + GAP;
      const course = courseButton.current ? courseButton.current.offsetWidth + GAP : 0;
      setFits(logo.current.offsetWidth + GAP + measure.current.scrollWidth + account + stats + SEARCH + course <= free);
    }
    check();
    const observer = new ResizeObserver(check);
    if (menu.current) observer.observe(menu.current);
    if (statsButton.current) observer.observe(statsButton.current);
    return () => observer.disconnect();
  }, [showRewards]);

  // The page shown on the menu button, e.g. "📈 Progress".
  const current =
    [...navItems].reverse().find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to))) ??
    navItems[0];

  // Close the menu when the page changes, on Escape, or on a click outside it.
  useEffect(() => setOpen(null), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(null);
    const onClick = (event: MouseEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    // Font, size and colour are set here again, because Astryx's <Theme> around the app brings its own.
    <div
      className="flex min-h-svh flex-col font-sans text-base text-stone-900 dark:text-stone-100"
      style={current.color ? ({ "--accent": current.color } as CSSProperties) : undefined}
    >
      <Backdrop />
      <header className="sticky top-2 z-10 mx-2 mt-2">
        <div ref={menu} className="glass relative flex items-center gap-2 rounded-full px-4 py-2 max-[24rem]:gap-1 max-[24rem]:px-2 md:gap-4">
          <Link ref={logo} to="/" className="flex shrink-0 items-center gap-2 rounded-full text-lg font-black tracking-tight">
            <img src={LOGO_URL} alt="" className="size-8" /> <span className="max-md:sr-only">{APP_NAME}</span>
          </Link>

          {/* Invisible copy of the tab row, only used to measure its width.
              The zero-size box keeps it from making the page wider (no sideways scrolling on phones). */}
          <div aria-hidden="true" className="pointer-events-none invisible absolute size-0 overflow-hidden">
            <div ref={measure} className="flex w-max gap-1">
              {navItems.map((item) => (
                <span key={item.to} className={pillClass({ isActive: false })}>
                  {item.icon} {item.label}
                </span>
              ))}
            </div>
          </div>

          {/* Enough room: one row of tabs. */}
          {fits && (
            <nav aria-label={t("Modules")} className="flex flex-1 items-center gap-1">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={pillClass}>
                  <span aria-hidden="true">{item.icon}</span> {item.label}
                </NavLink>
              ))}
            </nav>
          )}

          {/* Day streak and XP, only when logged in. */}
          {showRewards && (
          <Link
            ref={statsButton}
            to="/progress"
            aria-label={t("{streak}-day streak, {xp} XP, level {level}. Open progress", { streak, xp, level: getLevel(xp).level })}
            title={t("{streak}-day streak · {xp} XP · Level {level}", { streak, xp, level: getLevel(xp).level })}
            className={`${fits ? "" : "ml-auto"} flex shrink-0 items-center gap-2 text-sm font-extrabold tabular-nums max-[24rem]:gap-1`}
          >
            <span className="gel flex min-h-9 items-center gap-1 rounded-full px-3 text-stone-950 max-[24rem]:px-2">🔥 {streak}</span>
            <span>{t("{xp} XP", { xp })}</span>
          </Link>
          )}

          {/* Account: "Log in", or the name when logged in (only when accounts are set up). */}
          {configured && (
            <Link
              ref={accountButton}
              to="/account"
              className={`${fits || showRewards ? "" : "ml-auto"} flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-stone-300 px-3 text-sm font-medium dark:border-white/20`}
              title={session ? t("Your account") : t("Log in to save your progress in an account")}
            >
              <span aria-hidden="true">{status.state === "choose" || status.state === "offline" ? "⚠️" : "👤"}</span>
              <span className="hidden max-w-24 truncate lg:inline">{session ? session.user.name || t("Account") : t("Log in")}</span>
              <span className="sr-only lg:hidden">{session ? t("Your account") : t("Log in")}</span>
            </Link>
          )}

          {/* The course has a button of its own. On small phones it makes room for streak and XP (the start page and the menu have the switch, too). */}
          <button
            ref={courseButton}
            type="button"
            onClick={() => setOpen(open === "course" ? null : "course")}
            aria-expanded={open === "course"}
            aria-controls="course-menu"
            aria-label={t("Course: {language}. Change course or app language")}
            title={t("Course: {language}")}
            className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-stone-300 px-3 text-sm font-medium max-[24rem]:gap-1 max-[24rem]:px-2 dark:border-white/20 ${
              showRewards ? "max-[30rem]:hidden" : ""
            } ${fits || showRewards || configured ? "" : "ml-auto"}`}
          >
            <span aria-hidden="true">{flag}</span>
            <span className="max-lg:hidden">{languageName(getCourse())}</span>
            <span aria-hidden="true" className="text-xs text-stone-500 dark:text-stone-300">▾</span>
          </button>
          {open === "course" && (
            <div id="course-menu" className="absolute top-full right-0 mt-2 w-80 max-w-full rounded-3xl glass-solid p-4">
              <p className="mb-2 text-sm font-bold">{t("I'm learning")}</p>
              <CourseSwitch onSwitch={() => setOpen(null)} />
              <p className="mt-3 mb-2 text-sm font-bold">{t("App language")}</p>
              <LanguageSwitch onSwitch={() => setOpen(null)} />
            </div>
          )}

          {/* Not enough room: menu button showing the current page. */}
          {!fits && (
          <button
            type="button"
            onClick={() => setOpen(menuOpen ? null : "menu")}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="flex min-h-10 items-center gap-2 rounded-full border border-stone-300 px-3 text-sm font-medium dark:border-white/20"
          >
            <span aria-hidden="true" className="max-[24rem]:hidden">{current.icon}</span>
            <span className="max-w-36 truncate max-md:sr-only">{current.label}</span>
            <span aria-hidden="true" className="text-stone-400">
              {menuOpen ? "✕" : "☰"}
            </span>
            <span className="sr-only">{menuOpen ? t("Close menu") : t("Open menu")}</span>
          </button>
          )}

          {/* Search: a round button that expands to the left. */}
          <ModuleSearch onOpen={() => setOpen(null)} />

          {!fits && menuOpen && (
            <nav
              id="mobile-menu"
              aria-label={t("Modules")}
              className="absolute inset-x-0 top-full mt-2 grid max-h-[80svh] gap-1 overflow-y-auto rounded-3xl glass-solid p-2"
            >
              <div className="px-2 pt-2 pb-3">
                <p className="mb-2 text-sm font-bold">{t("I'm learning")}</p>
                <CourseSwitch onSwitch={() => setOpen(null)} />
                <p className="mt-3 mb-2 text-sm font-bold">{t("App language")}</p>
                <LanguageSwitch onSwitch={() => setOpen(null)} />
              </div>
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={rowClass}>
                  <span aria-hidden="true" className="w-6 text-center">
                    {item.icon}
                  </span>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-2 py-6 sm:px-4">
        <Outlet />
      </main>

      <RewardToast />

      <footer className="mx-auto w-full max-w-2xl px-2 pb-6 text-xs sm:px-4 text-stone-500">
        <p className="on-backdrop w-fit">
          {APP_NAME} · {t("Free and open source")} · {session ? t("Your progress is saved in your account.") : t("Your progress stays in this browser.")}
        </p>
      </footer>
    </div>
  );
}
