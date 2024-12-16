import { lazy } from 'react';
import React from 'react';
// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';

//Auctions
const AuctionPlanDashboard = Loadable(lazy(() => import('modules/auction/pages/AuctionPlanDashboard')));
const AuctionLotForm = Loadable(lazy(() => import('modules/auction/pages/AuctionLotForm')));
const AuctionPlanForm = Loadable(lazy(() => import('modules/auction/pages/AuctionPlanForm')));
//Assets
const AssetListTable = Loadable(lazy(() => import('modules/auction/tables/AssetsListTable')));
const AssetsBulkUploadForm = Loadable(lazy(() => import('modules/auction/forms/AssetsBulkUploadForm')));
const AuctionRoutes = {
  path: '/',
  element: <DashboardLayout />,
  children: [
    {
      path: 'auction-management',
      children: [
        {
          path: 'auction-plan-form',
          element: <AuctionPlanForm />
        },
        {
          path: 'auction-lot-form',
          element: <AuctionLotForm />
        },
        {
          path: 'auction-plans',
          element: <AuctionPlanDashboard />
        }
      ]
    },
    {
      path: 'assets-management',
      children: [
        {
          path: 'assets-list',
          element: <AssetListTable />
        },
        {
          path: 'bulk-upload-form',
          element: <AssetsBulkUploadForm />
        }
      ]
    }
  ]
};

export default AuctionRoutes;
