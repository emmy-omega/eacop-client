import { lazy } from 'react';
import React from 'react';
// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';

//Auctions
const AuctionPlanTable = Loadable(lazy(() => import('modules/auction/pages/AuctionPlanTable')));
const AuctionLotForm = Loadable(lazy(() => import('modules/auction/pages/AuctionLotForm')));
const AuctionPlanForm = Loadable(lazy(() => import('modules/auction/pages/AuctionPlanForm')));
const CurrentAuctionPage = Loadable(lazy(() => import('modules/auction/pages/CurrentAuctionPage')));
//Assets
const AssetListTable = Loadable(lazy(() => import('modules/auction/tables/AssetsListTable')));
const AssetsBulkUploadForm = Loadable(lazy(() => import('modules/auction/forms/AssetsBulkUploadForm')));
const AssetSearchPage = Loadable(lazy(() => import('modules/auction/pages/AssetSearchPage')));

const AuctionRoutes = {
  path: '/',
  element: <DashboardLayout />,
  children: [
    {
      path: 'auction-management',
      children: [
        {
          path: 'running-auction-plan',
          element: <CurrentAuctionPage />
        },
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
          element: <AuctionPlanTable />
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
          path: 'search-erp',
          element: <AssetSearchPage />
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
