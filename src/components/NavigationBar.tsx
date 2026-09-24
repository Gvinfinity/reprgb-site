import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { Home, Video, Quote, Clapperboard, ListChecks } from "lucide-react";
export const navigationLinks = [
  { to: "/", label: "Início", icon: Home },
  { to: "/cameras", label: "Câmeras", icon: Video },
  { to: "/quotes", label: "Quotes", icon: Quote },
  { to: "/cinergb", label: "CineRGB", icon: Clapperboard },
  { to: "/tasks", label: "Tarefas", icon: ListChecks },
];
export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark">
        <i />
        <i />
        <i />
      </span>
      <span>
        rep<span className="brand-rgb">rgb</span>
        <span className="brand-period">.</span>
      </span>
    </span>
  );
}
export default function NavigationBar({ expanded }: { expanded: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    ref.current?.toggleAttribute("inert", !expanded);
  }, [expanded]);
  return (
    <aside
      ref={ref}
      className="app-sidebar"
      aria-label="Menu lateral"
      aria-hidden={!expanded}
    >
      <nav id="main-navigation" aria-label="Navegação principal">
        {navigationLinks.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            aria-label={label}
            title={!expanded ? label : undefined}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={21} />
            <span className="sidebar-link-label">{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <span className="rgb-line" />
        <span className="sidebar-link-label">REP RGB</span>
      </div>
    </aside>
  );
}
