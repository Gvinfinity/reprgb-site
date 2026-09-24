import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  Link,
} from "react-router-dom";
import AdminPage from "./pages/AdminPage";
import DataImportPage from "./pages/DataImportPage";
import AuthPage from "./pages/AuthPage";
import HomePage from "./pages/HomePage";
import CameraPage from "./pages/CameraPage";
import QuotesPage from "./pages/QuotesPage";
import CinePage from "./pages/CinePage";
import TasksPage from "./pages/TasksPage";
import PeoplePage from "./pages/PeoplePage";
import NavigationBar, { Brand } from "./components/NavigationBar";
import { HouseProvider, useHouse } from "./state/HouseContext";
import { Menu } from "lucide-react";
import "./styles/App.css";
import "./styles/Layout.css";
import "./styles/QuoteTicker.css";
import "./styles/TaskBoard.css";

export function AppLayout() {
  const { warning, user, logout, loading, refresh } = useHouse();
  const location = useLocation();
  const [expanded, setExpanded] = useState(() =>
    typeof window.matchMedia === "function"
      ? window.matchMedia("(min-width: 900px)").matches
      : true,
  );
  useEffect(() => {
    window.scrollTo({ top: 0 });
    const titles: Record<string, string> = {
      "/": "Início",
      "/admin": "Administração",
      "/admin/import": "Importar dados",
      "/cameras": "Câmeras",
      "/quotes": "Quotes",
      "/cinergb": "CineRGB",
      "/tasks": "Tarefas",
      "/people": "Pessoas",
      "/login": "Entrar",
      "/register": "Criar conta",
    };
    document.title = `${titles[location.pathname] || "Início"} · REP RGB`;
  }, [location.pathname]);
  return (
    <div
      className={`app-shell ${expanded ? "sidebar-expanded" : "sidebar-collapsed"}`}
    >
      <a className="skip-link" href="#main">
        Pular para o conteúdo
      </a>
      <header className="topbar app-header">
        <div className="header-brand-group">
          <button
            className="icon-button header-menu-toggle"
            aria-label={expanded ? "Recolher menu" : "Expandir menu"}
            aria-expanded={expanded}
            aria-controls="main-navigation"
            onClick={() => setExpanded((value) => !value)}
          >
            <Menu size={23} />
          </button>
          <Link className="header-brand" to="/" aria-label="REP RGB — Início">
            <Brand />
          </Link>
        </div>
        <div className="header-account">
          {user?.role === "admin" && (
            <Link className="button small" to="/admin">
              Admin
            </Link>
          )}
          {user ? (
            <>
              <span className="session-label">{user.name}</span>
              <button className="button small" onClick={logout}>
                Sair
              </button>
            </>
          ) : (
            <>
              <Link className="button small" to="/login">
                Entrar
              </Link>
              <Link className="button small register-link" to="/register">
                Criar conta
              </Link>
            </>
          )}
        </div>
      </header>
      <div
        className="sidebar-slot"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setExpanded(false);
            document
              .querySelector<HTMLButtonElement>(".header-menu-toggle")
              ?.focus();
          }
        }}
      >
        <NavigationBar expanded={expanded} />
      </div>
      <div className="workspace">
        <main id="main" className="main-content" tabIndex={-1}>
          {warning && (
            <div className="storage-warning" role="alert">
              {warning}{" "}
              <button className="button small" onClick={() => void refresh()}>
                Tentar novamente
              </button>
            </div>
          )}
          {loading && <p role="status">Carregando dados…</p>}
          <Routes>
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/import" element={<DataImportPage />} />
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<AuthPage key="login" />} />
            <Route
              path="/register"
              element={<AuthPage key="register" register />}
            />
            <Route path="/cameras" element={<CameraPage />} />
            <Route path="/quotes" element={<QuotesPage />} />
            <Route path="/cinergb" element={<CinePage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route
              path="/people"
              element={
                user?.role === "admin" ? (
                  <PeoplePage />
                ) : (
                  <p>Acesso exclusivo de administradores.</p>
                )
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="site-footer">
          <span className="footer-meta">
            <Link to="/admin/import">Exportar dados anteriores</Link> ·
            REPÚBLICA RGB <span>© {new Date().getFullYear()}</span>
          </span>
        </footer>
      </div>
    </div>
  );
}
export default function App() {
  return (
    <HouseProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </HouseProvider>
  );
}
