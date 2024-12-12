// import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';

// project import
import MainRoutes from './MainRoutes';
import AuctionRoutes from './AuctionRoutes';
// import ComponentsRoutes from './ComponentsRoutes';
import AuctionReportRoutes from 'modules/pdu-auction-admin/routes/AuctionReportRoutes';

import IntegrityRiskProfileRoutes from './IntegrityRiskProfileRoutes';
import UserMgtRoutes from './UserMgtRoutes';
import ErrorBoundary from './ErrorBoundary';
import AuctionReportRoutes from 'modules/pdu-auction-admin/routes/AuctionReportRoutes';

// ==============================|| ROUTING RENDER ||============================== //

const router = createBrowserRouter(
  [
    {
      path: '/',
      errorElement: <ErrorBoundary />,
      children: [UserMgtRoutes, MainRoutes, IntegrityRiskProfileRoutes, AuctionReportRoutes, AuctionRoutes]
    }
  ],
  { basename: import.meta.env.VITE_APP_BASE_NAME }
);

export default router;
