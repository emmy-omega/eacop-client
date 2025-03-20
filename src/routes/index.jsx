import React from 'react';
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import MainRoutes from './MainRoutes';
import AuctionRoutes from './AuctionRoutes';
import AuctionReportRoutes from 'modules/pdu-auction-admin/routes/AuctionReportRoutes';
import UserMgtRoutes from './UserMgtRoutes';
import VerificationRoutes from './VerificationRoutes'
import CertificateApplicationRoutes from './CertificateApplicationRoutes';
import ErrorBoundary from './ErrorBoundary';

// This component checks if the user is authorized.
// Replace `isAuthorized` with your actual authentication logic.
const RequireAuth = ({ isAuthorized }) => {
  return isAuthorized ? <Outlet /> : <Navigate to="/dashboard" replace />;
};

const router = createBrowserRouter(
  [
    {
      path: '/',
      errorElement: <ErrorBoundary />,
      children: [
        // Redirect to "/dashboard" when visiting the root path
        {
          index: true,
          element: <Navigate to="/dashboard" replace />
        },
        // Protected routes: Only render these if authorized
        {
          element: <RequireAuth isAuthorized={/* your auth logic here */ true} />,
          children: [
            UserMgtRoutes,
            MainRoutes,
            CertificateApplicationRoutes,
            VerificationRoutes,
            AuctionReportRoutes,
            AuctionRoutes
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
