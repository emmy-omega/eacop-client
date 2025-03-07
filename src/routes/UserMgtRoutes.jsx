import { lazy } from 'react';
// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import UserManagementForm from '../modules/usermgt/forms/UserManagementForm';
import ProtectedRoute from 'modules/auction/components/ProtectedRoute';
//import AuctionConfigurations from 'modules/usermgt/forms/AuctionConfigurations';

const AuctionUsersTable = Loadable(lazy(() => import('modules/usermgt/tables/AuctionUsersTable')));
const AuctionConfigurations = Loadable(lazy(() => import('modules/usermgt/forms/AuctionConfigurations')));
const UserMgtRoutes = {
  element: <DashboardLayout />,
  children: [
    {
      path: 'usermgt',
      children: [
        {
          path: 'users_list',
          element: <ProtectedRoute element={<AuctionUsersTable />} requiredPermissions={['system_admin']} />
        },
        {
          path: 'auction_configs',
          element: <ProtectedRoute element={<AuctionConfigurations />} requiredPermissions={['system_admin']} />
        },
        {
          path: 'manage-user',
          element: <ProtectedRoute element={<UserManagementForm />} requiredPermissions={['system_admin']} />
        }
      ]
    }
  ]
};

export default UserMgtRoutes;
