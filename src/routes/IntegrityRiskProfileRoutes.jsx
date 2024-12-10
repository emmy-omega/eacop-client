import { lazy } from 'react';
import React, { useState } from "react";
// project import
import Loadable from 'components/Loadable';
import DashboardLayout from 'layout/Dashboard';
import IntegrityRiskDetails from 'modules/integrity-risk-profile/pages/IntegrityRiskDetails';
import EditIntegrityRiskForm from 'modules/integrity-risk-profile/sections/forms/EditIntegrityRiskForm';
// render - integrity risk profile pages
const IntegrityRiskIdentification = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskIdentification')));
const MyIntegrityRiskSubmissions = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/MyIntegrityRiskSubmissions')));
const TeamIntegrityRiskSubmissions = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/TeamIntegrityRiskSubmissions')));
const IntegrityRiskProfile = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskProfile')));
const IntegrityRiskProfileDashboard = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskProfileDashboard')));
const IntegrityRiskProfileItemDetailsPage = Loadable(
  lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskProfileItemDetailsPage'))
);

const AuctionPlanDashboard = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/AuctionPlanDashboard')));
const AuctionLotForm = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/AuctionLotForm')));
const AuctionPlanForm = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/AuctionPlanForm')));
const BulkUpload = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/AuctionLotBulkUpload')));
//const IndividualRiskProfile = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IndividualRiskProfile')));
const IntegrityRiskModuleConfiguration = Loadable(
  lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskModuleConfiguration'))
);

// const IntegrityRisks = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRisks')));
// const IntegrityRiskDetails = Loadable(lazy(() => import('modules/integrity-risk-profile/pages/IntegrityRiskDetails')));
// ==============================|| INTEGRITY RISK PROFILE ROUTING ||============================== //

const IntegrityRiskProfileRoutes = {
  path: '/',
  element: <DashboardLayout />,
  children: [
    {
      path: 'integrity-risk-profile',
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
          path: 'identify-integrity-risk/:id',
          element: <IntegrityRiskIdentification />
        },
        {
          path: 'integrity-risks',
          element: <MyIntegrityRiskSubmissions />
        },
        {
          path: 'team-integrity-risks',
          element: <TeamIntegrityRiskSubmissions />
        },
        {
          path: 'integrity-risk-profile',
          element: <IntegrityRiskProfile />
        },
        {
          path: 'edit/:id',
          element: <EditIntegrityRiskForm />
        },
        {
          path: 'integrity-risks-dashboard',
          element: <IntegrityRiskProfileDashboard />
        },
        {
          path: 'integrity_risk_profile_items_details_page/:id',
          element: <IntegrityRiskProfileItemDetailsPage />
        },
        {
          path: 'integrity_risk_configuration',
          element: <IntegrityRiskModuleConfiguration />
        }
      ]
    }
  ]
};

export default IntegrityRiskProfileRoutes;
