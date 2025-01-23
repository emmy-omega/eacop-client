import React, { useEffect, useState } from 'react';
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
  Alert, Stack, Tabs, Tab,
  Modal,
  TablePagination,
  IconButton,
  Chip,
  Grid
} from '@mui/material';
import { Add, Visibility, GetApp as DownloadIcon, PictureAsPdf as PdfIcon } from '@mui/icons-material';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import SearchComponent from '../components/assets-search-page/SearchComponent';

// For Excel export
import { utils, writeFile } from 'xlsx';

import { jsPDF } from "jspdf";        // Named import for jspdf v2+
import "jspdf-autotable";

// Define status colors for the Chip
const statusColors = {
  Pending: 'warning',
  APPROVED: 'success',
  Rejected: 'error',
  LOTTED: 'error',
};

const AssetsListTable = () => {
  const [currentAsset, setCurrentAsset] = useState(null);
  const [previewModal, setPreviewModal] = useState(false);
  const [auctionableAssets, setAuctionableAssets] = useState([]);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  const [showSnackbar, setShowSnackbar] = useState(false);

  const [rows, setRows] = useState([]);
  const [totalItems, setTotalItems] = useState(1000);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [tabValue, setTabValue] = useState(0);


  // Fetch data
  const fetchData = (pageNumber, orderBy, pageSize) => {
    AuctionPlanApis.getAllAssets({ 'page-size': pageSize, 'order-by': orderBy, 'page-number': pageNumber })
      .then((result) => {
        setAuctionableAssets(result.data || []);
        setRows(result.data || []);
        // If the API provides total item count, you can set it here:
        // setTotalItems(result.totalCount || 0);
      })
      .catch((error) => {
        console.error('Error fetching data:', error.response || error.message);
        setRows([]);
      });
  };

  useEffect(() => {
    fetchData(page, 'instanceId', rowsPerPage);
    // eslint-disable-next-line
  }, [page, rowsPerPage]);

  // Handle search
  const handleSearch = (query) => {
    // (Depending on your needs, you could do server-side search or filter locally)
    // Example: server-side search
    AuctionPlanApis.getAllAssets({
      filter: 'assetNumber::' + query,
      'page-size': rowsPerPage,
      'order-by': 'instanceId',
      'page-number': page,
    })
      .then((result) => {
        setRows(result.data || []);
      })
      .catch((error) => {
        console.error('Error searching data:', error);
      });
  };
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };
  useEffect(() => {
    let filteredAssets = [...rows];
    if (tabValue === 1) {
      filteredAssets = filteredAssets.filter((asset) => asset.status === 'LOTTED');
    } else if (tabValue === 2) {
      filteredAssets = filteredAssets.filter((asset) => asset.status === 'APPROVED');
    }
    setAuctionableAssets(filteredAssets);
  }, [rows, tabValue]);


  // Handle "View Details" preview
  const handlePreview = (asset) => {
    setCurrentAsset(asset);
    setPreviewModal(true);
  };

  // Mark as Ready for Auction
  const handleMarkAsReady = async (asset) => {
    try {
      const formattedData = { data: asset };
      const response = await AuctionPlanApis.approveAssetForLotting(formattedData);

      if (response.header.response_code === 200) {
        setAuctionableAssets((prev) =>
          prev.map((item) =>
            item.assetNumber === asset.assetNumber ? { ...item, status: 'APPROVED' } : item
          )
        );
        setSnackbarMessage(`Asset ${asset.assetNumber} is now ready for auction.`);
        setSnackbarSeverity('success');
        setShowSnackbar(true);
      } else {
        throw new Error('Failed to update asset status');
      }
    } catch (error) {
      console.error('Error approving asset:', error);
      setSnackbarMessage('Failed to mark asset as ready.');
      setSnackbarSeverity('error');
      setShowSnackbar(true);
    }
  };

  // Remove Asset (Revert Status to Pending)
  const handleRemoveAsset = async (asset) => {
    try {
      const formattedData = { data: asset };
      const response = await AuctionPlanApis.revertAssetForLotting(formattedData);

      if (response.header.response_code === 200) {
        setAuctionableAssets((prev) =>
          prev.map((item) =>
            item.assetNumber === asset.assetNumber ? { ...item, status: 'Pending' } : item
          )
        );
        setSnackbarMessage(`Asset ${asset.assetNumber} status reverted to Pending.`);
        setSnackbarSeverity('warning');
        setShowSnackbar(true);
      } else {
        throw new Error('Failed to revert asset status');
      }
    } catch (error) {
      console.error('Error reverting asset:', error);
      setSnackbarMessage('Failed to revert asset status.');
      setSnackbarSeverity('error');
      setShowSnackbar(true);
    }
  };

  // Close Snackbar
  const handleCloseSnackbar = () => {
    setShowSnackbar(false);
  };

  // Pagination
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Download as Excel
  const handleDownloadExcel = () => {
    try {
      // Convert your asset data to the format expected by xlsx
      const worksheetData = auctionableAssets.map((asset) => ({
        'Asset Number': asset.assetNumber,
        Category: asset.assetCategory,
        Description: asset.assetDescription,
        Location: asset.location,
        'Reserve Price': asset.reservePrice,
        Status: asset.status,
      }));

      const worksheet = utils.json_to_sheet(worksheetData);
      const workbook = utils.book_new();
      utils.book_append_sheet(workbook, worksheet, 'Assets');
      writeFile(workbook, 'assets.xlsx');
    } catch (error) {
      console.error('Error downloading Excel:', error);
    }
  };

  // Download as PDF
  const handleDownloadPdf = () => {
    const doc = new jsPDF('p', 'pt');

    doc.setFontSize(18);
    doc.text('Assets List', 40, 40);

    // Define table columns
    const columns = [
      { header: 'Asset Number', dataKey: 'assetNumber' },
      { header: 'Category', dataKey: 'assetCategory' },
      { header: 'Description', dataKey: 'assetDescription' },
      { header: 'Location', dataKey: 'location' },
      { header: 'Reserve Price', dataKey: 'reservePrice' },
      { header: 'Status', dataKey: 'status' },
    ];

    // AutoTable with styling
    doc.autoTable({
      startY: 60,
      head: [columns.map((col) => col.header)],
      body: auctionableAssets.map((asset) => [
        asset.assetNumber,
        asset.assetCategory,
        asset.assetDescription,
        asset.location,
        asset.reservePrice,
        asset.status,
      ]),
      styles: {
        fontSize: 10,
        halign: 'left',
        valign: 'middle'
      },
      headStyles: {
        fillColor: [52, 58, 64], // Dark header background
        textColor: [255, 255, 255],
        lineWidth: 0.25,
      },
      alternateRowStyles: {
        fillColor: [248, 249, 250], // Lighter row color
      },
      theme: 'grid',
      didDrawPage: (data) => {
        // Footer or additional styling if needed
        doc.setFontSize(10);
        doc.text(`Page ${doc.internal.getNumberOfPages()}`, data.settings.margin.left, doc.internal.pageSize.getHeight() - 10);
      },
    });

    doc.save('assets.pdf');
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Search and Download Buttons Row */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2
        }}
      >
        {/* SearchComponent */}
        <SearchComponent onSearch={handleSearch} />

        {/* Download Icons */}
        <Box>
          <IconButton color="primary" onClick={handleDownloadExcel}>
            <DownloadIcon />
          </IconButton>
          <IconButton color="error" onClick={handleDownloadPdf} sx={{ ml: 1 }}>
            <PdfIcon />
          </IconButton>
        </Box>
      </Box>
      <Stack spacing={2}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab label="ALL" />
          <Tab label="LOTTED" />
          <Tab label="APPROVED" />
        </Tabs>
      </Stack>
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Asset Number</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Location</TableCell>
              <TableCell>Reserve Price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {auctionableAssets.length > 0 ? (
              auctionableAssets.map((asset, index) => (
                <TableRow key={index}>
                  <TableCell>{asset.assetNumber}</TableCell>
                  <TableCell>{asset.assetCategory}</TableCell>
                  <TableCell>{asset.assetDescription}</TableCell>
                  <TableCell>{asset.location}</TableCell>
                  <TableCell>{asset.reservePrice}</TableCell>
                  <TableCell>
                    <Chip
                      label={asset.status}
                      color={statusColors[asset.status] || 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    {/* View Details */}
                    <IconButton
                      color="primary"
                      onClick={() => handlePreview(asset)}
                      disabled={asset.status === 'LOTTED'}
                    >
                      <Visibility />
                    </IconButton>

                    {/* Action Buttons */}
                    {asset.status === 'APPROVED' ? (
                      <Button
                        variant="contained"
                        color="warning"
                        size="small"
                        onClick={() => handleRemoveAsset(asset)}
                        disabled={asset.status === 'LOTTED'}
                        sx={{ ml: 2 }}
                      >
                        Remove Asset
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        color="primary"
                        size="small"
                        onClick={() => handleMarkAsReady(asset)}
                        disabled={asset.status === 'LOTTED'}
                        sx={{ ml: 2 }}
                      >
                        Mark as Ready
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No assets available for auction.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <TablePagination
          rowsPerPageOptions={[10, 20, 30]}
          component="div"
          count={totalItems}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      {/* Snackbar for notifications */}
      <Snackbar open={showSnackbar} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>

      {/* Asset Details Modal */}
      <Modal open={previewModal} onClose={() => setPreviewModal(false)}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 600,
            bgcolor: 'background.paper',
            borderRadius: '12px',
            boxShadow: 24,
            p: 4,
          }}
        >
          <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold', textAlign: 'center' }}>
            Asset Details
          </Typography>
          {currentAsset && (
            <Box>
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
                <strong>Reserve Price:</strong> {currentAsset.reservePrice}
              </Typography>
            </Box>
          )}
        </Box>
      </Modal>
    </Box>
  );
};

export default AssetsListTable;
