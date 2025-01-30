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
  IconButton,
  Snackbar,
  Alert,
  CircularProgress
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';

// MUI Icons
import { ArrowBackIosNewOutlined } from '@mui/icons-material';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import CollectionsIcon from '@mui/icons-material/Collections';
import GavelIcon from '@mui/icons-material/Gavel';
import DescriptionIcon from '@mui/icons-material/Description';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

// Custom components / utils
import axiosInstance from 'utils/axios';
import AuctionPlanApis from '../apis/AuctionPlanApis'; // or however you export
import MainCard from 'components/MainCard';
import AssetSelector from '../components/auction-lot-form/AssetSelector';

const requiredMsg = 'This field is required';

const validationSchema = Yup.object({

  description: Yup.string().required(requiredMsg),
  startingBid: Yup.number().min(1, 'Must be > 0').required(requiredMsg),
  images: Yup.array()
    .min(1, 'Please upload at least one image.')
    .required('Images are required'),
  bidIncrementInterval: Yup.number()
    .typeError('Must be a number')
    .min(1, 'Must be >= 1')
    .required(requiredMsg)
});

const AuctionLotForm = () => {
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]); // multiple images
  const [uploading, setUploading] = useState(false);

  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('info');
  const [openSnackbar, setOpenSnackbar] = useState(false);

  const [isAssetSelectorOpen, setIsAssetSelectorOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state;

  const formRef = useRef(null);

  // Log the location state for debugging
  useEffect(() => {
    console.log('AuctionLotForm - location.state:', state);
  }, [state]);

  // Helper to auto-focus first error field
  const focusFirstErrorField = (errors = {}) => {
    if (!formRef.current) return;

    const errorFields = Object.keys(errors);
    if (errorFields.length === 0) return; // no errors

    const firstErrorField = errorFields[0];
    const fieldElement = formRef.current.querySelector(
      `[name="${firstErrorField}"]`
    );
    if (fieldElement) {
      fieldElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      fieldElement.focus();
    }
  };

  /**
   * Show/hide snackbar
   */
  const handleShowSnackbar = (message, severity = 'info') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setOpenSnackbar(true);
  };
  const handleCloseSnackbar = () => setOpenSnackbar(false);

  /**
   * Upload images to server
   */
  const handleImageUpload = async (images, instanceId) => {
    if (images.length === 0) return;

    setUploading(true);
    console.log(
      'handleImageUpload => instanceId:',
      instanceId,
      '\nimages:',
      images
    );

    try {
      const formData = new FormData();
      formData.append('instanceId', instanceId);
      images.forEach((img) => {
        formData.append('files', img);
      });

      const res = await axiosInstance.post('/v1/attachment/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.status === 200) {
        handleShowSnackbar('Images uploaded successfully!', 'success');
      }
    } catch (err) {
      console.error('Error uploading images:', err);
      handleShowSnackbar('Failed to upload images. Please try again.', 'error');
    } finally {
      setUploading(false);
    }
  };

  /**
   * Main form submission => createLot + upload images
   */
  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    console.log('handleSubmit => values:\n', JSON.stringify(values, null, 2));
    try {
      const payload = {
        data: {
          status: 'AVAILABLE',
          description: values.description,
          currency: 'UGX',
          reservePrice: values.startingBid,
          lotNumber: state?.nextLot,
          bidIncrementInterval: values.bidIncrementInterval,
          items: selectedAssets.map((asset) => ({
            description: asset.assetDescription,
            quantity: 1,
            location: asset.location,
            assetCode: asset.assetNumber,
            assetType: asset.assetCategory,
            reservePrice: asset.reservePrice
          }))
        }
      };
      if (!AuctionPlanApis.createAuctionLot) {
        throw new Error('createAuctionLot function is undefined. Check import/export.');
      }
      console.log('Creating lot => payload:', JSON.stringify(payload, null, 2));
      const response = await AuctionPlanApis.createAuctionLot(
        payload,
        values.auctionPlan
      );

      console.log(
        'createAuctionLot => response:\n',
        JSON.stringify(response, null, 2)
      );
      if (
        response?.header?.response_code === 202 ||
        response?.header?.response_code === 200
      ) {
        const instanceId = response.data.instanceId;
        await handleImageUpload(values.images, instanceId);

        handleShowSnackbar('Lot created successfully!', 'success');
        resetForm();
        setSelectedAssets([]);
        setImagePreviews([]);
        navigate('/auction-management/running-auction-plan');
      } else {
        throw new Error('Error occurred creating lot.');
      }
    } catch (error) {
      console.error('API Error =>', error);
      let message = 'An error occurred.';
      if (error?.response?.data?.message) {
        message = error.response.data.message;
      } else if (error?.message) {
        message = error.message;
      }
      handleShowSnackbar(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Convert selected assets into a single sum for "startingBid"
   */
  const calculateReservePrice = (assets) => {
    return assets.reduce((total, asset) => total + (asset.reservePrice || 0), 0);
  };

  /**
   * On "Choose Files" => add to Formik + preview
   */
  const handleImageChange = (e, setFieldValue, currentImages) => {
    const files = Array.from(e.target.files || []);
    const validImages = files.filter((file) => file.type.startsWith('image/'));
    if (validImages.length < files.length) {
      handleShowSnackbar(
        'Some selected files are not images and were ignored.',
        'warning'
      );
    }
    if (validImages.length === 0) return;

    const updated = [...currentImages, ...validImages];
    setFieldValue('images', updated);

    // Previews
    const previews = updated.map((file) => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  /**
   * Remove single image preview
   */
  const handleRemoveImage = (index, setFieldValue, values) => {
    const updatedPreviews = imagePreviews.filter((_, i) => i !== index);
    setImagePreviews(updatedPreviews);

    const updatedImages = values.images.filter((_, i) => i !== index);
    setFieldValue('images', updatedImages);
  };

  /**
   * Navigate back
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
        <Typography variant="h4" component="div">
          Create Auction Lot
        </Typography>
      </Stack>

      <Formik
        innerRef={formRef}
        initialValues={{
          auctionPlan: state?.instanceId || '',
          auctionPlanName: state?.auctionPlanName || '',
          auctionLotName: state?.nextLot ? `Lot ${state.nextLot}` : '',
          description: state?.nextLot ? `Lot ${state.nextLot}` : '',
          startDate: state?.startDate || '',
          endDate: state?.closeDate || '',
          startingBid: 0,
          bidIncrementInterval: 1,
          images: []
        }}
        validationSchema={validationSchema}
        /**
         * If form is valid, call handleSubmit. If invalid, focus the first field.
         */
        onSubmit={(values, formikHelpers) => {
          const { errors } = formikHelpers;
          console.log(
            'Formik onSubmit => errors:\n',
            JSON.stringify(errors, null, 2)
          );

          // If any errors exist, focus that field
          focusFirstErrorField(errors);

          // Only proceed if no errors
          if (Object.keys(errors || {}).length === 0) {
            handleSubmit(values, formikHelpers);
          }
        }}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          setFieldValue,
          isSubmitting
        }) => (
          <Form noValidate>
            <Grid container spacing={3}>
              {/* Auction Plan (READ-ONLY) */}
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Auction Plan"
                  name="auctionPlanName"
                  placeholder="E.g. Plan #123"
                  value={values.auctionPlanName}
                  error={touched.auctionPlan && Boolean(errors.auctionPlan)}
                  onChange={handleChange}
                  InputProps={{
                    readOnly: true
                  }}
                  helperText="Auto-populated from plan"
                />
              </Grid>

              {/* Auction Lot Name (READ-ONLY, auto-filled) */}
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Auction Lot Name"
                  name="auctionLotName"
                  value={values.auctionLotName}
                  onChange={handleChange}
                  InputProps={{ readOnly: true }}
                  helperText="Auto-generated"
                />
              </Grid>

              {/* Reserve Price (Auto-calculated) */}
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
                      startAdornment: (
                        <AttachMoneyIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      )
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
                    {selectedAssets.map((asset, index) => (
                      <Box component="li" key={index}>
                        {`${asset.assetNumber} - ${asset.assetDescription} `}
                        <strong>(Reserve: ${asset.reservePrice})</strong>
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
                      // ensure number
                      const val = e.target.value.replace(/\D/g, '');
                      setFieldValue('bidIncrementInterval', val);
                    }}
                    error={
                      touched.bidIncrementInterval &&
                      Boolean(errors.bidIncrementInterval)
                    }
                    helperText={
                      touched.bidIncrementInterval && errors.bidIncrementInterval
                        ? errors.bidIncrementInterval
                        : ''
                    }
                    InputProps={{
                      startAdornment: (
                        <GavelIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      )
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
                      startAdornment: (
                        <DescriptionIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      )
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
                      sx={{
                        '&:hover': {
                          backgroundColor: '#f5f5f5'
                        }
                      }}
                    >
                      Choose Files
                      <Input
                        type="file"
                        sx={{ display: 'none' }}
                        inputProps={{ accept: 'image/*', multiple: true }}
                        onChange={(e) =>
                          handleImageChange(e, setFieldValue, values.images)
                        }
                      />
                    </Button>
                  </Box>
                </Tooltip>
                {/* Error message if images is invalid */}
                {touched.images && errors.images && (
                  <Box
                    sx={{
                      color: 'error.main',
                      display: 'flex',
                      alignItems: 'center',
                      mt: 1
                    }}
                  >
                    <ErrorOutlineIcon fontSize="small" sx={{ mr: 0.5 }} />
                    {errors.images}
                  </Box>
                )}

                {/* Image Previews */}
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
                  sx={{
                    mt: 2,
                    fontWeight: 'bold',
                    '&:hover': {
                      backgroundColor: '#1976d2'
                    }
                  }}
                >
                  {isSubmitting || uploading ? 'Submitting...' : 'Create Lot'}
                </Button>
              </Grid>
            </Grid>

            {/* ASSET SELECTOR */}
            {isAssetSelectorOpen && (
              <AssetSelector
                selectedAssets={selectedAssets}
                onSelectionChange={(assets) => {
                  setSelectedAssets(assets);
                  // Recalculate auto-sum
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

      {/* SNACKBAR */}
      <Snackbar
        open={openSnackbar}
        onClose={handleCloseSnackbar}
        autoHideDuration={4000}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbarSeverity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </MainCard>
  );
};

export default AuctionLotForm;
