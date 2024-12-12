import { lazy } from 'react';

// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';

const AuctionReportTable = Loadable(lazy(() => import('../tables/AuctionReportTable')));
const DisposalReportTable = Loadable(lazy(() => import('../tables/DisposalReportTable')));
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
        }
      ]
    }
  ]
};

export default AuctionReportRoutes;
