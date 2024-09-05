import { lazy } from 'react';

// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import IntegrityRiskDetails from 'modules/integrity-risk-profile/pages/IntegrityRiskDetails';
// render - integrity risk profile pages
const IntegrityRiskIdentification = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskIdentification')));
const IntegrityRisks = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRisks')));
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
          element: <IntegrityRisks />
        },
        {
          path: 'integrity-risks/:id',
          element: <IntegrityRiskDetails />
        }
      ]
    }
  ]
};

export default IntegrityRiskProfileRoutes;
