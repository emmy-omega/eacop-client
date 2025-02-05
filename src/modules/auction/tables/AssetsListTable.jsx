import React, { useEffect, useState, useMemo } from 'react';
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
  Select,
  MenuItem,
  CircularProgress
} from '@mui/material';

import {
  Visibility,
  GetApp as DownloadIcon,
  PictureAsPdf as PdfIcon
} from '@mui/icons-material';

import SearchComponent from '../components/assets-search-page/SearchComponent';
import { utils, writeFile } from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';


const statusColors = {
  DRAFTED: 'default',
  SUBMITTED: 'info',
  APPROVED: 'success',
  REJECTED: 'error'
};

const AssetsListTable = ({
  allAssets = [],
  AuctionUserMgtApis,
  AuctionPlanApis
}) => {

  const [rows, setRows] = useState([]);
  const [displayedAssets, setDisplayedAssets] = useState([]);
  const [tabValue, setTabValue] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');


  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);


  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [currentAsset, setCurrentAsset] = useState(null);


  const [openSubmitModal, setOpenSubmitModal] = useState(false);
  const [approvers, setApprovers] = useState([]);
  const [selectedApprover, setSelectedApprover] = useState('');


  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('info');


  const [highlightedAssets, setHighlightedAssets] = useState([]);


  const [loading, setLoading] = useState(false);


  useEffect(() => {
    setRows(allAssets);
    setDisplayedAssets(allAssets);
    console.log('AssetsListTable: allAssets updated =>', allAssets);
  }, [allAssets]);


  useEffect(() => {
    let isMounted = true;
    AuctionUserMgtApis.fetchAllUsers({ role: 'asset-approver' })
      .then((data) => {
        if (!isMounted) return;
        if (data && Array.isArray(data.data)) {

          const filtered = data.data.filter(
            (user) => Array.isArray(user.roles) && user.roles.includes('asset-approver')
          );
          setApprovers(filtered);
          console.log('Approvers fetched =>', filtered);
        }
      })
      .catch((err) => {
        console.error('Error fetching approvers =>', err);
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
      case 'approved':
        filtered = filtered.filter((asset) => asset.status === 'APPROVED');
        break;
      case 'rejected':
        filtered = filtered.filter((asset) => asset.status === 'REJECTED');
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


  const handleSearch = (query) => {
    setSearchTerm(query);
  };


  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setPage(0);
  };


  const draftedCount = rows.filter((r) => r.status === 'DRAFTED').length;
  const submittedCount = rows.filter((r) => r.status === 'SUBMITTED').length;
  const approvedCount = rows.filter((r) => r.status === 'APPROVED').length;
  const rejectedCount = rows.filter((r) => r.status === 'REJECTED').length;
  const allCount = rows.length;


  const handlePreview = (asset) => {
    setCurrentAsset(asset);
    setPreviewModalOpen(true);
  };
  const handleClosePreview = () => {
    setPreviewModalOpen(false);
    setCurrentAsset(null);
  };

  const handleMarkAsReady = (asset) => {
    const found = highlightedAssets.find((item) => item.assetNumber === asset.assetNumber);
    if (found) {

      setHighlightedAssets((prev) =>
        prev.filter((item) => item.assetNumber !== asset.assetNumber)
      );
    } else {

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


  const handleConfirmSubmit = async (approver) => {
    if (!approver) {
      alert('Please select an approver.');
      return;
    }

    const payload = { data: highlightedAssets };
    console.log('Submitting assets =>', JSON.stringify(payload, null, 2));

    setLoading(true);
    try {
      await AuctionPlanApis.submitForApproval(approver, payload);

      showSnackbar('Assets submitted successfully!', 'success');

      const allRefreshed = await AuctionPlanApis.getAllAssets();
      if (allRefreshed && Array.isArray(allRefreshed.data)) {
        setRows(allRefreshed.data);
      }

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

  const startIndex = page * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const pageData = useMemo(() => displayedAssets.slice(startIndex, endIndex), [
    displayedAssets,
    startIndex,
    endIndex
  ]);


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
      doc.setFontSize(18);
      doc.text('Assets List', 40, 40);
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
          doc.text(
            `Page ${doc.internal.getNumberOfPages()}`,
            data.settings.margin.left,
            doc.internal.pageSize.getHeight() - 10
          );
        }
      });
      doc.save('assets.pdf');
      console.log('AssetsListTable: PDF downloaded');
      showSnackbar('PDF downloaded!', 'success');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      showSnackbar('Failed to download PDF.', 'error');
    }
  };



  return (
    <Box sx={{ p: 3 }}>



      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2
        }}
      >

        <SearchComponent onSearch={handleSearch} />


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
          Submit to Approver
        </Button>


        <Box>
          <IconButton
            color="primary"
            onClick={handleDownloadExcel}
            disabled={loading}
            sx={{
              '&:hover': {
                backgroundColor: '#e3f2fd'
              }
            }}
          >
            <DownloadIcon />
          </IconButton>
          <IconButton
            color="error"
            onClick={handleDownloadPdf}
            disabled={loading}
            sx={{
              ml: 1,
              '&:hover': {
                backgroundColor: '#ffebee'
              }
            }}
          >
            <PdfIcon />
          </IconButton>
        </Box>
      </Box>


      <Stack spacing={2} sx={{ mb: 2 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          sx={{ mb: 3 }}
        >
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                ALL
                <Chip
                  label={allCount}
                  size="small"
                  sx={{
                    marginLeft: 1,
                    backgroundColor: '#A2C2E1',
                    color: 'white',
                    fontWeight: 'bold',
                    height: '22px',
                    padding: '0 8px',
                  }}
                />
              </Box>
            }
            value="all"
            sx={{ textTransform: 'none', fontWeight: 'bold', minWidth: 80 }}
          />
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                DRAFTED
                <Chip
                  label={draftedCount}
                  size="small"
                  sx={{
                    marginLeft: 1,
                    backgroundColor: '#FFD15C',
                    color: 'white',
                    fontWeight: 'bold',
                    height: '22px',
                    padding: '0 8px',
                  }}
                />
              </Box>
            }
            value="drafted"
            sx={{ textTransform: 'none', fontWeight: 'bold', minWidth: 100 }}
          />
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                SUBMITTED
                <Chip
                  label={submittedCount}
                  size="small"
                  sx={{
                    marginLeft: 1,
                    backgroundColor: '#FFB74D',
                    color: 'white',
                    fontWeight: 'bold',
                    height: '22px',
                    padding: '0 8px',
                  }}
                />
              </Box>
            }
            value="submitted"
            sx={{ textTransform: 'none', fontWeight: 'bold', minWidth: 120 }}
          />
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                APPROVED
                <Chip
                  label={approvedCount}
                  size="small"
                  sx={{
                    marginLeft: 1,
                    backgroundColor: '#81C784',
                    color: 'white',
                    fontWeight: 'bold',
                    height: '22px',
                    padding: '0 8px',
                  }}
                />
              </Box>
            }
            value="approved"
            sx={{ textTransform: 'none', fontWeight: 'bold', minWidth: 120 }}
          />
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                REJECTED
                <Chip
                  label={rejectedCount}
                  size="small"
                  sx={{
                    marginLeft: 1,
                    backgroundColor: '#F44154',
                    color: 'white',
                    fontWeight: 'bold',
                    height: '22px',
                    padding: '0 8px',
                  }}
                />
              </Box>
            }
            value="rejected"
            sx={{ textTransform: 'none', fontWeight: 'bold', minWidth: 120 }}
          />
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
                <TableCell sx={{ fontWeight: 'bold' }}>Reserve Price</TableCell>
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
                      backgroundColor: isHighlighted
                        ? 'rgba(0, 128, 0, 0.1)'
                        : 'inherit',
                      '&:hover': {
                        backgroundColor: '#fafafa'
                      }
                    }}
                  >
                    <TableCell>{asset.assetNumber}</TableCell>
                    <TableCell>{asset.assetCategory}</TableCell>
                    <TableCell>{asset.assetDescription}</TableCell>
                    <TableCell>{asset.location}</TableCell>
                    <TableCell>{new Intl.NumberFormat('en-US').format(asset.reservePrice)}</TableCell>
                    <TableCell>
                      <Chip
                        label={asset.status}
                        color={statusColors[asset.status] || 'default'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>

                      <IconButton
                        color="primary"
                        onClick={() => handlePreview(asset)}
                        sx={{ mr: 1 }}
                      >
                        <Visibility />
                      </IconButton>


                      {asset.status === 'DRAFTED' && (
                        <Button
                          variant="contained"
                          size="small"
                          sx={{
                            textTransform: 'none',
                            fontWeight: 'bold',
                            backgroundColor: isHighlighted
                              ? '#f44336'
                              : '#1976d2',
                            ml: 1,
                            '&:hover': {
                              backgroundColor: isHighlighted
                                ? '#e53935'
                                : '#1565c0'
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


          <TablePagination
            rowsPerPageOptions={[5, 10, 20]}
            component="div"
            count={displayedAssets.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </TableContainer>
      )}


      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          severity={snackbarSeverity}
          variant="filled"
          onClose={handleCloseSnackbar}
          sx={{ width: '100%' }}
        >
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
        <DialogTitle
          sx={{ fontWeight: 'bold', fontSize: '1.25rem', textAlign: 'center' }}
        >
          Confirm Submission
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            You are about to submit <strong>{highlightedAssets.length}</strong>{' '}
            asset(s) for approval. Are you sure?
          </Typography>


          <Box sx={{ my: 2 }}>
            <Select
              value={selectedApprover}
              onChange={(e) => setSelectedApprover(e.target.value)}
              displayEmpty
              fullWidth
              sx={{
                backgroundColor: '#f5f5f5',
                borderRadius: '4px',
                p: 1
              }}
            >
              {approvers.length > 0 ? (
                approvers.map((user) => (
                  <MenuItem
                    key={user.username}
                    value={user.username}
                    sx={{ backgroundColor: 'white' }}
                  >
                    {user.firstName} {user.lastName}
                  </MenuItem>
                ))
              ) : (
                <MenuItem disabled>No users available</MenuItem>
              )}
            </Select>
          </Box>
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
            onClick={() => handleConfirmSubmit(selectedApprover)}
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
            p: 4
          }}
        >
          <Typography
            variant="h5"
            sx={{ mb: 2, fontWeight: 'bold', textAlign: 'center' }}
          >
            Asset Details
          </Typography>
          {currentAsset && (
            <>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Asset Number:</strong> {currentAsset.assetNumber}
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Category:</strong> {currentAsset.assetCategory}
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Description:</strong> {currentAsset.assetDescription}
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Location:</strong> {currentAsset.location}
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Reserve Price:</strong> {new Intl.NumberFormat('en-US').format(currentAsset.reservePrice)}
              </Typography>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Status:</strong> {currentAsset.status}
              </Typography>
              <Box sx={{ textAlign: 'right', mt: 2 }}>
                <Button variant="outlined" onClick={handleClosePreview}>
                  Close
                </Button>
              </Box>
            </>
          )}
        </Box>
      </Modal>
    </Box>
  );
};

export default AssetsListTable;
