import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import type { Permission } from '../lib/api';
import { ROLE_LABELS } from '../lib/format';
import { useSession } from '../lib/session';
import { Icon, type IconName } from './Icon';

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  permission?: Permission;
}

const NAV: NavItem[] = [
  { to: '/', label: 'Tableau de bord', icon: 'dashboard' },
  { to: '/statistiques', label: 'Statistiques', icon: 'chart', permission: 'stats.read' },
  { to: '/dossiers', label: 'Dossiers', icon: 'folder', permission: 'documents.manage' },
  { to: '/documents', label: 'PDF', icon: 'file', permission: 'documents.manage' },
  { to: '/historique', label: 'Historique', icon: 'history', permission: 'activity.read' },
  { to: '/utilisateurs', label: 'Utilisateurs et accès', icon: 'users', permission: 'users.manage' },
  { to: '/rapports', label: 'Rapports et exports', icon: 'download', permission: 'reports.export' },
  { to: '/parametres', label: 'Paramètres', icon: 'settings', permission: 'settings.manage' },
];

export function Layout() {
  const { state, can, logout } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  if (state.status !== 'authenticated') return null;
  const { user } = state.me;

  return (
    <div className={`shell ${menuOpen ? 'shell--menu-open' : ''}`}>
      <header className="topbar">
        <button
          type="button"
          className="topbar__menu"
          aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={menuOpen}
          aria-controls="admin-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
        <span className="topbar__brand">Administration</span>
      </header>

      <aside className="sidebar" id="admin-nav">
        <div className="sidebar__brand">
          <span className="sidebar__logo" aria-hidden="true">
            FP
          </span>
          <div>
            <strong>Le français en partage</strong>
            <span>Administration</span>
          </div>
        </div>

        <nav className="sidebar__nav" aria-label="Administration">
          {NAV.filter((item) => !item.permission || can(item.permission)).map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className="nav-link">
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <NavLink to="/mon-compte" className="sidebar__account">
            <span className="avatar" aria-hidden="true">
              {user.displayName.slice(0, 1).toUpperCase()}
            </span>
            <span>
              <strong>{user.displayName}</strong>
              <span>{ROLE_LABELS[user.role]}</span>
            </span>
          </NavLink>
          <a className="nav-link" href="/" target="_blank" rel="noopener noreferrer">
            <Icon name="external" />
            Voir le site public
          </a>
          <button type="button" className="nav-link nav-link--button" onClick={() => void logout()}>
            <Icon name="logout" />
            Déconnexion
          </button>
        </div>
      </aside>

      {menuOpen && <div className="backdrop" aria-hidden="true" onClick={() => setMenuOpen(false)} />}

      <main className="main" id="contenu">
        <Outlet />
      </main>
    </div>
  );
}
