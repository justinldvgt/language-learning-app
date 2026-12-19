import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { enabledModules } from "../modules/registry.ts";

/** Style for a navigation pill; highlighted when its page is open. */
function navClass({ isActive }: { isActive: boolean }) {
  const base = "shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors";
  return isActive
    ? `${base} bg-amber-500 text-stone-950`
    : `${base} text-stone-600 hover:bg-stone-200 dark:text-stone-300 dark:hover:bg-stone-800`;
}

/**
 * The frame around every screen: header, navigation and page content.
 * Mobile-first: a single narrow column that simply gets wider margins on big screens.
 */
export default function Layout() {
  const nav = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  // On small screens the nav scrolls sideways: keep the current page's link visible.
  useEffect(() => {
    nav.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-stone-200 bg-stone-50/90 backdrop-blur dark:border-stone-800 dark:bg-stone-950/90">
        <div className="mx-auto max-w-2xl px-4 pt-3">
          <Link to="/" className="inline-flex items-center gap-2 text-lg font-bold">
            <span aria-hidden="true">🇩🇪</span> Learn German
          </Link>

          {/* Navigation generated from the module registry. Scrolls sideways on small screens. */}
          <nav
            ref={nav}
            aria-label="Modules"
            className="-mx-4 flex gap-1 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:flex-wrap"
          >
            <NavLink to="/" end className={navClass}>
              Home
            </NavLink>
            {enabledModules.map((module) => (
              <NavLink key={module.id} to={module.route} className={navClass}>
                <span aria-hidden="true">{module.icon}</span> {module.title}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <footer className="mx-auto w-full max-w-2xl px-4 pb-6 text-center text-xs text-stone-500">
        Free and open source · Your progress stays in this browser.
      </footer>
    </div>
  );
}
