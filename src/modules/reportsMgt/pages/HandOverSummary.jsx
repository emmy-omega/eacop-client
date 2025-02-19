// HandOverSummary.jsx
import React, { useState, useEffect } from 'react';
import {
    Card, CardHeader, Chip,
    CardContent,
    Typography,
    Box,
    Button,
    CircularProgress
} from '@mui/material';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import AuctionPlanApis from 'modules/auction/apis/AuctionPlanApis';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined'

const HandOverSummary = () => {
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchHandoverData = async () => {
            try {
                const rawData = await AuctionPlanApis.getHandoverDetails();

                // 1. Aggregate the total reserve price by status
                const aggregator = {};
                rawData.forEach((handover) => {
                    const status = handover.status;
                    const reservePrice = handover.auctionLot?.reservePrice || 0;
                    if (!aggregator[status]) {
                        aggregator[status] = 0;
                    }
                    aggregator[status] += reservePrice;
                });

                // 2. Convert the aggregator object to an array suitable for recharts
                const finalData = Object.keys(aggregator).map((status) => ({
                    status,
                    totalReservePrice: aggregator[status],
                }));

                setChartData(finalData);
            } catch (error) {
                console.error('Error fetching handover details:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchHandoverData();
    }, []);

    const handleViewDetails = () => {
        // Navigate to the route that shows more detailed auction report data
        navigate('/auction-report-table');
    };

    return (
        <Card
            sx={{
                borderRadius: 2,
                boxShadow: 3,
                overflow: 'visible',
                paddingBottom: 2,
            }}
        >
            <CardHeader
                title={
                    <Box>
                        <Box display="flex" alignItems="center">
                            <AssignmentOutlinedIcon sx={{ color: '#1976d2', mr: 1 }} />
                            <Typography variant="h6" component="div" fontWeight="bold">
                                Handover Lot Status
                            </Typography>
                        </Box>
                        <Box
                            sx={{
                                height: '2px',
                                mt: 0.5,
                                background: 'linear-gradient(to right, #1976d2, #42a5f5)',
                            }}
                        />
                    </Box>
                }
                action={
                    <Chip
                        label="View Lot Details"
                        onClick={handleViewDetails}
                        icon={<AssignmentOutlinedIcon />}
                        sx={{
                            background: 'linear-gradient(to right, #1976d2, #42a5f5)',
                            color: 'white',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            '&:hover': {
                                opacity: 0.85,
                            },
                        }}
                    />
                }
                sx={{ pb: 0 }}
            />
            <CardContent>


                {loading ? (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            height: 250
                        }}
                    >
                        <CircularProgress />
                    </Box>
                ) : (
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart
                            data={chartData}
                            margin={{ top: 20, right: 20, bottom: 5, left: 0 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="status" />
                            {/* Format the Y-axis to show in Millions (e.g., $1.2M) */}
                            <YAxis
                                tickFormatter={(value) =>
                                    `UG${(value / 1000000).toFixed(1)}M`
                                }
                            />
                            {/* Tooltip: show actual numeric value with commas */}
                            <Tooltip
                                formatter={(value) =>
                                    `UGX${Number(value).toLocaleString()}`
                                }
                            />
                            <Legend />
                            <Bar
                                dataKey="totalReservePrice"
                                fill="#82ca9d"
                                name="Total Reserve Price"
                            />
                        </BarChart>
                    </ResponsiveContainer>
                )}


            </CardContent>
        </Card>
    );
};

export default HandOverSummary;
