// src/routes.js
import React from 'react';
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';

import EacopLogin from 'components/EacopLogin';
import MainRoutes from './MainRoutes';
import VerificationRoutes from './VerificationRoutes';
import CertificateApplicationRoutes from './CertificateApplicationRoutes';
import ErrorBoundary from './ErrorBoundary';

import useAuth from 'hooks/useAuth';

function AuthGuard() {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? <Outlet /> : <Navigate to="/login" replace />;
}

const router = createBrowserRouter(
  [
    {
      path: '/',
      errorElement: <ErrorBoundary />,
      children: [
        // 1) Public login page
        { path: 'login', element: <EacopLogin /> },

        // 2) Default → login
        { index: true, element: <Navigate to="/login" replace /> },

        // 3) Protected area
        {
          element: <AuthGuard />,
          children: [MainRoutes, CertificateApplicationRoutes, VerificationRoutes]
        },

        // 4) Any other → dashboard (if already authed)
        { path: '*', element: <Navigate to="/dashboard" replace /> }
      ]
    }
  ],
  { basename: import.meta.env.VITE_APP_BASE_NAME }
);

export default router;
