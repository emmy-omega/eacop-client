import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    Box,
    Grid,
    Chip,
    Card,
    CardHeader,
    CardContent,
    Typography
} from '@mui/material';
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

import ReportsApis from '../apis/ReportsApis';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';

const COLORS = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#8A2BE2",
    "#FF69B4",
];

const CustomLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent
}) => {
    const RADIAN = Math.PI / 180;
    const radius = 25 + innerRadius + (outerRadius - innerRadius) / 2;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
        <text
            x={x}
            y={y}
            fill="#fff"
            textAnchor={x > cx ? 'start' : 'end'}
            dominantBaseline="central"
            style={{ fontSize: '0.8rem', fontWeight: 'bold' }}
        >
            {`${(percent * 100).toFixed(0)}%`}
        </text>
    );
};

const TotalAssetsSummary = () => {
    const [assetStatusData, setAssetStatusData] = useState([]);
    const navigate = useNavigate();


    useEffect(() => {
        const fetchAssets = async () => {
            try {
                const data = await ReportsApis.getAssetsSummary();

                setAssetStatusData(data || []);
            } catch (error) {
                console.error(error);
            }
        };

        fetchAssets();
    }, []);

    const handleViewAllAssets = () => {
        navigate('/reports/assets_reports'); // Redirects to the AssetsReport page
    };

    // Calculate total
    const totalAssets = assetStatusData.reduce((sum, item) => sum + item.value, 0);

    return (
        <Card
            sx={{
                borderRadius: 2,
                boxShadow: 3,
                overflow: 'visible',
                paddingBottom: 2,
            }}
        >
            {/* <CardHeader
                title={
                    <Box>
                        <Box display="flex" alignItems="center">
                            <Inventory2OutlinedIcon sx={{ color: '#1976d2', mr: 1 }} />
                            <Typography variant="h6" component="div" fontWeight="bold">
                                Total Assets Summary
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
                        label="View All Assets"
                        onClick={handleViewAllAssets}
                        icon={<Inventory2OutlinedIcon />}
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
            /> */}

            <CardContent sx={{ pt: 0 }}>
                <Grid container spacing={2}>
                    {/* Left side: Pie Chart */}
                    <Grid item xs={12} md={6}>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={assetStatusData}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={3}
                                    label={CustomLabel}
                                    animationBegin={100}
                                    animationDuration={800}
                                >
                                    {assetStatusData.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                                {/* Removed default <Legend/> so we can create our own legend on the right */}
                            </PieChart>
                        </ResponsiveContainer>
                    </Grid>

                    {/* Right side: Custom Legend and Totals */}
                    <Grid item xs={12} md={6}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center' }}>
                            {/* Total count */}
                            <Typography variant="h6" sx={{ mb: 2 }}>
                                Total Assets: {totalAssets}
                            </Typography>

                            {/* Legend list */}
                            {assetStatusData.map((item, index) => (
                                <Box
                                    key={item.name}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        mb: 1
                                    }}
                                >
                                    {/* Color circle */}
                                    <Box
                                        sx={{
                                            width: 16,
                                            height: 16,
                                            borderRadius: '50%',
                                            backgroundColor: COLORS[index % COLORS.length],
                                            mr: 1.5,
                                        }}
                                    />
                                    {/* Name and value */}
                                    <Typography variant="body1">
                                        {item.name}: <strong>{item.value}</strong>
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};

export default TotalAssetsSummary;
