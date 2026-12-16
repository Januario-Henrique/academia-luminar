import { NavLink, Navigate, Outlet, useNavigate } from "react-router-dom";
import { useApp } from "./store";
import { useT } from "./i18n";
import { WHATSAPP, WHATSAPP_LABEL, TIKTOK } from "./data";
import Logo from "./components/Logo";

const menus = {
  parent: [["/app", "m.dashboard"], ["/app/children", "m.children"], ["/app/enroll", "m.enroll"], ["/app/payments", "m.payments"]],
  tutor: [["/app", "m.dashboard"], ["/app/calendar", "m.calendar"], ["/app/students", "m.students"], ["/app/sessions", "m.sessions"]],
  admin: [["/app", "m.dashboard"], ["/app/requests", "m.requests"], ["/app/tutors", "m.tutors"], ["/app/payments", "m.payments"]],
};

function LangSwitch() {
  const { lang, setLang } = useT();
  return (
    <div className="lang" role="group" aria-label="Language">
      {["pt", "en"].map((l) => (
        <button key={l} className={lang === l ? "on" : ""} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
      ))}
    </div>
  );
}

export function WhatsApp({ big }) {
  const { t } = useT();
  return (
    <a className={"wa" + (big ? " big" : "")} href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">
      <small>{t("wa")}</small><strong>{WHATSAPP_LABEL}</strong>
    </a>
  );
}

export function TikTok({ big, compact }) {
  const { t } = useT();
  return (
    <a className={"tt" + (big ? " big" : "") + (compact ? " sm" : "")} href={TIKTOK} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.7a8.18 8.18 0 0 0 4.78 1.53V6.78a4.85 4.85 0 0 1-1.01-.09z" />
      </svg>
      <span>
        <small>{t("tiktok")}</small>
        <strong>@academia.luminar</strong>
      </span>
    </a>
  );
}

export function PublicLayout() {
  const { t } = useT();
  const { user } = useApp();
  return (
    <>
      <header className="top">
        <NavLink to="/"><Logo /></NavLink>
        <nav>
          <NavLink to="/" end>{t("nav.home")}</NavLink>
          {user ? <NavLink to="/app">{t("m.dashboard")}</NavLink> : <>
            <NavLink to="/login">{t("nav.login")}</NavLink>
            <NavLink to="/register" className="pill">{t("nav.register")}</NavLink>
          </>}
          <LangSwitch />
        </nav>
      </header>
      <Outlet />
      <footer className="foot"><Logo light /><p>{t("brand.tag")} · © 2026 Academia Luminar · {WHATSAPP_LABEL}</p></footer>
    </>
  );
}

export function AppLayout() {
  const { user, loading, apiError, logout } = useApp();
  const { t } = useT();
  const navigate = useNavigate();
  if (loading && !user) return <main className="content"><p className="muted">...</p></main>;
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div className="shell">
      <aside className="side">
        <Logo light />
        <nav>
          {menus[user.role].map(([to, key]) => <NavLink key={to} to={to} end={to === "/app"}>{t(key)}</NavLink>)}
        </nav>
        <div className="side-foot">
          <small>{user.name}</small>
          <LangSwitch />
          <button className="link" onClick={() => { logout(); navigate("/"); }}>{t("logout")}</button>
        </div>
      </aside>
      <main className="content">
        {apiError && <p className="err">{t("err.api")}</p>}
        <Outlet />
      </main>
    </div>
  );
}

export function Only({ roles, children }) {
  const { user } = useApp();
  return roles.includes(user?.role) ? children : <Navigate to="/app" replace />;
}

export function GuestOnly({ children }) {
  const { user, loading } = useApp();
  if (loading) return null;
  return user ? <Navigate to="/app" replace /> : children;
}
