import React, { useEffect, useState } from 'react';
import {
    Box,
    Grid,
    Paper,
    Typography,
    Card,
    CardContent,
    Table,
    TableContainer,
    TableHead,
    TableRow,
    TableCell,
    TableBody
} from '@mui/material';
import { Assignment as AssetIcon } from '@mui/icons-material';
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from 'recharts';
import AuctionPlanApis from '../apis/AuctionPlanApis';

const AssetDashboard = () => {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch all assets (using the batch API)
    useEffect(() => {
        const fetchAssets = async () => {
            setLoading(true);
            try {
                // Assume getAllAssetsBatch returns an array of assets
                const result = await AuctionPlanApis.getAllAssetsBatch();
                setAssets(result || []);
            } catch (err) {
                console.error('Error fetching assets:', err);
                setError('Error fetching assets');
            } finally {
                setLoading(false);
            }
        };

        fetchAssets();
    }, []);

    // --- Metrics Calculations ---

    const totalAssets = assets.length;
    const draftedCount = assets.filter((asset) => asset.status === 'DRAFTED').length;
    const submittedCount = assets.filter((asset) => asset.status === 'SUBMITTED').length;
    const approvedCount = assets.filter((asset) => asset.status === 'APPROVED').length;
    const rejectedCount = assets.filter((asset) => asset.status === 'REJECTED').length;

    // Top 6 assets by highest reserve price (descending order)
    const topSixAssets = [...assets]
        .sort((a, b) => b.reservePrice - a.reservePrice)
        .slice(0, 6);

    // --- Chart Data Calculations ---

    // Assets by Assignee (assumes an "assignee" field; if missing, uses "Unassigned")
    const assetsByAssigneeMap = {};
    assets.forEach((asset) => {
        const assignee = asset.assignee || 'Unassigned';
        assetsByAssigneeMap[assignee] = (assetsByAssigneeMap[assignee] || 0) + 1;
    });
    const assetsByAssignee = Object.keys(assetsByAssigneeMap).map((key) => ({
        name: key,
        count: assetsByAssigneeMap[key]
    }));

    // Assets Valuation per Department (using assetCategory as department)
    const assetsByDepartmentMap = {};
    assets.forEach((asset) => {
        const department = asset.assetCategory || 'Unknown';
        if (!assetsByDepartmentMap[department]) {
            assetsByDepartmentMap[department] = { totalValuation: 0, count: 0 };
        }
        assetsByDepartmentMap[department].totalValuation += asset.reservePrice;
        assetsByDepartmentMap[department].count += 1;
    });
    const assetsByDepartment = Object.keys(assetsByDepartmentMap).map((key) => ({
        department: key,
        totalValuation: assetsByDepartmentMap[key].totalValuation,
        count: assetsByDepartmentMap[key].count
    }));

    // Colors for the charts
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#845EC2', '#FF6F91'];

    // --- Rendering ---

    if (loading) return <Typography variant="h5">Loading Dashboard...</Typography>;
    if (error) return <Typography variant="h5" color="error">{error}</Typography>;

    return (
        <Box p={2}>
            {/* Dashboard Header */}
            <Paper
                elevation={3}
                sx={{
                    p: 3,
                    mb: 3,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #e0f7fa, #80deea)'
                }}
            >
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                        <Typography
                            variant="h4"
                            sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}
                        >
                            <AssetIcon sx={{ mr: 1, color: 'primary.main' }} />
                            Asset Dashboard
                        </Typography>
                        <Typography variant="subtitle1" sx={{ mt: 1 }}>
                            Overview of asset metrics, valuations, and assignments.
                        </Typography>
                    </Box>
                </Box>
            </Paper>

            {/* Metric Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} md={3}>
                    <Card sx={{ p: 2, textAlign: 'center', boxShadow: 3 }}>
                        <CardContent>
                            <Typography variant="h6" color="textSecondary">
                                Total Assets
                            </Typography>
                            <Typography variant="h4" color="primary">
                                {totalAssets}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={3}>
                    <Card sx={{ p: 2, textAlign: 'center', boxShadow: 3 }}>
                        <CardContent>
                            <Typography variant="h6" color="textSecondary">
                                Drafted
                            </Typography>
                            <Typography variant="h4" color="primary">
                                {draftedCount}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={3}>
                    <Card sx={{ p: 2, textAlign: 'center', boxShadow: 3 }}>
                        <CardContent>
                            <Typography variant="h6" color="textSecondary">
                                Submitted
                            </Typography>
                            <Typography variant="h4" color="primary">
                                {submittedCount}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={3}>
                    <Card sx={{ p: 2, textAlign: 'center', boxShadow: 3 }}>
                        <CardContent>
                            <Typography variant="h6" color="textSecondary">
                                Approved
                            </Typography>
                            <Typography variant="h4" color="primary">
                                {approvedCount}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Charts Section */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                {/* Bar Chart: Assets by Assignee */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={3} sx={{ p: 2, borderRadius: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>
                            Assets by Assignee
                        </Typography>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={assetsByAssignee}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="count" fill="#82ca9d" />
                            </BarChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* Pie Chart: Asset Valuation by Department */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={3} sx={{ p: 2, borderRadius: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>
                            Asset Valuation by Department
                        </Typography>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={assetsByDepartment}
                                    dataKey="totalValuation"
                                    nameKey="department"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    label
                                >
                                    {assetsByDepartment.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value) =>
                                        new Intl.NumberFormat('en-US', {
                                            style: 'currency',
                                            currency: 'USD'
                                        }).format(value)
                                    }
                                />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>
            </Grid>

            {/* Top 6 Assets by Reserve Price Table */}
            <Paper elevation={3} sx={{ p: 2, borderRadius: 2, mb: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                    Top 6 Assets by Highest Reserve Price
                </Typography>
                <TableContainer>
                    <Table>
                        <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                            <TableRow>
                                <TableCell>Asset Number</TableCell>
                                <TableCell>Category</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>Location</TableCell>
                                <TableCell align="right">Reserve Price</TableCell>
                                <TableCell>Status</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {topSixAssets.map((asset) => (
                                <TableRow key={asset.assetNumber}>
                                    <TableCell>{asset.assetNumber}</TableCell>
                                    <TableCell>{asset.assetCategory}</TableCell>
                                    <TableCell>{asset.assetDescription}</TableCell>
                                    <TableCell>{asset.location}</TableCell>
                                    <TableCell align="right">
                                        {new Intl.NumberFormat('en-US', {
                                            style: 'currency',
                                            currency: 'USD'
                                        }).format(asset.reservePrice)}
                                    </TableCell>
                                    <TableCell>{asset.status}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Assets Valuation Report Table (by Department) */}
            <Paper elevation={3} sx={{ p: 2, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                    Assets Valuation Report by Department
                </Typography>
                <TableContainer>
                    <Table>
                        <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                            <TableRow>
                                <TableCell>Department</TableCell>
                                <TableCell align="right">Total Valuation</TableCell>
                                <TableCell align="right">Asset Count</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {assetsByDepartment.map((dept) => (
                                <TableRow key={dept.department}>
                                    <TableCell>{dept.department}</TableCell>
                                    <TableCell align="right">
                                        {new Intl.NumberFormat('en-US', {
                                            style: 'currency',
                                            currency: 'USD'
                                        }).format(dept.totalValuation)}
                                    </TableCell>
                                    <TableCell align="right">{dept.count}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
};

export default AssetDashboard;
