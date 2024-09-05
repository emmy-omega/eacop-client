import { lazy } from 'react';

// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
// render - integrity risk profile pages
const IntegrityRiskIdentification = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskIdentification')));
const MyIntegrityRiskSubmissions = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/MyIntegrityRiskSubmissions')));
const TeamIntegrityRiskSubmissions = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/TeamIntegrityRiskSubmissions')));
const IntegrityRiskProfile = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskProfile')));
// ==============================|| INTEGRITY RISK PROFILE ROUTING ||============================== //

const IntegrityRiskProfileRoutes = {
  path: '/',
  element: <DashboardLayout />,
  children: [
    {
      path: 'integrity-risk-profile',
      children: [
        {
          path: 'identify-integrity-risk',
          element: <IntegrityRiskIdentification />
        },
        {
          path: 'integrity-risks',
          element: <MyIntegrityRiskSubmissions />
        },
        {
          path: 'team-integrity-risks',
          element: <TeamIntegrityRiskSubmissions />
        },
        {
          path: 'integrity-risk-profile',
          element: <IntegrityRiskProfile />
        }
      ]
    }
  ]
};

export default IntegrityRiskProfileRoutes;
