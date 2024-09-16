import { lazy } from 'react';
// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import RolesList from 'modules/usermgt/RolesList';
import UserDetails from 'modules/usermgt/UserDetails';
import RolesDetails from 'modules/usermgt/RolesDetails';
import RegisterRole from 'modules/usermgt/RegisterRole';
// import UsersList from 'modules/usermgt/UsersList';
// import RegisterUser from 'modules/usermgt/RegisterUser';

const RegisterUser = Loadable(lazy(() => import('modules/usermgt/RegisterUser')));
const UsersList = Loadable(lazy(() => import('modules/usermgt/UsersList')));

// const IntegrityRisks = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRisks')));
// const IntegrityRiskDetails = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskDetails')));
// ==============================|| INTEGRITY RISK PROFILE ROUTING ||============================== //

const UserMgtRoutes = {
  element: <DashboardLayout />,
  children: [
    {
      path: 'usermgt',
      children: [
        {
          path: 'register_user',
          element: <RegisterUser />
        },
        {
          path: 'users_list',
          element: <UsersList />
        },
        {
          path: 'roles',
          element: <RolesList />
        },
        {
          path: 'user_list/:userName',
          element: <UserDetails />
        },
        {
          path: 'roles/register_role',
          element: <RegisterRole />
        },
        {
          path: 'roles/:id',
          element: <RolesDetails />
        }
      ]
    }
  ]
};

export default UserMgtRoutes;
