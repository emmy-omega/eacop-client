import React, { useEffect, useState } from "react";
import {
    Grid,
    Box,
    Typography,
    Paper,
    TextField,
    MenuItem,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
} from "@mui/material";

const ViewAuctionLots = () => {
    const [auctionLots, setAuctionLots] = useState([]);
    const [auctionPlans, setAuctionPlans] = useState([]);
    const [selectedPlan, setSelectedPlan] = useState("");
    const [selectedLot, setSelectedLot] = useState(null);
    const [openModal, setOpenModal] = useState(false);

    useEffect(() => {
        const storedLots = JSON.parse(localStorage.getItem("auctionLots")) || [];
        const storedPlans = JSON.parse(localStorage.getItem("auctionPlans")) || [];
        setAuctionLots(storedLots);
        setAuctionPlans(storedPlans.filter((plan) => plan.published));
    }, []);

    const handleFilterChange = (event) => {
        setSelectedPlan(event.target.value);
    };

    const filteredLots = selectedPlan
        ? auctionLots.filter((lot) => lot.auctionPlan === selectedPlan)
        : auctionLots;

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                View Auction Lots
            </Typography>
            <TextField
                select
                label="Filter by Auction Plan"
                value={selectedPlan}
                onChange={handleFilterChange}
                fullWidth
                sx={{ mb: 3 }}
            >
                {auctionPlans.map((plan) => (
                    <MenuItem key={plan.auctionName} value={plan.auctionName}>
                        {plan.auctionName}
                    </MenuItem>
                ))}
            </TextField>
            <Grid container spacing={3}>
                {filteredLots.map((lot, index) => (
                    <Grid item xs={12} md={6} key={index}>
                        <Paper sx={{ p: 2, border: "1px solid #e0e0e0", borderRadius: 2 }}>
                            <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1 }}>
                                {lot.auctionName}
                            </Typography>
                            <Typography variant="body2">
                                <strong>Description:</strong> {lot.description}
                            </Typography>
                            <Typography variant="body2">
                                <strong>Start Date:</strong>{" "}
                                {new Date(lot.startDate).toLocaleDateString()}
                            </Typography>
                            <Typography variant="body2">
                                <strong>End Date:</strong>{" "}
                                {new Date(lot.endDate).toLocaleDateString()}
                            </Typography>
                            <Button
                                variant="contained"
                                color="primary"
                                sx={{ mt: 2 }}
                                onClick={() => {
                                    setSelectedLot(lot);
                                    setOpenModal(true);
                                }}
                            >
                                View Details
                            </Button>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* Lot Details Modal */}
            <Dialog open={openModal} onClose={() => setOpenModal(false)}>
                <DialogTitle>{selectedLot?.auctionName}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">
                        <strong>Description:</strong> {selectedLot?.description}
                    </Typography>
                    <Typography variant="body2">
                        <strong>Start Date:</strong>{" "}
                        {new Date(selectedLot?.startDate).toLocaleDateString()}
                    </Typography>
                    <Typography variant="body2">
                        <strong>End Date:</strong>{" "}
                        {new Date(selectedLot?.endDate).toLocaleDateString()}
                    </Typography>
                    <Typography variant="body2">
                        <strong>Selected Assets:</strong>{" "}
                        {selectedLot?.selectedAssets
                            .map((asset) => asset.name)
                            .join(", ")}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenModal(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ViewAuctionLots;
