import React, { useEffect, useState } from "react";
import { Grid, Box, Typography, Paper, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

const PublishedAuctions = () => {
    const [auctionPlans, setAuctionPlans] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const storedPlans = JSON.parse(localStorage.getItem("auctionPlans")) || [];
        const publishedPlans = storedPlans.filter((plan) => plan.published);
        setAuctionPlans(publishedPlans);
    }, []);

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                Published Auctions
            </Typography>
            <Grid container spacing={3}>
                {auctionPlans.length > 0 ? (
                    auctionPlans.map((plan, index) => (
                        <Grid item xs={12} md={6} key={index}>
                            <Paper sx={{ p: 2, border: "1px solid #e0e0e0", borderRadius: 2 }}>
                                <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1 }}>
                                    {plan.auctionName}
                                </Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}>
                                    <strong>Description:</strong> {plan.description}
                                </Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}>
                                    <strong>Financial Year:</strong> {plan.financialYear}
                                </Typography>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    sx={{ mt: 2 }}
                                    onClick={() =>
                                        navigate("/auction/published-auctions-single", { state: { plan } })
                                    }
                                >
                                    View Details
                                </Button>
                            </Paper>
                        </Grid>
                    ))
                ) : (
                    <Grid item xs={12}>
                        <Typography variant="body1" sx={{ textAlign: "center" }}>
                            No published auctions available.
                        </Typography>
                    </Grid>
                )}
            </Grid>
        </Box>
    );
};

export default PublishedAuctions;
