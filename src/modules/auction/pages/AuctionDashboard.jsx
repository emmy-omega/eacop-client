import React, { useEffect, useState } from 'react';
import {
    Grid,
    Paper,
    Typography,
    Box,
    Card,
    CardContent,
    Chip
} from '@mui/material';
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
import AuctionIcon from '@mui/icons-material/Gavel';
import AccessTimeIcon from '@mui/icons-material/AccessTime'; // time icon for the chip
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import useAuth from '../../../hooks/useAuth';
import EventIcon from "@mui/icons-material/Event";
import ScheduleIcon from "@mui/icons-material/Schedule";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";

const AuctionDashboard = () => {
    const [plan, setPlan] = useState(null);
    const [isFetching, setIsFetching] = useState(false);
    const [error, setError] = useState(null);
    const { state } = useAuth();
    const user = state.user;

    // Data for Pie Chart (lot statuses)
    const [statusData, setStatusData] = useState([]);

    // State to store time remaining
    const [timeRemaining, setTimeRemaining] = useState({
        months: 0,
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0
    });

    // Helper: Calculate the remaining time
    const calculateTimeRemaining = (closeDate) => {
        const now = new Date().getTime();
        const end = new Date(closeDate).getTime();
        const distance = end - now;

        if (distance <= 0) {
            return { months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
        }

        const totalSeconds = Math.floor(distance / 1000);
        const totalMinutes = Math.floor(totalSeconds / 60);
        const totalHours = Math.floor(totalMinutes / 60);
        let days = Math.floor(totalHours / 24);

        // Approximate months by dividing total days by 30
        let months = Math.floor(days / 30);
        days = days % 30;

        const hours = totalHours % 24;
        const minutes = totalMinutes % 60;
        const seconds = totalSeconds % 60;

        return { months, days, hours, minutes, seconds };
    };

    // Fetch running auction plan and prepare chart data
    useEffect(() => {
        let isMounted = true;

        const fetchPlan = async () => {
            setIsFetching(true);
            try {
                const result = await AuctionPlanApis.getRunningPlan();
                if (isMounted) {
                    setPlan(result.data);

                    // If we have lots, build chart data for lot statuses
                    if (result.data?.lots) {
                        const statusCount = result.data.lots.reduce((acc, lot) => {
                            const status = lot.status;
                            acc[status] = (acc[status] || 0) + 1;
                            return acc;
                        }, {});

                        const chartData = Object.keys(statusCount).map((status) => ({
                            name: status,
                            value: statusCount[status]
                        }));
                        setStatusData(chartData);
                    }
                }
            } catch (err) {
                if (isMounted) setError(err.message);
            } finally {
                if (isMounted) setIsFetching(false);
            }
        };

        fetchPlan();

        return () => {
            isMounted = false;
        };
    }, []);

    // Update the time remaining every second (only if plan && plan.closeDate exist)
    useEffect(() => {
        if (!plan || !plan.closeDate) {
            setTimeRemaining({ months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 });
            return;
        }

        const timer = setInterval(() => {
            setTimeRemaining(calculateTimeRemaining(plan.closeDate));
        }, 1000);

        return () => clearInterval(timer);
    }, [plan]);

    // A reusable function to render metric cards
    const renderMetricCard = (title, value) => (
        <Card
            sx={{
                p: 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                boxShadow: 3
            }}
        >
            <CardContent>
                <Typography variant="h6" color="textSecondary">
                    {title}
                </Typography>
                <Typography variant="h4" color="primary">
                    {value}
                </Typography>
            </CardContent>
        </Card>
    );

    if (isFetching) {
        return <Typography variant="h5">Loading Dashboard...</Typography>;
    }
    if (error) {
        return (
            <Typography variant="h5" color="error">
                {error}
            </Typography>
        );
    }
    if (!plan) {
        return <Typography variant="h5">No running auction plan available</Typography>;
    }

    // Prepare data for the reserve price bar chart
    const reservePriceData = plan.lots
        ? plan.lots.map((lot) => ({
            name:
                lot.description.length > 15
                    ? lot.description.substring(0, 15) + '...'
                    : lot.description,
            reservePrice: lot.reservePrice
        }))
        : [];

    // Colors for the pie chart slices
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#845EC2', '#FF6F91'];

    // Compute key metrics
    const totalLots = plan.lots ? plan.lots.length : 0;
    const availableLots = plan.lots
        ? plan.lots.filter((lot) => lot.status === 'AVAILABLE').length
        : 0;
    const nonAvailableLots = totalLots - availableLots;

    return (
        <Box p={2}>
            {/* Header */}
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
                            sx={{
                                fontWeight: 600,
                                display: 'flex',
                                alignItems: 'center'
                            }}
                        >
                            <AuctionIcon sx={{ mr: 1, color: 'primary.main' }} />
                            Auction Dashboard
                        </Typography>
                        <Typography variant="subtitle1" sx={{ mt: 1 }}>
                            Overview of the current auction plan and lot performance.
                        </Typography>
                    </Box>
                    <Box>
                        <img src={URALogo} alt="URA Logo" width="80" />
                    </Box>
                </Box>
            </Paper>

            {/* Auction Plan Summary */}
            <Paper elevation={2} sx={{ p: 1, mb: 2, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
                    Auction Plan Details
                </Typography>

                <Grid container spacing={2} alignItems="center">
                    {/* Left Section */}
                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" sx={{ display: "flex", alignItems: "center" }}>
                            <CalendarMonthIcon sx={{ color: "primary.main", mr: 1 }} />
                            <strong>Plan:</strong> {plan.year}/{plan.serialNbr}
                        </Typography>
                        <Typography variant="body2" sx={{ display: "flex", alignItems: "center" }}>
                            <EventIcon sx={{ color: "secondary.main", mr: 1 }} />
                            <strong>Financial Year:</strong> {plan.financialYear}
                        </Typography>
                        <Typography variant="body2">
                            <strong>Description:</strong> {plan.description}
                        </Typography>

                        {/* Status as a Chip */}
                        <Chip
                            label={plan.status}
                            color={plan.status === "Active" ? "success" : "warning"}
                            sx={{ fontSize: "0.85rem", fontWeight: "bold", mt: 1 }}
                        />
                    </Grid>

                    {/* Right Section - Chronological Dates */}
                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" sx={{ display: "flex", alignItems: "center" }}>
                            <ScheduleIcon sx={{ color: "success.main", mr: 1 }} />
                            <strong>Start:</strong> {new Date(plan.startDate).toLocaleDateString()}
                        </Typography>
                        <Typography variant="body2" sx={{ display: "flex", alignItems: "center" }}>
                            <ScheduleIcon sx={{ color: "info.main", mr: 1 }} />
                            <strong>View:</strong> {new Date(plan.viewDate).toLocaleDateString()}
                        </Typography>
                        <Typography variant="body2" sx={{ display: "flex", alignItems: "center" }}>
                            <ScheduleIcon sx={{ color: "warning.main", mr: 1 }} />
                            <strong>Bid:</strong> {new Date(plan.bidDate).toLocaleDateString()}
                        </Typography>
                        <Typography variant="body2" sx={{ display: "flex", alignItems: "center" }}>
                            <ScheduleIcon sx={{ color: "error.main", mr: 1 }} />
                            <strong>Close:</strong> {new Date(plan.closeDate).toLocaleDateString()}
                        </Typography>
                    </Grid>

                    {/* Time Remaining - Right Aligned */}
                    <Grid item xs={12} display="flex" justifyContent="flex-end">
                        <Box sx={{ mt: 1 }}>
                            <Chip
                                icon={<AccessTimeIcon />}
                                label={`${timeRemaining.months}M : ${timeRemaining.days}D : ${timeRemaining.hours}h : ${timeRemaining.minutes}m : ${timeRemaining.seconds}s`}
                                sx={{
                                    fontSize: "0.9rem",
                                    fontWeight: "bold",
                                    padding: "0.3rem",
                                    backgroundColor: "primary.main",
                                    color: "#fff",
                                }}
                            />
                        </Box>
                    </Grid>
                </Grid>
            </Paper>

            {/* Metrics Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} md={4}>
                    {renderMetricCard('Total Lots', totalLots)}
                </Grid>
                <Grid item xs={12} md={4}>
                    {renderMetricCard('Available Lots', availableLots)}
                </Grid>
                <Grid item xs={12} md={4}>
                    {renderMetricCard('Other Lots', nonAvailableLots)}
                </Grid>
            </Grid>

            {/* Charts */}
            <Grid container spacing={3}>
                {/* Pie Chart: Lot Status Distribution */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={3} sx={{ p: 2, borderRadius: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>
                            Lot Status Distribution
                        </Typography>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    label
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* Bar Chart: Reserve Prices per Lot */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={3} sx={{ p: 2, borderRadius: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>
                            Reserve Prices per Lot
                        </Typography>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={reservePriceData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="reservePrice" fill="#82ca9d" />
                            </BarChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default AuctionDashboard;
