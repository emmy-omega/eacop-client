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
          element: <ProtectedRoute element={<CurrentAuctionPage />} requiredPermissions={['handling_officer']} />

        },
        {
          path: 'auction-plan-form',
          element: <ProtectedRoute element={<AuctionPlanForm />} requiredPermissions={['handling_officer']} />
        },
        {
          path: 'auction-lot-form',
          // element: <AuctionLotForm />,
          element: <ProtectedRoute element={<AuctionLotForm />} />
        },
        {
          path: 'past-auctions',
          element: <ProtectedRoute element={<AuctionPlanTable />} />
        },
        {
          path: 'past-auction-plan',
          element: <ProtectedRoute element={<PublishedAuctionPage />} />
        },
        {
          path: 'auction-dashboard',
          element: <ProtectedRoute element={<AuctionDashboard />} />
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
              requiredPermissions={['handling_officer', 'auction_manager']}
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
              requiredPermissions={['handling_officer']}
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
          element: <ProtectedRoute requiredPermissions={['handling_officer', 'auction_manager']} element={<HandoverReview />} />
        },
        {
          path: 'handover-details/:handoverID/:lotID',
          element: <ProtectedRoute requiredPermissions={['handling_officer', 'auction_manager']} element={<HandoverDetails />} />
        },
        {
          path: 'search-erp',
          element: <ProtectedRoute element={<AssetSearchPage />} requiredPermissions={['handling_officer', 'auction_manager']} />
        },
        {
          path: 'bulk-upload-form',
          element: <ProtectedRoute element={<AssetsBulkUploadForm />} requiredPermissions={['handling_officer', 'auction_manager']} />
        },
        {
          path: 'asset-handover',
          element: <ProtectedRoute element={<AssetsHandover />} requiredPermissions={['handling_officer']} />
        },
        {
          path: 'lot-details/:lotID',
          element: <ProtectedRoute element={<AuctionedLotDetails />} requiredPermissions={['handling_officer', 'auction_manager']} />
          // element: <ProtectedRoute element={<AssetsHandover />} requiredPermissions={['asset-approver', 'supervisor']} />
        },
        {
          path: 'lot-details/:lotID',
          // element: <ProtectedRoute element={<AuctionedLotDetails />} requiredPermissions={['handover_initiator', 'handover_supervisor']} />
          element: <ProtectedRoute element={<AssetsHandover />} requiredPermissions={['handling_officer', 'auction_manager']} />
        },
        {
          path: 'lot-details/:lotID',
          element: <ProtectedRoute element={<AuctionedLotDetails />} requiredPermissions={['handling_officer', 'auction_manager']} />
        },
        {
          path: 'asset-dashboard',
          element: <ProtectedRoute element={<AssetDashboard />} requiredPermissions={['handling_officer', 'auction_manager']} />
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
