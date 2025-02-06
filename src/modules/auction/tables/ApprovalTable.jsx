// src/tables/ApprovalTable.jsx
import React, { useEffect, useState, useMemo } from 'react';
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
    TablePagination,
    Stack,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Tabs,
    Tab,
    CircularProgress
} from '@mui/material';
import { Assignment as AssetIcon, Category as CategoryIcon, LocationOn as LocationIcon, AttachMoney as PriceIcon, BarChart as StatusIcon } from '@mui/icons-material';
import {
    Visibility as VisibilityIcon,
    PictureAsPdf as PdfIcon,
    GetApp as DownloadIcon,
    CheckCircleOutline as ApproveIcon,
    Cancel as RejectIcon
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { utils, writeFile } from 'xlsx';
import AuctionPlanApis from '../apis/AuctionPlanApis';

const statusColors = {
    SUBMITTED: 'info',
    APPROVED: 'success',
    REJECTED: 'error',
    DRAFT: 'default'
};

const ApprovalTable = () => {
    const [submittedAssets, setSubmittedAssets] = useState([]);
    const [approvedAssets, setApprovedAssets] = useState([]);
    const [loadingSubmitted, setLoadingSubmitted] = useState(true);
    const [loadingApproved, setLoadingApproved] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRows, setSelectedRows] = useState([]);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [currentAsset, setCurrentAsset] = useState(null);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('info');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [lottingModalOpen, setLottingModalOpen] = useState(false);
    const [lottingModalMessage, setLottingModalMessage] = useState('');
    const [activeTab, setActiveTab] = useState('all');


    useEffect(() => {
        let mounted = true;
        async function fetchSubmittedAssets() {
            setLoadingSubmitted(true);
            try {
                const res = await AuctionPlanApis.getAllAssets();
                if (mounted && res.data) {
                    const submitted = res.data.filter(asset => asset.status === 'SUBMITTED');
                    setSubmittedAssets(submitted);
                }
            } catch (err) {
                console.error('Error fetching SUBMITTED assets:', err);
            } finally {
                setLoadingSubmitted(false);
            }
        }
        async function fetchApprovedAssets() {
            setLoadingApproved(true);
            try {
                const res = await AuctionPlanApis.getAllAssets();
                if (mounted && res.data) {
                    const approved = res.data.filter(asset => asset.status === 'APPROVED');
                    setApprovedAssets(approved);
                }
            } catch (err) {
                console.error('Error fetching APPROVED assets:', err);
            } finally {
                setLoadingApproved(false);
            }
        }
        fetchSubmittedAssets();
        fetchApprovedAssets();
        return () => {
            mounted = false;
        };
    }, []);


    const allAssets = useMemo(() => {
        const merged = [...submittedAssets];
        approvedAssets.forEach(approved => {
            const exists = merged.some(s => s.assetNumber === approved.assetNumber);
            if (!exists) merged.push(approved);
        });
        return merged;
    }, [submittedAssets, approvedAssets]);

    const displayedData = useMemo(() => {
        switch (activeTab) {
            case 'submitted':
                return submittedAssets;
            case 'approved':
                return approvedAssets;
            default:
                return allAssets;
        }
    }, [activeTab, allAssets, submittedAssets, approvedAssets]);

    const filteredData = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return displayedData.filter(asset => {
            return (
                asset.assetNumber?.toLowerCase().includes(term) ||
                asset.assetCategory?.toLowerCase().includes(term) ||
                asset.assetDescription?.toLowerCase().includes(term) ||
                asset.location?.toLowerCase().includes(term)
            );
        });
    }, [displayedData, searchTerm]);

    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue);
        setSearchTerm('');
        setPage(0);
    };

    const submittedCount = submittedAssets.length;
    const approvedCount = approvedAssets.length;
    const allCount = allAssets.length;
    const handleSearchInput = (e) => {
        setSearchTerm(e.target.value);
        setPage(0);
    };

    const handleApprove = (asset) => {
        setSelectedRows(prev => [...prev, asset]);
        showSnackbar(`Asset ${asset.assetNumber} marked for approval.`, 'success');
    };

    const handleReject = (asset) => {
        setSelectedRows(prev => prev.filter(row => row.assetNumber !== asset.assetNumber));
        showSnackbar(`Asset ${asset.assetNumber} has been rejected.`, 'error');
    };

    const handleSubmitForLotting = async () => {
        if (!selectedRows.length) return;
        try {
            const payload = { data: selectedRows };
            await AuctionPlanApis.approveAssetForLotting(payload);
            const updated = allAssets.map(a =>
                selectedRows.some(sel => sel.assetNumber === a.assetNumber)
                    ? { ...a, status: 'APPROVED' }
                    : a
            );
            const updatedApproved = updated.filter(a => a.status === 'APPROVED');
            const updatedSubmitted = updated.filter(a => a.status === 'SUBMITTED');
            setApprovedAssets(updatedApproved);
            setSubmittedAssets(updatedSubmitted);
            setSelectedRows([]);
            setLottingModalMessage(`${selectedRows.length} assets have been approved.`);
            setLottingModalOpen(true);
        } catch (err) {
            console.error('Error approving assets for lotting:', err);
            showSnackbar('Failed to approve assets.', 'error');
        }
    };

    const handleViewDetails = (asset) => {
        setCurrentAsset(asset);
        setPreviewOpen(true);
    };

    const handleClosePreview = () => {
        setPreviewOpen(false);
        setCurrentAsset(null);
    };

    const handleDownloadExcel = () => {
        try {
            const worksheetData = filteredData.map(asset => ({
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
                { header: 'Reserve Price', dataKey: 'reservePrice' },
                { header: 'Status', dataKey: 'status' }
            ];
            doc.autoTable({
                startY: 60,
                head: [columns.map(col => col.header)],
                body: filteredData.map(asset => [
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
                didDrawPage: data => {
                    doc.setFontSize(10);
                    doc.text(`Page ${doc.internal.getNumberOfPages()}`, data.settings.margin.left, doc.internal.pageSize.getHeight() - 10);
                }
            });
            doc.save('approval-table.pdf');
            showSnackbar('PDF downloaded!', 'success');
        } catch (error) {
            console.error('Error exporting to PDF:', error);
        }
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const paginatedData = useMemo(() => {
        const start = page * rowsPerPage;
        return filteredData.slice(start, start + rowsPerPage);
    }, [filteredData, page, rowsPerPage]);

    const showSnackbar = (message, severity = 'info') => {
        setSnackbarMessage(message);
        setSnackbarSeverity(severity);
        setSnackbarOpen(true);
    };

    const handleCloseSnackbar = () => {
        setSnackbarOpen(false);
    };

    const loading = loadingSubmitted || loadingApproved;

    const isRowSelected = asset =>
        selectedRows.some(row => row.assetNumber === asset.assetNumber);

    return (
        <Paper
            elevation={1}
            sx={{
                p: { xs: 1, md: 2 },
                borderRadius: 1,
                mb: 0
            }}
        >
            <Box sx={{ p: { xs: 1, md: 3 }, backgroundColor: '#f9f9f9', borderRadius: 2 }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                    <Tabs
                        value={activeTab}
                        onChange={handleTabChange}
                        textColor="primary"
                        indicatorColor="primary"
                        sx={{ mb: 1, borderBottom: '2px solid #E0E0E0' }}
                    >
                        {[
                            { label: "All", value: "all", count: allCount, color: "#1E88E5" },
                            { label: "SUBMITTED", value: "submitted", count: submittedCount, color: "#64B5F6" },
                            { label: "APPROVED", value: "approved", count: approvedCount, color: "#90A4AE" },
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
                                    fontWeight: 'bold',
                                    minWidth: 100,
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        color: tab.color,
                                    },
                                    '&.Mui-selected': {
                                        fontWeight: 'bold',
                                        color: tab.color,
                                    },
                                }}
                            />
                        ))}
                    </Tabs>
                </Box>

                <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                    <TextField
                        label="Search"
                        variant="outlined"
                        size="small"
                        value={searchTerm}
                        onChange={handleSearchInput}
                        sx={{
                            width: 400,
                            '& .MuiOutlinedInput-root': { '&:hover fieldset': { borderColor: 'primary.main' } }
                        }}
                        placeholder="Type to filter assets"
                        helperText="Filter by asset number, category, location, or description"
                    />
                    <Box>
                        <Button
                            variant="contained"
                            color="primary"
                            sx={{ mr: 2, fontWeight: 'bold', textTransform: 'none', '&:hover': { backgroundColor: '#1976d2' } }}
                            disabled={selectedRows.length === 0 || loading}
                            onClick={handleSubmitForLotting}
                        >
                            Submit for Lotting
                        </Button>
                        <IconButton color="primary" onClick={handleDownloadExcel} disabled={loading} sx={{ mr: 1, '&:hover': { backgroundColor: '#e3f2fd' } }}>
                            <DownloadIcon />
                        </IconButton>
                        <IconButton color="secondary" onClick={handleDownloadPdf} disabled={loading} sx={{ '&:hover': { backgroundColor: '#ffebee' } }}>
                            <PdfIcon />
                        </IconButton>
                    </Box>
                </Stack>

                {loading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                        <CircularProgress size={32} />
                    </Box>
                )}

                {!loading && (
                    <TableContainer component={Paper} sx={{ mb: 2 }}>
                        <Table>
                            <TableHead sx={{ backgroundColor: '#f0f0f0' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold', color: 'text.primary' }}>Asset Number</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', color: 'text.primary' }}>Category</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', color: 'text.primary' }}>Description</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', color: 'text.primary' }}>Location</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', color: 'text.primary' }}>Reserve Price</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', color: 'text.primary' }}>Status</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 'bold', color: 'text.primary' }}>Actions</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {paginatedData.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center">
                                            No assets found for this tab/search.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    paginatedData.map((asset, idx) => {
                                        const selected = isRowSelected(asset);
                                        return (
                                            <TableRow
                                                key={idx}
                                                sx={{
                                                    backgroundColor: selected ? 'rgba(0, 128, 0, 0.05)' : 'inherit',
                                                    '&:hover': { backgroundColor: '#fafafa' }
                                                }}
                                            >
                                                <TableCell>{asset.assetNumber}</TableCell>
                                                <TableCell>{asset.assetCategory}</TableCell>
                                                <TableCell>{asset.assetDescription}</TableCell>
                                                <TableCell>{asset.location}</TableCell>
                                                <TableCell>{new Intl.NumberFormat('en-US').format(asset.reservePrice)}</TableCell>
                                                <TableCell>
                                                    <Chip label={asset.status} color={statusColors[asset.status] || 'default'} variant="outlined" />
                                                </TableCell>
                                                <TableCell align="center">
                                                    <IconButton color="primary" onClick={() => handleViewDetails(asset)} sx={{ mr: 1 }}>
                                                        <VisibilityIcon />
                                                    </IconButton>
                                                    {asset.status === 'SUBMITTED' && (
                                                        <>
                                                            <IconButton color="success" onClick={() => handleApprove(asset)} disabled={selected} sx={{ mr: 1 }}>
                                                                <ApproveIcon />
                                                            </IconButton>
                                                            <IconButton color="error" onClick={() => handleReject(asset)}>
                                                                <RejectIcon />
                                                            </IconButton>
                                                        </>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                        <TablePagination
                            rowsPerPageOptions={[5, 10, 20]}
                            component="div"
                            count={filteredData.length}
                            rowsPerPage={rowsPerPage}
                            page={page}
                            onPageChange={handleChangePage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                        />
                    </TableContainer>
                )}

                <Snackbar open={snackbarOpen} autoHideDuration={4000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                    <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} variant="filled" sx={{ width: '100%' }}>
                        {snackbarMessage}
                    </Alert>
                </Snackbar>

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
                            overflowY: 'auto',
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
                                textDecorationThickness: '4px',
                            }}
                        >
                            Asset Details
                        </Typography>
                        {currentAsset && (
                            <Box>
                                {/* Asset Number */}
                                <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                                    <AssetIcon sx={{ mr: 1, color: 'primary.main' }} />
                                    <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                                        <strong>Asset Number:</strong> {currentAsset.assetNumber}
                                    </Typography>
                                </Box>

                                {/* Category */}
                                <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                                    <CategoryIcon sx={{ mr: 1, color: 'warning.main' }} />
                                    <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                                        <strong>Category:</strong> {currentAsset.assetCategory}
                                    </Typography>
                                </Box>

                                {/* Location */}
                                <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                                    <LocationIcon sx={{ mr: 1, color: 'info.main' }} />
                                    <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                                        <strong>Location:</strong> {currentAsset.location}
                                    </Typography>
                                </Box>

                                {/* Reserve Price */}
                                <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                                    <PriceIcon sx={{ mr: 1, color: 'success.main' }} />
                                    <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                                        <strong>Reserve Price:</strong> {new Intl.NumberFormat('en-US').format(currentAsset.reservePrice)}
                                    </Typography>
                                </Box>

                                {/* Status */}
                                <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                                    <StatusIcon sx={{ mr: 1, color: 'error.main' }} />
                                    <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                                        <strong>Status:</strong>
                                        <Chip
                                            label={currentAsset.status}
                                            color={currentAsset.status === 'Available' ? 'success' : currentAsset.status === 'Sold' ? 'error' : 'default'}
                                            sx={{ ml: 1 }}
                                        />
                                    </Typography>
                                </Box>
                            </Box>
                        )}

                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                            <Button
                                variant="contained"
                                onClick={handleClosePreview}
                                sx={{
                                    fontWeight: 'bold',
                                    textTransform: 'none',
                                    '&:hover': { backgroundColor: '#1976d2' },
                                    boxShadow: 2,
                                }}
                            >
                                Close
                            </Button>
                        </Box>
                    </Box>
                </Modal>
            </Box>
        </Paper>
    );
};

export default ApprovalTable;
