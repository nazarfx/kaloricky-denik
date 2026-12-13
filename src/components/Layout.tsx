import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const LINKS = [
  { to: '/', label: 'Přehled', end: true },
  { to: '/diary', label: 'Deník', end: false },
  { to: '/add-entry', label: 'Přidat záznam', end: false },
  { to: '/analytics', label: 'Statistiky', end: false },
  { to: '/profile', label: 'Profil', end: false },
];

export default function Layout() {
  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Přeskočit na obsah
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Kalorický deník</span>
          <nav aria-label="Hlavní navigace">
            <ul className="nav">
              {LINKS.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} end={l.end}>
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="main" className="container">
        <Suspense fallback={<p role="status">Načítání…</p>}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
