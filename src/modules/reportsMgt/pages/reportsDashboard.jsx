/** @jsxImportSource @emotion/react */
import React, { useState } from 'react';
import { AppBar, Tabs, Tab, Box, Typography, Grid } from '@mui/material';
import Paper from '@mui/material/Paper';
import styled from '@emotion/styled';

import { DataGrid } from '@mui/x-data-grid';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    ScatterChart,
    Scatter,
} from 'recharts';
import TrialReport from './TrialReport';

// ===================
// MOCK DATA GENERATION
// ===================

// 1. Auction Reports Data
const auctionsData = Array.from({ length: 50 }, (_, i) => ({
    id: i + 1,
    auctionDate: `2025-01-${((i % 30) + 1).toString().padStart(2, '0')}`,
    itemSold: `Item ${i + 1}`,
    totalBids: Math.floor(Math.random() * 20), // could be 0
    revenue: parseFloat((Math.random() * 10000).toFixed(2)),
}));

const bidActivityData = Array.from({ length: 70 }, (_, i) => ({
    id: i + 1,
    auctionId: Math.floor(Math.random() * 50) + 1,
    bidAmount: parseFloat((Math.random() * 1000).toFixed(2)),
    timestamp: new Date(
        2025,
        0,
        Math.floor(Math.random() * 30) + 1,
        Math.floor(Math.random() * 24),
        Math.floor(Math.random() * 60)
    ).toISOString(),
    bidder: `Bidder ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
}));

const winningBidsData = auctionsData.map((auction) => ({
    auctionId: auction.id,
    highestBid: parseFloat((Math.random() * 1000).toFixed(2)),
    winningBidder: `Bidder ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
}));

const unsoldItemsData = auctionsData.filter((auction) => auction.totalBids === 0);

const reservePriceAnalysisData = auctionsData.map((auction) => ({
    auctionId: auction.id,
    reservePrice: parseFloat((Math.random() * 500).toFixed(2)),
    finalPrice: parseFloat((auction.revenue * (Math.random() * 0.5 + 0.5)).toFixed(2)),
}));

// Calculate bidder participation by aggregating bidActivityData
const bidderParticipationData = Object.values(
    bidActivityData.reduce((acc, bid) => {
        if (!acc[bid.bidder]) {
            acc[bid.bidder] = { bidder: bid.bidder, auctionsParticipated: new Set(), totalBids: 0 };
        }
        acc[bid.bidder].auctionsParticipated.add(bid.auctionId);
        acc[bid.bidder].totalBids += 1;
        return acc;
    }, {})
).map((item) => ({
    bidder: item.bidder,
    auctionsParticipated: item.auctionsParticipated.size,
    totalBids: item.totalBids,
}));

// 2. Asset Management Data
const assetInventoryData = Array.from({ length: 50 }, (_, i) => ({
    id: i + 1,
    description: `Asset ${i + 1} Description`,
    location: `Location ${Math.floor(Math.random() * 5) + 1}`,
    status: ['Active', 'In Maintenance', 'Retired'][Math.floor(Math.random() * 3)],
}));

const assetValuationData = assetInventoryData.map((asset) => ({
    assetId: asset.id,
    estimatedValue: parseFloat((Math.random() * 10000).toFixed(2)),
}));

const depreciationData = assetInventoryData.map((asset) => ({
    assetId: asset.id,
    depreciationDate: `2025-01-${((asset.id % 30) + 1).toString().padStart(2, '0')}`,
    depreciationAmount: parseFloat((Math.random() * 1000).toFixed(2)),
}));

const assetDisposalData = Array.from({ length: 10 }, (_, i) => ({
    assetId: i + 1,
    disposalDate: `2025-02-${((i % 28) + 1).toString().padStart(2, '0')}`,
    saleProceeds: parseFloat((Math.random() * 5000).toFixed(2)),
}));

const assetAllocationData = assetInventoryData.map((asset) => ({
    assetId: asset.id,
    assignedDepartment: ['HR', 'Finance', 'IT', 'Operations'][Math.floor(Math.random() * 4)],
}));

const assetConditionData = assetInventoryData.map((asset) => ({
    assetId: asset.id,
    condition: ['New', 'Good', 'Fair', 'Poor'][Math.floor(Math.random() * 4)],
    maintenanceHistory: `Maintenance record for asset ${asset.id}`,
}));

