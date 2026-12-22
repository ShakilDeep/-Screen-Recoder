/**
 * Application shell layout: a fixed sidebar beside a main column with a top bar
 * and a scrolling content area. Resolves the active route to its page component
 * so navigation swaps only the content region.
 */
import { useUiStore } from '../store/uiStore.js';
import Sidebar from './Sidebar.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import { NAV, resolvePage } from '../app/routes.jsx';

export default function AppShell() {
  const route = useUiStore((s) => s.route);
  const Page = resolvePage(route);
  const title = NAV.find((item) => item.id === route)?.label ?? 'Shakil Screen Recoder';

  return (
    <div className="shell">
      <Sidebar />
      <div className="shell__main">
        <header className="topbar">
          <span className="topbar__title">{title}</span>
          <ThemeToggle />
        </header>
        <section className="content">
          <Page />
        </section>
      </div>
    </div>
  );
}
