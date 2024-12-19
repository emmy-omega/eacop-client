import React, { useState, useEffect } from 'react';
import { Typography, TextField, Button, Grid, MenuItem, Box, Input, Autocomplete } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Formik } from 'formik';
import * as Yup from 'yup';
import axiosInstance from 'utils/axios';
import { openSnackbar } from 'api/snackbar';
import AuctionPlanApis from '../apis/AuctionPlanApis';

const AuctionLotForm = () => {
  const [auctionPlans, setAuctionPlans] = useState([]);
  const [assets, setAssets] = useState([]);
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]); // Store multiple image previews
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [responseData, setResponseData] = useState({});

  // Handle file input change (accept multiple files)
  const handleImageChange = (event, setFieldValue, currentImages) => {
    const files = Array.from(event.target.files); // Get the new files

    const validImages = files.filter((file) => file.type.startsWith('image/')); //Check if images are valid
    // If images are not valid
    if (validImages.length === 0) {
      alert('Please select valid image files.');
      return;
    }

    const updatedImages = [...currentImages, ...validImages]; // Append new images to existing images
    setFieldValue('images', updatedImages); // Update Formik's images field

    // Update the previews
    const filePreviews = updatedImages.map((file) => URL.createObjectURL(file));
    setImagePreviews(filePreviews);
  };

  // Handle the image upload
  const handleImageUpload = async (images, instanceId, resetForm) => {
    setUploading(true);
    setSuccess(null);
    setError(null);

    const formData = new FormData();
    formData.append('instanceId', instanceId);
    images.forEach((image) => {
      formData.append('files', image); // Append each image to FormData (as an array of files)
    });

    try {
      // Replace '/api/upload' with your actual upload endpoint
      const response = await axiosInstance.post('/v1/attachment/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data' // Set content type for file uploads
        }
      });
      if (response.status == 200) {
        openSnackbar({
          open: true,
          message: 'Auction Lot Created Successfully',
          variant: 'alert',
          alert: {
            severity: 'success',
            color: 'success',
            sx: { padding: '30px' }
          }
        });
        resetForm();
        setSelectedAssets([]);
      }

      // Handle the response from the server
      console.log('Images uploaded successfully:', response.data);
      setSuccess('Images uploaded successfully!');
      setImagePreviews([]); // Clear previews
    } catch (error) {
      console.error('Error uploading images:', error);
      setError('Failed to upload images. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    // const publishedPlans = [{ auctionName: 'Plan 1' }, { auctionName: 'Plan 2' }, { auctionName: 'Plan 3' }, { auctionName: 'Plan 4' }];
    // setAuctionPlans(publishedPlans);
    const fetchData = () => {
      AuctionPlanApis.getAllAuctionPlans({ pageSize: 30 }).then((result) => {
        console.log('result.....', result.data);
        setAuctionPlans(result.data);
      });
    };
    fetchData();
    const assetList = [
      {
        description: 'This is a description chairs',
        quantity: 10,
        location: 'Kampala',
        assetCode: 'A9876-123',
        assetType: 'CHAIRS'
      },
      {
        description: 'This is a description monitors',
        quantity: 10,
        location: 'Kampala',
        assetCode: 'A9876-124',
        assetType: 'MONITORS'
      },
      {
        description: 'This is a description furniture',
        quantity: 10,
        location: 'Kampala',
        assetCode: 'A9876-125',
        assetType: 'FURNITURE'
      },
      {
        description: 'This is a description laptops',
        quantity: 10,
        location: 'Kampala',
        assetCode: 'A9876-126',
        assetType: 'LAPTOPS'
      }
    ];

    setAssets(assetList);
  }, []);

  const validationSchema = Yup.object({
    auctionPlan: Yup.string().required('Auction plan is required'),
    auctionLotName: Yup.string().required('Auction lot name is required'),
    description: Yup.string().required('Description is required'),
    startingBid: Yup.number().required('Starting bid is required').min(1, 'Must be greater than 0')
  });

  const handleSubmit = async (values, { resetForm }) => {
    const payload = {
      data: {
        status: 'AVAILABLE',
        description: values.description,
        currency: 'UGX',
        reservePrice: values.startingBid,
        items: selectedAssets
      }
    };
    console.log('payload ======>', payload);

    // If images were not selected
    if (values.images.length === 0) {
      alert('Please select at least one image.');
      return;
    }

    // register auction lot
    axiosInstance
      .post(`/v1.0/auction/lots/register/${values.auctionPlan}`, payload)
      .then(async (response) => {
        console.log('response ====>', response);
        setResponseData(response.data);
        if (response.status == 200) {
          console.log('Data:=====>', response.data.data.instanceId);
          const instanceId = response.data.data.instanceId;
          handleImageUpload(values.images, instanceId, resetForm);
        }
      })
      .catch((error) => {
        console.log('error =====>', error);
        openSnackbar({
          open: true,
          message: error.message,
          variant: 'alert',
          alert: { color: 'error' }
        });
      });
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Formik
        initialValues={{
          auctionPlan: '',
          auctionLotName: '',
          description: '',
          startDate: null,
          endDate: null,
          startingBid: '',
          bidIncrement: '',
          images: []
        }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ values, errors, touched, handleChange, handleSubmit, setFieldValue }) => (
          <form onSubmit={handleSubmit}>
            <Box sx={{ p: 3, border: '1px solid #e0e0e0', borderRadius: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    select
                    fullWidth
                    label="Select Auction Plan"
                    name="auctionPlan"
                    value={values.auctionPlan}
                    onChange={handleChange}
                    error={touched.auctionPlan && Boolean(errors.auctionPlan)}
                    helperText={touched.auctionPlan && errors.auctionPlan}
                  >
                    {auctionPlans.map((plan) => (
                      <MenuItem key={plan.instanceId} value={plan.instanceId}>
                        {plan.instanceId}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Auction Lot Name (e.g., Lot1)"
                    name="auctionLotName"
                    value={values.auctionLotName}
                    onChange={handleChange}
                    error={touched.auctionLotName && Boolean(errors.auctionLotName)}
                    helperText={touched.auctionLotName && errors.auctionLotName}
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
                    rows={4}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Autocomplete
                    multiple
                    options={assets}
                    getOptionLabel={(option) => `${option['assetType']} (${option['assetCode']})`}
                    isOptionEqualToValue={(option, value) => option.assetCode === value.assetCode}
                    onChange={(event, newValue) => setSelectedAssets(newValue)}
                    renderInput={(params) => <TextField {...params} label="Select Assets" placeholder="Search or select assets" />}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Reserver Price (Shs.)"
                    name="startingBid"
                    type="number"
                    value={values.startingBid}
                    onChange={handleChange}
                    error={touched.startingBid && Boolean(errors.startingBid)}
                    helperText={touched.startingBid && errors.startBid}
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
                      <Box key={index} sx={{ margin: 1 }}>
                        <img
                          src={preview}
                          alt={`Preview ${index}`}
                          style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: '8px' }}
                        />
                      </Box>
                    ))}
                  </Box>
                </Box>
                <Grid item xs={12}>
                  <Button type="Submit" variant="contained" color="primary" style={{ marginTop: '16px' }} fullWidth>
                    Submit Auction Lot
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </form>
        )}
      </Formik>
    </LocalizationProvider>
  );
};

export default AuctionLotForm;
