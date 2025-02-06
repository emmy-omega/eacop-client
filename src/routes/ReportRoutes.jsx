import { lazy } from 'react';
// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';

// import UsersList from 'modules/usermgt/UsersList';
// import RegisterUser from 'modules/usermgt/RegisterUser';

const RegisterUser = Loadable(lazy(() => import('modules/usermgt/RegisterUser')));
const UsersList = Loadable(lazy(() => import('modules/usermgt/tables/UsersList')));
const ReportsDashboard = Loadable(lazy(() => import('modules/reportsMgt/pages/ReportsDashboard')));

// const IntegrityRisks = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRisks')));
// const IntegrityRiskDetails = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskDetails')));
// ==============================|| INTEGRITY RISK PROFILE ROUTING ||============================== //

const ReportRoutes = {
  element: <DashboardLayout />,
  children: [
    {
      path: 'reports',
      children: [
        {
          path: 'auction_report',
          element: <RegisterUser />,
          requiredPermissions: ["reports-viewer"]
        },
        ,

        {
          path: 'disposal_report',
          element: <UsersList />,
          requiredPermissions: ["reports-viewer"]
        },
        {
          path: 'all_reports',
          element: <ReportsDashboard />,
          requiredPermissions: ["reports-viewer"]
        }
      ]
    }
  ]
};

export default ReportRoutes;
