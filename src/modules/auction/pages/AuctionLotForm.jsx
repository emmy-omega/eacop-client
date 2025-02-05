import React, { useState, useEffect, useRef } from 'react';
import {
  Typography,
  TextField,
  Button,
  Grid,
  Box,
  Input,
  Stack,
  Tooltip,
  Snackbar,
  Alert
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';

// MUI Icons
import { ArrowBackIosNewOutlined } from '@mui/icons-material';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import GavelIcon from '@mui/icons-material/Gavel';
import CollectionsIcon from '@mui/icons-material/Collections';
import DescriptionIcon from '@mui/icons-material/Description';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

// Apis
import AuctionPlanApis from '../apis/AuctionPlanApis';
import axiosInstance from 'utils/axios';

import MainCard from 'components/MainCard';
import AssetSelector from '../components/auction-lot-form/AssetSelector';

const requiredMsg = 'This field is required';

// Validation Schema (images are optional here)
const validationSchema = Yup.object({
  description: Yup.string().required(requiredMsg),
  startingBid: Yup.number().min(1, 'Must be > 0').required(requiredMsg),
  bidIncrementInterval: Yup.number()
    .typeError('Must be a number')
    .min(1, 'Must be >= 1')
    .required(requiredMsg)
});

/**
 * Class to convert a file to Base64.
 * Uses FileReader.readAsDataURL to produce a Base64-encoded string.
 */
class LotUpload {
  #file;
  constructor(file, attachmentType) {
    this.fileName = file.name;
    this.attachmentType = attachmentType;
    this.fileContent = null;
    this.fileType = file.type;
    this.#file = file;
  }
  async loadFileContent() {
    this.fileContent = await this._fileToBase64();
  }
  _fileToBase64() {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(this.#file);
      reader.onload = () => {
        // The result is like "data:image/png;base64,xxxx"
        // We split on the comma and take the second part.
        resolve(reader.result.split(',')[1]);
      };
      reader.onerror = (error) => reject(error);
    });
  }
}

