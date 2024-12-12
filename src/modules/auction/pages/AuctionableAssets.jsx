import React, { useState } from "react";
import {
    Box,
    Button,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Snackbar,
    Alert,
    Tooltip,
    Modal,
    Badge,
} from "@mui/material";
import { Preview } from "@mui/icons-material";

const AuctionableAssets = ({ assets }) => {
    const [currentAsset, setCurrentAsset] = useState(null);
    const [previewModal, setPreviewModal] = useState(false);
    const [auctionableAssets, setAuctionableAssets] = useState(assets);
    const [rejectedAssets, setRejectedAssets] = useState([]);
    const [readyForLotting, setReadyForLotting] = useState([]);
    const [snackbarMessage, setSnackbarMessage] = useState("");
    const [snackbarSeverity, setSnackbarSeverity] = useState("success");
    const [showSnackbar, setShowSnackbar] = useState(false);

    const handleCloseSnackbar = () => {
        setShowSnackbar(false);
    };

    const handlePreview = (asset) => {
        setCurrentAsset(asset);
        setPreviewModal(true);
    };

    const handleApprove = () => {
        const lotNumber = `URA/ASSET/${String(readyForLotting.length + 1).padStart(3, "0")}`;
        const updatedAsset = { ...currentAsset, status: "Ready for Lotting", lotNumber };

        setReadyForLotting((prev) => [...prev, updatedAsset]);
        setAuctionableAssets((prev) => prev.filter((item) => item !== currentAsset));
        setSnackbarMessage(
            `Asset ${currentAsset["Serial Number"]} is now available for lotting as ${lotNumber}.`
        );
        setSnackbarSeverity("success");
        setShowSnackbar(true);
        setPreviewModal(false);

        localStorage.setItem("readyForLotting", JSON.stringify([...readyForLotting, updatedAsset]));
    };

    const handleDisapprove = () => {
        setRejectedAssets((prev) => [...prev, { ...currentAsset, status: "Rejected" }]);
        setAuctionableAssets((prev) => prev.filter((item) => item !== currentAsset));
        setSnackbarMessage(
            `Asset ${currentAsset["Serial Number"]} moved back to Assets Preview as Rejected.`
        );
        setSnackbarSeverity("warning");
        setShowSnackbar(true);
        setPreviewModal(false);
    };

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                Auctionable Assets
            </Typography>
            <TableContainer component={Paper} sx={{ mb: 3 }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Subject of Disposal</TableCell>
                            <TableCell>Department</TableCell>
                            <TableCell>Serial Number</TableCell>
                            <TableCell>Asset Type</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {auctionableAssets && auctionableAssets.length > 0 ? (
                            auctionableAssets.map((asset, index) => (
                                <TableRow key={index}>
                                    <TableCell>{asset["Subject of Disposal"]}</TableCell>
                                    <TableCell>{asset["Department"]}</TableCell>
                                    <TableCell>{asset["Serial Number"]}</TableCell>
                                    <TableCell>{asset["Asset Type"]}</TableCell>
                                    <TableCell>
                                        <Badge
                                            color={
                                                asset.status === "Ready for Lotting"
                                                    ? "primary"
                                                    : "warning"
                                            }
                                            badgeContent={asset.status}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Tooltip title="Preview">
                                            <IconButton
                                                color="info"
                                                onClick={() => handlePreview(asset)}
                                            >
                                                <Preview />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={6} align="center">
                                    No assets available for auction.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Snackbar
                open={showSnackbar}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbarSeverity}
                    sx={{ width: "100%" }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>

            {/* Preview Modal */}
            <Modal open={previewModal} onClose={() => setPreviewModal(false)}>
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: 600,
                        bgcolor: "background.paper",
                        borderRadius: "12px",
                        boxShadow: 24,
                        p: 4,
                    }}
                >
                    <Typography variant="h5" gutterBottom>
                        Asset Preview
                    </Typography>
                    {currentAsset && (
                        <>
                            <Typography variant="body1" gutterBottom>
                                Subject of Disposal: {currentAsset["Subject of Disposal"]}
                            </Typography>
                            <Typography variant="body1" gutterBottom>
                                Department: {currentAsset["Department"]}
                            </Typography>
                            <Typography variant="body1" gutterBottom>
                                Serial Number: {currentAsset["Serial Number"]}
                            </Typography>
                            <Typography variant="body1" gutterBottom>
                                Asset Type: {currentAsset["Asset Type"]}
                            </Typography>
                            {currentAsset.image && (
                                <img
                                    src={currentAsset.image}
                                    alt="Asset"
                                    style={{
                                        width: "100%",
                                        height: "auto",
                                        marginBottom: "16px",
                                    }}
                                />
                            )}
                            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={handleApprove}
                                >
                                    Approve
                                </Button>
                                <Button
                                    variant="contained"
                                    color="error"
                                    onClick={handleDisapprove}
                                >
                                    Disapprove
                                </Button>
                            </Box>
                        </>
                    )}
                </Box>
            </Modal>
        </Box>
    );
};

export default AuctionableAssets;
