import { lazy } from 'react';
import React from 'react';

import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';

import ProtectedRoute from './ProtectedRoute';




const NewApplication = Loadable(lazy(() => import('modules/applications/pages/newApplication')));
const AllApplication = Loadable(lazy(() => import('modules/applications/pages/allApplication')));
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
                },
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