// 3. Financial Data
const commissionFeesData = auctionsData.map((auction) => ({
    auctionId: auction.id,
    commissionPaid: parseFloat((auction.revenue * 0.1).toFixed(2)),
    fees: parseFloat((Math.random() * 50).toFixed(2)),
}));

const expenseData = Array.from({ length: 20 }, (_, i) => ({
    expenseId: i + 1,
    cost: parseFloat((Math.random() * 2000).toFixed(2)),
    description: `Expense ${i + 1} description`,
    date: `2025-01-${((i % 30) + 1).toString().padStart(2, '0')}`,
}));

const accountsReceivableData = Array.from({ length: 15 }, (_, i) => ({
    transactionId: i + 1,
    buyer: `Buyer ${i + 1}`,
    outstandingAmount: parseFloat((Math.random() * 1000).toFixed(2)),
    dueDate: `2025-02-${((i % 28) + 1).toString().padStart(2, '0')}`,
}));

const taxComplianceData = auctionsData.map((auction) => ({
    transactionId: auction.id,
    taxObligation: parseFloat((auction.revenue * 0.05).toFixed(2)),
    vat: parseFloat((auction.revenue * 0.2).toFixed(2)),
    other: parseFloat((Math.random() * 10).toFixed(2)),
}));

// 4. Compliance & Audit Data
const transactionAuditData = Array.from({ length: 50 }, (_, i) => ({
    transactionId: i + 1,
    activity: ['Bid Placed', 'Auction Completed', 'Asset Transferred'][Math.floor(Math.random() * 3)],
    timestamp: new Date(
        2025,
        0,
        Math.floor(Math.random() * 30) + 1,
        Math.floor(Math.random() * 24),
        Math.floor(Math.random() * 60)
    ).toISOString(),
}));

const userActivityData = Array.from({ length: 40 }, (_, i) => ({
    userId: i + 1,
    action: ['Login', 'Logout', 'Update Profile', 'Bid Submitted'][Math.floor(Math.random() * 4)],
    timestamp: new Date(
        2025,
        0,
        Math.floor(Math.random() * 30) + 1,
        Math.floor(Math.random() * 24),
        Math.floor(Math.random() * 60)
    ).toISOString(),
}));

const regulatoryComplianceData = Array.from({ length: 10 }, (_, i) => ({
    regulationId: i + 1,
    status: ['Compliant', 'Non-Compliant'][Math.floor(Math.random() * 2)],
    remarks: `Regulation ${i + 1} remarks`,
}));

// 5. Customer & Vendor Data
const bidderProfileData = bidderParticipationData.map((item) => ({
    bidder: item.bidder,
    age: Math.floor(Math.random() * 50) + 20,
    location: `City ${Math.floor(Math.random() * 10) + 1}`,
    totalAuctions: item.auctionsParticipated,
}));

const vendorPerformanceData = Array.from({ length: 10 }, (_, i) => ({
    vendorId: i + 1,
    reliabilityScore: parseFloat((Math.random() * 5).toFixed(2)),
    deliveryPerformance: parseFloat((Math.random() * 100).toFixed(2)),
    assetQuality: parseFloat((Math.random() * 10).toFixed(2)),
}));

const customerSatisfactionData = Array.from({ length: 20 }, (_, i) => ({
    feedbackId: i + 1,
    rating: Math.floor(Math.random() * 5) + 1,
    comments: `Customer comment ${i + 1}`,
}));

// 6. Forecasting & Analytics Data
const marketTrendsData = Array.from({ length: 30 }, (_, i) => ({
    date: `2025-01-${((i % 30) + 1).toString().padStart(2, '0')}`,
    priceFluctuation: parseFloat((Math.random() * 100).toFixed(2)),
    demandPattern: parseFloat((Math.random() * 100).toFixed(2)),
    assetPerformance: parseFloat((Math.random() * 100).toFixed(2)),
}));

const auctionSuccessRateData = Array.from({ length: 10 }, (_, i) => {
    const totalItems = 50;
    const soldItems = Math.floor(Math.random() * totalItems);
    return {
        eventId: i + 1,
        totalItems,
        soldItems,
        unsoldItems: totalItems - soldItems,
    };
});

const predictivePricingData = Array.from({ length: 20 }, (_, i) => ({
    auctionId: i + 1,
    recommendedPrice: parseFloat((Math.random() * 1000).toFixed(2)),
}));

