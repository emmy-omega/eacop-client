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
  Tooltip,
  Typography,
  Divider,
  Stepper,
  Step,
  FormControlLabel,
  StepLabel
} from '@mui/material';

import InfoIcon from '@mui/icons-material/Info';
import CloseIcon from '@mui/icons-material/Close';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InputAdornment from '@mui/material/InputAdornment';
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
import LoadingScreen from 'components/LoadingScreen';

const steps = [
  { label: 'Search & Select Assets', description: 'search ERP data by asset number to confirm the asset exists.' },
  { label: 'Edit Reserve Prices', description: 'Set the reserve price as per the PPDU valuer report.' },
  { label: 'Preview & Submit', description: 'Confirm assets and submit for drafting.' }
];

const AssetSearchPage = ({ onAssetsRegistered }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [submissionLoading, setSubmissionLoading] = useState(false);
  const [warningDialogOpen, setWarningDialogOpen] = useState(false);
  const [conflictAssets, setConflictAssets] = useState([]);
  const [acknowledged, setAcknowledged] = useState(false);
  const [submitConfirmDialogOpen, setSubmitConfirmDialogOpen] = useState(false);
  const [successSnackbarOpen, setSuccessSnackbarOpen] = useState(false);
  const [reservePriceError, setReservePriceError] = useState('');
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
      //console.log('Search API response:', JSON.stringify(results, null, 2));
      setSearchResults(results);
      setPage(0);
    } catch (error) {
      console.error('Error during search:', error);
    } finally {
      setIsLoading(false);
    }
  };
  const handleCheckboxChange = (event) => {
    setAcknowledged(event.target.checked);
  };

  const handleSelectAsset = (asset) => {
    const alreadySelected = selectedAssets.find((a) => a.assetNumber === asset.assetNumber);
    let newSelection;
    if (alreadySelected) {
      newSelection = selectedAssets.filter((a) => a.assetNumber !== asset.assetNumber);
    } else {
      newSelection = [...selectedAssets, { ...asset, reservePrice: asset.assetCost, edited: false }];
    }
    setSelectedAssets(newSelection);
    //console.log('Assets selected:', JSON.stringify(newSelection, null, 2));
  };

  const isAssetSelected = (assetNumber) => selectedAssets.some((a) => a.assetNumber === assetNumber);

  const handleShowDetails = (asset) => {
    //console.log('Showing details for asset:', JSON.stringify(asset, null, 2));
    setCurrentAsset(asset);
    setAssetDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setAssetDetailsOpen(false);
    setCurrentAsset(null);
  };

  const handleNextFromStep0 = async () => {
    if (selectedAssets.length === 0) return;
    try {
      const existingAssets = await AuctionPlanApis.getAllAssetsBatch();
      const existingAssetNumbers = new Set(existingAssets.map((asset) => asset.assetNumber));
      const conflicts = selectedAssets.filter((asset) => existingAssetNumbers.has(asset.assetNumber));
      if (conflicts.length > 0) {
        setConflictAssets(conflicts);
        setWarningDialogOpen(true);
        return;
      } else {
        setActiveStep(1);
      }
    } catch (error) {
      console.error('Error during conflict check:', error);
    }
  };

  const handleNextFromStep1 = () => {
    const notEdited = selectedAssets.filter((asset) => !asset.edited || asset.reservePrice === '' || asset.reservePrice === null);
    if (notEdited.length > 0) {
      setReservePriceError('* Please update the reserve price for every asset.');
      return;
    }
    setReservePriceError('');
    setActiveStep(2);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    setSubmissionLoading(true);
    try {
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
      // assetCost: Number (asset.assetCost)
      assetCost: Number(asset.reservePrice) || 0,
      reservePrice: Number(asset.reservePrice) || 0,
      engravementNumber: asset.engravementNumber || '',
      acquisitionDate: asset.acquisitionDate || '',
      assetCondition: asset.assetCondition || '',
      department: asset.department || '',
      location: asset.location
    }));
    const payload = { data: payloadAssets };
    //console.log('Submitting payload:', JSON.stringify(payload, null, 2));
    await AuctionPlanApis.submitAssets(payload);
    //console.log('Submission successful:', JSON.stringify(payload, null, 2));
    setSuccessSnackbarOpen(true);

    setSelectedAssets([]);
    setSearchResults([]);
    setQuery('');
    setActiveStep(0);
    if (onAssetsRegistered) {
      onAssetsRegistered();
    }
  };

  const handleCancelWarning = () => {
    setWarningDialogOpen(false);
    setConflictAssets([]);
  };

  const displayedResults = searchResults.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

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

  const handleCloseSnackbar = () => {
    setSuccessSnackbarOpen(false);
    setReservePriceError('');
  };

  const formatNumber = (value) => {
    const numericValue = value.replace(/[^0-9.]/g, '');
    if (numericValue === '') return '';

    const parts = numericValue.split('.');
    parts[0] = Number(parts[0]).toLocaleString('en-UG');
    return parts.join('.');
  };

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
          <Typography variant="h4" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}>
            <SearchIcon sx={{ mr: 1, color: 'primary.main' }} />
            Search &amp; Update Auction Assets
          </Typography>
          <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
            Use the process below to search, edit reserve prices, preview and submit assets.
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

      {displayedResults.length > 0 ? (
        <LoadingScreen />
      ) : (
        <Box>
          <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 3 }}>
            {steps.map((step, index) => (
              <Step key={index}>
                <Tooltip title={step.description} arrow>
                  <StepLabel>
                    <b>{step.label}</b>
                  </StepLabel>
                </Tooltip>
              </Step>
            ))}
          </Stepper>

          <Snackbar
            open={reservePriceError !== ''}
            autoHideDuration={4000}
            onClose={handleCloseSnackbar}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          >
            <Alert onClose={handleCloseSnackbar} severity="error" variant="filled">
              {reservePriceError}
            </Alert>
          </Snackbar>

          {activeStep === 0 && (
            <Box
              sx={{
                p: { xs: 2, md: 4 },
                backgroundColor: '#f5f5f5',
                borderRadius: 0,
                position: 'relative',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                  width: '100%',
                  height: '5px',
                  backgroundImage: 'linear-gradient(to right, #A2C2E1, #7EC8E2)'
                }
              }}
            >
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <TextField
                    label="Search Assets by Asset Number"
                    variant="outlined"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') handleSearch();
                    }}
                    placeholder="Search ERP assets here by Asset Number"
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
                    color="primary"
                    onClick={handleSearch}
                    disabled={isLoading}
                    sx={{
                      ml: 1, // adds a small space between the TextField and Button
                      textTransform: 'none',
                      fontWeight: 'bold',
                      '&:hover': {
                        backgroundColor: '#45a049'
                      }
                    }}
                  >
                    <SearchIcon sx={{ mr: 0.5 }} />
                    Search
                  </Button>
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
              {isLoading ? (
                <LoadingScreen />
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
                              <TableRow key={asset.assetNumber} hover sx={selected ? { backgroundColor: 'rgb(161, 223, 242)' } : {}}>
                                <TableCell>
                                  <Checkbox checked={selected} onChange={() => handleSelectAsset(asset)} />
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
              <Box display="flex" justifyContent="flex-end" mt={2}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleNextFromStep0}
                  disabled={selectedAssets.length === 0 || isLoading}
                  sx={{ textTransform: 'none', fontWeight: 'bold' }}
                >
                  Next
                </Button>
              </Box>
            </Box>
          )}

          {activeStep === 1 && (
            <Box
              sx={{
                p: { xs: 2, md: 4 },
                backgroundColor: '#f5f5f5',
                borderRadius: 0,
                position: 'relative',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                  width: '100%',
                  height: '5px',
                  backgroundImage: 'linear-gradient(to right, #A2C2E1, #7EC8E2)'
                }
              }}
            >
              <Alert severity="warning">
                <strong>Edit Reserve Prices for Selected Assets to match the prices by the Valuer</strong>
              </Alert>
              <Box
                sx={{
                  height: '2px',
                  mt: 1,
                  background: 'linear-gradient(to right, #1976d2, #42a5f5)',
                  width: '100%'
                }}
              />

              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Asset Number</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell>Current Cost</TableCell>
                      <TableCell>Reserve Price as per valuer report*</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedAssets.map((asset, index) => (
                      <>
                        <TableRow key={asset.assetNumber}>
                          <TableCell>{asset.assetNumber}</TableCell>
                          <TableCell>{asset.assetDescription}</TableCell>
                          <TableCell>{asset.assetCategory}</TableCell>
                          <TableCell>{asset.location}</TableCell>
                          <TableCell>UGX {Number(asset.assetCost).toLocaleString('en-UG')}</TableCell>
                          <TableCell>
                            <TextField
                              type="text"
                              value={asset.reservePrice !== '' ? formatNumber(String(asset.reservePrice)) : ''}
                              onChange={(e) => {
                                const rawValue = e.target.value;
                                // Remove commas from the input
                                const valueWithoutCommas = rawValue.replace(/,/g, '');
                                const updatedAssets = [...selectedAssets];
                                updatedAssets[index] = {
                                  ...asset,
                                  reservePrice: valueWithoutCommas,
                                  edited: true
                                };
                                setSelectedAssets(updatedAssets);
                              }}
                              required
                              error={!asset.edited || asset.reservePrice === '' || asset.reservePrice == null}
                              fullWidth
                            />
                          </TableCell>
                        </TableRow>
                      </>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Typography variant="caption" color="red">
                <h3>
                  {' '}
                  <b>* Please update the reserve price for every asset.</b>
                </h3>
              </Typography>

              <Box display="flex" justifyContent="space-between" mt={2}>
                <Button variant="outlined" onClick={handleBack} sx={{ textTransform: 'none', fontWeight: 'bold' }}>
                  Back
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleNextFromStep1}
                  sx={{ textTransform: 'none', fontWeight: 'bold' }}
                >
                  Next
                </Button>
              </Box>
            </Box>
          )}

          {activeStep === 2 && (
            <Box
              sx={{
                p: { xs: 2, md: 4 },
                backgroundColor: '#f5f5f5',
                borderRadius: 0,
                position: 'relative',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                  width: '100%',
                  height: '5px',
                  backgroundImage: 'linear-gradient(to right, #A2C2E1, #7EC8E2)'
                }
              }}
            >
              {/* Step 2: Preview & Submit */}
              <Typography variant="h6" sx={{ mb: 1 }}>
                <b>Preview Selected Assets</b>
              </Typography>
              <Box
                sx={{
                  height: '2px',
                  mt: 1,
                  background: 'linear-gradient(to right, #1976d2, #42a5f5)',
                  width: '100%'
                }}
              />

              <TableContainer component={Paper} sx={{ mb: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Asset Number</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell>Reserve Price</TableCell>
                      <TableCell>View</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedAssets.length > 0 ? (
                      selectedAssets.map((asset) => (
                        <TableRow key={asset.assetNumber}>
                          <TableCell>{asset.assetNumber}</TableCell>
                          <TableCell>{asset.assetDescription}</TableCell>
                          <TableCell>{asset.assetCategory}</TableCell>
                          <TableCell>{asset.location}</TableCell>
                          <TableCell>UGX {Number(asset.reservePrice).toLocaleString('en-UG')}</TableCell>
                          <TableCell>
                            <IconButton color="primary" onClick={() => handleShowDetails(asset)} title="View Details">
                              <VisibilityIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          No assets selected.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box display="flex" justifyContent="space-between">
                <Button variant="outlined" onClick={handleBack} sx={{ textTransform: 'none', fontWeight: 'bold' }}>
                  Back
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => setSubmitConfirmDialogOpen(true)}
                  disabled={submissionLoading}
                  sx={{ textTransform: 'none', fontWeight: 'bold' }}
                >
                  {submissionLoading ? <CircularProgress size={24} /> : 'Submit'}
                </Button>
              </Box>
            </Box>
          )}

          {/* Conflict Warning Dialog (from Step 0) */}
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
                The following asset(s) already exist in the system. Please deselect them to proceed:
              </DialogContentText>
              <Box component="ul" sx={{ pl: 2, color: 'red', mb: 2 }}>
                {conflictAssets.map((asset) => (
                  <li key={asset.assetNumber} style={{ marginBottom: '4px' }}>
                    {asset.assetNumber} - {asset.assetDescription}
                  </li>
                ))}
              </Box>
            </DialogContent>
            <DialogActions>
              <Button
                onClick={handleCancelWarning}
                color="inherit"
                variant="outlined"
                sx={{ textTransform: 'none', fontWeight: 'bold', backgroundColor: '#f1f1f1', '&:hover': { backgroundColor: '#e0e0e0' } }}
              >
                Cancel
              </Button>
            </DialogActions>
          </Dialog>

          <Dialog
            open={submitConfirmDialogOpen}
            onClose={() => setSubmitConfirmDialogOpen(false)}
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
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '1.25rem',
                textAlign: 'center',
                position: 'relative'
              }}
            >
              <InfoIcon sx={{ mr: 1, color: 'primary.main' }} />
              Confirm Submission
              <IconButton
                aria-label="close"
                onClick={() => setSubmitConfirmDialogOpen(false)}
                sx={{
                  position: 'absolute',
                  right: 8,
                  top: 8
                }}
              ></IconButton>
            </DialogTitle>

            <DialogContent dividers>
              <DialogContentText>
                You are about to submit <strong>{selectedAssets.length}</strong> asset(s) for drafting. Please review your submission
                carefully. Once confirmed, this action cannot be undone.
              </DialogContentText>
            </DialogContent>

            <Box mt={3} ml={2}>
              <FormControlLabel
                control={<Checkbox checked={acknowledged} onChange={handleCheckboxChange} name="acknowledge" color="primary" />}
                label="I confirm that the updated prices align with the PPDU valuer costs, and I understand that this action is irreversible."
              />
            </Box>

            <DialogActions>
              <Button
                onClick={() => setSubmitConfirmDialogOpen(false)}
                variant="outlined"
                startIcon={
                  <CancelIcon
                    sx={{
                      textTransform: 'none',
                      fontWeight: 'bold',
                      '&:hover': { backgroundColor: '#e0e0e0' }
                    }}
                  />
                }
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setSubmitConfirmDialogOpen(false);
                  handleSubmit();
                }}
                variant="contained"
                color="success"
                sx={{
                  textTransform: 'none',
                  fontWeight: 'bold',
                  '&:hover': { backgroundColor: '#45a049' }
                }}
                disabled={!acknowledged}
                startIcon={<CheckCircleIcon sx={{ color: 'success.main' }} />}
              >
                Submit
              </Button>
            </DialogActions>
          </Dialog>

          <Snackbar
            open={successSnackbarOpen}
            autoHideDuration={4000}
            onClose={handleCloseSnackbar}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <Alert onClose={handleCloseSnackbar} severity="success" variant="filled" sx={{ width: '100%' }}>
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
                      <strong>ERP Reserve Price:</strong> UGX {new Intl.NumberFormat('en-US').format(currentAsset.assetCost)}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <AttachMoneyIcon sx={{ mr: 1, color: 'success.main' }} />
                    <Typography variant="body1">
                      <strong>New edited Reserve Price:</strong> UGX {new Intl.NumberFormat('en-US').format(currentAsset.reservePrice)}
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
                      <strong>Acquisition Date:</strong> {currentAsset.acquisitionDate.split('T')[0] || 'N/A'}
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
                  </Box>
                </>
              )}
              <Box mt={3} textAlign="right">
                <Button variant="outlined" onClick={handleCloseDetails} sx={{ textTransform: 'none', fontWeight: 'bold' }}>
                  Close
                </Button>
              </Box>
            </Box>
          </Modal>
        </Box>
      )}
    </Box>
  );
};

export default AssetSearchPage;
