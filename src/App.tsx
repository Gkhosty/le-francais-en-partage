import { createBrowserRouter, createHashRouter, RouterProvider } from 'react-router-dom';
import { Layout } from './components/Layout';
import { pathOf } from './data/booklet';
import { gridSeries } from './data/series';
import { DocumentPage } from './pages/DocumentPage';
import { NotFound } from './pages/NotFound';
import { P01Couverture } from './pages/P01Couverture';
import { P02IciOnApprend } from './pages/P02IciOnApprend';
import { P03MotService } from './pages/P03MotService';
import { P04Sommaire } from './pages/P04Sommaire';
import { P05Reperes } from './pages/P05Reperes';
import { P16Civique } from './pages/P16Civique';
import { P19Numerique } from './pages/P19Numerique';
import { P20IA } from './pages/P20IA';
import { P21ParcoursNumerique } from './pages/P21ParcoursNumerique';
import { P22Ecole } from './pages/P22Ecole';
import { P23AuTravail } from './pages/P23AuTravail';
import { P24AuTravailA1, P25AuTravailA2 } from './pages/P24P25AuTravail';
import { P26ParcoursEmploi } from './pages/P26ParcoursEmploi';
import { P27Obtenir } from './pages/P27Obtenir';
import { P28Service } from './pages/P28Service';
import { SeriesGridPage } from './pages/SeriesGridPage';
import { TestNiveau } from './pages/TestNiveau';
import { ExamenBlanc } from './pages/ExamenBlanc';
import { volunteerRoutes } from './pages/VolunteerPages';

const special: Record<number, React.ReactElement> = {
  2: <P02IciOnApprend />,
  3: <P03MotService />,
  4: <P04Sommaire />,
  5: <P05Reperes />,
  16: <P16Civique />,
  19: <P19Numerique />,
  20: <P20IA />,
  21: <P21ParcoursNumerique />,
  22: <P22Ecole />,
  23: <P23AuTravail />,
  24: <P24AuTravailA1 />,
  25: <P25AuTravailA2 />,
  26: <P26ParcoursEmploi />,
  27: <P27Obtenir />,
  28: <P28Service />,
};

// Aperçu statique sans serveur (VITE_STATIC_PREVIEW=1) : les adresses passent par le fragment « # ».
const createRouter = import.meta.env.VITE_STATIC_PREVIEW === '1' ? createHashRouter : createBrowserRouter;

const router = createRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <P01Couverture /> },
      ...gridSeries.map((s) => ({ path: pathOf(s.n), element: <SeriesGridPage series={s} /> })),
      ...Object.entries(special).map(([n, element]) => ({ path: pathOf(Number(n)), element })),
      ...volunteerRoutes,
      { path: '/documents/:id', element: <DocumentPage /> },
      { path: '/test-de-niveau', element: <TestNiveau /> },
      { path: '/examen-blanc', element: <ExamenBlanc /> },
      { path: '/examen-blanc/:level', element: <ExamenBlanc /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
