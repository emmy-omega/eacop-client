import React, { useState } from 'react';
import {
  Modal,
  Box,
  Typography,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TableHead,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Divider,
  Alert
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import AuctionPlanApis from 'modules/auction/apis/AuctionPlanApis';

/**
 * Helper function to format numbers with commas.
 */
const formatNumberWithCommas = (value) => {
  if (!value && value !== 0) return '';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

/**
 * @param {Array}  searchResults - Array of asset objects returned from ERP search
 * @param {Boolean} open - Controls opening/closing of the search modal
 * @param {Function} onClose - Callback to close the modal
 * @param {Function} showSuccessSnackbar - Callback to display a success message in parent
 * @param {String[]} existingAssetNumbers - Array of assetNumbers already in the main asset list
 */
const SearchResultsComponent = ({
  searchResults = [],
  open,
  onClose,
  showSuccessSnackbar,
  existingAssetNumbers = []
}) => {
  // Single asset selection
  const [selectedAsset, setSelectedAsset] = useState(null);

  // Separate modal for "View Details"
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);

  // Confirmation dialog to finalize drafting
  const [confirmationOpen, setConfirmationOpen] = useState(false);

  // Submission loading state
  const [submitting, setSubmitting] = useState(false);

  // Any error messages to display (e.g., duplicate asset)
  const [errorMessage, setErrorMessage] = useState('');

  /**
   * Handle row selection. Single selection only.
   */
  const handleSelectAsset = (asset) => {
    // If the same asset is clicked again, deselect it
    if (selectedAsset?.id === asset.id) {
      setSelectedAsset(null);
    } else {
      setSelectedAsset(asset);
    }
    setErrorMessage(''); // Clear any existing error on new selection
  };

  /**
   * Opens or closes the details modal for the current selectedAsset.
   */
  const handleViewDetails = (asset) => {
    // Make sure we have the correct asset selected
    if (selectedAsset?.id !== asset.id) {
      setSelectedAsset(asset);
    }
    setDetailsModalOpen(true);
  };

  /**
   * Start the process of drafting an asset by opening the confirmation dialog.
   */
  const handleDraftAsset = () => {
    if (!selectedAsset) return;
    setConfirmationOpen(true);
  };

  /**
   * Final submission (draft the selected asset).
   */
  const handleSubmitAsset = async () => {
    if (!selectedAsset) return;

    // 1. Check for duplicates in the existing asset list
    if (existingAssetNumbers.includes(selectedAsset.assetNumber)) {
      setErrorMessage(
        `Cannot add this asset. An asset with the number '${selectedAsset.assetNumber}' already exists.`
      );
      setConfirmationOpen(false);
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage('');

      setConfirmationOpen(false);

      // API call to draft the asset
      const response = await AuctionPlanApis.submitAssets([selectedAsset]);
      // Expecting { success: true } shape
      if (response.success) {
        // Show success message
        if (showSuccessSnackbar) showSuccessSnackbar();

        // Close the main search modal and reset selection
        setSelectedAsset(null);
        onClose(); // Return to main asset list screen
      }
    } catch (err) {
      console.error('Error submitting assets:', err);
      setErrorMessage('Failed to draft the asset. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Style for the outer modal Box
   * - Wider, more prominent
   */
  const modalStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '95%',
    maxWidth: '1100px',
    bgcolor: 'background.paper',
    boxShadow: 24,
    borderRadius: 2,
    p: 4,
    outline: 'none',
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={modalStyle}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
              Filter / Search Results
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Select a single asset from the results below, view details, and draft if desired.
            </Typography>
          </Box>
          <IconButton onClick={onClose} aria-label="Close search modal">
            <CloseIcon />
          </IconButton>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Display any errors (e.g., duplicate asset) */}
        {errorMessage && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMessage}
          </Alert>
        )}

        {/* Table with Results or "No results found" */}
        {searchResults.length === 0 ? (
          <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ mt: 4 }}>
            No results found. Try a different filter.
          </Typography>
        ) : (
          <Box sx={{ maxHeight: '500px', overflowY: 'auto', mb: 2 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Asset Number</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell align="right">Cost / Reserve Price</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {searchResults.map((asset) => {
                  const isSelected = selectedAsset?.id === asset.id;
                  return (
                    <TableRow
                      key={asset.id}
                      hover
                      onClick={() => handleSelectAsset(asset)}
                      sx={{
                        backgroundColor: isSelected ? '#d8f5d8' : 'inherit',
                        cursor: 'pointer',
                      }}
                    >
                      <TableCell>{asset.assetNumber}</TableCell>
                      <TableCell>{asset.category}</TableCell>
                      <TableCell align="right">
                        {formatNumberWithCommas(asset.assetCost)}
                      </TableCell>
                      <TableCell>{asset.location}</TableCell>
                      <TableCell align="center">
                        <IconButton
                          onClick={(e) => {
                            e.stopPropagation(); // Avoid toggling selection if user only wants details
                            handleViewDetails(asset);
                          }}
                          aria-label="View asset details"
                        >
                          <VisibilityIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Box>
        )}

        {/* Draft Button - single asset */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button
            variant="contained"
            color="success"
            disabled={!selectedAsset || submitting}
            onClick={handleDraftAsset}
            sx={{
              '&:hover': {
                backgroundColor: 'success.dark',
              },
            }}
          >
            Draft Asset
          </Button>
        </Box>

        {/* === Asset Details Modal === */}
        <Dialog open={detailsModalOpen} onClose={() => setDetailsModalOpen(false)}>
          <DialogTitle>Asset Details</DialogTitle>
          <DialogContent dividers>
            {selectedAsset ? (
              <>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                  {selectedAsset.assetNumber}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedAsset.category} — {selectedAsset.location}
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                  {/* Show additional details. You can style or format as needed */}
                  {selectedAsset.details
                    ? selectedAsset.details
                    : 'No further information provided.'}
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Typography variant="body2">
                  <strong>Cost / Reserve Price:</strong>{' '}
                  {formatNumberWithCommas(selectedAsset.assetCost)}
                </Typography>
              </>
            ) : (
              <Typography variant="body2">No asset selected.</Typography>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDetailsModalOpen(false)} color="primary">
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* === Draft Confirmation Dialog === */}
        <Dialog open={confirmationOpen} onClose={() => setConfirmationOpen(false)}>
          <DialogTitle>Draft Asset for Auction</DialogTitle>
          <DialogContent>
            <DialogContentText>
              You are about to draft the asset <strong>{selectedAsset?.assetNumber}</strong> for an
              auction. Do you want to continue?
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmationOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button
              onClick={handleSubmitAsset}
              color="primary"
              variant="contained"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Continue'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Modal>
  );
};

export default SearchResultsComponent;
