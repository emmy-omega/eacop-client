/** @jsxImportSource @emotion/react */
import React, { useState } from 'react';
import { AppBar, Tabs, Tab, Box, Typography } from '@mui/material';
import AuctionReports from './AuctionReports';
import AssetManagement from './AssetManagement';
import FinancialReports from './FinancialReports';
import ComplianceAudit from './ComplianceAudit';
import CustomerVendor from './CustomerVendor';
import ForecastingAnalytics from './ForecastingAnalytics';
import TrialReport from './TrialReport';

// ===================
// TAB PANEL COMPONENT
// ===================
function TabPanel(props) {
    const { children, value, index, ...other } = props;
    return (
        <div role="tabpanel" hidden={value !== index} {...other}>
            {value === index && <Box p={3}>{children}</Box>}
        </div>
    );
}

// ===================
// MAIN DASHBOARD COMPONENT
// ===================
export default function ReportsDashboard() {
    const [tabIndex, setTabIndex] = useState(0);

    const handleChange = (_, newValue) => {
        setTabIndex(newValue);
    };

    return (
        <div>
            <AppBar position="static" color="primary">
                <Tabs value={tabIndex} onChange={handleChange} variant="scrollable" scrollButtons="auto">
                    <Tab label="Auction Reports" />
                    <Tab label="Asset Management" />
                    <Tab label="Financial Reports" />
                    <Tab label="Compliance & Audit" />
                    <Tab label="Customer & Vendor" />
                    <Tab label="Forecasting & Analytics" />
                    <Tab label="Trial Dashboard" />
                </Tabs>
            </AppBar>

            <TabPanel value={tabIndex} index={0}><AuctionReports /></TabPanel>
            <TabPanel value={tabIndex} index={1}><AssetManagement /></TabPanel>
            <TabPanel value={tabIndex} index={2}><FinancialReports /></TabPanel>
            <TabPanel value={tabIndex} index={3}><ComplianceAudit /></TabPanel>
            <TabPanel value={tabIndex} index={4}><CustomerVendor /></TabPanel>
            <TabPanel value={tabIndex} index={5}><ForecastingAnalytics /></TabPanel>
            <TabPanel value={tabIndex} index={6}><TrialReport /></TabPanel>
        </div>
    );
}