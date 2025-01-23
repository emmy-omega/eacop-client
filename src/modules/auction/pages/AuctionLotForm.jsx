import React, { useState } from 'react';
import {
  Typography,
  TextField,
  Button,
  Grid,
  Box,
  Input,
  Stack,
  Tooltip,
  IconButton
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { Formik } from 'formik';
import * as Yup from 'yup';
import axiosInstance from 'utils/axios';
import { openSnackbar } from 'api/snackbar';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import AssetSelector from '../components/auction-lot-form/AssetSelector';
import { ArrowBackIosNewOutlined } from '@mui/icons-material';

// Icons
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import CollectionsIcon from '@mui/icons-material/Collections';
import GavelIcon from '@mui/icons-material/Gavel';
import DescriptionIcon from '@mui/icons-material/Description';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';

// Custom components
import MainCard from 'components/MainCard';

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
    if (validImages.length === 0) {
      alert('Please select valid image files.');
      return;
    }

    const updatedImages = [...currentImages, ...validImages];
    setFieldValue('images', updatedImages);

    // Update the previews
    const filePreviews = updatedImages.map((file) => URL.createObjectURL(file));
    setImagePreviews(filePreviews);
  };

  // Handle the image upload
  const handleImageUpload = async (images, instanceId, resetForm) => {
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
      imageFormData.append('files', image);
    });

    try {
      const response = await axiosInstance.post('/v1/attachment/upload', imageFormData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      if (response.status === 200) {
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

  // Handle image removal
  const handleRemoveImage = (index) => {
    const updatedPreviews = imagePreviews.filter((_, i) => i !== index);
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

      // Register auction lot
      const response = await AuctionPlanApis.createAuctionLot(payload, values.auctionPlan);
      if (response.header.response_code === 202 || response.header.response_code === 200) {
        const instanceId = response.data.instanceId;
        // Upload images for the new lot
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
    } finally {
      setSubmitting(false);
    }
  };

  const calculateReservePrice = (assets) => {
    return assets.reduce((total, asset) => total + asset.reservePrice, 0); // Adjust as needed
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
        {({
          values,
          errors,
          touched,
          handleChange,
          handleSubmit,
          setFieldValue,
          isSubmitting
        }) => (
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              {/* First row of fields: Auction Plan, Lot Name, Reserve Price */}
              <Grid item xs={12} md={4}>
                <Stack spacing={1}>

                  <TextField fullWidth label="Auction plan" name="auctionPlanName" value={values.auctionPlanName} readOnly />
                </Stack>
              </Grid>

              <Grid item xs={12} md={4}>
                <Stack spacing={1}>

                  <TextField fullWidth label="Auction Lot Name (e.g., Lot1)" name="auctionLotName" value={values.auctionLotName} readOnly />
                </Stack>
              </Grid>

              <Grid item xs={12} md={4}>
                <Stack spacing={1}>
                  <Tooltip title="This value is the sum of the reserve prices for all selected assets">
                    <TextField
                      fullWidth
                      name="startingBid"
                      type="text"
                      value={
                        typeof values.startingBid === 'number'
                          ? values.startingBid.toLocaleString('en-US')
                          : values.startingBid
                      }
                      readOnly
                      label="Reserve Price (Auto-calculated)"
                      error={touched.startingBid && Boolean(errors.startingBid)}
                      helperText={touched.startingBid && errors.startingBid}
                      InputProps={{
                        startAdornment: (
                          <AttachMoneyIcon sx={{ mr: 1, color: 'text.secondary' }} />
                        )
                      }}
                    />
                  </Tooltip>
                </Stack>

              </Grid>

              {/* Assets section */}
              <Grid item xs={12}>
                <Stack spacing={1}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Selected Assets
                  </Typography>
                  {selectedAssets.length > 0 ? (
                    <Box
                      component="ul"
                      sx={{
                        listStyleType: 'none',
                        margin: 0,
                        padding: 0
                      }}
                    >
                      {selectedAssets.map((asset, index) => (
                        <Box component="li" key={index}>
                          {`${asset.assetNumber} ${asset.assetDescription} `}
                          <strong>(Reserve Price: {asset.reservePrice})</strong>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No assets selected.
                    </Typography>
                  )}
                  <Box>
                    <Button
                      type="button"
                      onClick={() => setIsAssetSelectorOpen(true)}
                      variant="contained"
                      color="secondary"
                    >
                      Add Assets
                    </Button>
                  </Box>
                </Stack>
              </Grid>

              {/* Bids interval */}
              <Grid item xs={12} md={6}>
                <Stack spacing={1}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Bid Increment Interval
                  </Typography>
                  <Tooltip title="The minimum increment by which bids can increase.">
                    <TextField
                      fullWidth
                      name="bidIncrementInterval"
                      placeholder="e.g. 1000"
                      value={values.bidIncrementInterval}
                      onChange={handleChange}
                      error={
                        touched.bidIncrementInterval &&
                        Boolean(errors.bidIncrementInterval)
                      }
                      helperText={
                        touched.bidIncrementInterval && errors.bidIncrementInterval
                      }
                      InputProps={{
                        startAdornment: (
                          <GavelIcon sx={{ mr: 1, color: 'text.secondary' }} />
                        )
                      }}
                    />
                  </Tooltip>
                </Stack>
              </Grid>

              {/* Description */}
              <Grid item xs={12} md={6}>
                <Stack spacing={1}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Description
                  </Typography>
                  <TextField
                    fullWidth
                    name="description"
                    placeholder="Enter description"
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
                </Stack>
              </Grid>

              {/* Image upload section */}
              <Grid item xs={12}>
                <Stack spacing={1}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    Upload and Preview Images
                  </Typography>
                  <Tooltip title="Select one or more images to showcase your auction lot.">
                    <Box>
                      <Button
                        variant="outlined"
                        component="label"
                        startIcon={<AddPhotoAlternateIcon />}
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
                </Stack>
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
                        onClick={() => handleRemoveImage(index)}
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

              {/* Submit button */}
              <Grid item xs={12}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  fullWidth
                  disabled={isSubmitting || uploading}
                  sx={{ mt: 2 }}
                >
                  {isSubmitting ? 'Submitting...' : 'Create Lot'}
                </Button>
              </Grid>
            </Grid>

            {/* Asset Selector Dialog */}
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
    </MainCard>
  );
};

export default AuctionLotForm;
