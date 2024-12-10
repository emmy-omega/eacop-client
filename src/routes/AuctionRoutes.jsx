import { lazy } from 'react';
import React, { useState } from "react";
// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';

const AuctionPlanDashboard = Loadable(lazy(() => import('modules/auction/pages/AuctionPlanDashboard')));
const AuctionLotForm = Loadable(lazy(() => import('modules/auction/pages/AuctionLotForm')));
const AuctionPlanForm = Loadable(lazy(() => import('modules/auction/pages/AuctionPlanForm')));
const BulkUpload = Loadable(lazy(() => import('modules/auction/pages/AuctionLotBulkUpload')));
//AssetsPreview
const AssetsPreview = Loadable(lazy(() => import('modules/auction/pages/AssetsPreview')));
const AuctionableAssets = Loadable(lazy(() => import('modules/auction/pages/AuctionableAssets')));
const AuctionRoutes = {
    path: '/',
    element: <DashboardLayout />,
    children: [
        {
            path: 'auction',
            children: [
                {
                    path: 'auction-plan-form',
                    element: <AuctionPlanForm />
                },
                {
                    path: 'bulk-upload-form',
                    element: <BulkUpload />
                },
                {
                    path: 'auction-lot-form',
                    element: <AuctionLotForm />
                },
                {
                    path: 'auction-plans',
                    element: <AuctionPlanDashboard />
                },
                {
                    path: 'auctionable-assets',
                    element: <AuctionableAssets />
                },
                {
                    path: 'assets-preview',
                    element: <AssetsPreview />
                }


            ]
        }
    ]
};

export default AuctionRoutes;

