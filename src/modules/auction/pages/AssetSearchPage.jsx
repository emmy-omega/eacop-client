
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
  Typography, Divider
} from '@mui/material';

import {
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  LocationOn as LocationIcon,
  Category as CategoryIcon,
  AttachMoney as AttachMoneyIcon,
  Inventory2 as AssetNumberIcon,
  Business as DepartmentIcon

} from '@mui/icons-material';
import {
  CalendarTodayOutlined,
  ConfirmationNumberOutlined,
  CategoryOutlined,
  LocalOfferOutlined,
  CheckCircleOutlineOutlined
} from '@mui/icons-material';

import AuctionPlanApis from '../apis/AuctionPlanApis';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
const AssetSearchPage = ({ onAssetsRegistered }) => {

  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [submissionLoading, setSubmissionLoading] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [warningDialogOpen, setWarningDialogOpen] = useState(false);
  const [conflictAssets, setConflictAssets] = useState([]);
  const [successSnackbarOpen, setSuccessSnackbarOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [assetDetailsOpen, setAssetDetailsOpen] = useState(false);
  const [currentAsset, setCurrentAsset] = useState(null);


  const handleSearch = async () => {
    console.log('Search triggered with query:', query);
    setIsLoading(true);
    try {
      const controller = new AbortController();
      const results = await AuctionPlanApis.searchERPAsset(query, controller.signal);
      console.log('Search API response:', JSON.stringify(results, null, 2));
      setSearchResults(results);
      setPage(0);
    } catch (error) {
      console.error('Error during search:', error);
    } finally {
      setIsLoading(false);
    }
  };


  const handleSelectAsset = (asset) => {
    const alreadySelected = selectedAssets.find((a) => a.assetNumber === asset.assetNumber);
    let newSelection;
    if (alreadySelected) {
      newSelection = selectedAssets.filter((a) => a.assetNumber !== asset.assetNumber);
    } else {
      newSelection = [...selectedAssets, asset];
    }
    setSelectedAssets(newSelection);
    console.log('Assets selected:', JSON.stringify(newSelection, null, 2));
  };

  const isAssetSelected = (assetNumber) =>
    selectedAssets.some((a) => a.assetNumber === assetNumber);


  const handleShowDetails = (asset) => {
    console.log('Showing details for asset:', JSON.stringify(asset, null, 2));
    setCurrentAsset(asset);
    setAssetDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setAssetDetailsOpen(false);
    setCurrentAsset(null);
  };


  const handleAdd = () => {
    if (selectedAssets.length > 0) {
      setConfirmDialogOpen(true);
    }
  };


  const handleConfirmAdd = async () => {
    setConfirmDialogOpen(false);
    setSubmissionLoading(true);
    try {

      const existingAssets = await AuctionPlanApis.getAllAssetsBatch();
      console.log('Existing assets from getAllAssetsBatch:', existingAssets);


      const existingAssetNumbers = new Set(existingAssets.map((asset) => asset.assetNumber));
      const conflicts = selectedAssets.filter((asset) =>
        existingAssetNumbers.has(asset.assetNumber)
      );

      if (conflicts.length > 0) {

        setConflictAssets(conflicts);
        setWarningDialogOpen(true);
        setSubmissionLoading(false);
        return;
      }


      await submitSelectedAssets(selectedAssets);
    } catch (error) {
      console.error('Error during asset submission:', error);
    } finally {
      setSubmissionLoading(false);
    }
  };


  const submitSelectedAssets = async (assetsToSubmit) => {
    const payloadAssets = assetsToSubmit.map((asset) => ({
      assetNumber: asset.assetNumber,
      assetDescription: asset.assetDescription,
      tagNumber: asset.tagNumber || '',
      assetCategory: asset.assetCategory,
      assetType: asset.assetType || '',
      serialNumber: asset.serialNumber || '',
      assetCost: asset.assetCost,
      reservePrice: Number(asset.assetCost) || 0,
      engravementNumber: asset.engravementNumber || '',
      acquisitionDate: asset.acquisitionDate || '',
      assetCondition: asset.assetCondition || '',
      department: asset.department || '',
      location: asset.location
    }));

    const payload = { data: payloadAssets };
    console.log('Submitting payload:', JSON.stringify(payload, null, 2));

    await AuctionPlanApis.submitAssets(payload);
    console.log('Submission successful:', JSON.stringify(payload, null, 2));


    setSuccessSnackbarOpen(true);
    setSelectedAssets([]);


    if (onAssetsRegistered) {
      onAssetsRegistered();
    }
  };


  const handleProceedWithoutConflicts = async () => {

    const filteredSelection = selectedAssets.filter(
      (asset) => !conflictAssets.some((conflict) => conflict.assetNumber === asset.assetNumber)
    );
    console.log('Proceeding with assets (no conflicts):', JSON.stringify(filteredSelection, null, 2));

    setSelectedAssets(filteredSelection);
    setWarningDialogOpen(false);
    setSubmissionLoading(true);

    try {
      await submitSelectedAssets(filteredSelection);
    } catch (error) {
      console.error('Error during submission after conflict removal:', error);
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


  const displayedResults = searchResults.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const handleChangePage = (event, newPage) => {
    console.log('Changing to page:', newPage);
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    const newRows = parseInt(event.target.value, 10);
    console.log('Changing rows per page to:', newRows);
    setRowsPerPage(newRows);
    setPage(0);
  };


  const handleCloseSnackbar = () => setSuccessSnackbarOpen(false);


  return (
    <Box p={2}>
      <Paper
        elevation={2}
        sx={{
          p: { xs: 3, md: 2 },

          mb: 1,
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',

          background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',

          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}
          >
            <SearchIcon sx={{ mr: 1, color: 'primary.main' }} />
            Search &amp; Update Auction Assets
          </Typography>
          <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
            Use the search bar below to find assets from the ERP system. Select assets to add them to your assets table.
          </Typography>
        </Box>

        <Box
          sx={{
            width: '5%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <img src={URALogo} alt="Auction Logo" width="70" />
        </Box>
      </Paper>
      <Box mb={2} display="flex" alignItems="center" gap={2}>
        <TextField
          label="Search Assets by Asset Number"
          variant="outlined"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') handleSearch();
          }}
          fullWidth
        />
        <Button variant="contained" color="primary" onClick={handleSearch} disabled={isLoading}>
          <SearchIcon sx={{ mr: 0.5 }} />
          Search
        </Button>

        <Button
          variant="contained"
          color="primary"
          sx={{
            mr: 2,
            fontWeight: 'bold',
            textTransform: 'none',
            '&:hover': { backgroundColor: '#45a049' }
          }}
          onClick={handleAdd}
          disabled={selectedAssets.length === 0 || submissionLoading}
        >
          Add Selected Assets
        </Button>
      </Box>


      {isLoading ? (
        <Box display="flex" justifyContent="center" my={2}>
          <CircularProgress />
        </Box>
      ) : (
        <>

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
                  displayedResults.map((asset) => {
                    const selected = isAssetSelected(asset.assetNumber);
                    return (
                      <TableRow
                        key={asset.assetNumber}
                        hover
                        sx={
                          selected
                            ? { backgroundColor: 'rgb(161, 223, 242)' }
                            : {}
                        }
                      >
                        <TableCell>
                          <Checkbox
                            checked={selected}
                            onChange={() => handleSelectAsset(asset)}
                          />
                        </TableCell>
                        <TableCell>{asset.assetNumber}</TableCell>
                        <TableCell>{asset.assetDescription}</TableCell>
                        <TableCell>{asset.assetCategory}</TableCell>
                        <TableCell>{asset.location}</TableCell>
                        <TableCell>UGX {Number(asset.assetCost).toLocaleString('en-UG')}</TableCell>
                        <TableCell>
                          <IconButton
                            color="primary"
                            onClick={() => handleShowDetails(asset)}
                            title="Click here to View Asset Details"
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })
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


          <TablePagination
            component="div"
            count={searchResults.length}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </>
      )}


      {submissionLoading && (
        <Box display="flex" justifyContent="center" my={2}>
          <CircularProgress />
        </Box>
      )}


      <Dialog open={confirmDialogOpen} onClose={handleCancelConfirm}>
        <DialogTitle
          sx={{
            fontWeight: 'bold',
            textDecoration: 'underline',
            textDecorationColor: '#1976d2',
            textDecorationThickness: '3px',
            fontSize: '1.25rem'
          }}
        >
          Confirm Draft Assets
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            You are about to add <b>{selectedAssets.length} asset(s)</b> to the Assets table.
            Do you wish to continue?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCancelConfirm}
            color="inherit"
            variant="outlined"
            sx={{
              textTransform: 'none',
              fontWeight: 'bold',
              backgroundColor: '#f1f1f1',
              '&:hover': { backgroundColor: '#e0e0e0' }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmAdd}
            color="primary"
            variant="contained"
            sx={{
              textTransform: 'none',
              fontWeight: 'bold'
            }}
            autoFocus
          >
            Continue
          </Button>
        </DialogActions>
      </Dialog>


      <Dialog open={warningDialogOpen} onClose={handleCancelWarning}>
        <DialogTitle
          sx={{
            fontWeight: 'bold',
            textDecoration: 'underline',
            textDecorationColor: '#ff7043',
            textDecorationThickness: '3px',
            fontSize: '1.25rem'
          }}
        >
          Conflicting Assets Detected
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            The following asset(s) already exist in the system:
          </DialogContentText>
          <Box component="ul" sx={{ pl: 2, color: 'red', mb: 2 }}>
            {conflictAssets.map((asset) => (
              <li key={asset.assetNumber} style={{ marginBottom: '4px' }}>
                {asset.assetNumber} - {asset.assetDescription}
              </li>
            ))}
          </Box>
          <DialogContentText>
            Please deselect these conflicting asset(s) from your selection to proceed with the remaining.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCancelWarning}
            color="inherit"
            variant="outlined"
            sx={{
              textTransform: 'none',
              fontWeight: 'bold',
              backgroundColor: '#f1f1f1',
              '&:hover': { backgroundColor: '#e0e0e0' }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleProceedWithoutConflicts}
            color="warning"
            variant="contained"
            sx={{
              textTransform: 'none',
              fontWeight: 'bold'
            }}
            autoFocus
          >
            Deselect &amp; Proceed
          </Button>
        </DialogActions>
      </Dialog>


      <Snackbar
        open={successSnackbarOpen}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
          sx={{ width: '100%' }}
        >
          Assets drafted successfully!
        </Alert>
      </Snackbar>


      <Modal open={assetDetailsOpen} onClose={handleCloseDetails}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            bgcolor: 'background.paper',
            p: 3,
            borderRadius: 2,
            boxShadow: 24,
            width: { xs: '80%', sm: 400 },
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
              textDecoration: 'underline',
              textDecorationColor: '#1976d2',
              textDecorationThickness: '2px'
            }}
          >
            Asset Details
          </Typography>

          {currentAsset && (
            <>

              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <AssetNumberIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="body1">
                  <strong>Asset Number:</strong> {currentAsset.assetNumber}
                </Typography>
              </Box>


              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <CategoryIcon sx={{ mr: 1, color: 'warning.main' }} />
                <Typography variant="body1">
                  <strong>Category:</strong> {currentAsset.assetCategory}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, pl: '34px' }}>
                <Typography variant="body1">
                  <strong>Description:</strong> {currentAsset.assetDescription}
                </Typography>
              </Box>


              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <LocationIcon sx={{ mr: 1, color: 'info.main' }} />
                <Typography variant="body1">
                  <strong>Location:</strong> {currentAsset.location}
                </Typography>
              </Box>


              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <AttachMoneyIcon sx={{ mr: 1, color: 'success.main' }} />
                <Typography variant="body1">
                  <strong>Reserve Price:</strong>{' '}
                  UGX {new Intl.NumberFormat('en-US').format(currentAsset.assetCost)}
                </Typography>
              </Box>


              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <DepartmentIcon sx={{ mr: 1, color: 'secondary.main' }} />
                <Typography variant="body1">
                  <strong>Department:</strong> {currentAsset.department || 'N/A'}
                </Typography>
              </Box>
              <br />
              <Divider sx={{ my: 0 }} />
              <Typography variant="h6">Additional Information</Typography>
              <Divider sx={{ my: 0 }} />


              <Box sx={{ ml: 4 }}>
                <Typography variant="body2" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                  <CalendarTodayOutlined color="primary" sx={{ mr: 1 }} />
                  <strong>Acquisition Date:</strong> {currentAsset.acquisitionDate || 'N/A'}
                </Typography>

                <Typography variant="body2" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                  <ConfirmationNumberOutlined color="secondary" sx={{ mr: 1 }} />
                  <strong>Tag Number:</strong> {currentAsset.tagNumber || 'N/A'}
                </Typography>

                <Typography variant="body2" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                  <CategoryOutlined color="success" sx={{ mr: 1 }} />
                  <strong>Asset Type:</strong> {currentAsset.assetType || 'N/A'}
                </Typography>

                <Typography variant="body2" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                  <LocalOfferOutlined color="warning" sx={{ mr: 1 }} />
                  <strong>Engravement Number:</strong> {currentAsset.engravementNumber || 'N/A'}
                </Typography>

                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
                  <CheckCircleOutlineOutlined color="error" sx={{ mr: 1 }} />
                  <strong>Asset Condition:</strong> {currentAsset.assetCondition || 'N/A'}
                </Typography>
              </Box>
            </>
          )}

          <Box mt={3} textAlign="right">
            <Button
              variant="outlined"
              onClick={handleCloseDetails}
              sx={{ textTransform: 'none', fontWeight: 'bold' }}
            >
              Close
            </Button>
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default AssetSearchPage;
