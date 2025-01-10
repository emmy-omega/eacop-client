import { lazy } from 'react';
// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import RolesDetails from 'modules/usermgt/RolesDetails';
import RegisterRole from 'modules/usermgt/RegisterRole';
import UserManagementForm from '../modules/usermgt/forms/UserManagementForm';
import ProtectedRoute from 'modules/auction/components/ProtectedRoute';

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
          element: (
            <ProtectedRoute
              element={<AssignRoleTable />}
              requiredPermissions={["user-management", "administrator"]}
            />
          ),
        },

        {
          path: 'users_list',
          element: (
            <ProtectedRoute
              element={<AuctionUsersTable />}
              requiredPermissions={["user-management", "administrator"]}
            />
          ),
        },
        {
          path: 'roles',
          element: (
            <ProtectedRoute
              element={<ManageUsersTable />}
              requiredPermissions={["user-management", "administrator"]}
            />
          ),
        },
        {
          path: 'roles/register_role',
          element: (
            <ProtectedRoute
              element={<RegisterRole />}
              requiredPermissions={["user-management", "administrator"]}
            />
          ),
        },
        {
          path: 'roles/:id',
          element: (
            <ProtectedRoute
              element={<RolesDetails />}
              requiredPermissions={["user-management", "administrator"]}
            />
          ),
        },
        {
          path: 'manage-user',
          element: (
            <ProtectedRoute
              element={<UserManagementForm />}
              requiredPermissions={["user-management", "administrator"]}
            />
          ),
        },

      ]
    }
  ]
};

export default UserMgtRoutes;
