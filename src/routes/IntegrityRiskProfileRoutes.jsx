import { lazy } from 'react';

// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import IntegrityRiskDetailsPage from 'modules/integrity-risk-profile/pages/IntegrityRiskDetailsPage';
// render - integrity risk profile pages
const IntegrityRiskIdentification = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskIdentification')));
const IntegrityRisks = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRisks')));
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
          element: <IntegrityRisks />
        },
        {
          path: 'integrity-risks/{id}',
          element: <IntegrityRiskDetailsPage />
        }
      ]
    }
  ]
};

export default IntegrityRiskProfileRoutes;
