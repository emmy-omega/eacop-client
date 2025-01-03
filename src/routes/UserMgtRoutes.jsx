import { lazy } from 'react';
// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import RolesDetails from 'modules/usermgt/RolesDetails';
import RegisterRole from 'modules/usermgt/RegisterRole';
import UserManagementForm from '../modules/usermgt/forms/UserManagementForm';

const AssignRoleTable = Loadable(lazy(() => import('modules/usermgt/tables/AssignRole')));
const AuctionUsersTable = Loadable(lazy(() => import('modules/usermgt/tables/AuctionUsersTable')));
const ManageUsersTable = Loadable(lazy(() => import('modules/usermgt/tables/ManageUsersTable')));

const UserMgtRoutes = {
  element: <DashboardLayout />,
  children: [
    {
      path: 'usermgt',
      children: [
        {
          path: 'assign-role',
          element: <AssignRoleTable />
        },
        {
          path: 'users_list',
          element: <AuctionUsersTable />
        },
        {
          path: 'roles',
          element: <ManageUsersTable />
        },
        {
          path: 'roles/register_role',
          element: <RegisterRole />
        },
        {
          path: 'roles/:id',
          element: <RolesDetails />
        },
        {
          path: 'manage-user',
          element: <UserManagementForm />
        },
      ]
    }
  ]
};

export default UserMgtRoutes;
