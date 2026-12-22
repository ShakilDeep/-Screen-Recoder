/**
 * Left navigation sidebar. Renders the brand, the primary navigation items from
 * the route registry, and the product tagline footer. The active item reflects
 * the current route; clicking an item updates the shared UI store.
 */
import { Video } from 'lucide-react';
import { useUiStore } from '../store/uiStore.js';
import { NAV } from '../app/routes.jsx';

export default function Sidebar() {
  const route = useUiStore((s) => s.route);
  const setRoute = useUiStore((s) => s.setRoute);

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__logo">
          <Video size={18} />
        </span>
        <span className="sidebar__name">Shakil Screen Recoder</span>
      </div>

      <nav className="sidebar__nav">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`navitem${route === id ? ' navitem--active' : ''}`}
            onClick={() => setRoute(id)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar__footer">Record • Edit • Share</div>
    </aside>
  );
}
