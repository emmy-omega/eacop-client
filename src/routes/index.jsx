import React from 'react';
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import MainRoutes from './MainRoutes';
import AuctionRoutes from './AuctionRoutes';
import AuctionReportRoutes from 'modules/pdu-auction-admin/routes/AuctionReportRoutes';
import UserMgtRoutes from './UserMgtRoutes';
import VerificationRoutes from './VerificationRoutes'
import CertificateApplicationRoutes from './CertificateApplicationRoutes';
import ErrorBoundary from './ErrorBoundary';


const RequireAuth = ({ isAuthorized }) => {
  return isAuthorized ? <Outlet /> : <Navigate to="/dashboard" replace />;
};

const router = createBrowserRouter(
  [
    {
      path: '/',
      errorElement: <ErrorBoundary />,
      children: [

        {
          index: true,
          element: <Navigate to="/dashboard" replace />
        },

        {
          element: <RequireAuth isAuthorized={true} />,
          children: [

            MainRoutes,
            CertificateApplicationRoutes,
            VerificationRoutes,

          ]
        },
        // Catch-all route: if path not found, redirect to /dashboard
        {
          path: '*',
          element: <Navigate to="/dashboard" replace />
        }
      ]
    }
  ],
  { basename: import.meta.env.VITE_APP_BASE_NAME }
);

export default router;
