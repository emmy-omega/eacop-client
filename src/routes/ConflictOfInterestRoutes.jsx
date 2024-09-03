import { lazy } from 'react';

// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import CoiCreateActivity from '../modules/conflict-of-interest/pages/CoiCreateActivity';
//import CoiDeclarants from 'modules/conflict-of-interest/pages/CoiDeclarants';
// render - coi pages
// const CoiCreateActivity = Loadable(lazy(() => import('modules/conflict-of-interest/pages/CoiCreateActivity')));
const CoiActivities = Loadable(lazy(() => import('modules/conflict-of-interest/pages/CoiActivities')));
const CoiActivityDetails = Loadable(lazy(() => import('modules/conflict-of-interest/pages/CoiActivityDetails')));
const CoiDeclarantDetails = Loadable(lazy(() => import('modules/conflict-of-interest/pages/CoiDeclarantDetails')));
const CoiDeclarations = Loadable(lazy(() => import('modules/conflict-of-interest/pages/CoiDeclarations')));
const CoiDeclarants = Loadable(lazy(()=> import ('modules/conflict-of-interest/pages/CoiDeclarants')));

// ==============================|| CONFLICT OF INTEREST ROUTING ||============================== //

const ConflictOfInterestRoutes = {
  path: '/',
  element: <DashboardLayout />,
  children: [
    {
      path: 'conflict-of-interest',
      children: [
        {
          path: 'create-activity',
          element: <CoiCreateActivity />
        },
        {
          path: 'activities',
          element: <CoiActivities />
        },
        {
          path: 'activity-details',
          element: <CoiActivityDetails />
        },
        {
          path: 'declarants',
          element: <CoiDeclarants />
        },
        {
          path: 'declarant-details',
          path: 'activity-details/:id', // Path with dynamic id parameter
          element: <CoiActivityDetails />
        },
        {
          path: 'declarant-details/:declarationNumber',
          element: <CoiDeclarantDetails />
        },
        {
          path: 'declarations',
          element: <CoiDeclarations />
        }
      ]
    }
  ]
};

export default ConflictOfInterestRoutes;
