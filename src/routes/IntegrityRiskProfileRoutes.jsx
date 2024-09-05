import { lazy } from 'react';

// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import IntegrityRiskDetails from 'modules/integrity-risk-profile/pages/IntegrityRiskDetails';
// render - integrity risk profile pages
const IntegrityRiskIdentification = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskIdentification')));
const MyIntegrityRiskSubmissions = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/MyIntegrityRiskSubmissions')));
const TeamIntegrityRiskSubmissions = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/TeamIntegrityRiskSubmissions')));
const IntegrityRiskProfile = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskProfile')));
const IntegrityRiskProfileDashboard = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskProfileDashboard')));
// const IntegrityRisks = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRisks')));
// const IntegrityRiskDetails = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskDetails')));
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
        },
        {
          path: 'integrity-risks/:id',
          element: <IntegrityRiskDetails />
        },
        {
          path: 'integrity-risks-dashboard',
          element: <IntegrityRiskProfileDashboard />
        }
      ]
    }
  ]
};

export default IntegrityRiskProfileRoutes;
