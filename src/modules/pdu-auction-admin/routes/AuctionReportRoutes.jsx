import { lazy } from 'react';

// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';

const AuctionReportTable = Loadable(lazy(() => import('../tables/AuctionReportTable')));
const DisposalReportTable = Loadable(lazy(() => import('../tables/DisposalReportTable')));
const ReportsDashboard = Loadable(lazy(() => import('modules/reportsMgt/pages/ReportsDashboard')));
const AssetsDashboardView = Loadable(lazy(() => import('modules/reportsMgt/pages/AssetsDashboardView')));
const HandoverDashboardView = Loadable(lazy(() => import('modules/reportsMgt/pages/HandoverDashboardView')));
const AuctionReportRoutes = {
  path: '/',
  element: <DashboardLayout />,
  children: [
    {
      path: 'reports',
      children: [
        {
          path: 'auction_report',
          element: <AuctionReportTable />
        },
        {
          path: 'disposal_report',
          element: <DisposalReportTable />
        },
        {
          path: 'all_reports',
          element: <ReportsDashboard />

        },
        {
          path: 'assets_reports',
          element: <AssetsDashboardView />

        }
        , {
          path: 'handover_reports',
          element: <HandoverDashboardView />

        }
      ]
    }
  ]
};

export default AuctionReportRoutes;
