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
  TextField,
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
  Tooltip,
  Checkbox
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
import SearchIcon from '@mui/icons-material/Search';
import InputAdornment from '@mui/material/InputAdornment';
import { LocationOn } from '@mui/icons-material';
import { DescriptionOutlined } from '@mui/icons-material';
import { utils, writeFile } from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import axios from 'axios';

import SearchComponent from '../components/assets-search-page/SearchComponent';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

const axiosInstance = axios.create({});

const fetchGroupsByUsername = async (username, signal) => {
  try {
    const response = await axiosInstance.get('/v1.0/users/groups/' + username, { signal });
    return response.data;
  } catch (error) {
    console.error('Error fetching user group list:', error);
    throw error;
  }
};


const statusColors = {
  DRAFTED: 'info',
  SUBMITTED: 'success'
};

const AssetsListTable = ({ AuctionUserMgtApis, AuctionPlanApis }) => {
  const [rows, setRows] = useState([]);
  const [displayedAssets, setDisplayedAssets] = useState([]);
  const [tabValue, setTabValue] = useState('drafted');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [currentAsset, setCurrentAsset] = useState(null);
  const [openSubmitModal, setOpenSubmitModal] = useState(false);
  const [approvers, setApprovers] = useState([]);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('info');
  const [highlightedAssets, setHighlightedAssets] = useState([]);
  const [loading, setLoading] = useState(false);


  const fetchAllAssets = useCallback(async () => {
    setLoading(true);
    try {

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


  useEffect(() => {
    let filtered = [...rows];

    switch (tabValue) {
      case 'drafted':
        filtered = filtered.filter((asset) => asset.status === 'DRAFTED');
        break;
      case 'submitted':
        filtered = filtered.filter((asset) => asset.status === 'SUBMITTED');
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


  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setPage(0);
  };
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };


  const draftedCount = rows.filter((r) => r.status === 'DRAFTED').length;
  const submittedCount = rows.filter((r) => r.status === 'SUBMITTED').length;


  const handlePreview = (asset) => {
    setCurrentAsset(asset);
    setPreviewModalOpen(true);
  };
  const handleClosePreview = () => {
    setPreviewModalOpen(false);
    setCurrentAsset(null);
  };


  const handleMarkAsReady = (asset) => {
    const found = highlightedAssets.find(
      (item) => item.assetNumber === asset.assetNumber
    );
    if (found) {

      setHighlightedAssets((prev) =>
        prev.filter((item) => item.assetNumber !== asset.assetNumber)
      );
    } else {

      setHighlightedAssets((prev) => [...prev, asset]);
    }
  };


  const pageData = useMemo(
    () => displayedAssets.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [displayedAssets, page, rowsPerPage]
  );
  const selectableAssetsOnPage = pageData.filter((asset) => asset.status === 'DRAFTED');
  const numSelectable = selectableAssetsOnPage.length;
  const numSelected = selectableAssetsOnPage.filter((asset) =>
    highlightedAssets.some((item) => item.assetNumber === asset.assetNumber)
  ).length;

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {

      const newSelected = [...highlightedAssets];
      selectableAssetsOnPage.forEach((asset) => {
        if (!newSelected.some((item) => item.assetNumber === asset.assetNumber)) {
          newSelected.push(asset);
        }
      });
      setHighlightedAssets(newSelected);
    } else {

      const newSelected = highlightedAssets.filter(
        (asset) =>
          !selectableAssetsOnPage.some(
            (pageAsset) => pageAsset.assetNumber === asset.assetNumber
          )
      );
      setHighlightedAssets(newSelected);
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
      console.log('Payload being submitted:', JSON.stringify(payload, null, 2));
      await AuctionPlanApis.submitForApproval(payload);
      showSnackbar('Assets submitted successfully to Auction Manager!', 'success');

      console.error('payload being submitted', payload);
      await fetchAllAssets();


      setHighlightedAssets([]);
    } catch (err) {

      console.error('Error submitting assets =>', err);
      showSnackbar('Failed to submit assets.', 'error');
    } finally {
      setLoading(false);
      setOpenSubmitModal(false);
    }
  };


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


  const handleDownloadPdf = () => {
    try {
      const doc = new jsPDF('p', 'pt');
      const marginLeft = 30;


      const imgWidth = 100;
      const imgHeight = 50;
      doc.addImage(URALogo, 'JPEG', marginLeft, 20, imgWidth, imgHeight);


      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('URA PDU Assets List', marginLeft + 120, 50);


      const columns = [
        { header: 'Asset Number', dataKey: 'assetNumber' },
        { header: 'Category', dataKey: 'assetCategory' },
        { header: 'Description', dataKey: 'assetDescription' },
        { header: 'Location', dataKey: 'location' },
        { header: 'Reserve Price (UGX)', dataKey: 'reservePrice' },
        { header: 'Status', dataKey: 'status' }
      ];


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
      console.log('AssetsListTable: PDF downloaded');
      showSnackbar('PDF downloaded!', 'success');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      showSnackbar('Failed to download PDF.', 'error');
    }
  };


  const handleAssetsRegistered = () => {
    fetchAllAssets();
  };

  return (
    <Box sx={{ p: 3 }}>


      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h4" fontWeight="bold" sx={{ color: 'primary.main' }}>
            Assets  Table
          </Typography>
          <TextField
            label="Search"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={handleSearch}
            placeholder="Search by asset number, category, location, or description"
            //helperText="Filter by asset number, category, location, or description"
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
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'right' }}>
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
        <Box
          sx={{
            height: '2px',
            mt: 1,
            background: 'linear-gradient(to right, #1976d2, #42a5f5)',
            width: '100%'
          }}
        />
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
              { label: 'DRAFTED', value: 'drafted', count: draftedCount, color: '#34B5F6' },
              { label: 'SUBMITTED', value: 'submitted', count: submittedCount, color: '#588c48' }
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


        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
            <CircularProgress />
          </Box>
        )}


        {!loading && (
          <TableContainer component={Paper}>
            <Table>
              <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                <TableRow>

                  <TableCell padding="checkbox">
                    <Tooltip title="Click to Select all assets" arrow>
                      <Box sx={{ display: 'flex', alignItems: 'center', fontWeight: 'bold' }}>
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
                {pageData.map((asset) => {
                  const isHighlighted = highlightedAssets.some(
                    (item) => item.assetNumber === asset.assetNumber
                  );
                  return (
                    <TableRow
                      key={asset.assetNumber}
                      sx={{
                        backgroundColor: isHighlighted ? 'rgb(161, 223, 242)' : 'inherit',
                        '&:hover': { backgroundColor: '#fafafa' }
                      }}
                    >

                      <TableCell>
                        {asset.status === 'DRAFTED' && (
                          <Checkbox
                            checked={isHighlighted}
                            onChange={() => handleMarkAsReady(asset)}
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
                          color={statusColors[asset.status] || 'success'}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Tooltip title="View Additional Details">
                          <IconButton
                            color="primary"
                            onClick={() => handlePreview(asset)}
                            sx={{ mr: 1 }}
                          >
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>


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

            sx={{
              textTransform: 'none',
              fontWeight: 'bold',
              '&:hover': { backgroundColor: '#e0e0e0' },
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
              '&:hover': { backgroundColor: '#45a049' },
            }}
          >
            Submit
          </Button>
        </DialogActions>
      </Dialog>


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
              <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                <AssetIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                  <strong>Asset Number:</strong> {currentAsset.assetNumber}
                </Typography>
              </Box>
              {/* <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                <pre style={{ backgroundColor: '#f6f8fa', padding: '10px', borderRadius: '5px', width: '100%', overflowX: 'auto' }}>
                  {JSON.stringify(currentAsset, null, 2)}
                </pre>
              </Box> */}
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
                <LocationOn sx={{ mr: 1, color: 'info.main' }} />
                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                  <strong>Location:</strong> {currentAsset.location}
                </Typography>
              </Box>
              <Box sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                <PriceIcon sx={{ mr: 1, color: 'success.main' }} />
                <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                  <strong>Reserve Price:</strong>{' '}
                  UGX {new Intl.NumberFormat('en-US').format(currentAsset.reservePrice)}
                </Typography>
              </Box>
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
