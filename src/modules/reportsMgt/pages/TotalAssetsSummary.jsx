// src/components/assets-search-page/SearchComponent.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography
} from '@mui/material';
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

import ReportsApis from '../apis/ReportsApis';

const COLORS = [
    "#0088FE", // Blue
    "#00C49F", // Green
    "#FFBB28", // Yellow
    "#FF8042", // Orange
    "#8A2BE2", // BlueViolet
    "#FF69B4", // HotPink
];

const CustomLabel = ({ name, value }) => {
    return `${name} (${value})`;
};

const TotalAssetsSummary = () => {
    const [assetStatusData, setAssetStatusData] = useState([]);

    useEffect(() => {
        const fetchAssets = async () => {
            try {
                const data = await ReportsApis.getAssetsSummary();
                // data should be in the format: [{ name: 'Active', value: 100 }, { name: 'Inactive', value: 50 }, ...]
                setAssetStatusData(data || []);
            } catch (error) {
                console.error(error);
            }
        };

        fetchAssets();
    }, []);

    return (
        <Box >
            {/* Wrap everything in a Card for a professional look */}



            <Grid item xs={12} md={6}>
                <ResponsiveContainer width="150%" height={250}>
                    <PieChart>
                        <Pie
                            data={assetStatusData}
                            dataKey="value"
                            nameKey="name"
                            // Create a donut chart appearance
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={3}
                            label={CustomLabel}
                            // Simple animation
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
                        {/* A tooltip for hovering info */}
                        <Tooltip />
                        {/* A legend so users can see what each color represents */}
                        <Legend
                            verticalAlign="bottom"
                            height={30}
                            iconType="circle"
                            align="center"
                        />
                    </PieChart>
                </ResponsiveContainer>
            </Grid>

        </Box>
    );
};

export default TotalAssetsSummary;
