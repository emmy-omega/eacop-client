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
  Alert,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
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

import MainCard from 'components/MainCard';
import AssetSelector from '../components/auction-lot-form/AssetSelector';

const requiredMsg = 'This field is required';

const validationSchema = Yup.object({
  description: Yup.string().required(requiredMsg),
  startingBid: Yup.number().min(1, 'Must be > 0').required(requiredMsg),
  bidIncrementInterval: Yup.number()
    .typeError('Must be a number')
    .min(1, 'Must be >= 1')
    .required(requiredMsg)
});

class LotUpload {
  #file;
  constructor(file) {
    this.fileName = file.name;
    this.fileContent = null;
    this.fileType = file.type;
    this.#file = file;
  }
  async loadFileContent() {
    this.fileContent = await this._fileToBinary();
  }
  _fileToBinary() {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const arrayBuffer = reader.result;
        const uint8Array = new Uint8Array(arrayBuffer);
        const binary = [...uint8Array].map((byte) => String.fromCharCode(byte)).join('');
        const base64 = btoa(binary);
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(this.#file);
    });
  }
}

const AuctionLotForm = () => {
  const [selectedAssets, setSelectedAssets] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploading, setUploading] = useState(false);

  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('info');
  const [openSnackbar, setOpenSnackbar] = useState(false);

  const [runningPlan, setRunningPlan] = useState(null);
  const [isAssetSelectorOpen, setIsAssetSelectorOpen] = useState(false);
  const [openImageErrorDialog, setOpenImageErrorDialog] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state;
  const formRef = useRef(null);

  const nextLotRef = useRef(state?.nextLot || 30);

  useEffect(() => {
    async function fetchPlan() {
      try {
        const planResponse = await AuctionPlanApis.getRunningPlan();
        setRunningPlan(planResponse.data);
      } catch (err) {
        console.error('Could not fetch running plan:', err);
      }
    }
    fetchPlan();
  }, []);

  useEffect(() => { }, [state]);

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
    return assets.reduce(
      (total, asset) =>
        total + (parseFloat(asset.costValue) || parseFloat(asset.reservePrice) || 0),
      0
    );
  };

  // Maximum image size of 1MB
  const MAX_IMAGE_SIZE = 1048576; // bytes

  const handleImageChange = (e, setFieldValue, currentImages) => {
    const files = Array.from(e.target.files || []);
    // Only allow images and check size
    const validImages = files.filter(
      (f) => f.type.startsWith('image/') && f.size <= MAX_IMAGE_SIZE
    );
    const oversizedImages = files.filter((f) => f.size > MAX_IMAGE_SIZE);
    if (oversizedImages.length > 0) {
      setOpenImageErrorDialog(true);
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
    console.log('handleSubmit -> raw form values:\n', JSON.stringify(values, null, 2));
    try {
      setUploading(true);

      const lotNumber = nextLotRef.current;
      nextLotRef.current += 1;

      const convertedImages = [];
      for (let file of values.images) {
        const attachment = new LotUpload(file);
        await attachment.loadFileContent();
        convertedImages.push({
          fileName: attachment.fileName,
          fileContent: attachment.fileContent,
          contentType: attachment.fileType
        });
      }

      const auctionId = runningPlan?.instanceId;
      console.log('handleSubmit -> using auctionId:', auctionId);
      if (!auctionId) {
        throw new Error('No valid auction id found. Check running plan.');
      }

      const payload = {
        data: {
          status: 'AVAILABLE',
          description: values.description,
          currency: 'UGX',
          reservePrice: calculateReservePrice(selectedAssets),
          items: selectedAssets.map((asset) => ({
            description: asset.assetDescription,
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

      // Debug: Log the payload as a JSON string
      console.log('Payload:\n', JSON.stringify(payload, null, 2));

      const response = await AuctionPlanApis.createAuctionLot(payload, auctionId);

      if (
        response?.header?.response_code === 200 ||
        response?.header?.response_code === 202
      ) {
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

      {/* Display Current Auction Plan Information in a Paper */}
      {runningPlan && (
        <Paper
          sx={{
            p: 2,
            borderRadius: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2,
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                Disposal Reference Number:
              </Typography>
              <Typography variant="h5" sx={{ color: 'text.secondary' }}>
                URA/DISP/CS/{runningPlan?.year || 'YYYY'}/{runningPlan?.serialNbr || 'XXXX'}
              </Typography>

              <Box
                sx={{
                  display: 'inline-block',
                  backgroundColor: runningPlan?.status === 'OPEN' ? 'success.light' : 'error.light',
                  color: runningPlan?.status === 'OPEN' ? 'success.dark' : 'error.dark',
                  fontWeight: 'bold',
                  px: 2,
                  py: 0,
                  borderRadius: 3,
                  ml: 2,
                }}
              >
                {runningPlan?.status}
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                Subject of Disposal:
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                {runningPlan?.subject || 'The auction has started.'}
              </Typography>
            </Box>
          </Box>

          <Box>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Financial Year:
            </Typography>
            <Typography variant="h5" sx={{ color: 'text.secondary' }}>
              {runningPlan?.financialYear || 'YYYY'}
            </Typography>
          </Box>
        </Paper>
      )}

      {/* Formik Form */}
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
            {/* Read-only display of Auction Plan, Auction Lot Name, and Reserve Price */}
            <Paper
              sx={{
                p: 2,
                borderRadius: 2,
                mb: 2,
                display: 'flex',
                justifyContent: 'space-around',
                alignItems: 'center',
              }}
            >
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                  Auction Plan
                </Typography>
                <Typography variant="h6" sx={{ color: 'text.secondary' }}>
                  {values.auctionPlanName || 'N/A'}
                </Typography>
              </Box>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                  Auction Lot Name
                </Typography>
                <Typography variant="h6" sx={{ color: 'text.secondary' }}>
                  {values.auctionLotName || 'N/A'}
                </Typography>
              </Box>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                  Reserve Price (Auto)
                </Typography>
                <Typography variant="h6" sx={{ color: 'text.secondary' }}>
                  {typeof values.startingBid === 'number'
                    ? values.startingBid.toLocaleString()
                    : values.startingBid}
                </Typography>
              </Box>
            </Paper>

            <Grid container spacing={3}>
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
                      startAdornment: (
                        <GavelIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      )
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
                      startAdornment: (
                        <DescriptionIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      )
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
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={() => setIsAssetSelectorOpen(true)}
                  >
                    Add Assets
                  </Button>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  Images <CollectionsIcon sx={{ ml: 1, mb: '-3px', color: 'text.secondary' }} />
                </Typography>
                <Tooltip title="Select one or more images to showcase your auction lot.">
                  <Box>
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<AddPhotoAlternateIcon sx={{ color: 'primary.main' }} />}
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

      {/* Dialog for Image Size Error */}
      <Dialog
        open={openImageErrorDialog}
        onClose={() => setOpenImageErrorDialog(false)}
      >
        <DialogTitle>Image Size Error</DialogTitle>
        <DialogContent>
          <Typography>
            One or more selected images exceed 1MB. Please choose another image(s).
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenImageErrorDialog(false)} color="primary">
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </MainCard>
  );
};

export default AuctionLotForm;
