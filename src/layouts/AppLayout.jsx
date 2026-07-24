import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { menus, roleLabels } from '../constants/menu.js';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menu = menus[user?.role] || [];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'mobile-open' : ''}`}>
        <div className="sidebar-top">
          <div className="logo-mark">UBS</div>
          <div className="sidebar-title">
            <strong>SGA UBS</strong>
            <span>Gestão de Agendamentos</span>
          </div>
        </div>
        <nav className="nav-section">
          <small>Menu</small>
          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === `/${user.role}`}
              className="nav-link"
              onClick={() => setOpen(false)}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-actions">
            <button className="btn btn-secondary mobile-menu-btn" onClick={() => setOpen(true)} type="button">☰</button>
            <div className="topbar-user">
              <strong>{user?.name}</strong>
              <span>{roleLabels[user?.role]}</span>
            </div>
          </div>
          <button className="btn btn-secondary" onClick={logout} type="button">Sair</button>
        </header>
        <section className="content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
