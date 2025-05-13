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
const AssetsApprovalPage = Loadable(lazy(() => import('modules/auction/pages/AssetsApprovalPage')));
const AssetDashboard = Loadable(lazy(() => import('modules/auction/pages/AssetDashboard')));

// Level-1 verification
const Lvl1Verification = Loadable(lazy(() => import('modules/level-1-verification/pages/Level1VerificationPage')));
const Level1VerificationDetailPage = Loadable(lazy(() => import('modules/level-1-verification/pages/Level1VerificationDetailPage')));

const ApplicationDetailsPage = Loadable(lazy(() => import('modules/level-1-verification/pages/ApplicationDetailsPage')));
const TaskDetailsPage = Loadable(lazy(() => import('modules/level-1-verification/pages/TaskDetailsPage')));

// EACOP verification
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
                    element: (
                        <ProtectedRoute
                            element={<Lvl1Verification />}
                        //requiredPermissions={['EACOP_L1_Client']}
                        />
                    ),
                },
                {
                    path: 'verification/:appId',
                    element: (
                        <ProtectedRoute
                            element={<Level1VerificationDetailPage />}
                        //requiredPermissions={['EACOP_L1_Client']}
                        />
                    ),
                },
                //ApplicationDetailsPage
                {
                    path: 'application/:appId',
                    element: (
                        <ProtectedRoute
                            element={<ApplicationDetailsPage />}
                        //requiredPermissions={['EACOP_L1_Client']}
                        />
                    ),
                },
                {
                    path: 'tasks/:taskId',
                    element: (
                        <ProtectedRoute
                            element={<TaskDetailsPage />}
                        // requiredPermissions={['EACOP_L1_Client']}
                        />
                    ),
                },
                {
                    path: 'eacop-verification',
                    element: (
                        <ProtectedRoute
                            element={<EacopVerification />}
                        // requiredPermissions={['EACOP_L2_Client']}
                        />
                    ),
                },
                {
                    path: 'everification/:appId',
                    element: (
                        <ProtectedRoute
                            element={<EacopVerificationDetailPage />}
                        // requiredPermissions={['handling_officer']}
                        />
                    ),
                },
            ],
        },
        // {
        //   path: 'auth',
        //   children: [
        //     {
        //       path: 'unauthorized',
        //       element: <Unauthorized />
        //     }
        //   ]
        // }
    ],
};

export default VerificationRoutes;
