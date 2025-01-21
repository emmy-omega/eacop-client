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
  Alert,
  Modal,
  TablePagination,
  IconButton,
  Chip
} from '@mui/material';
import { Add, Visibility } from '@mui/icons-material';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import SearchComponent from '../components/assets-search-page/SearchComponent';
import Grid from '@mui/material/Grid';

const statusColors = {
  Pending: 'warning',
  'APPROVED': 'success',
  Rejected: 'error'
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

  const fetchData = (page, orderBy, pageSize) => {
    AuctionPlanApis.getAllAssets({ 'page-size': pageSize, 'order-by': orderBy, 'page-number': page })
      .then((result) => {
        setAuctionableAssets(result.data || []);
        setRows(result.data || []);
      })
      .catch((error) => {
        console.error('Error fetching data:', error.response || error.message);
        setRows([]);
      });
  };

  useEffect(() => {
    fetchData(page, 'instanceId', rowsPerPage);
  }, [page, rowsPerPage]);

  const handleSearch = async (query) => {
    const requestData = {
      filter: 'assetNumber::' + query,
      'page-size': rowsPerPage,
      'order-by': 'instanceId',
      'page-number': page
    };

    AuctionPlanApis.getAllAssets(requestData).then((result) => {
      setAuctionableAssets(result.data || []);
      setRows(result.data || []);
    });
  };

  const handlePreview = (asset) => {
    setCurrentAsset(asset);
    setPreviewModal(true);
  };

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

  const handleRemoveAsset = async (asset) => {
    try {
      const formattedData = { data: asset };
      // Assuming there's an API endpoint to revert the status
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

  const handleCloseSnackbar = () => {
    setShowSnackbar(false);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Grid container>
        <Grid item xs={8}>
          <SearchComponent onSearch={handleSearch} placeholder={`Search asset...`} />
        </Grid>
      </Grid>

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
                    <IconButton color="primary" onClick={() => handlePreview(asset)}>
                      <Visibility />
                    </IconButton>
                    {asset.status === 'APPROVED' ? (
                      <Button
                        variant="contained"
                        color="warning"
                        size="small"
                        onClick={() => handleRemoveAsset(asset)}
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
            p: 4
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
