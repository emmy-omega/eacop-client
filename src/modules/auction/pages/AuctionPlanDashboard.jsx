import React, { useEffect, useState } from "react";
import {
    Grid,
    Box,
    Typography,
    Paper,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Snackbar,
    Alert,
    Chip,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

const AuctionPlanDashboard = () => {
    const [auctionPlans, setAuctionPlans] = useState([]);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [openModal, setOpenModal] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState("");
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [auctionLots, setAuctionLots] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const storedPlans = JSON.parse(localStorage.getItem("auctionPlans")) || [];
        setAuctionPlans(storedPlans);

        const storedLots = JSON.parse(localStorage.getItem("auctionLots")) || [];
        setAuctionLots(storedLots);
    }, []);

    const handleViewDetails = (plan) => {
        setSelectedPlan(plan);
        setOpenModal(true);
    };

    const handleDelete = () => {
        const updatedPlans = auctionPlans.filter(
            (plan) => plan.auctionName !== selectedPlan.auctionName
        );
        localStorage.setItem("auctionPlans", JSON.stringify(updatedPlans));
        setAuctionPlans(updatedPlans);
        setSnackbarMessage("Auction plan successfully deleted.");
        setSnackbarOpen(true);
        setOpenModal(false);
    };

    const handlePublish = () => {
        const updatedPlans = auctionPlans.map((plan) =>
            plan.auctionName === selectedPlan.auctionName
                ? { ...plan, published: true }
                : plan
        );
        localStorage.setItem("auctionPlans", JSON.stringify(updatedPlans));
        setAuctionPlans(updatedPlans);
        setSnackbarMessage(`Auction plan "${selectedPlan.auctionName}" has been published for auction.`);
        setSnackbarOpen(true);
        setOpenModal(false);
    };

    const relatedLots = auctionLots.filter(
        (lot) => lot.auctionPlan === selectedPlan?.auctionName
    );

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                All Auctions
            </Typography>
            <Grid container spacing={3}>
                {auctionPlans.length > 0 ? (
                    auctionPlans.map((plan, index) => (
                        <Grid item xs={12} md={6} key={index}>
                            <Paper
                                sx={{
                                    p: 2,
                                    border: "1px solid #e0e0e0",
                                    borderRadius: 2,
                                    position: "relative",
                                }}
                            >
                                <Box
                                    sx={{
                                        position: "absolute",
                                        top: 16,
                                        right: 16,
                                        display: "flex",
                                        gap: 1,
                                    }}
                                >
                                    {plan.new && (
                                        <Chip
                                            label="New"
                                            color="primary"
                                            size="small"
                                            sx={{ fontWeight: "bold" }}
                                        />
                                    )}
                                    {plan.published && (
                                        <Chip
                                            label="Published"
                                            color="success"
                                            size="small"
                                            sx={{ fontWeight: "bold" }}
                                        />
                                    )}
                                </Box>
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
                                    variant="outlined"
                                    size="small"
                                    color="primary"
                                    sx={{ mt: 2 }}
                                    onClick={() => handleViewDetails(plan)}
                                >
                                    View Details
                                </Button>
                            </Paper>
                        </Grid>
                    ))
                ) : (
                    <Grid item xs={12}>
                        <Typography variant="body1" sx={{ textAlign: "center" }}>
                            No auction plans available. Please create one.
                        </Typography>
                    </Grid>
                )}
            </Grid>

            {/* View Details Modal */}
            <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="md" fullWidth>
                <DialogTitle sx={{ fontWeight: "bold", color: "primary.main" }}>
                    {selectedPlan?.auctionName}
                </DialogTitle>
                <DialogContent dividers>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        <strong>Description:</strong> {selectedPlan?.description}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        <strong>Financial Year:</strong> {selectedPlan?.financialYear}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        <strong>Start Date:</strong> {new Date(selectedPlan?.startDate).toLocaleDateString()}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        <strong>View Date:</strong> {new Date(selectedPlan?.viewDate).toLocaleDateString()}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        <strong>Bid Date:</strong> {new Date(selectedPlan?.bidDate).toLocaleDateString()}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        <strong>End Date:</strong> {new Date(selectedPlan?.endDate).toLocaleDateString()}
                    </Typography>
                    <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>
                        Associated Auction Lots
                    </Typography>
                    {relatedLots.length > 0 ? (
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Lot Name</strong></TableCell>
                                    <TableCell><strong>Description</strong></TableCell>
                                    <TableCell><strong>Starting Bid</strong></TableCell>
                                    <TableCell><strong>Bid Increment</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {relatedLots.map((lot, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{lot.auctionLotName}</TableCell>
                                        <TableCell>{lot.description}</TableCell>
                                        <TableCell>{lot.startingBid}</TableCell>
                                        <TableCell>{lot.bidIncrement}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <Typography variant="body2">No auction lots available for this plan.</Typography>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button
                        size="small"
                        variant="contained"
                        color="success"
                        onClick={() => handlePublish()}
                    >
                        Publish
                    </Button>
                    <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => setConfirmDelete(true)}
                    >
                        Delete
                    </Button>
                    <Button
                        size="small"
                        onClick={() => setOpenModal(false)}
                        sx={{ color: "primary.main" }}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    Are you sure you want to delete this auction plan?
                </DialogContent>
                <DialogActions>
                    <Button size="small" onClick={() => setConfirmDelete(false)}>
                        No
                    </Button>
                    <Button
                        size="small"
                        variant="contained"
                        color="error"
                        onClick={() => {
                            handleDelete();
                            setConfirmDelete(false);
                        }}
                    >
                        Yes
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar */}
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={3000}
                onClose={() => setSnackbarOpen(false)}
            >
                <Alert onClose={() => setSnackbarOpen(false)} severity="success" sx={{ width: "100%" }}>
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default AuctionPlanDashboard;
