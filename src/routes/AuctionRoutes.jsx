import { lazy } from 'react';
import React from 'react';
// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import { AssetsProvider } from 'modules/auction/data/AssetsData';
import ProtectedRoute from '../modules/auction/components/ProtectedRoute';
//Auctions
const AuctionPlanTable = Loadable(lazy(() => import('modules/auction/pages/AuctionPlanTable')));
const AuctionLotForm = Loadable(lazy(() => import('modules/auction/pages/AuctionLotForm')));
const AuctionPlanForm = Loadable(lazy(() => import('modules/auction/pages/AuctionPlanForm')));
const CurrentAuctionPage = Loadable(lazy(() => import('modules/auction/pages/CurrentAuctionPage')));
const PublishedAuctionPage = Loadable(lazy(() => import('modules/auction/pages/PublishedAuctionPage')));
const AuctionDashboard = Loadable(lazy(() => import('modules/auction/pages/AuctionDashboard')));
//Assets
const AssetsHandover = Loadable(lazy(() => import('modules/auction/pages/AssetsHandover')));
const HandoverReview = Loadable(lazy(() => import('modules/auction/pages/HandoverReview')));
const HandoverDetails = Loadable(lazy(() => import('modules/auction/pages/HandoverDetails')));
const AuctionedLotDetails = Loadable(lazy(() => import('modules/auction/pages/AuctionedLotDetails')));
const AssetsBulkUploadForm = Loadable(lazy(() => import('modules/auction/forms/AssetsBulkUploadForm')));
const AssetSearchPage = Loadable(lazy(() => import('modules/auction/pages/AssetSearchPage')));
const AssetsHandlePage = Loadable(lazy(() => import('modules/auction/pages/AssetsHandlePage')));
const AssetsApprovalPage = Loadable(lazy(() => import('modules/auction/pages/AssetsApprovalPage')));
const AssetDashboard = Loadable(lazy(() => import('modules/auction/pages/AssetDashboard')));
// Auth
const Unauthorized = Loadable(lazy(() => import('modules/auction/pages/Unauthorized')));

const AuctionRoutes = {
  path: '/',
  element: <DashboardLayout />,
  children: [
    {
      path: 'auction-management',
      children: [
        {
          path: 'running-auction-plan',
          element: <ProtectedRoute element={<CurrentAuctionPage />} requiredPermissions={['asset-approver', 'supervisor']} />
        },
        {
          path: 'auction-plan-form',
          element: <ProtectedRoute element={<AuctionPlanForm />} requiredPermissions={['asset-approver']} />
        },
        {
          path: 'auction-lot-form',
          // element: <AuctionLotForm />,
          element: <ProtectedRoute element={<AuctionLotForm />} requiredPermissions={['asset-approver', 'asset_reviewer']} />
        },
        {
          path: 'past-auctions',
          element: <ProtectedRoute element={<AuctionPlanTable />} requiredPermissions={['asset-approver', 'asset_reviewer']} />
        },
        {
          path: 'past-auction-plan',
          element: <ProtectedRoute element={<PublishedAuctionPage />} requiredPermissions={['asset-approver', 'supervisor']} />
        },
        {
          path: 'auction-dashboard',
          element: <ProtectedRoute element={<AuctionDashboard />} requiredPermissions={['asset-approver', 'supervisor']} />
        }
      ]
    },
    {
      path: 'assets-management',
      children: [
        {
          path: 'assets-list',
          element: (
            <ProtectedRoute
              requiredPermissions={['asset_creator', 'asset_reviewer', 'lot_creator']}
              element={
                <AssetsProvider>
                  <AssetsHandlePage />
                </AssetsProvider>
              }
            />
          )
        },
        {
          path: 'asset-aprovals',
          element: (
            <ProtectedRoute
              requiredPermissions={['asset-approver']}
              element={
                <AssetsProvider>
                  <AssetsApprovalPage />
                </AssetsProvider>
              }
            />
          )
        },
        {
          path: 'handover-review',
          element: <ProtectedRoute requiredPermissions={['handover_initiator', 'handover_supervisor']} element={<HandoverReview />} />
        },
        {
          path: 'handover-details/:handoverID/:lotID',
          element: <ProtectedRoute requiredPermissions={['handover_initiator', 'handover_supervisor']} element={<HandoverDetails />} />
        },
        {
          path: 'search-erp',
          element: <ProtectedRoute element={<AssetSearchPage />} requiredPermissions={['asset_reviewer']} />
        },
        {
          path: 'bulk-upload-form',
          element: <ProtectedRoute element={<AssetsBulkUploadForm />} requiredPermissions={['asset_reviewer', 'supervisor']} />
        },
        {
          path: 'asset-handover',
          element: <ProtectedRoute element={<AssetsHandover />} requiredPermissions={['handover_initiator']} />
        },
        {
          path: 'lot-details/:lotID',
          element: <ProtectedRoute element={<AuctionedLotDetails />} requiredPermissions={['handover_initiator', 'handover_supervisor']} />
          // element: <ProtectedRoute element={<AssetsHandover />} requiredPermissions={['asset-approver', 'supervisor']} />
        },
        {
          path: 'lot-details/:lotID',
          // element: <ProtectedRoute element={<AuctionedLotDetails />} requiredPermissions={['handover_initiator', 'handover_supervisor']} />
          element: <ProtectedRoute element={<AssetsHandover />} requiredPermissions={['asset-approver', 'supervisor']} />
        },
        {
          path: 'lot-details/:lotID',
          element: <ProtectedRoute element={<AuctionedLotDetails />} requiredPermissions={['asset-approver', 'supervisor']} />
        },
        {
          path: 'asset-dashboard',
          element: <ProtectedRoute element={<AssetDashboard />} requiredPermissions={['asset-approver', 'supervisor']} />
        }
      ]
    },
    {
      path: 'auth',
      children: [
        {
          path: 'unauthorized',
          element: <Unauthorized />
        }
      ]
    }
  ]
};

export default AuctionRoutes;
