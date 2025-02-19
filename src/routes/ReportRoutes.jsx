import { lazy } from 'react';

import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';



const RegisterUser = Loadable(lazy(() => import('modules/usermgt/RegisterUser')));
const UsersList = Loadable(lazy(() => import('modules/usermgt/tables/UsersList')));
const ReportsDashboard = Loadable(lazy(() => import('modules/reportsMgt/pages/ReportsDashboard')));
const AssetsDashboardView = Loadable(lazy(() => import('modules/reportsMgt/pages/AssetsDashboardView')));



const ReportRoutes = {
  element: <DashboardLayout />,
  children: [
    {
      path: 'reports',
      children: [
        {
          path: 'auction_report',
          element: <RegisterUser />,
          requiredPermissions: ['asset_reviewer']
        },

        {
          path: 'disposal_report',
          element: <UsersList />,
          requiredPermissions: ['asset_reviewer']
        },
        {
          path: 'all_reports',
          element: <ReportsDashboard />,
          requiredPermissions: ['asset_reviewer']

        },
        {
          path: 'assets_reports',
          element: <AssetsDashboardView />,
          requiredPermissions: ['asset_reviewer']
        }
      ]
    }
  ]
};

export default ReportRoutes;
