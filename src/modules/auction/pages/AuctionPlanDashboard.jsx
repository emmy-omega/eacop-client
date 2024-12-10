import React, { useEffect, useState } from "react";
import { Grid, Box, Typography, Paper, Button } from "@mui/material";

const AuctionPlanDashboard = () => {
    const [auctionPlans, setAuctionPlans] = useState([]);

    useEffect(() => {
        const storedPlans = JSON.parse(localStorage.getItem("auctionPlans")) || [];
        setAuctionPlans(storedPlans);
    }, []);

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                All Auctions
            </Typography>
            <Grid container spacing={3}>
                {auctionPlans.map((plan, index) => (
                    <Grid item xs={12} md={6} key={index}>
                        <Paper sx={{ p: 2, border: "1px solid #e0e0e0", borderRadius: 2 }}>
                            <Typography variant="h6">{plan.auctionName}</Typography>
                            <Typography variant="body2">Category: {plan.category}</Typography>
                            <Typography variant="body2">Start Date: {plan.startDate?.toString()}</Typography>
                            <Typography variant="body2">End Date: {plan.endDate?.toString()}</Typography>
                            <Typography variant="body2">Starting Bid: {plan.startingBid}</Typography>
                            <Typography variant="body2">Bid Increment: {plan.bidIncrement}</Typography>
                            <Button variant="contained" color="primary" sx={{ mt: 2 }}>
                                View Details
                            </Button>
                        </Paper>
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
};

export default AuctionPlanDashboard;
