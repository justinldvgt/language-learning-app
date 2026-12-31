import { HashRouter, Route, Routes } from "react-router";
import { useAppLanguage } from "../core/i18n/useAppLanguage.ts";
import { useCourse } from "../core/useCourse.ts";
import { hasLevelTest } from "../core/placement.ts";
import { t } from "../core/i18n/index.ts";
import { getMissingModules, getModules } from "../modules/registry.ts";
import AccountPage from "./AccountPage.tsx";
import GuidePage from "./GuidePage.tsx";
import HistoryPage from "./HistoryPage.tsx";
import HomePage from "./HomePage.tsx";
import Layout from "./Layout.tsx";
import NotFoundPage from "./NotFoundPage.tsx";
import { NotInCoursePage } from "./NotInCoursePage.tsx";
import PathPage from "./path/PathPage.tsx";
import { getPaths, PATHS } from "./path/steps.ts";
import PlacementPage from "./PlacementPage.tsx";

/**
 * Root component: sets up routing.
 * HashRouter keeps the page path after a "#" (e.g. /#/flashcards),
 * which works on GitHub Pages without any server configuration.
 */
export default function App() {
  // `key`: switching the course or the app language starts every screen fresh.
  const course = useCourse();
  const language = useAppLanguage();
  return (
    <HashRouter key={`${course}-${language}`}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="guide" element={<GuidePage />} />
          <Route path="level-test" element={hasLevelTest(course) ? <PlacementPage /> : <NotInCoursePage title={t("Level test")} />} />
          {getPaths(course).map((path) => (
            <Route key={path.route} path={path.route} element={<PathPage path={path} />} />
          ))}
          {PATHS.filter(({ route }) => !getPaths(course).some((path) => path.route === route)).map((path) => (
            <Route key={path.route} path={path.route} element={<NotInCoursePage title={t(path.title)} />} />
          ))}
          <Route path="progress/history" element={<HistoryPage />} />
          <Route path="account" element={<AccountPage />} />

          {/* One route per enabled module, generated from the registry.
              The "/*" lets a module define its own sub-pages. */}
          {getModules(course).map(({ id, route, component: ModuleComponent }) => (
            <Route key={id} path={`${route}/*`} element={<ModuleComponent />} />
          ))}
          {getMissingModules(course).map(({ id, route, title }) => (
            <Route key={id} path={`${route}/*`} element={<NotInCoursePage title={title} />} />
          ))}

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
