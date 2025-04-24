import { lazy } from 'react';
import React from 'react';
// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import { AssetsProvider } from 'modules/auction/data/AssetsData';
import ProtectedRoute from '../modules/auction/components/ProtectedRoute';

// Auctions
const AuctionPlanTable = Loadable(lazy(() => import('modules/auction/pages/AuctionPlanTable')));
const AuctionLotForm = Loadable(lazy(() => import('modules/auction/pages/AuctionLotForm')));
const AuctionPlanForm = Loadable(lazy(() => import('modules/auction/pages/AuctionPlanForm')));
const CurrentAuctionPage = Loadable(lazy(() => import('modules/auction/pages/CurrentAuctionPage')));
const PublishedAuctionPage = Loadable(lazy(() => import('modules/auction/pages/PublishedAuctionPage')));
const AuctionDashboard = Loadable(lazy(() => import('modules/auction/pages/AuctionDashboard')));

// Assets
const AssetsHandover = Loadable(lazy(() => import('modules/auction/pages/AssetsHandover')));
const HandoverReview = Loadable(lazy(() => import('modules/auction/pages/HandoverReview')));
const HandoverDetails = Loadable(lazy(() => import('modules/auction/pages/HandoverDetails')));
const AuctionedLotDetails = Loadable(lazy(() => import('modules/auction/pages/AuctionedLotDetails')));
const AssetsBulkUploadForm = Loadable(lazy(() => import('modules/auction/forms/AssetsBulkUploadForm')));
const AssetSearchPage = Loadable(lazy(() => import('modules/auction/pages/AssetSearchPage')));
const AssetsHandlePage = Loadable(lazy(() => import('modules/auction/pages/AssetsHandlePage')));
const AssetsApprovalPage = Loadable(lazy(() => import('modules/auction/pages/AssetsApprovalPage')));
const AssetDashboard = Loadable(lazy(() => import('modules/auction/pages/AssetDashboard')));

// Applications
const NewApplication = Loadable(lazy(() => import('modules/applications/pages/newApplication')));
const TrialApplication = Loadable(lazy(() => import('modules/applications/pages/trialApplication')));
const EacopGuide = Loadable(lazy(() => import('modules/applications/pages/EacopGuide')));
// Bulk Upload for transaction items – the :id route parameter will carry the form data Id.
const TransactionBulkUpload = Loadable(lazy(() => import('modules/applications/application-stepper-components/TransactionDetailsOptions/TransactionBulkUpload')));

// Auth
const Unauthorized = Loadable(lazy(() => import('modules/auction/pages/Unauthorized')));

const CertificateApplicationRoutes = {
    path: '/',
    element: <DashboardLayout />,
    children: [
        {
            path: 'applications',
            children: [
                {
                    path: 'new-application',
                    element: (
                        <ProtectedRoute
                            element={<NewApplication />}
                        // requiredPermissions={['handling_officer']} 
                        />
                    )
                },
                {
                    path: 'trial-application',
                    element: (
                        <ProtectedRoute
                            element={<TrialApplication />}
                        // requiredPermissions={['handling_officer']}
                        />
                    )
                },
                {
                    path: 'eacop-guide',
                    element: (
                        <ProtectedRoute
                            element={<EacopGuide />}
                        // requiredPermissions={['handling_officer']}
                        />
                    )
                },
                {
                    path: 'auction-lot-form',
                    element: <ProtectedRoute element={<AuctionLotForm />} requiredPermissions={['handling_officer']} />
                },
                {
                    path: 'past-auctions',
                    element: <ProtectedRoute element={<AuctionPlanTable />} requiredPermissions={['system_admin']} />
                },
                {
                    path: 'past-auction-plan',
                    element: <ProtectedRoute element={<PublishedAuctionPage />} requiredPermissions={['system_admin']} />
                },
                {
                    path: 'auction-dashboard',
                    element: <ProtectedRoute element={<AuctionDashboard />} requiredPermissions={['system_admin']} />
                },
                // Define the bulk-upload route.
                {
                    path: 'transaction-bulk-upload/:id',
                    element: <ProtectedRoute element={<TransactionBulkUpload />}
                    // requiredPermissions={['handling_officer']}
                    />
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
                            // requiredPermissions={['handling_officer']}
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
                            // requiredPermissions={['auction_manager']}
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
                    element: <ProtectedRoute element={<HandoverReview />} requiredPermissions={['auction_manager', 'handling_officer']} />
                },
                {
                    path: 'handover-details/:handoverID/:lotID',
                    element: <ProtectedRoute element={<HandoverDetails />} requiredPermissions={['auction_manager', 'handling_officer']} />
                },
                {
                    path: 'search-erp',
                    element: <ProtectedRoute element={<AssetSearchPage />} requiredPermissions={['handling_officer']} />
                },
                {
                    path: 'bulk-upload-form',
                    element: <ProtectedRoute element={<AssetsBulkUploadForm />} requiredPermissions={['handling_officer', 'system_admin']} />
                },
                {
                    path: 'asset-handover',
                    element: <ProtectedRoute element={<AssetsHandover />} requiredPermissions={['handling_officer']} />
                },
                {
                    path: 'lot-details/:lotID',
                    element: <ProtectedRoute element={<AuctionedLotDetails />} requiredPermissions={['handling_officer']} />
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

export default CertificateApplicationRoutes;
