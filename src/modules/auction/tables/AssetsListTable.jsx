import React, { useEffect, useState, useMemo, useCallback } from 'react';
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
  Snackbar,
  Alert,
  Stack,
  Tabs,
  Tab,
  Modal,
  TablePagination,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogActions,
  DialogContent,
  CircularProgress,
  Tooltip
} from '@mui/material';
import {
  Assignment as AssetIcon,
  Category as CategoryIcon,
  LocationOn as LocationIcon,
  AttachMoney as PriceIcon,
  BarChart as StatusIcon,
  Visibility,
  GetApp as DownloadIcon,
  PictureAsPdf as PdfIcon
} from '@mui/icons-material';
import { DescriptionOutlined } from '@mui/icons-material';
import { utils, writeFile } from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

import axios from 'axios';

import SearchComponent from '../components/assets-search-page/SearchComponent';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';


const axiosInstance = axios.create({

});

// (The fetchGroupsByUsername function is defined for potential future use.)
const fetchGroupsByUsername = async (username, signal) => {
  try {
    const response = await axiosInstance.get('/v1.0/users/groups/' + username, { signal });
    return response.data;
  } catch (error) {
    console.error('Error fetching user group list:', error);
    throw error;
  }
};

// Map statuses to MUI Chip colors
const statusColors = {
  DRAFTED: 'default',
  SUBMITTED: 'info',
  APPROVED: 'success',
  REJECTED: 'error'
};

