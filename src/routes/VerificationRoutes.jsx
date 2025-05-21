import { lazy } from 'react';
import React from 'react';

import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';

import ProtectedRoute from './ProtectedRoute';


const UserDashboard = Loadable(lazy(() => import('modules/usermgt/pages/UserDashboard')));

const Lvl1Verification = Loadable(lazy(() => import('modules/level-1-verification/pages/Level1VerificationPage')));
const Level1VerificationDetailPage = Loadable(lazy(() => import('modules/level-1-verification/pages/Level1VerificationDetailPage')));

const ApplicationDetailsPage = Loadable(lazy(() => import('modules/level-1-verification/pages/ApplicationDetailsPage')));
const TaskDetailsPage = Loadable(lazy(() => import('modules/level-1-verification/pages/TaskDetailsPage')));


const EacopVerification = Loadable(lazy(() => import('modules/eacop-verification/pages/EacopVerificationPage')));
const EacopVerificationDetailPage = Loadable(lazy(() => import('modules/eacop-verification/pages/EacopVerificationDetailPage')));
const TrialApplication = Loadable(lazy(() => import('modules/applications/pages/trialApplication')));


const Unauthorized = Loadable(lazy(() => import('routes/Unauthorized')));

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
                    path: 'user_dashboard',
                    element: (
                        <ProtectedRoute
                            element={<UserDashboard />}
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
