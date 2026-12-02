import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router-dom';
import type { Permission, Stage } from './lib/api';
import { SessionProvider, useSession } from './lib/session';
import { Layout } from './components/Layout';
import { Alert, Spinner } from './components/ui';
import { AccountPage } from './pages/Account';
import { ActivityPage } from './pages/Activity';
import { EnrollPage, ForcePasswordPage, LoginPage, MfaPage, SetupPage } from './pages/auth';
import { DocumentsPage, FoldersPage } from './pages/Catalog';
import { DashboardPage } from './pages/Dashboard';
import { ReportsPage } from './pages/Reports';
import { StatisticsPage } from './pages/Statistics';
import { SettingsPage } from './pages/Settings';
import { UsersPage } from './pages/Users';

const STAGE_PATHS: Record<Exclude<Stage, 'full'>, string> = {
  mfa: '/verification',
  password: '/mot-de-passe',
  enroll: '/double-authentification',
};

/** Aiguille selon l'état de session : chaque écran n'est accessible qu'à l'étape qui lui correspond. */
function Gate({ screen }: { screen: 'setup' | 'login' | Stage }) {
  const { state, refresh } = useSession();

  if (state.status === 'loading') {
    return (
      <div className="center">
        <Spinner />
      </div>
    );
  }
  if (state.status === 'error') {
    return (
      <div className="center">
        <Alert tone="error">
          {state.message}{' '}
          <button className="link" onClick={() => void refresh()}>
            Réessayer
          </button>
        </Alert>
      </div>
    );
  }

  let target: string;
  if (state.status === 'anonymous') target = state.setupNeeded ? '/installation' : '/connexion';
  else target = state.me.stage === 'full' ? '/' : STAGE_PATHS[state.me.stage];

  const current =
    screen === 'setup' ? '/installation' : screen === 'login' ? '/connexion' : screen === 'full' ? '/' : STAGE_PATHS[screen];
  if (target !== current) return <Navigate to={target} replace />;

  switch (screen) {
    case 'setup':
      return <SetupPage />;
    case 'login':
      return <LoginPage />;
    case 'mfa':
      return <MfaPage />;
    case 'password':
      return <ForcePasswordPage />;
    case 'enroll':
      return <EnrollPage />;
    case 'full':
      return <Layout />;
  }
}

function RequirePermission({ permission }: { permission: Permission }) {
  const { can } = useSession();
  return can(permission) ? <Outlet /> : <Navigate to="/" replace />;
}

const router = createBrowserRouter(
  [
    { path: '/installation', element: <Gate screen="setup" /> },
    { path: '/connexion', element: <Gate screen="login" /> },
    { path: '/verification', element: <Gate screen="mfa" /> },
    { path: '/mot-de-passe', element: <Gate screen="password" /> },
    { path: '/double-authentification', element: <Gate screen="enroll" /> },
    {
      path: '/',
      element: <Gate screen="full" />,
      children: [
        { index: true, element: <DashboardPage /> },
        { path: 'mon-compte', element: <AccountPage /> },
        { element: <RequirePermission permission="stats.read" />, children: [{ path: 'statistiques', element: <StatisticsPage /> }] },
        {
          element: <RequirePermission permission="documents.manage" />,
          children: [
            { path: 'dossiers', element: <FoldersPage /> },
            { path: 'documents', element: <DocumentsPage /> },
          ],
        },
        { element: <RequirePermission permission="activity.read" />, children: [{ path: 'historique', element: <ActivityPage /> }] },
        { element: <RequirePermission permission="users.manage" />, children: [{ path: 'utilisateurs', element: <UsersPage /> }] },
        { element: <RequirePermission permission="reports.export" />, children: [{ path: 'rapports', element: <ReportsPage /> }] },
        { element: <RequirePermission permission="settings.manage" />, children: [{ path: 'parametres', element: <SettingsPage /> }] },
        { path: '*', element: <Navigate to="/" replace /> },
      ],
    },
  ],
  { basename: '/admin' },
);

export function App() {
  return (
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  );
}
