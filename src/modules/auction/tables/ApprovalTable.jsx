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
    DialogActions,
    Tooltip,
    Checkbox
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
import SearchIcon from '@mui/icons-material/Search';
import InputAdornment from '@mui/material/InputAdornment';
import {
    AddCircleOutline as AddIcon,
    RemoveCircleOutline as RemoveIcon
} from '@mui/icons-material';
import {
    GetApp as DownloadIcon,
    PictureAsPdf as PdfIcon
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { utils, writeFile } from 'xlsx';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

const statusColors = {
    SUBMITTED: 'info',
    APPROVED: 'success'
};

const ApprovalTable = () => {
    // State for asset data, filtering, and UI controls
    const [rows, setRows] = useState([]);
    const [displayedAssets, setDisplayedAssets] = useState([]);
    const [tabValue, setTabValue] = useState('submitted');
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
    const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);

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
            case 'submitted':
                filtered = filtered.filter((asset) => asset.status === 'SUBMITTED');
                break;
            case 'approved':
                filtered = filtered.filter((asset) => asset.status === 'APPROVED');
                break;
            default:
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

    const submittedCount = rows.filter((r) => r.status === 'SUBMITTED').length;
    const approvedCount = rows.filter((r) => r.status === 'APPROVED').length;

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
        setSearchTerm('');
    };

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    // Determine if a row is selected
    const isRowSelected = (asset) =>
        selectedRows.some((row) => row.assetNumber === asset.assetNumber);

    // Toggle selection for an individual asset
    const handleToggleSelection = (asset) => {
        if (isRowSelected(asset)) {
            setSelectedRows((prev) =>
                prev.filter((row) => row.assetNumber !== asset.assetNumber)
            );
            showSnackbar(`Asset ${asset.assetNumber} removed from selection.`, 'error');
        } else {
            setSelectedRows((prev) => [...prev, asset]);
            showSnackbar(`Asset ${asset.assetNumber} marked for approval.`, 'success');
        }
    };

    // -------------------------
    // "Select All" Functionality
    // -------------------------
    // Compute selectable assets: only those with SUBMITTED status are selectable
    const selectableAssets = useMemo(
        () => displayedAssets.filter((asset) => asset.status === 'SUBMITTED'),
        [displayedAssets]
    );
    const numSelectable = selectableAssets.length;
    const numSelected = selectableAssets.filter((asset) =>
        selectedRows.some((row) => row.assetNumber === asset.assetNumber)
    ).length;

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            // Add all selectable assets that are not already selected
            const newSelected = [...selectedRows];
            selectableAssets.forEach((asset) => {
                if (!newSelected.some((item) => item.assetNumber === asset.assetNumber)) {
                    newSelected.push(asset);
                }
            });
            setSelectedRows(newSelected);
        } else {
            // Remove all selectable assets from selection
            const newSelected = selectedRows.filter(
                (asset) =>
                    !selectableAssets.some(
                        (selectableAsset) => selectableAsset.assetNumber === asset.assetNumber
                    )
            );
            setSelectedRows(newSelected);
        }
    };

    // Submit selected assets for lotting approval
    const handleSubmitForLotting = async () => {
        if (!selectedRows.length) return;
        try {
            const payload = { data: selectedRows };
            await AuctionPlanApis.approveAssetForLotting(payload);
            // Update local state: mark selected assets as APPROVED
            const updated = rows.map((a) =>
                selectedRows.some((sel) => sel.assetNumber === a.assetNumber)
                    ? { ...a, status: 'APPROVED' }
                    : a
            );
            setRows(updated);
            setSelectedRows([]);
            setLottingModalMessage(
                `${selectedRows.length} asset(s) have been approved. Asset(s) are now available for lotting.`
            );
            setLottingModalOpen(true);
        } catch (err) {
            console.error('Error approving assets for lotting:', err);
            showSnackbar('Failed to approve assets.', 'error');
        }
    };

    // Confirmation modal handlers for "Submit for Lotting"
    const handleOpenConfirmationModal = () => {
        if (!selectedRows.length) return;
        setConfirmationModalOpen(true);
    };

    const handleConfirmSubmission = async () => {
        setConfirmationModalOpen(false);
        setLoading(true);
        await handleSubmitForLotting();
        setTimeout(() => {
            showSnackbar('Assets approved successfully!', 'success');
            setLoading(false);
        }, 1000);
    };

    const handleCancelSubmission = () => {
        setConfirmationModalOpen(false);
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

    // Download Excel function with similar styling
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
            writeFile(workbook, 'Pdu_auction_assets.xlsx');
            showSnackbar('Excel downloaded!', 'success');
        } catch (error) {
            console.error('Error exporting to Excel:', error);
            showSnackbar('Failed to download Excel.', 'error');
        }
    };

    // Download PDF function with URA Logo added
    const handleDownloadPdf = () => {
        try {
            const doc = new jsPDF('p', 'pt');
            const marginLeft = 30;
            const imgWidth = 100;
            const imgHeight = 40;
            // Add URA Logo
            doc.addImage(URALogo, 'JPEG', marginLeft, 20, imgWidth, imgHeight);
            // Title
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            doc.text('URA PDU Assets List', marginLeft + 120, 50);
            // Define columns
            const columns = [
                { header: 'Asset Number', dataKey: 'assetNumber' },
                { header: 'Category', dataKey: 'assetCategory' },
                { header: 'Description', dataKey: 'assetDescription' },
                { header: 'Location', dataKey: 'location' },
                { header: 'Reserve Price (UGX)', dataKey: 'reservePrice' },
                { header: 'Status', dataKey: 'status' }
            ];
            // Prepare table data with formatted reserve price
            const tableData = displayedAssets.map((asset) => [
                asset.assetNumber,
                asset.assetCategory,
                asset.assetDescription,
                asset.location,
                asset.reservePrice ? Number(asset.reservePrice).toLocaleString('en-UG') : '0',
                asset.status
            ]);
            doc.autoTable({
                startY: 80,
                head: [columns.map((col) => col.header)],
                body: tableData,
                styles: { fontSize: 10, halign: 'left', valign: 'middle' },
                headStyles: {
                    fillColor: [173, 216, 230],
                    textColor: [0, 0, 0],
                    fontSize: 12,
                    fontStyle: 'bold'
                },
                alternateRowStyles: { fillColor: [240, 248, 255] },
                theme: 'grid',
                margin: { left: marginLeft, right: marginLeft },
                didDrawPage: (data) => {
                    const pageSize = doc.internal.pageSize;
                    const pageHeight = pageSize.height || pageSize.getHeight();
                    doc.setFontSize(10);
                    doc.text(
                        `Generated on: ${new Date().toLocaleDateString()} | Page ${doc.internal.getNumberOfPages()}`,
                        data.settings.margin.left,
                        pageHeight - 10
                    );
                }
            });
            const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 80;
            doc.setFontSize(12);
            doc.text("Reviewed by: ___________________________", marginLeft, finalY + 30);
            doc.text("Approved by: ___________________________", marginLeft, finalY + 50);
            doc.text("Date: ___________________________", marginLeft, finalY + 70);
            doc.save('URA_PDU_assets.pdf');
            showSnackbar('PDF downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading PDF:', error);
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
                    placeholder="Type to filter assets"
                    helperText="Filter by asset number, category, location, or description"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon color="action" sx={{ color: 'blue' }} />
                            </InputAdornment>
                        )
                    }}
                    sx={{
                        width: 400,
                        '& .MuiOutlinedInput-root': {
                            borderRadius: '8px',
                            transition: 'all 0.3s ease-in-out',
                            '& fieldset': {
                                borderColor: 'grey.400'
                            },
                            '&:hover fieldset': {
                                borderColor: 'primary.main'
                            },
                            '&.Mui-focused fieldset': {
                                borderColor: 'primary.main',
                                boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.25)'
                            }
                        },
                        '& .MuiInputLabel-root': {
                            color: 'grey.600'
                        },
                        '& .MuiFormHelperText-root': {
                            color: 'grey.500'
                        }
                    }}
                />
                <Button
                    variant="contained"
                    color="success"
                    sx={{
                        textTransform: 'none',
                        fontWeight: 'bold',
                        '&:hover': { backgroundColor: '#45a049' }
                    }}
                    disabled={selectedRows.length === 0 || loading}
                    onClick={handleOpenConfirmationModal}
                >
                    Submit for Lotting
                </Button>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Tooltip title="Download Excel" arrow>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleDownloadExcel}
                            disabled={loading}
                            startIcon={<DownloadIcon />}
                            sx={{
                                borderRadius: '50px',
                                textTransform: 'none',
                                '&:hover': { backgroundColor: '#1e88e5' }
                            }}
                        >
                            Excel
                        </Button>
                    </Tooltip>
                    <Tooltip title="Download PDF" arrow>
                        <Button
                            variant="contained"
                            color="error"
                            onClick={handleDownloadPdf}
                            disabled={loading}
                            startIcon={<PdfIcon />}
                            sx={{
                                borderRadius: '500px',
                                textTransform: 'none',
                                '&:hover': { backgroundColor: '#d32f2f' }
                            }}
                        >
                            PDF
                        </Button>
                    </Tooltip>
                </Box>
            </Box>

            {/* Tabs */}
            <Paper
                elevation={1}
                sx={{ p: { xs: 1, md: 2 }, borderRadius: 1, mb: 0 }}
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
                            { label: 'SUBMITTED', value: 'submitted', count: submittedCount, color: '#34B5F6' },
                            { label: 'APPROVED', value: 'approved', count: approvedCount, color: '#588c48' }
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
                                    {/* "Select All" Checkbox Column with Label & Tooltip */}
                                    <TableCell sx={{ fontWeight: 'bold' }}>
                                        <Tooltip title="Select all assets" arrow>
                                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                <Checkbox
                                                    indeterminate={numSelected > 0 && numSelected < numSelectable}
                                                    checked={numSelectable > 0 && numSelected === numSelectable}
                                                    onChange={handleSelectAllClick}
                                                    inputProps={{ 'aria-label': 'select all assets' }}
                                                />
                                                <Typography variant="body2" sx={{ ml: 0.5 }}>
                                                    Select All
                                                </Typography>
                                            </Box>
                                        </Tooltip>
                                    </TableCell>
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
                                        <TableCell colSpan={8} align="center">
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
                                                    backgroundColor: selected ? 'rgb(161, 223, 242)' : 'inherit',
                                                    '&:hover': { backgroundColor: '#fafafa' }
                                                }}
                                            >
                                                {/* Checkbox Column (only for SUBMITTED assets) */}
                                                <TableCell>
                                                    {asset.status === 'SUBMITTED' && (
                                                        <Checkbox
                                                            checked={selected}
                                                            onChange={() => handleToggleSelection(asset)}
                                                        />
                                                    )}
                                                </TableCell>
                                                <TableCell>{asset.assetNumber}</TableCell>
                                                <TableCell>{asset.assetCategory}</TableCell>
                                                <TableCell>{asset.assetDescription}</TableCell>
                                                <TableCell>{asset.location}</TableCell>
                                                <TableCell>
                                                    {new Intl.NumberFormat('en-US').format(asset.reservePrice)}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={asset.status}
                                                        color={statusColors[asset.status] || 'default'}
                                                        variant="outlined"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Tooltip title="View Details">
                                                        <IconButton
                                                            color="primary"
                                                            onClick={() => handleViewDetails(asset)}
                                                            sx={{ mr: 1 }}
                                                        >
                                                            <Visibility />
                                                        </IconButton>
                                                    </Tooltip>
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

            {/* Confirmation Modal for "Submit for Lotting" */}
            <Dialog
                open={confirmationModalOpen}
                onClose={handleCancelSubmission}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle sx={{ fontWeight: 'bold', textAlign: 'center' }}>
                    Confirm Lotting Approval
                </DialogTitle>
                <DialogContent>
                    <Typography variant="body1" sx={{ mb: 2, textAlign: 'center' }}>
                        You are about to approve {selectedRows.length} asset(s) for lotting.
                        Once approved, they will be available for selection in the lotting process. Are you sure?
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'center' }}>
                    <Button
                        variant="outlined"
                        onClick={handleCancelSubmission}
                        sx={{
                            textTransform: 'none',
                            fontWeight: 'bold',
                            '&:hover': { backgroundColor: '#e0e0e0' }
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        color="success"
                        onClick={handleConfirmSubmission}
                        sx={{
                            textTransform: 'none',
                            fontWeight: 'bold',
                            '&:hover': { backgroundColor: '#45a049' }
                        }}
                    >
                        Confirm
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Lotting Approval Confirmation Modal */}
            <Dialog
                open={lottingModalOpen}
                onClose={() => setLottingModalOpen(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle sx={{ fontWeight: 'bold', textAlign: 'center' }}>
                    Approval Confirmation
                </DialogTitle>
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
