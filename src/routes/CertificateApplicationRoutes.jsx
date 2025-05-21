import { lazy } from 'react';
import React from 'react';

import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';

import ProtectedRoute from './ProtectedRoute';
import UraUsersDashboard from 'modules/usermgt/pages/UraUsersDashboard';




const NewApplication = Loadable(lazy(() => import('modules/applications/pages/newApplication')));
const AllApplication = Loadable(lazy(() => import('modules/applications/pages/allApplication')));
const UserDashboard = Loadable(lazy(() => import('modules/usermgt/pages/UserDashboard')));
const TrialApplication = Loadable(lazy(() => import('modules/applications/pages/trialApplication')));
const EacopGuide = Loadable(lazy(() => import('modules/applications/pages/EacopGuide')));
const TransactionBulkUpload = Loadable(lazy(() => import('modules/applications/application-stepper-components/TransactionDetailsOptions/TransactionBulkUpload')));
const Unauthorized = Loadable(lazy(() => import('routes/Unauthorized')));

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
                    path: 'transaction-bulk-upload/:id',
                    element: <ProtectedRoute element={<TransactionBulkUpload />}
                    // requiredPermissions={['handling_officer']}
                    />
                },
                {
                    path: 'all-applications',
                    element: (
                        <ProtectedRoute
                            element={<AllApplication />}
                        // requiredPermissions={['handling_officer']} 
                        />
                    )
                }

            ]
        },
        {
            path: 'usermgt',
            children: [
                {
                    path: 'ura_users',
                    element: (
                        <ProtectedRoute
                            element={<UraUsersDashboard />}
                        // requiredPermissions={['handling_officer']} 
                        />
                    )
                },
                {
                    path: 'user-dashboard',
                    element: (
                        <ProtectedRoute
                            element={<UserDashboard />}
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
                    path: 'transaction-bulk-upload/:id',
                    element: <ProtectedRoute element={<TransactionBulkUpload />}
                    // requiredPermissions={['handling_officer']}
                    />
                },
                {
                    path: 'all-applications',
                    element: (
                        <ProtectedRoute
                            element={<AllApplication />}
                        // requiredPermissions={['handling_officer']} 
                        />
                    )
                },
                {
                    path: 'user-dashboard',
                    element: (
                        <ProtectedRoute
                            element={<UserDashboard />}
                        />
                    )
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
