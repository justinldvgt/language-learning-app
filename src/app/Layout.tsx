import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { APP_NAME, LOGO_URL } from "./brand.ts";
import { useAccount } from "../core/cloud/useAccount.ts";
import { enabledModules } from "../modules/registry.ts";

/** Home plus every enabled module, in registry order. */
const NAV_ITEMS = [
  { to: "/", label: "Home", icon: "🏠", end: true },
  ...enabledModules.map((m) => ({ to: m.route, label: m.navTitle ?? m.title, icon: m.icon, end: false })),
];

/** Style for a navigation pill in the desktop row; highlighted when its page is open. */
function pillClass({ isActive }: { isActive: boolean }) {
  const base = "shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors";
  return isActive
    ? `${base} bg-amber-500 text-stone-950`
    : `${base} text-stone-600 hover:bg-stone-200 dark:text-stone-300 dark:hover:bg-stone-800`;
}

/** Style for a row in the mobile menu. */
function rowClass({ isActive }: { isActive: boolean }) {
  const base = "flex min-h-12 items-center gap-3 rounded-xl px-3 font-medium";
  return isActive
    ? `${base} bg-amber-500 text-stone-950`
    : `${base} hover:bg-stone-100 dark:hover:bg-stone-800`;
}

/**
 * The frame around every screen: header, navigation and page content.
 * - If all tabs fit next to the logo: one row of tabs.
 * - Otherwise (phones, narrow windows): a "Menu" button that opens a list of all modes.
 * Whether they fit is measured, so this keeps working when modules are added.
 */
export default function Layout() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLAnchorElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const accountButton = useRef<HTMLAnchorElement>(null);
  const [fits, setFits] = useState(false);
  const { configured, session, status } = useAccount();

  // Measure an invisible copy of the tab row and compare it with the free space.
  useLayoutEffect(() => {
    function check() {
      const row = menu.current;
      if (!row || !logo.current || !measure.current) return;
      const style = getComputedStyle(row);
      const free = row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const GAP = 16; // gap-4 between logo and tabs
      const account = accountButton.current ? accountButton.current.offsetWidth + GAP : 0;
      setFits(logo.current.offsetWidth + GAP + measure.current.scrollWidth + account <= free);
    }
    check();
    const observer = new ResizeObserver(check);
    if (menu.current) observer.observe(menu.current);
    return () => observer.disconnect();
  }, []);

  // The page shown on the menu button, e.g. "📈 Progress".
  const current =
    [...NAV_ITEMS].reverse().find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to))) ??
    NAV_ITEMS[0];

  // Close the menu when the page changes, on Escape, or on a click outside it.
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setMenuOpen(false);
    const onClick = (event: MouseEvent) => {
      if (!menu.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [menuOpen]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-stone-200 bg-stone-50/90 backdrop-blur dark:border-stone-800 dark:bg-stone-950/90">
        <div ref={menu} className="relative flex items-center gap-4 px-4 py-2.5">
          <Link ref={logo} to="/" className="flex shrink-0 items-center gap-2 text-lg font-bold">
            <img src={LOGO_URL} alt="" className="size-8" /> {APP_NAME}
          </Link>

          {/* Invisible copy of the tab row, only used to measure its width.
              The zero-size box keeps it from making the page wider (no sideways scrolling on phones). */}
          <div aria-hidden="true" className="pointer-events-none invisible absolute size-0 overflow-hidden">
            <div ref={measure} className="flex w-max gap-1">
              {NAV_ITEMS.map((item) => (
                <span key={item.to} className={pillClass({ isActive: false })}>
                  {item.icon} {item.label}
                </span>
              ))}
            </div>
          </div>

          {/* Enough room: one row of tabs. */}
          {fits && (
            <nav aria-label="Modules" className="flex flex-1 items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={pillClass}>
                  <span aria-hidden="true">{item.icon}</span> {item.label}
                </NavLink>
              ))}
            </nav>
          )}

          {/* Account: "Log in", or the name when logged in (only when accounts are set up). */}
          {configured && (
            <Link
              ref={accountButton}
              to="/account"
              className={`${fits ? "" : "ml-auto"} flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-stone-300 px-3 text-sm font-medium dark:border-stone-700`}
              title={session ? "Your account" : "Log in to save your progress in an account"}
            >
              <span aria-hidden="true">{status.state === "choose" || status.state === "offline" ? "⚠️" : "👤"}</span>
              <span className="hidden max-w-24 truncate sm:inline">{session ? session.user.name || "Account" : "Log in"}</span>
              <span className="sr-only sm:hidden">{session ? "Your account" : "Log in"}</span>
            </Link>
          )}

          {/* Not enough room: menu button showing the current page. */}
          {!fits && (
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className={`${configured ? "" : "ml-auto"} flex min-h-10 items-center gap-2 rounded-full border border-stone-300 px-3 text-sm font-medium dark:border-stone-700`}
          >
            <span aria-hidden="true">{current.icon}</span>
            <span className="max-w-36 truncate">{current.label}</span>
            <span aria-hidden="true" className="text-stone-400">
              {menuOpen ? "✕" : "☰"}
            </span>
            <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
          </button>
          )}

          {!fits && menuOpen && (
            <nav
              id="mobile-menu"
              aria-label="Modules"
              className="absolute inset-x-2 top-full mt-1 grid gap-1 rounded-2xl border border-stone-200 bg-white p-2 shadow-lg dark:border-stone-800 dark:bg-stone-900"
            >
              {NAV_ITEMS.map((item) => (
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

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <footer className="mx-auto w-full max-w-2xl px-4 pb-6 text-center text-xs text-stone-500">
        {APP_NAME} · Free and open source · {session ? "Your progress is saved in your account." : "Your progress stays in this browser."}
      </footer>
    </div>
  );
}
