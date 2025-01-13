import React, { useState } from 'react';
import { Typography, TextField, Button, Grid, Box, Input } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { Formik } from 'formik';
import * as Yup from 'yup';
import axiosInstance from 'utils/axios';
import { openSnackbar } from 'api/snackbar';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import AssetSelector from '../components/auction-lot-form/AssetSelector';
import { ArrowBackIosNewOutlined } from '@mui/icons-material';

// Mock data for assets
Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  name: `Asset ${i + 1}`
}));
const AuctionLotForm = () => {
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]); // Store multiple image previews
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isAssetSelectorOpen, setIsAssetSelectorOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state;

  // Handle file input change (accept multiple files)
  const handleImageChange = (event, setFieldValue, currentImages) => {
    const files = Array.from(event.target.files);

    const validImages = files.filter((file) => file.type.startsWith('image/'));
    // If images are not valid
    if (validImages.length === 0) {
      alert('Please select valid image files.');
      return;
    }

    const updatedImages = [...currentImages, ...validImages];
    console.log('updatedImgs:', updatedImages);
    setFieldValue('images', updatedImages);

    // Update the previews
    const filePreviews = updatedImages.map((file) => URL.createObjectURL(file));
    setImagePreviews(filePreviews);
  };

  // Handle the image upload
  const handleImageUpload = async (images, instanceId, resetForm) => {
    // If images were not selected
    if (images.length === 0) {
      alert('Please select at least one image.');
      return;
    }

    setUploading(true);
    setSuccess(null);
    setError(null);

    const imageFormData = new FormData();
    imageFormData.append('instanceId', instanceId);
    images.forEach((image) => {
      imageFormData.append('files', image); // Append each image to FormData (as an array of files)
    });

    try {
      // Replace '/api/upload' with your actual upload endpoint
      const response = await axiosInstance.post('/v1/attachment/upload', imageFormData, {
        headers: {
          'Content-Type': 'multipart/form-data' // Set content type for file uploads
        }
      });
      if (response.status == 200) {
        resetForm();
        setSelectedAssets([]);
      }
      setSuccess('Images uploaded successfully!');
      setImagePreviews([]); // Clear previews
    } catch (error) {
      console.error('Error uploading images:', error);
      setError('Failed to upload images. Please try again.');
    } finally {
      setUploading(false);
    }
  };
  //handle image removal
  const handleRemoveImage = (index) => {
    console.log('Removing image at index:', index);
    const updatedPreviews = imagePreviews.filter((_, i) => i !== index);
    console.log('Updated previews:', updatedPreviews.length);
    setImagePreviews(updatedPreviews);
  };

  const handleNavigateBack = () => {
    navigate('/auction-management/running-auction-plan');
  };

  const validationSchema = Yup.object({
    auctionPlan: Yup.string().required('Auction plan is required'),
    auctionLotName: Yup.string().required('Auction lot name is required'),
    description: Yup.string().required('Description is required'),
    startingBid: Yup.number().required('Starting bid is required').min(1, 'Must be greater than 0')
  });

  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    try {
      const payload = {
        data: {
          status: 'AVAILABLE',
          description: values.description,
          currency: 'UGX',
          reservePrice: values.startingBid,
          lotNumber: state?.nextLot,
          bidIncrementInterval: values.bidIncrementInterval,
          items: selectedAssets.map((i) => {
            return {
              description: i.assetDescription,
              quantity: 1,
              location: i.location,
              assetCode: i.assetNumber,
              assetType: i.assetCategory,
              reservePrice: i.reservePrice
            };
          })
        }
      };

      // register auction lot
      let response = await AuctionPlanApis.createAuctionLot(payload, values.auctionPlan);
      console.log(response);
      if (response.header.response_code === 202 || response.header.response_code === 200) {
        const instanceId = response.data.instanceId;
        await handleImageUpload(values.images, instanceId, resetForm);
        openSnackbar({
          open: true,
          message: 'Lot created successfully',
          variant: 'alert',
          alert: {
            severity: 'success',
            color: 'success',
            sx: { padding: '30px' }
          }
        });
        navigate('/auction-management/running-auction-plan');
      } else {
        throw new Error('Error occurred creating lot');
      }
    } catch (error) {
      let message = '';

      if (error?.response?.data?.message) {
        message = error.response.data.message;
      } else if (error?.response?.data) {
        message = JSON.stringify(error.response.data);
      } else if (typeof error === 'string') {
        message = error;
      } else {
        message = 'An error occurred';
      }
      openSnackbar({
        open: true,
        message: message,
        variant: 'alert',
        alert: { color: 'error' }
      });

      console.error('API Error:', error);
    }
  };

  const calculateReservePrice = (assets) => {
    return assets.reduce((total, asset) => total + asset.reservePrice, 0); // Adjust calculation as needed
  };

  return (
    <Grid>
      <Button
        variant="outlined"
        onClick={handleNavigateBack}
        type="button"
        sx={{ flexGrow: 0, my: 2 }}
        startIcon={<ArrowBackIosNewOutlined />}
      >
        Back
      </Button>
      <Formik
        initialValues={{
          auctionPlan: state?.instanceId,
          auctionPlanName: state?.auctionPlanName,
          auctionLotName: 'Lot ' + state?.nextLot,
          description: 'Lot ' + state?.nextLot,
          startDate: state?.startDate,
          endDate: state?.closeDate,
          startingBid: 0,
          bidIncrementInterval: 0,
          selectedAssets: selectedAssets,
          images: []
        }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ values, errors, touched, handleChange, handleSubmit, setFieldValue, isSubmitting }) => (
          <form onSubmit={handleSubmit}>
            <Box sx={{ p: 3, border: '1px solid #e0e0e0', borderRadius: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={4}>
                  {/*<TextField*/}
                  {/*  select*/}
                  {/*  fullWidth*/}
                  {/*  label="Select Auction Plan"*/}
                  {/*  name="auctionPlan"*/}
                  {/*  value={values.auctionPlan}*/}
                  {/*  onChange={handleChange}*/}
                  {/*  error={touched.auctionPlan && Boolean(errors.auctionPlan)}*/}
                  {/*  helperText={touched.auctionPlan && errors.auctionPlan}*/}
                  {/*>*/}
                  {/*  {auctionPlans.map((plan) => (*/}
                  {/*    <MenuItem key={plan.auctionName} value={plan.id}>*/}
                  {/*      {plan.auctionName}*/}
                  {/*    </MenuItem>*/}
                  {/*  ))}*/}
                  {/*</TextField>*/}

                  <TextField fullWidth label="Auction plan" name="auctionPlanName" value={values.auctionPlanName} readOnly />
                </Grid>
                <Grid item xs={4}>
                  <TextField fullWidth label="Auction Lot Name (e.g., Lot1)" name="auctionLotName" value={values.auctionLotName} readOnly />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    fullWidth
                    label="Reserver Price (Auto-calculated)"
                    name="startingBid"
                    type="number"
                    value={values.startingBid}
                    readOnly
                  />
                </Grid>

                {/*<Grid item xs={12}>*/}
                {/*  <Autocomplete*/}
                {/*    multiple*/}
                {/*    options={assets}*/}
                {/*    getOptionLabel={(option) => `${option['assetType']} (${option['assetCode']})`}*/}
                {/*    isOptionEqualToValue={(option, value) => option.assetCode === value.assetCode}*/}
                {/*    onChange={(event, newValue) => setSelectedAssets(newValue)}*/}
                {/*    renderInput={(params) => <TextField {...params} label="Select Assets"*/}
                {/*                                        placeholder="Search or select assets" />}*/}
                {/*  />*/}
                {/*</Grid>*/}

                <Grid item xs={12}>
                  <div style={{ marginBottom: '15px' }}>
                    <Box
                      sx={{
                        listStyleType: 'none', // Remove bullet points
                        margin: 0, // Remove margin
                        padding: 0 // Remove padding
                      }}
                    >
                      {selectedAssets.length > 0 ? (
                        selectedAssets.map((asset, index) => (
                          <li key={index}>
                            {asset.assetNumber} {asset.assetDescription} <strong>(Reserve price: {asset.reservePrice}</strong>)
                          </li>
                        ))
                      ) : (
                        <li>No assets selected.</li>
                      )}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, my: 1 }}>
                      {/*<Divider  width="3" />*/}
                      {/*<Typography  variant="h4">Lot items</Typography>*/}
                      <Button type="button" onClick={() => setIsAssetSelectorOpen(true)} variant="contained" color="secondary">
                        Add assets
                      </Button>
                    </Box>
                  </div>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Bids interval"
                    name="bidIncrementInterval"
                    value={values.bidIncrementInterval}
                    onChange={handleChange}
                    error={touched.bidIncrementInterval && Boolean(errors.bidIncrementInterval)}
                    helperText={touched.bidIncrementInterval && errors.bidIncrementInterval}
                    multiline
                    rows={1}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    name="description"
                    value={values.description}
                    onChange={handleChange}
                    error={touched.description && Boolean(errors.description)}
                    helperText={touched.description && errors.description}
                    multiline
                    rows={1}
                  />
                </Grid>

                <Box sx={{ ml: 3, mt: 2 }}>
                  <Grid>
                    <Typography variant="h7" gutterBottom>
                      Upload and Preview Images
                    </Typography>
                  </Grid>

                  {/* File Input for Multiple Files */}
                  <Box sx={{ mt: 1 }}>
                    <Input
                      type="file"
                      inputProps={{ accept: 'image/*', multiple: true }}
                      onChange={(e) => handleImageChange(e, setFieldValue, values.images)}
                      fullWidth
                      sx={{ marginBottom: 2 }}
                    />
                  </Box>

                  {/* Image Previews */}
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {imagePreviews.map((preview, index) => (
                      <Box key={index} sx={{ position: 'relative', margin: 1 }}>
                        <img
                          src={preview}
                          alt={`Preview ${index}`}
                          style={{
                            width: 100,
                            height: 100,
                            objectFit: 'cover',
                            borderRadius: '8px'
                          }}
                        />
                        <Box
                          onClick={() => handleRemoveImage(index)}
                          sx={{
                            position: 'absolute',
                            top: 5,
                            right: 5,
                            background: 'black',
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
                </Box>
                <Grid item xs={12}>
                  <Button type="Submit" variant="contained" color="primary" style={{ marginTop: '16px' }} fullWidth disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : 'Create lot'}
                  </Button>
                </Grid>
              </Grid>
            </Box>
            {isAssetSelectorOpen && (
              <AssetSelector
                selectedAssets={selectedAssets}
                onSelectionChange={(assets) => {
                  setSelectedAssets(assets);
                  setFieldValue('selectedAssets', assets);
                  const newReservePrice = calculateReservePrice(assets);
                  setFieldValue('startingBid', newReservePrice);
                }}
                onSubmit={(assets) => {
                  setSelectedAssets(assets);
                  setFieldValue('selectedAssets', assets);
                  const newReservePrice = calculateReservePrice(assets);
                  setFieldValue('startingBid', newReservePrice);
                  setIsAssetSelectorOpen(false);
                }}
                onClose={() => setIsAssetSelectorOpen(false)}
              />
            )}
          </form>
        )}
      </Formik>
    </Grid>
  );
};

export default AuctionLotForm;
