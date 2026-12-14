import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { assetUrl } from '../data/catalog';
import { bookletPages } from '../data/booklet';
import { trackPageView } from '../lib/track';

const MENU_LINKS = [
  { to: '/sommaire', label: 'Sommaire' },
  { to: '/reperes', label: 'Trouver son niveau' },
  { to: '/obtenir-les-cahiers', label: 'Obtenir les cahiers' },
  { to: '/examen-blanc', label: 'Examens blancs' },
  { to: '/autour-de-la-table', label: 'Bénévoles' },
];

function TopBar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const header = useRef<HTMLElement>(null);
  const burger = useRef<HTMLButtonElement>(null);

  // Le menu se referme quand on change de page.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        burger.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <header className="topbar" ref={header}>
      <div className="topbar__inner wrap">
        <Link to="/" className="topbar__brand" aria-label="Le français en partage, accueil">
          <img src={assetUrl('img/logo-emmaus-solidarite.webp')} alt="" width={1827} height={861} />
          <span>Le français en partage</span>
        </Link>
        <nav className="topbar__menu" aria-label="Navigation principale">
          <button
            ref={burger}
            type="button"
            className="topbar__burger"
            aria-expanded={open}
            aria-controls="menu-principal"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="topbar__burger-icon" aria-hidden="true" />
            <span className="visually-hidden">{open ? 'Fermer le menu' : 'Ouvrir le menu'}</span>
            <span className="topbar__burger-label" aria-hidden="true">
              Menu
            </span>
          </button>
          <ul id="menu-principal" className={open ? 'topbar__nav topbar__nav--open' : 'topbar__nav'}>
            {MENU_LINKS.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} onClick={() => setOpen(false)}>
                  {l.label}
                </NavLink>
              </li>
            ))}
            {/* Sur tablette et mobile (moins de 1100 px), « Faire le test » est aussi dans le menu (le bouton de l'en-tête est masqué). */}
            <li className="topbar__nav-test">
              <NavLink to="/test-de-niveau" onClick={() => setOpen(false)}>
                Faire le test de niveau
              </NavLink>
            </li>
          </ul>
          <NavLink to="/test-de-niveau" className="topbar__test">
            Faire le test
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

function PageNav() {
  const { pathname } = useLocation();
  const index = bookletPages.findIndex((p) => p.path === pathname);
  if (index === -1) return null;
  const prev = bookletPages[index - 1];
  const next = bookletPages[index + 1];
  return (
    <nav className="page-nav wrap" aria-label="Pages du livret">
      {prev ? (
        <Link to={prev.path} className="page-nav__link page-nav__link--prev" rel="prev">
          <span>Page {prev.n}</span>
          {prev.label}
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link to={next.path} className="page-nav__link page-nav__link--next" rel="next">
          <span>Page {next.n}</span>
          {next.label}
        </Link>
      )}
    </nav>
  );
}

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    trackPageView(pathname);
  }, [pathname]);

  return (
    <>
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>
      <TopBar />
      <main id="contenu">
        <Outlet />
      </main>
      <PageNav />
      <footer className="site-credit wrap">
        <p>Site réalisé par Gulbaddin KHOSTY et Hacene HAIFI</p>
      </footer>
    </>
  );
}
