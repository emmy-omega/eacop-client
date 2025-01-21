import { lazy } from 'react';
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
const DashboardAnalytics = Loadable(lazy(() => import('pages/dashboard/analytics')));

const MainRoutes = {
  path: '/',
  children: [
    {
      path: '/',
      element: <DashboardLayout />,
      children: [
        {
          path: 'dashboard',
          element: <DashboardAnalytics />
        }
      ]
    }
  ]
};

export default MainRoutes;
