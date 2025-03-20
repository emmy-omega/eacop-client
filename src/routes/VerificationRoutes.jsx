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
const Lvl1Verification = Loadable(lazy(() => import('modules/level-1-verification/pages/Level1VerificationPage')));
const Level1VerificationDetailPage = Loadable(lazy(() => import('modules/level-1-verification/pages/Level1VerificationDetailPage')));
const EacopVerification = Loadable(lazy(() => import('modules/eacop-verification/pages/EacopVerificationPage')));
const EacopVerificationDetailPage = Loadable(lazy(() => import('modules/eacop-verification/pages/EacopVerificationDetailPage')));
const TrialApplication = Loadable(lazy(() => import('modules/applications/pages/trialApplication')));
// Auth
const Unauthorized = Loadable(lazy(() => import('modules/auction/pages/Unauthorized')));

const VerificationRoutes = {
    path: '/',
    element: <DashboardLayout />,
    children: [
        {
            path: 'verifications',
            children: [

                {
                    path: 'lvl1-verification',
                    element: <ProtectedRoute element={<Lvl1Verification />}
                    // requiredPermissions={['handling_officer']} 
                    />
                },
                {
                    path: "verification/:appId",
                    element: < ProtectedRoute element={< Level1VerificationDetailPage />}
                    //requiredPermissions={['handling_officer']}
                    />
                }
                , {
                    path: 'eacop-verification',
                    element: <ProtectedRoute element={<EacopVerification />}
                    // requiredPermissions={['handling_officer']} 
                    />
                },
                {
                    path: "everification/:appId",
                    element: < ProtectedRoute element={< EacopVerificationDetailPage />}
                    //requiredPermissions={['handling_officer']}
                    />
                }

            ]
        },

        // {
        //     path: 'auth',
        //     children: [
        //         {
        //             path: 'unauthorized',
        //             element: <Unauthorized />
        //         }
        //     ]
        // }
    ]
};

export default VerificationRoutes;
