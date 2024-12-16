import React, { useState } from 'react';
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
  Chip,
  TablePagination
} from '@mui/material';
import { Preview } from '@mui/icons-material';
import { AssetsData } from '../data/AssetsData';

const AssetsListTable = () => {
  const [currentAsset, setCurrentAsset] = useState(null);
  const [previewModal, setPreviewModal] = useState(false);
  const [auctionableAssets, setAuctionableAssets] = useState(AssetsData);
  const [rejectedAssets, setRejectedAssets] = useState([]);
  const [readyForLotting, setReadyForLotting] = useState([]);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const handleCloseSnackbar = () => {
    setShowSnackbar(false);
  };

  const handlePreview = (asset) => {
    setCurrentAsset(asset);
    setPreviewModal(true);
  };

  const handleApprove = () => {
    const lotNumber = `URA/ASSET/${String(readyForLotting.length + 1).padStart(3, '0')}`;
    const updatedAsset = { ...currentAsset, status: 'Ready for Lotting', lotNumber };

    setReadyForLotting((prev) => [...prev, updatedAsset]);
    setAuctionableAssets((prev) => prev.filter((item) => item !== currentAsset));
    setSnackbarMessage(`Asset ${currentAsset['Serial Number']} is now available for lotting as ${lotNumber}.`);
    setSnackbarSeverity('success');
    setShowSnackbar(true);
    setPreviewModal(false);

    localStorage.setItem('readyForLotting', JSON.stringify([...readyForLotting, updatedAsset]));
  };

  const handleDisapprove = () => {
    setRejectedAssets((prev) => [...prev, { ...currentAsset, status: 'Rejected' }]);
    setAuctionableAssets((prev) => prev.filter((item) => item !== currentAsset));
    setSnackbarMessage(`Asset ${currentAsset['Serial Number']} moved back to Assets Preview as Rejected.`);
    setSnackbarSeverity('warning');
    setShowSnackbar(true);
    setPreviewModal(false);
  };

  // Pagination Handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box sx={{ p: 3 }}>
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Subject of Disposal</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Serial Number</TableCell>
              <TableCell>Asset Type</TableCell>
              {/* <TableCell>Status</TableCell> */}
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {auctionableAssets && auctionableAssets.length > 0 ? (
              auctionableAssets.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((asset, index) => (
                <TableRow key={index}>
                  <TableCell>{asset.SubjectOfDisposal}</TableCell>
                  <TableCell>{asset.Department}</TableCell>
                  <TableCell>{asset.SerialNumber}</TableCell>
                  <TableCell>{asset.AssetType}</TableCell>
                  {/* <TableCell>
                    <Chip
                      label={asset.status}
                      color={asset.status === 'Approved' ? 'info' : 'warning'}
                      sx={{
                        textTransform: 'capitalize'
                      }}
                    />
                  </TableCell> */}
                  <TableCell>
                    <Tooltip title="Preview">
                      <IconButton color="info" onClick={() => handlePreview(asset)}>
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
        {/* Pagination */}
        <TablePagination
          rowsPerPageOptions={[10, 20, 30]}
          component="div"
          count={auctionableAssets.length}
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

      {/* Preview Modal */}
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
            Asset Preview
          </Typography>
          {currentAsset && (
            <>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Subject of Disposal:</strong> {currentAsset.SubjectOfDisposal}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Department:</strong> {currentAsset.Department}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Serial Number:</strong> {currentAsset.SerialNumber}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Asset Type:</strong> {currentAsset.AssetType}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Asset Code:</strong> {currentAsset.AssetCode}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Asset Description:</strong> {currentAsset.AssetDescription}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Quantity:</strong> {currentAsset.Quantity}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Currency:</strong> {currentAsset.Currency}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Reserve Price:</strong> {currentAsset.ReservePrice}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Location:</strong> {currentAsset.Location}
                </Typography>
              </Box>
              {currentAsset.image && (
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                  <img
                    src={currentAsset.image}
                    alt="Asset"
                    style={{
                      width: '100%',
                      height: 'auto',
                      borderRadius: '8px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}
                  />
                </Box>
              )}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button variant="contained" color="primary" onClick={handleApprove} sx={{ px: 3 }}>
                  Approve
                </Button>
                <Button variant="contained" color="error" onClick={handleDisapprove} sx={{ px: 3 }}>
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

export default AssetsListTable;
