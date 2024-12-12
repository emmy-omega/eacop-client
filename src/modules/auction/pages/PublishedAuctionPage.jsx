import React, { useState, useEffect } from "react";
import {
    Box,
    Typography,
    Grid,
    Paper,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Autocomplete,
    TextField,
    Snackbar,
    Alert,
} from "@mui/material";
import { useLocation } from "react-router-dom";

const PublishedAuctionPage = () => {
    const location = useLocation();
    const { plan } = location.state || {};
    const [auctionLots, setAuctionLots] = useState([]);
    const [selectedLot, setSelectedLot] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [assets, setAssets] = useState([]);
    const [selectedAssets, setSelectedAssets] = useState([]);
    const [snackbarMessage, setSnackbarMessage] = useState("");
    const [snackbarOpen, setSnackbarOpen] = useState(false);

    useEffect(() => {
        const storedLots = JSON.parse(localStorage.getItem("auctionLots")) || [];
        const filteredLots = storedLots.filter((lot) => lot.auctionPlan === plan.auctionName);
        setAuctionLots(filteredLots);

        // Mock assets list
        setAssets([
            { id: 1, name: "Asset A" },
            { id: 2, name: "Asset B" },
            { id: 3, name: "Asset C" },
            { id: 4, name: "Asset D" },
        ]);
    }, [plan.auctionName]);

    const handleAddAssets = () => {
        const updatedLots = auctionLots.map((lot) =>
            lot.auctionLotName === selectedLot.auctionLotName
                ? { ...lot, selectedAssets: [...lot.selectedAssets, ...selectedAssets] }
                : lot
        );
        setAuctionLots(updatedLots);
        localStorage.setItem("auctionLots", JSON.stringify(updatedLots));
        setSnackbarMessage("Assets added successfully!");
        setSnackbarOpen(true);
        setOpenDialog(false);
    };

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                {plan.auctionName}
            </Typography>
            <Typography variant="body2" sx={{ mb: 3 }}>
                <strong>Description:</strong> {plan.description}
            </Typography>
            <Typography variant="body2" sx={{ mb: 3 }}>
                <strong>Financial Year:</strong> {plan.financialYear}
            </Typography>
            <Grid container spacing={3}>
                {auctionLots.map((lot, index) => (
                    <Grid item xs={12} md={6} key={index}>
                        <Paper sx={{ p: 2, border: "1px solid #e0e0e0", borderRadius: 2 }}>
                            <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1 }}>
                                {lot.auctionLotName}
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                                <strong>Description:</strong> {lot.description}
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                                <strong>Assets:</strong>{" "}
                                {lot.selectedAssets.map((asset) => asset.name).join(", ") || "None"}
                            </Typography>
                            <Button
                                variant="contained"
                                color="secondary"
                                sx={{ mt: 2 }}
                                onClick={() => {
                                    setSelectedLot(lot);
                                    setOpenDialog(true);
                                }}
                            >
                                Add Assets
                            </Button>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* Add Assets Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                <DialogTitle>Add Assets to {selectedLot?.auctionLotName}</DialogTitle>
                <DialogContent>
                    <Autocomplete
                        multiple
                        options={assets}
                        getOptionLabel={(option) => option.name}
                        onChange={(event, newValue) => setSelectedAssets(newValue)}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Select Assets"
                                placeholder="Search or select assets"
                            />
                        )}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button variant="contained" color="primary" onClick={handleAddAssets}>
                        Add Assets
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar */}
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={3000}
                onClose={() => setSnackbarOpen(false)}
            >
                <Alert
                    onClose={() => setSnackbarOpen(false)}
                    severity="success"
                    sx={{ width: "100%" }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default PublishedAuctionPage;
