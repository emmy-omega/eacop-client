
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
      
        { path: 'login', element: <EacopLogin /> },

       
        { index: true, element: <Navigate to="/login" replace /> },

      
        {
          element: <AuthGuard />,
          children: [MainRoutes, CertificateApplicationRoutes, VerificationRoutes]
        },

       
        { path: '*', element: <Navigate to="/dashboard" replace /> }
      ]
    }
  ],
  { basename: import.meta.env.VITE_APP_BASE_NAME }
);

export default router;