const liquidityData = assetInventoryData.map((asset) => ({
    assetId: asset.id,
    daysToSell: Math.floor(Math.random() * 30) + 1,
}));

// ===================
// STYLED COMPONENTS (using Emotion)
// ===================
export const Root = styled('div')(({ theme }) => ({
    flexGrow: 1,
    padding: theme.spacing(2),
}));

export const SectionPaper = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(2),
    marginBottom: theme.spacing(3),
}));

export const ChartContainer = styled('div')({
    height: 300,
});

export const DataGridWrapper = styled('div')({
    backgroundColor: '#fff',
});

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

    // ============ DataGrid Column Definitions ============
    const auctionSummaryColumns = [
        { field: 'id', headerName: 'Auction ID', width: 100 },
        { field: 'auctionDate', headerName: 'Date', width: 120 },
        { field: 'itemSold', headerName: 'Item Sold', width: 150 },
        { field: 'totalBids', headerName: 'Total Bids', width: 130 },
        { field: 'revenue', headerName: 'Revenue ($)', width: 130 },
    ];

    const bidActivityColumns = [
        { field: 'id', headerName: 'Bid ID', width: 90 },
        { field: 'auctionId', headerName: 'Auction ID', width: 110 },
        { field: 'bidAmount', headerName: 'Bid Amount ($)', width: 130 },
        { field: 'timestamp', headerName: 'Timestamp', width: 180 },
        { field: 'bidder', headerName: 'Bidder', width: 120 },
    ];

    const winningBidsColumns = [
        { field: 'auctionId', headerName: 'Auction ID', width: 110 },
        { field: 'highestBid', headerName: 'Highest Bid ($)', width: 150 },
        { field: 'winningBidder', headerName: 'Winning Bidder', width: 150 },
    ];

    const assetInventoryColumns = [
        { field: 'id', headerName: 'Asset ID', width: 100 },
        { field: 'description', headerName: 'Description', width: 200 },
        { field: 'location', headerName: 'Location', width: 130 },
        { field: 'status', headerName: 'Status', width: 150 },
    ];

    return (
        <Root>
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

            {/* ---------------- Auction Reports ---------------- */}
            <TabPanel value={tabIndex} index={0}>
                <Grid container spacing={3}>
                    {/* Auction Summary Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Auction Summary Report
                            </Typography>
                            <DataGridWrapper style={{ height: 400, width: '100%' }}>
                                <DataGrid
                                    rows={auctionsData}
                                    columns={auctionSummaryColumns}
                                    pageSize={8}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    {/* Bid Activity Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Bid Activity Report
                            </Typography>
                            <DataGridWrapper style={{ height: 400, width: '100%' }}>
                                <DataGrid
                                    rows={bidActivityData}
                                    columns={bidActivityColumns}
                                    pageSize={8}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    {/* Winning Bids Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Winning Bids Report
                            </Typography>
                            <DataGridWrapper style={{ height: 400, width: '100%' }}>
                                <DataGrid
                                    rows={winningBidsData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={winningBidsColumns}
                                    pageSize={8}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    {/* Auction Revenue Report (Bar Chart) */}
                    <Grid item xs={12} md={6}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Auction Revenue Report
                            </Typography>
                            <ChartContainer>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={auctionsData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis
                                            dataKey="id"
                                            label={{ value: 'Auction ID', position: 'insideBottom', offset: -5 }}
                                        />
                                        <YAxis label={{ value: 'Revenue ($)', angle: -90, position: 'insideLeft' }} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="revenue" fill="#8884d8" name="Revenue" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </SectionPaper>
                    </Grid>
                    {/* Unsold Items Report */}
                    <Grid item xs={12} md={6}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Unsold Items Report
                            </Typography>
                            <DataGridWrapper style={{ height: 400, width: '100%' }}>
                                <DataGrid
                                    rows={unsoldItemsData}
                                    columns={auctionSummaryColumns}
                                    pageSize={4}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    {/* Bidder Participation Report (Bar Chart) */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Bidder Participation Report
                            </Typography>
                            <ChartContainer>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={bidderParticipationData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="bidder" />
                                        <YAxis label={{ value: 'Total Bids', angle: -90, position: 'insideLeft' }} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="totalBids" fill="#82ca9d" name="Total Bids" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </SectionPaper>
                    </Grid>
                    {/* Reserve Price Analysis Report (Scatter Chart) */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Reserve Price Analysis Report
                            </Typography>
                            <ChartContainer>
                                <ResponsiveContainer width="100%" height="100%">
                                    <ScatterChart>
                                        <CartesianGrid />
                                        <XAxis type="number" dataKey="reservePrice" name="Reserve Price" unit="$" />
                                        <YAxis type="number" dataKey="finalPrice" name="Final Price" unit="$" />
                                        <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                                        <Scatter data={reservePriceAnalysisData} fill="#ff7300" name="Auctions" />
                                    </ScatterChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </SectionPaper>
                    </Grid>
                </Grid>
            </TabPanel>

            {/* ---------------- Asset Management Reports ---------------- */}
            <TabPanel value={tabIndex} index={1}>
                <Grid container spacing={3}>
                    {/* Asset Inventory Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Asset Inventory Report
                            </Typography>
                            <DataGridWrapper style={{ height: 400, width: '100%' }}>
                                <DataGrid
                                    rows={assetInventoryData}
                                    columns={assetInventoryColumns}
                                    pageSize={8}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    {/* Asset Valuation Report (Bar Chart) */}
                    <Grid item xs={12} md={6}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Asset Valuation Report
                            </Typography>
                            <ChartContainer>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={assetValuationData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis
                                            dataKey="assetId"
                                            label={{ value: 'Asset ID', position: 'insideBottom', offset: -5 }}
                                        />
                                        <YAxis
                                            label={{ value: 'Estimated Value ($)', angle: -90, position: 'insideLeft' }}
                                        />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="estimatedValue" fill="#8884d8" name="Estimated Value" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </SectionPaper>
                    </Grid>
                    {/* Depreciation Report (Line Chart) */}
                    <Grid item xs={12} md={6}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Depreciation Report
                            </Typography>
                            <ChartContainer>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={depreciationData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis
                                            dataKey="assetId"
                                            label={{ value: 'Asset ID', position: 'insideBottom', offset: -5 }}
                                        />
                                        <YAxis label={{ value: 'Depreciation ($)', angle: -90, position: 'insideLeft' }} />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="depreciationAmount" stroke="#82ca9d" name="Depreciation" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </SectionPaper>
                    </Grid>
                    {/* Asset Disposal Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Asset Disposal Report
                            </Typography>
                            <DataGridWrapper style={{ height: 300, width: '100%' }}>
                                <DataGrid
                                    rows={assetDisposalData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={[
                                        { field: 'assetId', headerName: 'Asset ID', width: 100 },
                                        { field: 'disposalDate', headerName: 'Disposal Date', width: 150 },
                                        { field: 'saleProceeds', headerName: 'Sale Proceeds ($)', width: 150 },
                                    ]}
                                    pageSize={5}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    {/* Asset Allocation & Condition Reports */}
                    <Grid item xs={12} md={6}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Asset Allocation Report
                            </Typography>
                            <DataGridWrapper style={{ height: 300, width: '100%' }}>
                                <DataGrid
                                    rows={assetAllocationData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={[
                                        { field: 'assetId', headerName: 'Asset ID', width: 100 },
                                        { field: 'assignedDepartment', headerName: 'Department', width: 150 },
                                    ]}
                                    pageSize={5}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Asset Condition Report
                            </Typography>
                            <DataGridWrapper style={{ height: 300, width: '100%' }}>
                                <DataGrid
                                    rows={assetConditionData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={[
                                        { field: 'assetId', headerName: 'Asset ID', width: 100 },
                                        { field: 'condition', headerName: 'Condition', width: 120 },
                                        { field: 'maintenanceHistory', headerName: 'Maintenance History', width: 250 },
                                    ]}
                                    pageSize={5}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                </Grid>
            </TabPanel>

            {/* ---------------- Financial Reports ---------------- */}
            <TabPanel value={tabIndex} index={2}>
                <Grid container spacing={3}>
                    {/* Auction Proceeds (reuse auctionsData) */}
                    <Grid item xs={12} md={6}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Auction Proceeds Report
                            </Typography>
                            <ChartContainer>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={auctionsData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="auctionDate" />
                                        <YAxis label={{ value: 'Revenue ($)', angle: -90, position: 'insideLeft' }} />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="revenue" stroke="#ff7300" name="Revenue" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </SectionPaper>
                    </Grid>
                    {/* Commission and Fees Report */}
                    <Grid item xs={12} md={6}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Commission and Fees Report
                            </Typography>
                            <ChartContainer>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={commissionFeesData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis
                                            dataKey="auctionId"
                                            label={{ value: 'Auction ID', position: 'insideBottom', offset: -5 }}
                                        />
                                        <YAxis label={{ value: 'Amount ($)', angle: -90, position: 'insideLeft' }} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="commissionPaid" fill="#8884d8" name="Commission Paid" />
                                        <Bar dataKey="fees" fill="#82ca9d" name="Fees" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </SectionPaper>
                    </Grid>
                    {/* Expense Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Expense Report
                            </Typography>
                            <DataGridWrapper style={{ height: 350, width: '100%' }}>
                                <DataGrid
                                    rows={expenseData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={[
                                        { field: 'expenseId', headerName: 'Expense ID', width: 110 },
                                        { field: 'description', headerName: 'Description', width: 200 },
                                        { field: 'cost', headerName: 'Cost ($)', width: 130 },
                                        { field: 'date', headerName: 'Date', width: 120 },
                                    ]}
                                    pageSize={5}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    {/* Accounts Receivable Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Accounts Receivable Report
                            </Typography>
                            <DataGridWrapper style={{ height: 350, width: '100%' }}>
                                <DataGrid
                                    rows={accountsReceivableData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={[
                                        { field: 'transactionId', headerName: 'Transaction ID', width: 130 },
                                        { field: 'buyer', headerName: 'Buyer', width: 130 },
                                        { field: 'outstandingAmount', headerName: 'Outstanding ($)', width: 150 },
                                        { field: 'dueDate', headerName: 'Due Date', width: 120 },
                                    ]}
                                    pageSize={5}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    {/* Tax and Compliance Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Tax and Compliance Report
                            </Typography>
                            <DataGridWrapper style={{ height: 350, width: '100%' }}>
                                <DataGrid
                                    rows={taxComplianceData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={[
                                        { field: 'transactionId', headerName: 'Transaction ID', width: 130 },
                                        { field: 'taxObligation', headerName: 'Tax Obligation ($)', width: 150 },
                                        { field: 'vat', headerName: 'VAT ($)', width: 130 },
                                        { field: 'other', headerName: 'Other ($)', width: 130 },
                                    ]}
                                    pageSize={5}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                </Grid>
            </TabPanel>

            {/* ---------------- Compliance & Audit Reports ---------------- */}
            <TabPanel value={tabIndex} index={3}>
                <Grid container spacing={3}>
                    {/* Transaction Audit Trail Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Transaction Audit Trail Report
                            </Typography>
                            <DataGridWrapper style={{ height: 350, width: '100%' }}>
                                <DataGrid
                                    rows={transactionAuditData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={[
                                        { field: 'transactionId', headerName: 'Transaction ID', width: 150 },
                                        { field: 'activity', headerName: 'Activity', width: 150 },
                                        { field: 'timestamp', headerName: 'Timestamp', width: 200 },
                                    ]}
                                    pageSize={5}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    {/* User Access and Activity Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                User Access and Activity Report
                            </Typography>
                            <DataGridWrapper style={{ height: 350, width: '100%' }}>
                                <DataGrid
                                    rows={userActivityData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={[
                                        { field: 'userId', headerName: 'User ID', width: 100 },
                                        { field: 'action', headerName: 'Action', width: 150 },
                                        { field: 'timestamp', headerName: 'Timestamp', width: 200 },
                                    ]}
                                    pageSize={5}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    {/* Regulatory Compliance Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Regulatory Compliance Report
                            </Typography>
                            <DataGridWrapper style={{ height: 300, width: '100%' }}>
                                <DataGrid
                                    rows={regulatoryComplianceData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={[
                                        { field: 'regulationId', headerName: 'Regulation ID', width: 150 },
                                        { field: 'status', headerName: 'Status', width: 150 },
                                        { field: 'remarks', headerName: 'Remarks', width: 250 },
                                    ]}
                                    pageSize={5}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                </Grid>
            </TabPanel>

            {/* ---------------- Customer & Vendor Reports ---------------- */}
            <TabPanel value={tabIndex} index={4}>
                <Grid container spacing={3}>
                    {/* Bidder Profile Report */}
                    <Grid item xs={12} md={6}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Bidder Profile Report
                            </Typography>
                            <DataGridWrapper style={{ height: 350, width: '100%' }}>
                                <DataGrid
                                    rows={bidderProfileData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={[
                                        { field: 'bidder', headerName: 'Bidder', width: 130 },
                                        { field: 'age', headerName: 'Age', width: 90 },
                                        { field: 'location', headerName: 'Location', width: 150 },
                                        { field: 'totalAuctions', headerName: 'Auctions Participated', width: 180 },
                                    ]}
                                    pageSize={5}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    {/* Vendor Performance Report */}
                    <Grid item xs={12} md={6}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Vendor Performance Report
                            </Typography>
                            <DataGridWrapper style={{ height: 350, width: '100%' }}>
                                <DataGrid
                                    rows={vendorPerformanceData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={[
                                        { field: 'vendorId', headerName: 'Vendor ID', width: 120 },
                                        { field: 'reliabilityScore', headerName: 'Reliability Score', width: 150 },
                                        { field: 'deliveryPerformance', headerName: 'Delivery (%)', width: 150 },
                                        { field: 'assetQuality', headerName: 'Asset Quality', width: 150 },
                                    ]}
                                    pageSize={5}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    {/* Customer Satisfaction Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Customer Satisfaction Report
                            </Typography>
                            <DataGridWrapper style={{ height: 350, width: '100%' }}>
                                <DataGrid
                                    rows={customerSatisfactionData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={[
                                        { field: 'feedbackId', headerName: 'Feedback ID', width: 130 },
                                        { field: 'rating', headerName: 'Rating', width: 100 },
                                        { field: 'comments', headerName: 'Comments', width: 300 },
                                    ]}
                                    pageSize={5}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                </Grid>
            </TabPanel>

            {/* ---------------- Forecasting & Analytics Reports ---------------- */}
            <TabPanel value={tabIndex} index={5}>
                <Grid container spacing={3}>
                    {/* Market Trends Analysis Report (Line Chart) */}
                    <Grid item xs={12} md={6}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Market Trends Analysis Report
                            </Typography>
                            <ChartContainer>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={marketTrendsData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" />
                                        <YAxis label={{ value: 'Value', angle: -90, position: 'insideLeft' }} />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="priceFluctuation" stroke="#ff7300" name="Price Fluctuation" />
                                        <Line type="monotone" dataKey="demandPattern" stroke="#8884d8" name="Demand Pattern" />
                                        <Line type="monotone" dataKey="assetPerformance" stroke="#82ca9d" name="Asset Performance" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </SectionPaper>
                    </Grid>
                    {/* Auction Success Rate Report (Bar Chart) */}
                    <Grid item xs={12} md={6}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Auction Success Rate Report
                            </Typography>
                            <ChartContainer>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={auctionSuccessRateData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis
                                            dataKey="eventId"
                                            label={{ value: 'Event ID', position: 'insideBottom', offset: -5 }}
                                        />
                                        <YAxis label={{ value: 'Count', angle: -90, position: 'insideLeft' }} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="soldItems" fill="#82ca9d" name="Sold Items" />
                                        <Bar dataKey="unsoldItems" fill="#ff7300" name="Unsold Items" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </SectionPaper>
                    </Grid>
                    {/* Predictive Pricing Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Predictive Pricing Report
                            </Typography>
                            <DataGridWrapper style={{ height: 350, width: '100%' }}>
                                <DataGrid
                                    rows={predictivePricingData.map((row, index) => ({ id: index + 1, ...row }))}
                                    columns={[
                                        { field: 'auctionId', headerName: 'Auction ID', width: 130 },
                                        { field: 'recommendedPrice', headerName: 'Recommended Price ($)', width: 200 },
                                    ]}
                                    pageSize={5}
                                />
                            </DataGridWrapper>
                        </SectionPaper>
                    </Grid>
                    {/* Liquidity Report */}
                    <Grid item xs={12}>
                        <SectionPaper>
                            <Typography variant="h6" gutterBottom>
                                Liquidity Report
                            </Typography>
                            <ChartContainer>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={liquidityData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis
                                            dataKey="assetId"
                                            label={{ value: 'Asset ID', position: 'insideBottom', offset: -5 }}
                                        />
                                        <YAxis label={{ value: 'Days to Sell', angle: -90, position: 'insideLeft' }} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="daysToSell" fill="#8884d8" name="Days to Sell" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </SectionPaper>
                    </Grid>
                </Grid>
            </TabPanel>
            <TabPanel value={tabIndex} index={6}>
                <Typography variant="h6" gutterBottom>
                    RIAL DASHBOARDT
                </Typography>


                <TrialReport />

            </TabPanel>
        </Root>
    );
}
