// import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';

// project import
import MainRoutes from './MainRoutes';
import LoginRoutes from './LoginRoutes';
import AuctionRoutes from './AuctionRoutes';
// import ComponentsRoutes from './ComponentsRoutes';

import IntegrityRiskProfileRoutes from './IntegrityRiskProfileRoutes';
import UserMgtRoutes from './UserMgtRoutes';
import ErrorBoundary from './ErrorBoundary';
import AuctionReportRoutes from 'modules/pdu-auction-admin/routes/AuctionReportRoutes';

// import { SimpleLayoutType } from 'config';
// import SimpleLayout from 'layout/Simple';
// import Loadable from 'components/Loadable';

// render - landing page
// const PagesLanding = Loadable(lazy(() => import('pages/landing')));

// ==============================|| ROUTING RENDER ||============================== //

const router = createBrowserRouter(
  [
    {
      path: '/',
      errorElement: <ErrorBoundary />,
      children: [UserMgtRoutes, LoginRoutes, MainRoutes, IntegrityRiskProfileRoutes, AuctionReportRoutes, AuctionRoutes]
    }
  ],
  { basename: import.meta.env.VITE_APP_BASE_NAME }
);

export default router;