const AssetsListTable = ({ AuctionUserMgtApis, AuctionPlanApis }) => {
  const [rows, setRows] = useState([]);
  const [displayedAssets, setDisplayedAssets] = useState([]);

  const [tabValue, setTabValue] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  // Preview Modal
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [currentAsset, setCurrentAsset] = useState(null);

  // Submission Modal
  const [openSubmitModal, setOpenSubmitModal] = useState(false);
  // (The approvers state is still fetched for other parts of the UI if needed.)
  const [approvers, setApprovers] = useState([]);

  // Snackbar
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('info');

  // Marking certain assets
  const [highlightedAssets, setHighlightedAssets] = useState([]);

  // Loading indicator
  const [loading, setLoading] = useState(false);

  // -------------------------
  // Fetch All Assets (sorted)
  // -------------------------
  const fetchAllAssets = useCallback(async () => {
    setLoading(true);
    try {
      // getAllAssetsBatch now sorts newest first
      const allAssets = await AuctionPlanApis.getAllAssetsBatch();
      setRows(allAssets);
      setDisplayedAssets(allAssets);
      console.log('Fetched assets:', allAssets);
    } catch (error) {
      console.error('Error fetching assets:', error);
    } finally {
      setLoading(false);
    }
  }, [AuctionPlanApis]);

  useEffect(() => {
    fetchAllAssets();
  }, [fetchAllAssets]);

  useEffect(() => {
    let isMounted = true;
    AuctionUserMgtApis.fetchAllUsers({ role: 'asset-approver' })
      .then((data) => {
        if (!isMounted) return;
        if (data && Array.isArray(data.data)) {
          const filtered = data.data.filter(
            (user) =>
              Array.isArray(user.roles) && user.roles.includes('asset-approver')
          );
          setApprovers(filtered);
          console.log('Approvers fetched:', filtered);
        }
      })
      .catch((err) => {
        console.error('Error fetching approvers:', err);
        setApprovers([]);
      });

    return () => {
      isMounted = false;
    };
  }, [AuctionUserMgtApis]);

  // -------------------------
  // Filter assets by status & search
  // -------------------------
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
        // 'all' means no filter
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

  // -----------
  // Tab & Search
  // -----------
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setPage(0);
  };
  const handleSearch = (query) => {
    setSearchTerm(query);
  };

  // -------------------------
  // Counting statuses
  // -------------------------
  const draftedCount = rows.filter((r) => r.status === 'DRAFTED').length;
  const submittedCount = rows.filter((r) => r.status === 'SUBMITTED').length;
  const approvedCount = rows.filter((r) => r.status === 'APPROVED').length;
  const rejectedCount = rows.filter((r) => r.status === 'REJECTED').length;
  const allCount = rows.length;

  // -------------------------
  // Preview Modal
  // -------------------------
  const handlePreview = (asset) => {
    setCurrentAsset(asset);
    setPreviewModalOpen(true);
  };
  const handleClosePreview = () => {
    setPreviewModalOpen(false);
    setCurrentAsset(null);
  };

  // -------------------------
  // Mark as Ready
  // -------------------------
  const handleMarkAsReady = (asset) => {
    const found = highlightedAssets.find(
      (item) => item.assetNumber === asset.assetNumber
    );
    if (found) {
      // remove from highlight
      setHighlightedAssets((prev) =>
        prev.filter((item) => item.assetNumber !== asset.assetNumber)
      );
    } else {
      // highlight
      setHighlightedAssets((prev) => [...prev, asset]);
    }
  };

  const handleOpenSubmitModal = () => {
    if (highlightedAssets.length > 0) {
      setOpenSubmitModal(true);
    }
  };
  const handleCloseSubmitModal = () => {
    setOpenSubmitModal(false);
  };


  const handleConfirmSubmit = async () => {
    setLoading(true);
    try {

      const payload = { data: highlightedAssets };
      await AuctionPlanApis.submitForApproval(payload);
      showSnackbar('Assets submitted successfully to Auction Manager!', 'success');

      // Refresh assets so that newly added items show on top
      await fetchAllAssets();

      // Clear the highlighted assets
      setHighlightedAssets([]);
    } catch (err) {
      console.error('Error submitting assets =>', err);
      showSnackbar('Failed to submit assets.', 'error');
    } finally {
      setLoading(false);
      setOpenSubmitModal(false);
    }
  };
  // ──────────────────────────────────────────────────────────────────────────────

  // -------------------------
  // Pagination
  // -------------------------
  const startIndex = page * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const pageData = useMemo(
    () => displayedAssets.slice(startIndex, endIndex),
    [displayedAssets, startIndex, endIndex]
  );

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleCloseSnackbar = () => setSnackbarOpen(false);
  const showSnackbar = (message, severity = 'info') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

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
      utils.book_append_sheet(workbook, worksheet, 'Assets');
      writeFile(workbook, 'assets.xlsx');
      console.log('AssetsListTable: Excel downloaded');
      showSnackbar('Excel downloaded!', 'success');
    } catch (error) {
      console.error('Error downloading Excel:', error);
      showSnackbar('Failed to download Excel.', 'error');
    }
  };

  // -------------------------
  // Export to PDF
  // -------------------------
  const handleDownloadPdf = () => {
    try {
      const doc = new jsPDF('p', 'pt');
      const marginLeft = 30;

      // Load and add URA Logo
      const imgWidth = 100;
      const imgHeight = 40;
      doc.addImage(URALogo, 'JPEG', marginLeft, 20, imgWidth, imgHeight);

      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('URA PDU Assets List', marginLeft + 120, 50); // Centered title

      // Column Definitions
      const columns = [
        { header: 'Asset Number', dataKey: 'assetNumber' },
        { header: 'Category', dataKey: 'assetCategory' },
        { header: 'Description', dataKey: 'assetDescription' },
        { header: 'Location', dataKey: 'location' },
        { header: 'Reserve Price (UGX)', dataKey: 'reservePrice' },
        { header: 'Status', dataKey: 'status' }
      ];

      // Table Data with formatted Reserve Price
      const tableData = displayedAssets.map((asset) => [
        asset.assetNumber,
        asset.assetCategory,
        asset.assetDescription,
        asset.location,
        asset.reservePrice ? Number(asset.reservePrice).toLocaleString('en-UG') : '0',
        asset.status
      ]);

      doc.autoTable({
        startY: 80, // Starts after the title & logo
        head: [columns.map((col) => col.header)],
        body: tableData,
        styles: { fontSize: 10, halign: 'left', valign: 'middle' },
        headStyles: {
          fillColor: [173, 216, 230], // Light Blue Header
          textColor: [0, 0, 0], // Black text
          fontSize: 12,
          fontStyle: 'bold',
        },
        alternateRowStyles: { fillColor: [240, 248, 255] }, // Lightest Blue alternate rows
        theme: 'grid',
        margin: { left: marginLeft, right: marginLeft },
        didDrawPage: (data) => {
          const pageSize = doc.internal.pageSize;
          const pageHeight = pageSize.height || pageSize.getHeight();

          // Footer
          doc.setFontSize(10);
          doc.text(
            `Generated on: ${new Date().toLocaleDateString()} | Page ${doc.internal.getNumberOfPages()}`,
            data.settings.margin.left,
            pageHeight - 10
          );
        }
      });

      // Save the PDF
      doc.save('assets.pdf');
      console.log('AssetsListTable: PDF downloaded');
      showSnackbar('PDF downloaded!', 'success');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      showSnackbar('Failed to download PDF.', 'error');
    }
  };

  // ---------------------------------------
  // Callback for SearchComponent to refresh
  // ---------------------------------------
  const handleAssetsRegistered = () => {
    // Re-fetch data so that newly added items show on top
    fetchAllAssets();
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Search + Actions */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2
        }}
      >
        {/* <SearchComponent onSearch={handleSearch} onAssetsRegistered={handleAssetsRegistered} /> */}

        <Button
          variant="contained"
          color="success"
          disabled={highlightedAssets.length === 0 || loading}
          onClick={handleOpenSubmitModal}
          sx={{
            textTransform: 'none',
            fontWeight: 'bold',
            '&:hover': {
              backgroundColor: '#45a049'
            }
          }}
        >
          Submit to Auction Manager for Approval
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
                '&:hover': {
                  backgroundColor: '#1e88e5'
                }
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
                '&:hover': {
                  backgroundColor: '#d32f2f'
                }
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
              { label: 'DRAFTED', value: 'drafted', count: draftedCount, color: '#90A4AE' },
              { label: 'SUBMITTED', value: 'submitted', count: submittedCount, color: '#64B5F6' },
              //{ label: 'APPROVED', value: 'approved', count: approvedCount, color: '#42A5F5' },
              // { label: 'REJECTED', value: 'rejected', count: rejectedCount, color: '#1565C0' }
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
                  '&:hover': {
                    color: tab.color
                  },
                  '&.Mui-selected': {
                    fontWeight: 'bold',
                    color: tab.color
                  }
                }}
              />
            ))}
          </Tabs>
        </Stack>

        {/* Loading */}
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
            <CircularProgress />
          </Box>
        )}

        {/* Table of Assets */}
        {!loading && (
          <TableContainer component={Paper}>
            <Table>
              <TableHead
                sx={{
                  backgroundColor: '#f5f5f5'
                }}
              >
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
                {pageData.map((asset) => {
                  const isHighlighted = highlightedAssets.some((item) => item.assetNumber === asset.assetNumber);
                  return (
                    <TableRow
                      key={asset.assetNumber}
                      sx={{
                        backgroundColor: isHighlighted ? 'rgb(161, 223, 242)' : 'inherit',
                        '&:hover': {
                          backgroundColor: '#fafafa'
                        }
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
                        {/* Tooltip on the Visibility icon */}
                        <Tooltip title="View Additional Details">
                          <IconButton
                            color="primary"
                            onClick={() => handlePreview(asset)}
                            sx={{ mr: 1 }}
                          >
                            <Visibility />
                          </IconButton>
                        </Tooltip>

                        {asset.status === 'DRAFTED' && (
                          <Button
                            variant="contained"
                            size="small"
                            sx={{
                              textTransform: 'none',
                              fontWeight: 'bold',
                              backgroundColor: isHighlighted ? '#f44336' : '#1976d2',
                              ml: 1,
                              '&:hover': {
                                backgroundColor: isHighlighted ? '#e53935' : '#1565c0'
                              }
                            }}
                            onClick={() => handleMarkAsReady(asset)}
                          >
                            {isHighlighted ? 'Remove' : 'Mark as Ready'}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {/* Pagination */}
            <TablePagination
              rowsPerPageOptions={[5, 10, 20, 50]}
              component="div"
              count={displayedAssets.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </TableContainer>
        )}
      </Paper>

      {/* Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity={snackbarSeverity} variant="filled" onClose={handleCloseSnackbar} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>

      {/* Submit Modal */}
      <Dialog
        open={openSubmitModal}
        onClose={handleCloseSubmitModal}
        maxWidth="sm"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            padding: '2rem',
            borderRadius: '12px',
            boxShadow: '0px 10px 15px rgba(0,0,0,0.1)'
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 'bold', fontSize: '1.25rem', textAlign: 'center' }}>
          Confirm Submission
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            You are about to submit <strong>{highlightedAssets.length}</strong> asset(s) to the Auction Manager for approval.
            Once approved by auction manager, the asset(s) will be available for selection in the Lotting process. Are you sure?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center' }}>
          <Button
            onClick={handleCloseSubmitModal}
            variant="outlined"
            color="inherit"
            sx={{
              textTransform: 'none',
              fontWeight: 'bold',
              borderRadius: '8px',
              backgroundColor: '#f1f1f1',
              '&:hover': { backgroundColor: '#e0e0e0' },
              mr: 2
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmSubmit}
            variant="contained"
            color="success"
            sx={{
              textTransform: 'none',
              fontWeight: 'bold',
              borderRadius: '8px',
              backgroundColor: '#4caf50',
              '&:hover': { backgroundColor: '#45a049' }
            }}
          >
            Submit
          </Button>
        </DialogActions>
      </Dialog>

      {/* Preview Modal */}
      <Modal open={previewModalOpen} onClose={handleClosePreview}>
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

              {/* Description */}
              <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                <DescriptionOutlined sx={{ mr: 1, color: 'secondary' }} />
                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                  <strong>Description:</strong> {currentAsset.assetDescription}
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
                  <strong>Reserve Price:</strong>{' '}
                  UGX {new Intl.NumberFormat('en-US').format(currentAsset.reservePrice)}
                </Typography>
              </Box>

              {/* Status */}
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
          <Box sx={{ textAlign: 'right', mt: 2 }}>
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

export default AssetsListTable;