const AuctionLotForm = () => {
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]); // Local previews for images
  const [uploading, setUploading] = useState(false);

  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('info');
  const [openSnackbar, setOpenSnackbar] = useState(false);

  // Running auction plan info
  const [runningPlan, setRunningPlan] = useState(null);
  const [isAssetSelectorOpen, setIsAssetSelectorOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state; // May contain plan info passed via route

  const formRef = useRef(null);
  // Use a ref to auto-assign lot numbers starting from 30.
  const nextLotRef = useRef(state?.nextLot || 30);

  // Fetch the running plan on mount.
  useEffect(() => {
    async function fetchPlan() {
      try {
        const planResponse = await AuctionPlanApis.getRunningPlan();
        console.log('fetchPlan -> runningPlan:\n', JSON.stringify(planResponse, null, 2));
        // Assuming the response data contains the running plan.
        setRunningPlan(planResponse.data);
      } catch (err) {
        console.error('Could not fetch running plan:', err);
      }
    }
    fetchPlan();
  }, []);

  // Debug: log route state
  useEffect(() => {
    console.log('AuctionLotForm -> location.state:\n', JSON.stringify(state, null, 2));
  }, [state]);

  // Snackbar handler.
  const handleShowSnackbar = (message, severity = 'info') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setOpenSnackbar(true);
  };
  const handleCloseSnackbar = () => setOpenSnackbar(false);

  // Focus the first invalid field.
  const focusFirstErrorField = (errors = {}) => {
    if (!formRef.current) return;
    const errorFields = Object.keys(errors);
    if (errorFields.length === 0) return;
    const firstErrorField = errorFields[0];
    const el = formRef.current.querySelector(`[name="${firstErrorField}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus();
    }
  };

  /**
   * Calculate reserve price as the sum of the selected assets’ cost values.
   * (Falls back to asset.reservePrice if costValue is not available.)
   */
  const calculateReservePrice = (assets) => {
    return assets.reduce(
      (total, asset) => total + (parseFloat(asset.costValue) || parseFloat(asset.reservePrice) || 0),
      0
    );
  };

  /**
   * Handle image file selection and create local previews.
   */
  const handleImageChange = (e, setFieldValue, currentImages) => {
    const files = Array.from(e.target.files || []);
    const validImages = files.filter((f) => f.type.startsWith('image/'));
    if (validImages.length < files.length) {
      handleShowSnackbar('Some files were not images and were ignored.', 'warning');
    }
    if (validImages.length === 0) return;

    const updated = [...currentImages, ...validImages];
    setFieldValue('images', updated);

    const previews = updated.map((file) => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  /**
   * Remove a selected image.
   */
  const handleRemoveImage = (index, setFieldValue, values) => {
    const updatedPreviews = imagePreviews.filter((_, i) => i !== index);
    setImagePreviews(updatedPreviews);
    const updatedImages = values.images.filter((_, i) => i !== index);
    setFieldValue('images', updatedImages);
  };

  /**
   * Build final payload, convert images to Base64 using LotUpload, and submit.
   */
  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    console.log('handleSubmit -> raw form values:\n', JSON.stringify(values, null, 2));
    try {
      setUploading(true);

      // Auto-assign a lot number (starting at 30 and incrementing for each new lot)
      const lotNumber = nextLotRef.current;
      nextLotRef.current += 1;

      // Convert each image file using LotUpload and use lotNumber as the instanceId.
      const convertedImages = [];
      for (let file of values.images) {
        const attachment = new LotUpload(file, 'image');
        await attachment.loadFileContent();
        convertedImages.push({
          instanceId: lotNumber,
          fileName: attachment.fileName,
          fileContent: attachment.fileContent, // Base64 string
          contentType: attachment.fileType
        });
      }

      // Determine the auction id from the running plan (fallback to 1 if not available)
      const auctionId = runningPlan?.auction_id || 1;
      console.log('handleSubmit -> using auctionId:', auctionId);
      if (!auctionId) {
        throw new Error('No valid auction id found. Check running plan.');
      }

      // Build the payload exactly as specified, wrapped in a "data" key.
      const payload = {
        data: {
          status: 'AVAILABLE',
          description: values.description,
          currency: 'UGX',
          reservePrice: calculateReservePrice(selectedAssets),
          items: selectedAssets.map((asset) => ({
            description: asset.assetDescription, // or asset.description if available
            quantity: asset.quantity || 1,
            location: asset.location,
            assetCode: asset.assetNumber,
            assetType: asset.assetCategory,
            costValue: parseFloat(asset.costValue) || parseFloat(asset.reservePrice) || 0
          })),
          bidIncrementInterval: parseFloat(values.bidIncrementInterval),
          lotNumber: lotNumber,
          images: convertedImages
        }
      };

      console.log('handleSubmit -> final JSON payload:\n', JSON.stringify(payload, null, 2));

      // Submit the payload using AuctionPlanApis; the URL will be /v1.0/auction/lots/register/{auctionId}
      const response = await AuctionPlanApis.createAuctionLot(payload, auctionId);
      console.log('handleSubmit -> createAuctionLot response:\n', JSON.stringify(response, null, 2));

      if (response?.header?.response_code === 200 || response?.header?.response_code === 202) {
        handleShowSnackbar('Lot created successfully!', 'success');
        resetForm();
        setSelectedAssets([]);
        setImagePreviews([]);
        navigate('/auction-management/running-auction-plan');
      } else {
        throw new Error('Unexpected response status. Not 200/202.');
      }
    } catch (error) {
      console.error('API Error =>', error);
      let message = 'An error occurred creating the lot.';
      if (error?.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      handleShowSnackbar(message, 'error');
    } finally {
      setUploading(false);
      setSubmitting(false);
    }
  };

  /**
   * Navigate back.
   */
  const handleNavigateBack = () => {
    navigate('/auction-management/running-auction-plan');
  };

  return (
    <MainCard sx={{ p: 3 }}>
      <Stack direction="row" alignItems="center" spacing={2} mb={2}>
        <Button
          variant="outlined"
          onClick={handleNavigateBack}
          type="button"
          startIcon={<ArrowBackIosNewOutlined />}
        >
          Back
        </Button>
        <Typography variant="h4">Create Auction Lot</Typography>
      </Stack>

      {/* Display Running Auction Plan Info */}
      {runningPlan && (
        <Box
          sx={{
            mb: 2,
            p: 2,
            border: '1px dashed #ccc',
            borderRadius: '8px',
            backgroundColor: '#fafafa'
          }}
        >
          <Typography variant="h6" gutterBottom>
            Current Auction Plan Information
          </Typography>
          <Typography variant="body2">
            <strong>Plan ID:</strong> {runningPlan.instanceId || 'N/A'}
          </Typography>
          <Typography variant="body2">
            <strong>Auction ID:</strong> {runningPlan.auction_id || 'N/A'}
          </Typography>
        </Box>
      )}

      <Formik
        innerRef={formRef}
        initialValues={{
          auctionPlan: state?.instanceId || '',
          auctionPlanName: state?.auctionPlanName || '',
          auctionLotName: state?.nextLot ? `Lot ${state.nextLot}` : '',
          description: state?.nextLot ? `Lot ${state.nextLot}` : '',
          startingBid: 0,
          bidIncrementInterval: 1,
          images: [] // File objects will be stored here
        }}
        validationSchema={validationSchema}
        onSubmit={async (values, formikHelpers) => {
          const errors = await formikHelpers.validateForm();
          if (Object.keys(errors).length > 0) {
            focusFirstErrorField(errors);
            return;
          }
          await handleSubmit(values, formikHelpers);
        }}
      >
        {({ values, errors, touched, handleChange, setFieldValue, isSubmitting }) => (
          <Form noValidate>
            <Grid container spacing={3}>
              {/* Auction Plan Name (read-only) */}
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Auction Plan"
                  name="auctionPlanName"
                  value={values.auctionPlanName}
                  InputProps={{ readOnly: true }}
                  helperText="Auto-populated from plan"
                />
              </Grid>

              {/* Auction Lot Name (read-only) */}
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Auction Lot Name"
                  name="auctionLotName"
                  value={values.auctionLotName}
                  InputProps={{ readOnly: true }}
                  helperText="Auto-generated"
                />
              </Grid>

              {/* Reserve Price (auto-sum from selected assets) */}
              <Grid item xs={12} md={4}>
                <Tooltip title="This sum is auto-calculated from the selected assets.">
                  <TextField
                    fullWidth
                    label="Reserve Price (Auto)"
                    name="startingBid"
                    type="text"
                    value={
                      typeof values.startingBid === 'number'
                        ? values.startingBid.toLocaleString()
                        : values.startingBid
                    }
                    onChange={handleChange}
                    error={touched.startingBid && Boolean(errors.startingBid)}
                    helperText={touched.startingBid && errors.startingBid}
                    InputProps={{
                      readOnly: true,
                      startAdornment: <AttachMoneyIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                  />
                </Tooltip>
              </Grid>

              {/* Selected Assets */}
              <Grid item xs={12}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  Selected Assets
                </Typography>
                {selectedAssets.length > 0 ? (
                  <Box component="ul" sx={{ listStyleType: 'none', m: 0, p: 0 }}>
                    {selectedAssets.map((asset, idx) => (
                      <Box component="li" key={idx}>
                        {`${asset.assetNumber} - ${asset.assetDescription}`}
                        <strong> (Reserve: {asset.reservePrice ?? 0})</strong>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No assets selected.
                  </Typography>
                )}
                <Box sx={{ mt: 1 }}>
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={() => setIsAssetSelectorOpen(true)}
                  >
                    Add Assets
                  </Button>
                </Box>
              </Grid>

              {/* Bid Increment Interval */}
              <Grid item xs={12} md={6}>
                <Tooltip title="Minimum increment by which subsequent bids can increase.">
                  <TextField
                    fullWidth
                    label="Bid Increment Interval"
                    name="bidIncrementInterval"
                    placeholder="e.g. 1000"
                    value={values.bidIncrementInterval}
                    onChange={(e) => {
                      const numericVal = e.target.value.replace(/\D/g, '');
                      setFieldValue('bidIncrementInterval', numericVal);
                    }}
                    error={touched.bidIncrementInterval && Boolean(errors.bidIncrementInterval)}
                    helperText={touched.bidIncrementInterval && errors.bidIncrementInterval}
                    InputProps={{
                      startAdornment: <GavelIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                  />
                </Tooltip>
              </Grid>

              {/* Description */}
              <Grid item xs={12} md={6}>
                <Tooltip title="Provide a brief description of the auction lot.">
                  <TextField
                    fullWidth
                    label="Description"
                    name="description"
                    placeholder="e.g., 'A set of items for auction...'"
                    value={values.description}
                    onChange={handleChange}
                    error={touched.description && Boolean(errors.description)}
                    helperText={touched.description && errors.description}
                    multiline
                    rows={2}
                    InputProps={{
                      startAdornment: <DescriptionIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    }}
                  />
                </Tooltip>
              </Grid>

              {/* Images */}
              <Grid item xs={12}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  Images <CollectionsIcon sx={{ ml: 1, mb: '-3px' }} />
                </Typography>
                <Tooltip title="Select one or more images to showcase your auction lot.">
                  <Box>
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<AddPhotoAlternateIcon />}
                      sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}
                    >
                      Choose Files
                      <Input
                        type="file"
                        sx={{ display: 'none' }}
                        inputProps={{ accept: 'image/*', multiple: true }}
                        onChange={(e) => handleImageChange(e, setFieldValue, values.images)}
                      />
                    </Button>
                  </Box>
                </Tooltip>
                {touched.images && errors.images && (
                  <Box sx={{ color: 'error.main', display: 'flex', alignItems: 'center', mt: 1 }}>
                    <ErrorOutlineIcon fontSize="small" sx={{ mr: 0.5 }} />
                    {errors.images}
                  </Box>
                )}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', mt: 2 }}>
                  {imagePreviews.map((preview, index) => (
                    <Box key={index} sx={{ position: 'relative', margin: 1 }}>
                      <img
                        src={preview}
                        alt={`Preview ${index}`}
                        style={{
                          width: 100,
                          height: 100,
                          objectFit: 'cover',
                          borderRadius: '8px',
                          border: '1px solid #ccc'
                        }}
                      />
                      <Box
                        onClick={() => handleRemoveImage(index, setFieldValue, values)}
                        sx={{
                          position: 'absolute',
                          top: 5,
                          right: 5,
                          backgroundColor: 'black',
                          color: 'white',
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: 'bold'
                        }}
                      >
                        X
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Grid>

              {/* Submit Button */}
              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  disabled={isSubmitting || uploading}
                  sx={{ mt: 2, fontWeight: 'bold', '&:hover': { backgroundColor: '#1976d2' } }}
                >
                  {isSubmitting || uploading ? 'Submitting...' : 'Create Lot'}
                </Button>
              </Grid>
            </Grid>

            {/* Asset Selector Dialog */}
            {isAssetSelectorOpen && (
              <AssetSelector
                selectedAssets={selectedAssets}
                onSelectionChange={(assets) => {
                  setSelectedAssets(assets);
                  const newReservePrice = calculateReservePrice(assets);
                  setFieldValue('startingBid', newReservePrice);
                }}
                onSubmit={(assets) => {
                  setSelectedAssets(assets);
                  const newReservePrice = calculateReservePrice(assets);
                  setFieldValue('startingBid', newReservePrice);
                  setIsAssetSelectorOpen(false);
                }}
                onClose={() => setIsAssetSelectorOpen(false)}
              />
            )}
          </Form>
        )}
      </Formik>

      {/* Snackbar for notifications */}
      <Snackbar
        open={openSnackbar}
        onClose={handleCloseSnackbar}
        autoHideDuration={4000}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} variant="filled" sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </MainCard>
  );
};

export default AuctionLotForm;
