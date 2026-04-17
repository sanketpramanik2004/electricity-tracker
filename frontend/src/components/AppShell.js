import React from "react";
import { Link, NavLink } from "react-router-dom";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: "grid" },
  { to: "/simulate", label: "Simulator", icon: "pulse" },
  { to: "/devices", label: "Setup", icon: "tools" }
];

function AppShell({ title, subtitle, actions, children }) {
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Link className="brand-block" to="/dashboard">
          <div className="brand-mark">E</div>
          <div>
            <strong>Electricity Tracker</strong>
            <span>Monitoring Console</span>
          </div>
        </Link>

        <nav className="sidebar-nav" aria-label="Primary">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
            >
              <NavIcon type={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

      </aside>

      <div className="app-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">Facility Energy</p>
            <h1>{title}</h1>
            {subtitle ? <p className="page-subtitle">{subtitle}</p> : null}
          </div>

          {actions ? <div className="topbar-actions">{actions}</div> : null}
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}

function NavIcon({ type }) {
  if (type === "pulse") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M3 13h4l2.4-4.8L13 18l2.5-6H21v2h-4.2L12.8 23 9.2 12 8.2 15H3v-2Z" />
      </svg>
    );
  }

  if (type === "tools") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M14.7 6.3a4.5 4.5 0 0 0-5.9 5.9L3 18v3h3l5.8-5.8a4.5 4.5 0 0 0 5.9-5.9l-2.6 2.6-2-2 2.7-2.6Z" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4 4h7v7H4V4Zm9 0h7v11h-7V4ZM4 13h7v7H4v-7Zm9 4h7v3h-7v-3Z" />
    </svg>
  );
}

export default AppShell;
