import { lazy } from 'react';
// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import UserManagementForm from '../modules/usermgt/forms/UserManagementForm';
import ProtectedRoute from 'modules/auction/components/ProtectedRoute';

const AuctionUsersTable = Loadable(lazy(() => import('modules/usermgt/tables/AuctionUsersTable')));

const UserMgtRoutes = {
  element: <DashboardLayout />,
  children: [
    {
      path: 'usermgt',
      children: [
        {
          path: 'users_list',
          element: <ProtectedRoute element={<AuctionUsersTable />} requiredPermissions={['system_admin', 'asset_reviewer']} />
        },
        {
          path: 'manage-user',
          element: <ProtectedRoute element={<UserManagementForm />} requiredPermissions={['system_admin', 'asset_reviewer']} />
        }
      ]
    }
  ]
};

export default UserMgtRoutes;
