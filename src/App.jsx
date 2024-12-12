import { RouterProvider } from 'react-router-dom';

import { useState } from 'react';

// project import
import ThemeCustomization from 'themes';

import { createBrowserRouter } from 'react-router-dom';

import Locales from 'components/Locales';
import RTLLayout from 'components/RTLLayout';
import ScrollTop from 'components/ScrollTop';
import Snackbar from 'components/@extended/Snackbar';
import Notistack from 'components/third-party/Notistack';
import { Auth0Provider as AuthProvider } from 'contexts/Auth0Context';
import MainRoutes from 'routes/MainRoutes';
import AuctionRoutes from 'routes/AuctionRoutes';
import IntegrityRiskProfileRoutes from 'routes/IntegrityRiskProfileRoutes';
import DashboardLayout from 'layout/Dashboard';
import AssignRoleTable from 'modules/usermgt/tables/AssignRole';
import AuctionUsersTable from 'modules/usermgt/tables/AuctionUsersTable';
import ManageUsersTable from 'modules/usermgt/tables/ManageUsersTable';
import RegisterRole from 'modules/usermgt/RegisterRole';
import RolesDetails from 'modules/usermgt/RolesDetails';

import ErrorBoundary from 'routes/ErrorBoundary';
import AuctionReportRoutes from 'modules/pdu-auction-admin/routes/AuctionReportRoutes';

// ==============================|| APP - THEME, ROUTER, LOCAL ||============================== //

export default function App() {
  const [users, setUsers] = useState([]);
  const addUser = (user) => setUsers((prev) => [...prev, user]);

  const UserMgtRoutes = {
    element: <DashboardLayout />,
    children: [
      {
        path: 'usermgt',
        children: [
          {
            path: 'assign-role',
            element: <AssignRoleTable addUser={addUser} />
          },
          {
            path: 'users_list',
            element: <AuctionUsersTable users={users} />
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
          }
        ]
      }
    ]
  };

  // ==============================|| ROUTING RENDER ||============================== //

  const router = createBrowserRouter(
    [
      {
        path: '/',
        errorElement: <ErrorBoundary />,
        children: [UserMgtRoutes, MainRoutes, IntegrityRiskProfileRoutes, AuctionReportRoutes, AuctionRoutes]
      }
    ],
    { basename: import.meta.env.VITE_APP_BASE_NAME }
  );

  return (
    <ThemeCustomization>
      <RTLLayout>
        <Locales>
          <ScrollTop>
            <AuthProvider>
              <>
                <Notistack>
                  <RouterProvider router={router} />
                  <Snackbar />
                </Notistack>
              </>
            </AuthProvider>
          </ScrollTop>
        </Locales>
      </RTLLayout>
    </ThemeCustomization>
  );
}
