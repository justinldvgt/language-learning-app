import { HashRouter, Route, Routes } from "react-router";
import { enabledModules } from "../modules/registry.ts";
import AccountPage from "./AccountPage.tsx";
import GuidePage from "./GuidePage.tsx";
import HistoryPage from "./HistoryPage.tsx";
import HomePage from "./HomePage.tsx";
import Layout from "./Layout.tsx";
import NotFoundPage from "./NotFoundPage.tsx";
import PlacementPage from "./PlacementPage.tsx";

/**
 * Root component: sets up routing.
 * HashRouter keeps the page path after a "#" (e.g. /#/flashcards),
 * which works on GitHub Pages without any server configuration.
 */
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="guide" element={<GuidePage />} />
          <Route path="level-test" element={<PlacementPage />} />
          <Route path="progress/history" element={<HistoryPage />} />
          <Route path="account" element={<AccountPage />} />

          {/* One route per enabled module, generated from the registry.
              The "/*" lets a module define its own sub-pages. */}
          {enabledModules.map(({ id, route, component: ModuleComponent }) => (
            <Route key={id} path={`${route}/*`} element={<ModuleComponent />} />
          ))}

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
