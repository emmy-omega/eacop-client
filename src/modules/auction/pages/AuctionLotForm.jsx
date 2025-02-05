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


import { ArrowBackIosNewOutlined } from '@mui/icons-material';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import GavelIcon from '@mui/icons-material/Gavel';
import CollectionsIcon from '@mui/icons-material/Collections';
import DescriptionIcon from '@mui/icons-material/Description';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';


import AuctionPlanApis from '../apis/AuctionPlanApis';
import axiosInstance from 'utils/axios';
import MainCard from 'components/MainCard';
import AssetSelector from '../components/auction-lot-form/AssetSelector';

const requiredMsg = 'This field is required';


const validationSchema = Yup.object({
  description: Yup.string().required(requiredMsg),
  startingBid: Yup.number().min(1, 'Must be > 0').required(requiredMsg),
  bidIncrementInterval: Yup.number()
    .typeError('Must be a number')
    .min(0, 'Must be >= 0')
    .required(requiredMsg)
});


const createAuctionLot = async (data, planId) => {
  try {
    const url = `/v1.0/auction/lots/register/${planId}`;
    console.log('createAuctionLot -> POST URL:', url);
    console.log('createAuctionLot -> Payload:', JSON.stringify(data, null, 2));

    const response = await axiosInstance.post(url, data);
    console.log('createAuctionLot -> Response:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('Error submitting auction lot:', error);
    throw error;
  }
};


const uploadAttachment = async (formData) => {
  try {
    console.log('uploadAttachment -> Preparing to upload attachment.');

    for (let pair of formData.entries()) {
      console.log(`FormData Entry - ${pair[0]}: ${pair[1]}`);
    }

    const response = await axiosInstance.post('/v1.0/attachment/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    console.log('uploadAttachment -> Response:', JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('Error uploading attachment:', error);
    throw error;
  }
};


const AuctionLotForm = () => {
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('info');
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [runningPlan, setRunningPlan] = useState(null);
  const [isAssetSelectorOpen, setIsAssetSelectorOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state;
  const formRef = useRef(null);

  useEffect(() => {
    async function fetchPlan() {
      try {
        const planResponse = await AuctionPlanApis.getRunningPlan();
        console.log('fetchPlan -> Running Plan:', JSON.stringify(planResponse.data, null, 2));
        setRunningPlan(planResponse.data);
      } catch (err) {
        console.error('Could not fetch running plan:', err);
      }
    }
    fetchPlan();
  }, []);

  useEffect(() => {
    console.log('AuctionLotForm -> location.state:', JSON.stringify(state, null, 2));
  }, [state]);

  const handleShowSnackbar = (message, severity = 'info') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setOpenSnackbar(true);
  };

  const handleCloseSnackbar = () => setOpenSnackbar(false);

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

  const calculateReservePrice = (assets) => {
    return assets.reduce((total, asset) => total + (asset.reservePrice || 0), 0);
  };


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

  const handleRemoveImage = (index, setFieldValue, values) => {
    const updatedPreviews = imagePreviews.filter((_, i) => i !== index);
    setImagePreviews(updatedPreviews);
    const updatedImages = values.images.filter((_, i) => i !== index);
    setFieldValue('images', updatedImages);
  };


  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    console.log('handleSubmit -> Raw form values:', JSON.stringify(values, null, 2));
    try {
      setUploading(true);


      const lotNumber = state?.nextLot || 1073741824;


      const payload = {
        data: {
          status: 'AVAILABLE',
          description: values.description,
          currency: 'UGX',
          reservePrice: values.startingBid,
          items: selectedAssets.map((asset) => ({
            description: asset.assetDescription,
            quantity: 1,
            location: asset.location,
            assetCode: asset.assetNumber,
            assetType: asset.assetCategory,
            costValue: asset.reservePrice || 0
          })),
          bidIncrementInterval: values.bidIncrementInterval,
          lotNumber: lotNumber,
          images: []
        }
      };

      console.log('handleSubmit -> createAuctionLot Payload:', JSON.stringify(payload, null, 2));

      const planId = state?.instanceId || runningPlan?.instanceId || 0;
      if (!planId) {
        throw new Error('No valid planId found. Check state or running plan.');
      }


      const createLotResponse = await createAuctionLot(payload, planId);
      console.log('handleSubmit -> createAuctionLot Response:', JSON.stringify(createLotResponse, null, 2));


      if (values.images && values.images.length > 0) {
        for (let i = 0; i < values.images.length; i++) {
          const file = values.images[i];
          const formData = new FormData();
          formData.append('instanceId', lotNumber);
          formData.append('file', file, file.name);

          console.log(`Uploading image ${i + 1}:`);
          // Log each FormData entry
          for (let pair of formData.entries()) {
            console.log(`${pair[0]}: ${pair[1]}`);
          }
          const uploadResponse = await uploadAttachment(formData);
          console.log(
            `handleSubmit -> uploadAttachment Response for image ${i + 1}:`,
            JSON.stringify(uploadResponse, null, 2)
          );
        }
      }

      handleShowSnackbar('Lot created and images uploaded successfully!', 'success');
      resetForm();
      setSelectedAssets([]);
      setImagePreviews([]);
      navigate('/auction-management/running-auction-plan');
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
          images: []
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
                  <Button variant="contained" color="secondary" onClick={() => setIsAssetSelectorOpen(true)}>
                    Add Assets
                  </Button>
                </Box>
              </Grid>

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
