import { createBrowserRouter } from 'react-router';

import { HomePage } from '../pages/public/HomePage';
import { LoginPage } from '../pages/public/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { AdminLayout } from './AdminLayout';
import { ClienteLayout } from './ClienteLayout';
import { RequireRole } from '../auth/RequireRole';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { ClientiListPage } from '../pages/admin/ClientiListPage';
import { ClienteHomePage } from '../pages/cliente/ClienteHomePage';
import { EserciziListPage } from '../pages/admin/EserciziListPage';
import { SchedeListPage } from '../pages/admin/SchedeListPage';
import { SchedaFormPage } from '../features/allenamenti/SchedaFormPage';
import { CategorieAlimentoListPage } from '../pages/admin/CategorieAlimentoListPage';
import { AlimentiListPage } from '../pages/admin/AlimentiListPage';
import { PianiListPage } from '../pages/admin/PianiListPage';
import { PianoFormPage } from '../features/diete/PianoFormPage';

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/login', element: <LoginPage /> },
  {
    path: '/admin',
    element: (
      <RequireRole role="ADMIN">
        <AdminLayout />
      </RequireRole>
    ),
    children: [
      { index: true, element: <AdminDashboardPage /> },
      { path: 'clienti', element: <ClientiListPage /> },
      { path: 'esercizi', element: <EserciziListPage /> },
      { path: 'clienti/:clienteId/schede', element: <SchedeListPage /> },
      { path: 'clienti/:clienteId/schede/nuova', element: <SchedaFormPage /> },
      { path: 'clienti/:clienteId/schede/:schedaId/modifica', element: <SchedaFormPage /> },
      { path: 'categorie-alimento', element: <CategorieAlimentoListPage /> },
      { path: 'alimenti', element: <AlimentiListPage /> },
      { path: 'clienti/:clienteId/piani', element: <PianiListPage /> },
      { path: 'clienti/:clienteId/piani/nuovo', element: <PianoFormPage /> },
      { path: 'clienti/:clienteId/piani/:pianoId/modifica', element: <PianoFormPage /> },
    ],
  },
  {
    path: '/cliente',
    element: (
      <RequireRole role="CLIENTE">
        <ClienteLayout />
      </RequireRole>
    ),
    children: [{ index: true, element: <ClienteHomePage /> }],
  },
  { path: '*', element: <NotFoundPage /> },
]);