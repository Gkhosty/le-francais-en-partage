import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { assetUrl } from '../data/catalog';
import { bookletPages } from '../data/booklet';
import { trackPageView } from '../lib/track';

function TopBar() {
  return (
    <header className="topbar">
      <div className="topbar__inner wrap">
        <Link to="/" className="topbar__brand" aria-label="Le français en partage, accueil">
          <img src={assetUrl('img/logo-emmaus-solidarite.webp')} alt="" width={1827} height={861} />
          <span>Le français en partage</span>
        </Link>
        <nav aria-label="Navigation principale">
          <ul className="topbar__nav">
            <li>
              <NavLink to="/sommaire">Sommaire</NavLink>
            </li>
            <li>
              <NavLink to="/reperes">Trouver son niveau</NavLink>
            </li>
            <li>
              <NavLink to="/obtenir-les-cahiers">Obtenir les cahiers</NavLink>
            </li>
            <li>
              <NavLink to="/examen-blanc">Examens blancs</NavLink>
            </li>
            <li>
              <NavLink to="/test-de-niveau" className="topbar__test">
                Faire le test
              </NavLink>
            </li>
          </ul>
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
