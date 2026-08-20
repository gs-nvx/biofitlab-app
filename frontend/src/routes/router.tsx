import { createBrowserRouter, Navigate } from 'react-router';

import { HomePage } from '../pages/public/HomePage';
import { LoginPage } from '../pages/public/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { AdminLayout } from './AdminLayout';
import { ClienteLayout } from './ClienteLayout';
import { AllenamentiLayout } from './AllenamentiLayout';
import { DieteLayout } from './DieteLayout';
import { GestionaleLayout } from './GestionaleLayout';
import { AgendaLayout } from './AgendaLayout';
import { RequireRole } from '../auth/RequireRole';

import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { ClientiListPage } from '../pages/admin/ClientiListPage';
import { ClienteDetailPage } from '../pages/admin/ClienteDetailPage';
import { SchedeListPage } from '../pages/admin/SchedeListPage';
import { SchedeTemplateListPage } from '../pages/admin/SchedeTemplateListPage';
import { EserciziListPage } from '../pages/admin/EserciziListPage';
import { PianiListPage } from '../pages/admin/PianiListPage';
import { PianiTemplateListPage } from '../pages/admin/PianiTemplateListPage';
import { AlimentiListPage } from '../pages/admin/AlimentiListPage';
import { CategorieAlimentoListPage } from '../pages/admin/CategorieAlimentoListPage';
import { AcquistiListPage } from '../pages/admin/AcquistiListPage';
import { PacchettiListPage } from '../pages/admin/PacchettiListPage';
import { DocumentiListPage } from '../pages/admin/DocumentiListPage';
import { DocumentoDetailPage } from '../pages/admin/DocumentoDetailPage';
import { AgendaListPage } from '../pages/admin/AgendaListPage';
import { DisponibilitaPage } from '../pages/admin/DisponibilitaPage';

import { SchedaFormPage } from '../features/allenamenti/SchedaFormPage';
import { PianoFormPage } from '../features/diete/PianoFormPage';
import { DocumentoFormPage } from '../features/gestionale/DocumentoFormPage';

import { ClienteHomePage } from '../pages/cliente/ClienteHomePage';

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
      { path: 'clienti/:clienteId', element: <ClienteDetailPage /> },
      { path: 'clienti/:clienteId/schede', element: <SchedeListPage /> },
      { path: 'clienti/:clienteId/schede/nuova', element: <SchedaFormPage /> },
      { path: 'clienti/:clienteId/schede/:schedaId/modifica', element: <SchedaFormPage /> },
      { path: 'clienti/:clienteId/piani', element: <PianiListPage /> },
      { path: 'clienti/:clienteId/piani/nuovo', element: <PianoFormPage /> },
      { path: 'clienti/:clienteId/piani/:pianoId/modifica', element: <PianoFormPage /> },
      { path: 'clienti/:clienteId/acquisti', element: <AcquistiListPage /> },

      {
        path: 'allenamenti',
        element: <AllenamentiLayout />,
        children: [
          { index: true, element: <Navigate to="esercizi" replace /> },
          { path: 'esercizi', element: <EserciziListPage /> },
          { path: 'template', element: <SchedeTemplateListPage /> },
        ],
      },
      { path: 'allenamenti/template/nuova', element: <SchedaFormPage /> },
      { path: 'allenamenti/template/:schedaId/modifica', element: <SchedaFormPage /> },

      {
        path: 'diete',
        element: <DieteLayout />,
        children: [
          { index: true, element: <Navigate to="alimenti" replace /> },
          { path: 'alimenti', element: <AlimentiListPage /> },
          { path: 'categorie', element: <CategorieAlimentoListPage /> },
          { path: 'template', element: <PianiTemplateListPage /> },
        ],
      },
      { path: 'diete/template/nuovo', element: <PianoFormPage /> },
      { path: 'diete/template/:pianoId/modifica', element: <PianoFormPage /> },

      {
        path: 'gestionale',
        element: <GestionaleLayout />,
        children: [
          { index: true, element: <Navigate to="pacchetti" replace /> },
          { path: 'pacchetti', element: <PacchettiListPage /> },
          { path: 'fatture', element: <DocumentiListPage /> },
        ],
      },
      { path: 'gestionale/fatture/nuova', element: <DocumentoFormPage /> },
      { path: 'gestionale/fatture/:documentoId', element: <DocumentoDetailPage /> },

      {
        path: 'agenda',
        element: <AgendaLayout />,
        children: [
          { index: true, element: <Navigate to="appuntamenti" replace /> },
          { path: 'appuntamenti', element: <AgendaListPage /> },
          { path: 'disponibilita', element: <DisponibilitaPage /> },
        ],
      },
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