import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
    Box,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    IconButton,
    Modal,
    Snackbar,
    Alert,
    Button,
    Stack,
    TextField,
    Tabs,
    Tab,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions, Tooltip
} from '@mui/material';
import { DescriptionOutlined } from '@mui/icons-material';
import {
    Assignment as AssetIcon,
    Category as CategoryIcon,
    LocationOn as LocationIcon,
    AttachMoney as PriceIcon,
    BarChart as StatusIcon,
    Visibility
} from '@mui/icons-material';
import { AddCircleOutline as AddIcon, RemoveCircleOutline as RemoveIcon } from '@mui/icons-material';
import {
    GetApp as DownloadIcon,
    PictureAsPdf as PdfIcon,
    CheckCircleOutline as ApproveIcon,
    Cancel as RejectIcon
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { utils, writeFile } from 'xlsx';
import AuctionPlanApis from '../apis/AuctionPlanApis';

const statusColors = {
    DRAFTED: 'default',
    SUBMITTED: 'info',
    APPROVED: 'success',
    REJECTED: 'error'
};

const ApprovalTable = () => {
    // State for asset data, filtering, and UI controls
    const [rows, setRows] = useState([]);
    const [displayedAssets, setDisplayedAssets] = useState([]);
    const [tabValue, setTabValue] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedRows, setSelectedRows] = useState([]);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [currentAsset, setCurrentAsset] = useState(null);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('info');
    const [lottingModalOpen, setLottingModalOpen] = useState(false);
    const [lottingModalMessage, setLottingModalMessage] = useState('');

    // Fetch all assets using the getAllAssetsBatch API
    const fetchAllAssets = useCallback(async () => {
        setLoading(true);
        try {
            // Fetch all assets (sorted with newest first)
            const allAssets = await AuctionPlanApis.getAllAssetsBatch();
            setRows(allAssets);
            setDisplayedAssets(allAssets);
            console.log('Fetched assets:', allAssets);
        } catch (error) {
            console.error('Error fetching assets:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAllAssets();
    }, [fetchAllAssets]);

    // Filter assets by selected tab and search term
    useEffect(() => {
        let filtered = [...rows];
        switch (tabValue) {
            case 'drafted':
                filtered = filtered.filter((asset) => asset.status === 'DRAFTED');
                break;
            case 'submitted':
                filtered = filtered.filter((asset) => asset.status === 'SUBMITTED');
                break;
            case 'approved':
                filtered = filtered.filter((asset) => asset.status === 'APPROVED');
                break;
            case 'rejected':
                filtered = filtered.filter((asset) => asset.status === 'REJECTED');
                break;
            default:
                // "all" returns no additional filter
                break;
        }
        if (searchTerm) {
            const q = searchTerm.toLowerCase();
            filtered = filtered.filter(
                (asset) =>
                    asset.assetNumber?.toLowerCase().includes(q) ||
                    asset.assetCategory?.toLowerCase().includes(q) ||
                    asset.assetDescription?.toLowerCase().includes(q) ||
                    asset.location?.toLowerCase().includes(q)
            );
        }
        setDisplayedAssets(filtered);
    }, [rows, tabValue, searchTerm]);

    // Compute counts for tabs
    const draftedCount = rows.filter((r) => r.status === 'DRAFTED').length;
    const submittedCount = rows.filter((r) => r.status === 'SUBMITTED').length;
    const approvedCount = rows.filter((r) => r.status === 'APPROVED').length;
    const rejectedCount = rows.filter((r) => r.status === 'REJECTED').length;
    const allCount = rows.length;

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
        setSearchTerm('');
    };

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    // Approval actions: Approve (add to selection) and Reject (remove from selection)
    const isRowSelected = (asset) =>
        selectedRows.some((row) => row.assetNumber === asset.assetNumber);

    const handleApprove = (asset) => {
        if (!isRowSelected(asset)) {
            setSelectedRows((prev) => [...prev, asset]);
            showSnackbar(`Asset ${asset.assetNumber} marked for approval.`, 'success');
        }
    };

    const handleReject = (asset) => {
        setSelectedRows((prev) =>
            prev.filter((row) => row.assetNumber !== asset.assetNumber)
        );
        showSnackbar(`Asset ${asset.assetNumber} removed from selection.`, 'error');
    };

    // Submit selected assets for lotting approval
    const handleSubmitForLotting = async () => {
        if (!selectedRows.length) return;
        try {
            const payload = { data: selectedRows };
            await AuctionPlanApis.approveAssetForLotting(payload);
            // Update the local state: mark selected assets as APPROVED
            const updated = rows.map((a) =>
                selectedRows.some((sel) => sel.assetNumber === a.assetNumber)
                    ? { ...a, status: 'APPROVED' }
                    : a
            );
            setRows(updated);
            setSelectedRows([]);
            setLottingModalMessage(`${selectedRows.length} asset(s) have been approved.Asset(s) is now available for lotting in any Lot`);
            setLottingModalOpen(true);
        } catch (err) {
            console.error('Error approving assets for lotting:', err);
            showSnackbar('Failed to approve assets.', 'error');
        }
    };

    // Asset preview modal handlers
    const handleViewDetails = (asset) => {
        setCurrentAsset(asset);
        setPreviewOpen(true);
    };

    const handleClosePreview = () => {
        setPreviewOpen(false);
        setCurrentAsset(null);
    };

    // Download functions
    const handleDownloadExcel = () => {
        try {
            const worksheetData = displayedAssets.map((asset) => ({
                'Asset Number': asset.assetNumber,
                Category: asset.assetCategory,
                Description: asset.assetDescription,
                Location: asset.location,
                'Reserve Price': asset.reservePrice,
                Status: asset.status
            }));
            const worksheet = utils.json_to_sheet(worksheetData);
            const workbook = utils.book_new();
            utils.book_append_sheet(workbook, worksheet, 'ApprovalTable');
            writeFile(workbook, 'approval-table.xlsx');
            showSnackbar('Excel downloaded!', 'success');
        } catch (error) {
            console.error('Error exporting to Excel:', error);
            showSnackbar('Failed to download Excel.', 'error');
        }
    };

    const handleDownloadPdf = () => {
        try {
            const doc = new jsPDF('p', 'pt');
            doc.setFontSize(18);
            doc.text('Approval Table', 40, 40);
            const columns = [
                { header: 'Asset Number', dataKey: 'assetNumber' },
                { header: 'Category', dataKey: 'assetCategory' },
                { header: 'Description', dataKey: 'assetDescription' },
                { header: 'Location', dataKey: 'location' },
                { header: 'Reserve Price(UGX)', dataKey: 'reservePrice' },
                { header: 'Status', dataKey: 'status' }
            ];
            doc.autoTable({
                startY: 60,
                head: [columns.map((col) => col.header)],
                body: displayedAssets.map((asset) => [
                    asset.assetNumber,
                    asset.assetCategory,
                    asset.assetDescription,
                    asset.location,
                    asset.reservePrice,
                    asset.status
                ]),
                styles: { fontSize: 10, halign: 'left', valign: 'middle' },
                headStyles: { fillColor: [52, 58, 64], textColor: [255, 255, 255] },
                alternateRowStyles: { fillColor: [248, 249, 250] },
                theme: 'grid',
                didDrawPage: (data) => {
                    doc.setFontSize(10);
                    doc.text(`Page ${doc.internal.getNumberOfPages()}`, data.settings.margin.left, doc.internal.pageSize.getHeight() - 10);
                }
            });
            doc.save('approval-table.pdf');
            showSnackbar('PDF downloaded!', 'success');
        } catch (error) {
            console.error('Error exporting to PDF:', error);
            showSnackbar('Failed to download PDF.', 'error');
        }
    };

    // Snackbar handler
    const handleCloseSnackbar = () => setSnackbarOpen(false);
    const showSnackbar = (message, severity = 'info') => {
        setSnackbarMessage(message);
        setSnackbarSeverity(severity);
        setSnackbarOpen(true);
    };

    return (
        <Box sx={{ p: 3 }}>
            {/* Search and Action Buttons */}
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 2
                }}
            >
                <TextField
                    label="Search"
                    variant="outlined"
                    size="small"
                    value={searchTerm}
                    onChange={handleSearch}
                    sx={{
                        width: 400,
                        '& .MuiOutlinedInput-root': {
                            '&:hover fieldset': { borderColor: 'primary.main' }
                        }
                    }}
                    placeholder="Type to filter assets"
                    helperText="Filter by asset number, category, location, or description"
                />

                <Box>
                    <Button
                        variant="contained"
                        color="primary"
                        sx={{
                            mr: 2,
                            fontWeight: 'bold',
                            textTransform: 'none',
                            '&:hover': { backgroundColor: '#1976d2' }
                        }}
                        disabled={selectedRows.length === 0 || loading}
                        onClick={handleSubmitForLotting}
                    >
                        Submit for Lotting
                    </Button>
                    <IconButton
                        color="primary"
                        onClick={handleDownloadExcel}
                        disabled={loading}
                        sx={{ '&:hover': { backgroundColor: '#e3f2fd' } }}
                    >
                        <DownloadIcon />
                    </IconButton>
                    <IconButton
                        color="secondary"
                        onClick={handleDownloadPdf}
                        disabled={loading}
                        sx={{ ml: 1, '&:hover': { backgroundColor: '#ffebee' } }}
                    >
                        <PdfIcon />
                    </IconButton>
                </Box>
            </Box>

            {/* Tabs */}
            <Paper
                elevation={1}
                sx={{
                    p: { xs: 1, md: 2 },
                    borderRadius: 1,
                    mb: 0
                }}
            >
                <Stack spacing={2} sx={{ mb: 1, p: 0, borderRadius: 2, backgroundColor: '#f4f6f8' }}>
                    <Tabs
                        value={tabValue}
                        onChange={handleTabChange}
                        indicatorColor="primary"
                        textColor="primary"
                        sx={{ mb: 1, borderBottom: '2px solid #E0E0E0' }}
                    >
                        {[
                            // { label: 'ALL', value: 'all', count: allCount, color: '#1E88E5' },
                            { label: 'SUBMITTED', value: 'submitted', count: submittedCount, color: '#64B5F6' },
                            { label: 'APPROVED', value: 'approved', count: approvedCount, color: '#90A4AE' },
                            // { label: 'DRAFTED', value: 'drafted', count: draftedCount, color: '#B0BEC5' },
                            // { label: 'REJECTED', value: 'rejected', count: rejectedCount, color: '#EF5350' }
                        ].map((tab) => (
                            <Tab
                                key={tab.value}
                                label={
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        {tab.label}
                                        <Chip
                                            label={tab.count}
                                            size="small"
                                            sx={{
                                                marginLeft: 1,
                                                backgroundColor: tab.color,
                                                color: 'white',
                                                fontWeight: 'bold',
                                                height: '24px',
                                                padding: '0 10px',
                                                borderRadius: '16px',
                                                boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.2)'
                                            }}
                                        />
                                    </Box>
                                }
                                value={tab.value}
                                sx={{
                                    textTransform: 'none',
                                    fontWeight: 'bold',
                                    minWidth: 100,
                                    transition: 'all 0.3s ease',
                                    '&:hover': { color: tab.color },
                                    '&.Mui-selected': { fontWeight: 'bold', color: tab.color }
                                }}
                            />
                        ))}
                    </Tabs>
                </Stack>

                {/* Loading Indicator */}
                {loading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                        <CircularProgress />
                    </Box>
                )}

                {/* Assets Table */}
                {!loading && (
                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Asset Number</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Location</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Reserve Price (UGX)</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {displayedAssets.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center">
                                            No assets found for this tab/search.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    displayedAssets.map((asset) => {
                                        const selected = isRowSelected(asset);
                                        return (
                                            <TableRow
                                                key={asset.assetNumber}
                                                sx={{
                                                    backgroundColor: selected ? 'rgba(0, 128, 0, 0.05)' : 'inherit',
                                                    '&:hover': { backgroundColor: '#fafafa' }
                                                }}
                                            >
                                                <TableCell>{asset.assetNumber}</TableCell>
                                                <TableCell>{asset.assetCategory}</TableCell>
                                                <TableCell>{asset.assetDescription}</TableCell>
                                                <TableCell>{asset.location}</TableCell>
                                                <TableCell>
                                                    {new Intl.NumberFormat('en-US').format(asset.reservePrice)}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip label={asset.status} color={statusColors[asset.status] || 'default'} variant="outlined" />
                                                </TableCell>
                                                <TableCell>
                                                    <IconButton
                                                        color="primary"
                                                        onClick={() => handleViewDetails(asset)}
                                                        sx={{ mr: 1 }}
                                                    >
                                                        <Visibility />
                                                    </IconButton>
                                                    {asset.status === 'SUBMITTED' && (
                                                        <Box sx={{ display: 'flex', gap: 1 }}>
                                                            {/* Approve Button */}
                                                            <Tooltip title="Add Asset" arrow>
                                                                <Button
                                                                    variant="contained"
                                                                    color="success"
                                                                    onClick={() => handleApprove(asset)}
                                                                    disabled={selected}
                                                                    startIcon={<AddIcon />}
                                                                    sx={{ textTransform: 'none', borderRadius: '50px' }}
                                                                >
                                                                    Add
                                                                </Button>
                                                            </Tooltip>

                                                            {/* Reject Button */}
                                                            <Tooltip title="Remove Asset" arrow>
                                                                <Button
                                                                    variant="contained"
                                                                    color="error"
                                                                    onClick={() => handleReject(asset)}
                                                                    startIcon={<RemoveIcon />}
                                                                    sx={{ textTransform: 'none', borderRadius: '50px' }}
                                                                >
                                                                    Remove
                                                                </Button>
                                                            </Tooltip>
                                                        </Box>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Paper>

            {/* Snackbar Notification */}
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={4000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} variant="filled" sx={{ width: '100%' }}>
                    {snackbarMessage}
                </Alert>
            </Snackbar>

            {/* Lotting Approval Confirmation Modal */}
            <Dialog
                open={lottingModalOpen}
                onClose={() => setLottingModalOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle sx={{ fontWeight: 'bold', textAlign: 'center' }}>Approval Confirmation</DialogTitle>
                <DialogContent>
                    <Typography variant="body1" sx={{ mb: 2, textAlign: 'center' }}>
                        {lottingModalMessage}
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'center' }}>
                    <Button
                        variant="outlined"
                        onClick={() => setLottingModalOpen(false)}
                        sx={{
                            textTransform: 'none',
                            fontWeight: 'bold',
                            '&:hover': { backgroundColor: '#e0e0e0' }
                        }}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Asset Preview Modal */}
            <Modal open={previewOpen} onClose={handleClosePreview}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: 300, md: 600 },
                        bgcolor: 'background.paper',
                        borderRadius: '12px',
                        boxShadow: 24,
                        p: 4,
                        maxHeight: '80vh',
                        overflowY: 'auto'
                    }}
                >
                    <Typography
                        variant="h5"
                        sx={{
                            mb: 2,
                            fontWeight: 'bold',
                            textAlign: 'center',
                            color: 'text.primary',
                            textDecoration: 'underline',
                            textDecorationColor: 'blue',
                            textDecorationThickness: '4px'
                        }}
                    >
                        Asset Details
                    </Typography>
                    {currentAsset && (
                        <>
                            <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                                <AssetIcon sx={{ mr: 1, color: 'primary.main' }} />
                                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                                    <strong>Asset Number:</strong> {currentAsset.assetNumber}
                                </Typography>
                            </Box>
                            <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                                <CategoryIcon sx={{ mr: 1, color: 'warning.main' }} />
                                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                                    <strong>Category:</strong> {currentAsset.assetCategory}
                                </Typography>
                            </Box>
                            <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                                <DescriptionOutlined sx={{ mr: 1, color: 'secondary' }} />
                                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                                    <strong>Description:</strong> {currentAsset.assetDescription}
                                </Typography>
                            </Box>
                            <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                                <LocationIcon sx={{ mr: 1, color: 'info.main' }} />
                                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                                    <strong>Location:</strong> {currentAsset.location}
                                </Typography>
                            </Box>
                            <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                                <PriceIcon sx={{ mr: 1, color: 'success.main' }} />
                                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                                    <strong>Reserve Price:</strong> UGX {new Intl.NumberFormat('en-US').format(currentAsset.reservePrice)}
                                </Typography>
                            </Box>
                            <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                                <StatusIcon sx={{ mr: 1, color: 'error.main' }} />
                                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                                    <strong>Status:</strong>
                                    <Chip
                                        label={currentAsset.status}
                                        color={
                                            currentAsset.status === 'Available'
                                                ? 'success'
                                                : currentAsset.status === 'Sold'
                                                    ? 'error'
                                                    : 'default'
                                        }
                                        sx={{ ml: 1 }}
                                    />
                                </Typography>
                            </Box>
                        </>
                    )}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                        <Button
                            variant="outlined"
                            onClick={handleClosePreview}
                            sx={{
                                fontWeight: 'bold',
                                textTransform: 'none',
                                '&:hover': { backgroundColor: '#1976d2' },
                                boxShadow: 2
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

export default ApprovalTable;
