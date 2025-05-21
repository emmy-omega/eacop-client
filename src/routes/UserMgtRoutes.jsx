import React from 'react';
import { lazy } from 'react';

// Project imports
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import ProtectedRoute from './ProtectedRoute';

// Lazy-loaded pages
const UserDashboard = Loadable(lazy(() => import('modules/usermgt/pages/UserDashboard')));
const URAUsers = Loadable(lazy(() => import('modules/usermgt/pages/UraUsersDashboard')));
const EACOPUsers = Loadable(lazy(() => import('modules/usermgt/pages/EacopUsersDashboard')));
const Unauthorized = Loadable(lazy(() => import('routes/Unauthorized')));

const UserMgtRoutes = {
  path: '/',                     // same root as VerificationRoutes
  element: <DashboardLayout />,  // wraps all these pages
  children: [
    {
      path: 'usermgt',
      children: [
        {
          path: 'user_dashboard',
          element: (
            <ProtectedRoute
              element={<UserDashboard />}
            // requiredPermissions={['ADMIN']}
            />
          )
        },
        {
          path: 'ura_list',
          element: (
            <ProtectedRoute
              element={<URAUsers />}
            // requiredPermissions={['ADMIN']}
            />
          )
        },
        {
          path: 'eacop_list',
          element: (
            <ProtectedRoute
              element={<EACOPUsers />}
            // requiredPermissions={['ADMIN']}
            />
          )
        },
        {
          path: 'unauthorized',
          element: <Unauthorized />
        }
      ]
    }
  ]
};

export default UserMgtRoutes;
