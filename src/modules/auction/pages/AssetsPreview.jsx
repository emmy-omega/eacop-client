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
    Checkbox,
    IconButton,
    Snackbar,
    Alert,
    Tooltip,
    Modal,
    TextField,
    Badge,
} from "@mui/material";
import { Edit, Delete, Preview } from "@mui/icons-material";
import AuctionableAssets from "./AuctionableAssets";

const AssetsPreview = ({ assets }) => {
    const [selectedAssets, setSelectedAssets] = useState([]);
    const [success, setSuccess] = useState(false);
    const [deleteSuccess, setDeleteSuccess] = useState(false);
    const [deleteMessage, setDeleteMessage] = useState("");
    const [openModal, setOpenModal] = useState(false);
    const [previewModal, setPreviewModal] = useState(false);
    const [currentAsset, setCurrentAsset] = useState(null);
    const [assetStatus, setAssetStatus] = useState(
        assets.map((asset) => ({ ...asset, status: "Pending", image: null }))
    );
    const [auctionableAssets, setAuctionableAssets] = useState([]);

    const handleSelect = (asset) => {
        setSelectedAssets((prev) =>
            prev.includes(asset)
                ? prev.filter((item) => item !== asset)
                : [...prev, asset]
        );
    };

    const handleApprove = () => {
        const approvedAssets = selectedAssets.filter(
            (item) => item.status === "Ready for Auction"
        );
        setAuctionableAssets(approvedAssets);
        setAssetStatus((prev) =>
            prev.filter((item) => !approvedAssets.includes(item))
        );
        setSelectedAssets([]);
        setSuccess(true);
    };

    const handleCloseSnackbar = () => {
        setSuccess(false);
        setDeleteSuccess(false);
    };

    const handleEdit = (asset) => {
        setCurrentAsset(asset);
        setOpenModal(true);
    };

    const handleSave = (image) => {
        setAssetStatus((prev) =>
            prev.map((item) =>
                item === currentAsset
                    ? { ...item, status: "Ready for Auction", image }
                    : item
            )
        );
        setOpenModal(false);
    };

    const handleDelete = (asset) => {
        setCurrentAsset(asset);
        setDeleteMessage(
            `Record with asset no: ${asset["Serial Number"]} has been deleted successfully.`
        );
        setAssetStatus((prev) => prev.filter((item) => item !== asset));
        setDeleteSuccess(true);
    };

    const handlePreview = (asset) => {
        setCurrentAsset(asset);
        setPreviewModal(true);
    };

    return auctionableAssets.length > 0 ? (
        <AuctionableAssets assets={auctionableAssets} />
    ) : (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                Assets Preview
            </Typography>
            <TableContainer component={Paper} sx={{ mb: 3 }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell padding="checkbox">
                                <Checkbox
                                    indeterminate={
                                        selectedAssets.length > 0 &&
                                        selectedAssets.length < assets.length
                                    }
                                    checked={
                                        assets.length > 0 &&
                                        selectedAssets.length === assets.length
                                    }
                                    onChange={(e) =>
                                        setSelectedAssets(
                                            e.target.checked ? assets : []
                                        )
                                    }
                                />
                            </TableCell>
                            <TableCell>Subject of Disposal</TableCell>
                            <TableCell>Department</TableCell>
                            <TableCell>Financial Year</TableCell>
                            <TableCell>Disposal RefNo</TableCell>
                            <TableCell>Serial Number</TableCell>
                            <TableCell>Asset Type</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {assetStatus.map((asset, index) => (
                            <TableRow key={index}>
                                <TableCell padding="checkbox">
                                    <Checkbox
                                        checked={selectedAssets.includes(asset)}
                                        onChange={() => handleSelect(asset)}
                                    />
                                </TableCell>
                                <TableCell>{asset["Subject of Disposal"]}</TableCell>
                                <TableCell>{asset["Department"]}</TableCell>
                                <TableCell>{asset["Financial year"]}</TableCell>
                                <TableCell>{asset["Disposal RefNo"]}</TableCell>
                                <TableCell>{asset["Serial Number"]}</TableCell>
                                <TableCell>{asset["Asset Type"]}</TableCell>
                                <TableCell>
                                    <Badge
                                        color={
                                            asset.status === "Ready for Auction"
                                                ? "success"
                                                : "warning"
                                        }
                                        badgeContent={asset.status}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Tooltip title="Edit">
                                        <IconButton
                                            color="primary"
                                            onClick={() => handleEdit(asset)}
                                        >
                                            <Edit />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete">
                                        <IconButton
                                            color="error"
                                            onClick={() => handleDelete(asset)}
                                        >
                                            <Delete />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Preview">
                                        <IconButton
                                            color="info"
                                            onClick={() => handlePreview(asset)}
                                            disabled={!asset.image}
                                        >
                                            <Preview />
                                        </IconButton>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <Button
                variant="contained"
                color="primary"
                fullWidth
                onClick={handleApprove}
                disabled={selectedAssets.length === 0}
            >
                Approve
            </Button>
            <Snackbar
                open={success}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity="success"
                    sx={{ width: "100%" }}
                >
                    Approved, records ready for auction lotting!
                </Alert>
            </Snackbar>
            <Snackbar
                open={deleteSuccess}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity="info"
                    sx={{ width: "100%" }}
                >
                    {deleteMessage}
                </Alert>
            </Snackbar>

            {/* Edit Modal */}
            <Modal open={openModal} onClose={() => setOpenModal(false)}>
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
                        maxHeight: "90vh",
                        overflowY: "auto",
                    }}
                >
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: "bold",
                            textAlign: "center",
                            mb: 3,
                            color: "primary.main",
                            textTransform: "uppercase",
                        }}
                    >
                        Edit Asset-{currentAsset["Serial Number"]}
                    </Typography>
                    {currentAsset ? (
                        <>
                            <TextField
                                fullWidth
                                label="Subject of Disposal"
                                value={currentAsset["Subject of Disposal"]}
                                sx={{ mb: 3 }}
                                disabled
                            />
                            <TextField
                                fullWidth
                                label="Serial Number"
                                value={currentAsset["Serial Number"]}
                                sx={{ mb: 3 }}
                                disabled
                            />
                            <TextField
                                fullWidth
                                label="Department"
                                value={currentAsset["Department"]}
                                sx={{ mb: 3 }}
                                disabled
                            />
                            <Typography
                                variant="body2"
                                sx={{
                                    mb: 1,
                                    fontWeight: "bold",
                                    color: "text.secondary",
                                }}
                            >
                                Upload New Image:
                            </Typography>
                            <TextField
                                fullWidth
                                type="file"
                                onChange={(e) =>
                                    handleSave(URL.createObjectURL(e.target.files[0]))
                                }
                                sx={{
                                    mb: 3,
                                    "& .MuiInputBase-root": {
                                        p: 1,
                                        borderRadius: "8px",
                                    },
                                }}
                            />
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "center",
                                    mt: 4,
                                }}
                            >
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={() => setOpenModal(false)}
                                    sx={{
                                        textTransform: "capitalize",
                                        px: 3,
                                    }}
                                >
                                    Save Changes
                                </Button>
                                <Button
                                    variant="outlined"
                                    color="error"
                                    onClick={() => setOpenModal(false)}
                                    sx={{
                                        textTransform: "capitalize",
                                        ml: 2,
                                        px: 3,
                                    }}
                                >
                                    Cancel
                                </Button>
                            </Box>
                        </>
                    ) : (
                        <Typography
                            variant="body1"
                            sx={{
                                textAlign: "center",
                                color: "text.secondary",
                                mt: 2,
                            }}
                        >
                            No asset details available.
                        </Typography>
                    )}
                </Box>
            </Modal>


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
                        maxHeight: "90vh",
                        overflowY: "auto",
                    }}
                >
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: "bold",
                            textAlign: "center",
                            mb: 2,
                            color: "primary.main",
                            textTransform: "uppercase",
                        }}
                    >
                        Asset Preview
                    </Typography>
                    {currentAsset ? (
                        <>
                            <Typography
                                variant="body1"
                                sx={{ fontSize: "1rem", mb: 2, color: "text.secondary" }}
                            >
                                <strong>Subject of Disposal:</strong> {currentAsset["Subject of Disposal"]}
                            </Typography>
                            <Typography
                                variant="body1"
                                sx={{ fontSize: "1rem", mb: 2, color: "text.secondary" }}
                            >
                                <strong>Department:</strong> {currentAsset["Department"]}
                            </Typography>
                            <Typography
                                variant="body1"
                                sx={{ fontSize: "1rem", mb: 2, color: "text.secondary" }}
                            >
                                <strong>Serial Number:</strong> {currentAsset["Serial Number"]}
                            </Typography>
                            {currentAsset.image && (
                                <Box
                                    sx={{
                                        display: "flex",
                                        justifyContent: "center",
                                        mb: 3,
                                    }}
                                >
                                    <img
                                        src={currentAsset.image}
                                        alt="Asset"
                                        style={{
                                            maxWidth: "100%",
                                            height: "auto",
                                            borderRadius: "8px",
                                            boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
                                        }}
                                    />
                                </Box>
                            )}
                        </>
                    ) : (
                        <Typography
                            variant="body1"
                            sx={{
                                textAlign: "center",
                                color: "text.secondary",
                                mt: 2,
                            }}
                        >
                            No asset details available.
                        </Typography>
                    )}
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            mt: 4,
                        }}
                    >
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={() => setPreviewModal(false)}
                            sx={{
                                textTransform: "capitalize",
                                px: 3,
                            }}
                        >
                            Close
                        </Button>
                    </Box>
                </Box>
            </Modal>

        </Box>
    );
};

export default AssetsPreview;
