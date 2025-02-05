// src/components/assets-search-page/SearchComponent.jsx
import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  CircularProgress,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  TablePagination,
  IconButton,
  Modal,
  Typography
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AuctionPlanApis from '../../../auction/apis/AuctionPlanApis';

const SearchComponent = ({ onAssetsRegistered }) => {
  // Local state
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]); // full search result set
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [submissionLoading, setSubmissionLoading] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [warningDialogOpen, setWarningDialogOpen] = useState(false);
  const [rejectMessages, setRejectMessages] = useState([]);
  const [conflictAssets, setConflictAssets] = useState([]);
  const [successSnackbarOpen, setSuccessSnackbarOpen] = useState(false);

  // Client-side pagination.
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Asset Details modal.
  const [assetDetailsOpen, setAssetDetailsOpen] = useState(false);
  const [currentAsset, setCurrentAsset] = useState(null);

  // ----------------------------
  // SEARCH HANDLER
  // ----------------------------
  const handleSearch = async () => {
    console.log("Search triggered with query:", query);
    setIsLoading(true);
    try {
      const controller = new AbortController();
      const results = await AuctionPlanApis.searchERPAsset(query, controller.signal);
      console.log("Search API response:", JSON.stringify(results, null, 2));
      setSearchResults(results);
      setPage(0);
    } catch (error) {
      console.error("Error during search:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // ----------------------------
  // ASSET SELECTION
  // ----------------------------
  const handleSelectAsset = (asset) => {
    const alreadySelected = selectedAssets.find(a => a.assetNumber === asset.assetNumber);
    let newSelection;
    if (alreadySelected) {
      newSelection = selectedAssets.filter(a => a.assetNumber !== asset.assetNumber);
    } else {
      newSelection = [...selectedAssets, asset];
    }
    setSelectedAssets(newSelection);
    console.log("Assets selected:", JSON.stringify(newSelection, null, 2));
  };

  const isAssetSelected = (assetNumber) =>
    selectedAssets.some(a => a.assetNumber === assetNumber);

  // ----------------------------
  // DETAILS MODAL
  // ----------------------------
  const handleShowDetails = (asset) => {
    console.log("Showing details for asset:", JSON.stringify(asset, null, 2));
    setCurrentAsset(asset);
    setAssetDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setAssetDetailsOpen(false);
    setCurrentAsset(null);
  };

  // ----------------------------
  // SUBMISSION HANDLERS
  // ----------------------------
  // Called when the user clicks "Add Selected Assets" (opens confirmation dialog)
  const handleAdd = () => {
    if (selectedAssets.length > 0) {
      setConfirmDialogOpen(true);
    }
  };

  // Called when the user confirms submission.
  // It cross-checks the selected assets against the existing assets.
  const handleConfirmAdd = async () => {
    setConfirmDialogOpen(false);
    setSubmissionLoading(true);
    try {
      const controller = new AbortController();
      const response = await AuctionPlanApis.getAllAssets({}, controller.signal);
      console.log("Existing assets:", JSON.stringify(response, null, 2));
      const existingAssets = (response && Array.isArray(response.data))
        ? response.data
        : [];
      const existingAssetNumbers = new Set(existingAssets.map(asset => asset.assetNumber));

      // Check if any selected asset already exists.
      const conflicts = selectedAssets.filter(asset =>
        existingAssetNumbers.has(asset.assetNumber)
      );
      if (conflicts.length > 0) {
        // Instead of immediately rejecting, show a warning popup.
        setConflictAssets(conflicts);
        setWarningDialogOpen(true);
        setSubmissionLoading(false);
        return;
      }
      // No conflicts? Proceed with submission.
      await submitSelectedAssets(selectedAssets);
    } catch (error) {
      console.error("Error during asset submission:", error);
    } finally {
      setSubmissionLoading(false);
    }
  };

  // This helper function submits the provided assets.
  const submitSelectedAssets = async (assetsToSubmit) => {
    const payloadAssets = assetsToSubmit.map(asset => ({
      assetNumber: asset.assetNumber,
      assetDescription: asset.assetDescription,
      tagNumber: asset.tagNumber || "",
      assetCategory: asset.assetCategory,
      assetType: asset.assetType || "",
      serialNumber: asset.serialNumber || "",
      assetCost: asset.assetCost,
      reservePrice: Number(asset.assetCost) || 0, // ensure numeric conversion
      engravementNumber: asset.engravementNumber || "",
      acquisitionDate: asset.acquisitionDate || "",
      assetCondition: asset.assetCondition || "",
      department: asset.department || "",
      location: asset.location,
    }));
    const payload = { data: payloadAssets };
    console.log("Submitting payload:", JSON.stringify(payload, null, 2));
    await AuctionPlanApis.submitAssets(payload);
    console.log("Submission successful. Payload submitted:", JSON.stringify(payload, null, 2));
    setSuccessSnackbarOpen(true);
    setSelectedAssets([]);
    if (onAssetsRegistered) {
      onAssetsRegistered();
    }
  };

  // If there are conflicts, let the user decide whether to deselect them.
  const handleProceedWithoutConflicts = async () => {
    // Remove conflicting assets from the selection.
    const filteredSelection = selectedAssets.filter(
      asset => !conflictAssets.some(conflict => conflict.assetNumber === asset.assetNumber)
    );
    console.log("Proceeding with assets:", JSON.stringify(filteredSelection, null, 2));
    setSelectedAssets(filteredSelection);
    setWarningDialogOpen(false);
    setSubmissionLoading(true);
    try {
      await submitSelectedAssets(filteredSelection);
    } catch (error) {
      console.error("Error during submission after conflict removal:", error);
    } finally {
      setSubmissionLoading(false);
    }
  };

  const handleCancelWarning = () => {
    setWarningDialogOpen(false);
  };

  const handleCancelConfirm = () => {
    setConfirmDialogOpen(false);
  };

  const handleCloseRejectDialog = () => {
    setRejectDialogOpen(false);
  };

  const handleCloseSnackbar = () => {
    setSuccessSnackbarOpen(false);
  };

  // ----------------------------
  // CLIENT-SIDE PAGINATION
  // ----------------------------
  const displayedResults = searchResults.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const handleChangePage = (event, newPage) => {
    console.log("Changing to page:", newPage);
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    const newRows = parseInt(event.target.value, 10);
    console.log("Changing rows per page to:", newRows);
    setRowsPerPage(newRows);
    setPage(0);
  };

  return (
    <Box p={2}>
      {/* Search Input and Button */}
      <Box mb={2} display="flex" alignItems="center" gap={2}>
        <TextField
          label="Search Assets"
          variant="outlined"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={(e) => { if (e.key === 'Enter') handleSearch(); }}
          fullWidth
        />
        <Button variant="contained" color="primary" onClick={handleSearch} disabled={isLoading}>
          <SearchIcon sx={{ mr: 0.5 }} />
          Search
        </Button>
      </Box>

      {/* Loading Spinner */}
      {isLoading ? (
        <Box display="flex" justifyContent="center" my={2}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Search Results Table */}
          <TableContainer component={Paper} sx={{ mb: 2 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Select</TableCell>
                  <TableCell>Asset Number</TableCell>
                  <TableCell>Asset Description</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Reserve Price</TableCell>
                  <TableCell>Details</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {displayedResults.length > 0 ? (
                  displayedResults.map((asset) => (
                    <TableRow
                      key={asset.assetNumber}
                      hover
                      sx={isAssetSelected(asset.assetNumber) ? { backgroundColor: 'rgba(0, 255, 0, 0.2)' } : {}}
                    >
                      <TableCell>
                        <Checkbox
                          checked={isAssetSelected(asset.assetNumber)}
                          onChange={() => handleSelectAsset(asset)}
                        />
                      </TableCell>
                      <TableCell>{asset.assetNumber}</TableCell>
                      <TableCell>{asset.assetDescription}</TableCell>
                      <TableCell>{asset.assetCategory}</TableCell>
                      <TableCell>{asset.location}</TableCell>
                      <TableCell>{asset.assetCost}</TableCell>
                      <TableCell>
                        <IconButton color="primary" onClick={() => handleShowDetails(asset)} title="View Details">
                          <VisibilityIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      No results found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <TablePagination
            component="div"
            count={searchResults.length}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />

          {/* Add Selected Assets Button */}
          <Box mb={4} textAlign="center">
            <Button variant="contained" color="secondary" onClick={handleAdd} disabled={selectedAssets.length === 0 || submissionLoading}>
              Add Selected Assets
            </Button>
          </Box>
        </>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialogOpen} onClose={handleCancelConfirm}>
        <DialogTitle>Confirm Draft Assets</DialogTitle>
        <DialogContent>
          <DialogContentText>
            You are about to add {selectedAssets.length} asset(s) to the Assets table.
            Do you wish to continue?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelConfirm} color="primary">Cancel</Button>
          <Button onClick={handleConfirmAdd} color="primary" autoFocus>Continue</Button>
        </DialogActions>
      </Dialog>

      {/* Warning Dialog for Conflicts */}
      <Dialog open={warningDialogOpen} onClose={handleCancelWarning}>
        <DialogTitle>Warning: Conflicting Assets Detected</DialogTitle>
        <DialogContent>
          <DialogContentText>
            The following asset(s) already exist in the system:
          </DialogContentText>
          <Box component="ul" sx={{ pl: 2 }}>
            {conflictAssets.map(asset => (
              <li key={asset.assetNumber}>{asset.assetNumber}</li>
            ))}
          </Box>
          <DialogContentText>
            Would you like to deselect these conflicting asset(s) and proceed with the remaining selection?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelWarning} color="primary">Cancel</Button>
          <Button onClick={handleProceedWithoutConflicts} color="primary" autoFocus>
            Deselect &amp; Proceed
          </Button>
        </DialogActions>
      </Dialog>

      {/* Rejection Dialog (optional if needed) */}
      <Dialog open={rejectDialogOpen} onClose={handleCloseRejectDialog}>
        <DialogTitle>Asset Already Exists</DialogTitle>
        <DialogContent>
          {rejectMessages.map((msg, index) => (
            <DialogContentText key={index}>{msg}</DialogContentText>
          ))}
          <DialogContentText>
            Please remove the conflicting asset(s) from your selection before submitting.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseRejectDialog} color="primary">Ok</Button>
        </DialogActions>
      </Dialog>

      {/* Submission Loader */}
      {submissionLoading && (
        <Box display="flex" justifyContent="center" my={2}>
          <CircularProgress />
        </Box>
      )}

      {/* Success Snackbar */}
      <Snackbar open={successSnackbarOpen} autoHideDuration={4000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          Assets drafted successfully!
        </Alert>
      </Snackbar>

      {/* Asset Details Modal */}
      <Modal open={assetDetailsOpen} onClose={handleCloseDetails}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            bgcolor: 'background.paper',
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
            maxWidth: 400,
            width: '90%'
          }}
        >
          <Typography variant="h6" sx={{ mb: 2 }}>
            Asset Details
          </Typography>
          {currentAsset && (
            <>
              <Typography variant="body2">
                <strong>Asset Number:</strong> {currentAsset.assetNumber}
              </Typography>
              <Typography variant="body2">
                <strong>Description:</strong> {currentAsset.assetDescription}
              </Typography>
              <Typography variant="body2">
                <strong>Category:</strong> {currentAsset.assetCategory}
              </Typography>
              <Typography variant="body2">
                <strong>Location:</strong> {currentAsset.location}
              </Typography>
              <Typography variant="body2">
                <strong>Reserve Price:</strong> {new Intl.NumberFormat('en-US').format(currentAsset.reservePrice)}
              </Typography>
              <Typography variant="body2">
                <strong>Acquisition Date:</strong> {currentAsset.acquisitionDate || 'N/A'}
              </Typography>
              <Typography variant="body2">
                <strong>Tag Number:</strong> {currentAsset.tagNumber || 'N/A'}
              </Typography>
              <Typography variant="body2">
                <strong>Asset Type:</strong> {currentAsset.assetType || 'N/A'}
              </Typography>
              <Typography variant="body2">
                <strong>Department:</strong> {currentAsset.department || 'N/A'}
              </Typography>
              <Typography variant="body2">
                <strong>Engravement Number:</strong> {currentAsset.engravementNumber || 'N/A'}
              </Typography>
            </>
          )}
          <Box mt={2} textAlign="right">
            <Button variant="outlined" onClick={handleCloseDetails}>
              Close
            </Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default SearchComponent;
