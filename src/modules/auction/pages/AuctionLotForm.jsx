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
  DialogActions,
  CircularProgress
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
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import InfoIcon from '@mui/icons-material/Info';

import AuctionPlanApis from '../apis/AuctionPlanApis';
import MainCard from 'components/MainCard';
import AssetSelector from '../components/auction-lot-form/AssetSelector';


const requiredMsg = 'This field is required';
const CHAR_LIMIT = 250;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const TOTAL_IMAGE_LIMIT = 15 * 1024 * 1024;


const validationSchema = Yup.object({
  description: Yup.string()
    .required(requiredMsg)
    .max(CHAR_LIMIT, `Description cannot exceed ${CHAR_LIMIT} characters.`),
  assets: Yup.array()
    .min(1, 'You must select at least one asset.')
    .test(
      'nonZero-reserve',
      'Reserve price cannot be zero. Please add valid asset values.',
      (assets) => {
        if (!assets || assets.length === 0) return false;
        const total = assets.reduce((acc, asset) => {
          return acc + (parseFloat(asset.costValue) || parseFloat(asset.reservePrice) || 0);
        }, 0);
        return total > 0;
      }
    ),
  images: Yup.array().min(1, 'You must upload at least one image.')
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


  const [descCharCount, setDescCharCount] = useState(0);


  const [openSuccessDialog, setOpenSuccessDialog] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state;
  const formRef = useRef(null);


  const nextLotRef = useRef(state?.nextLot || 30);


  const [isRouting, setIsRouting] = useState(false);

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


  const calculateReservePrice = (assets) =>
    assets.reduce(
      (total, asset) => total + (parseFloat(asset.costValue) || parseFloat(asset.reservePrice) || 0),
      0
    );


  const reservePrice = calculateReservePrice(selectedAssets);


  const handleImageChange = (e, setFieldValue, currentImages) => {
    const files = Array.from(e.target.files || []);
    const validImages = files.filter((f) => f.type.startsWith('image/') && f.size <= MAX_IMAGE_SIZE);
    const oversizedImages = files.filter((f) => f.size > MAX_IMAGE_SIZE);


    if (oversizedImages.length > 0) {
      setOpenImageErrorDialog(true);
      return;
    }


    const currentTotalSize = currentImages.reduce((acc, file) => acc + file.size, 0);
    const newFilesTotalSize = validImages.reduce((acc, file) => acc + file.size, 0);
    if (currentTotalSize + newFilesTotalSize > TOTAL_IMAGE_LIMIT) {
      handleShowSnackbar('Total image size exceeds 20 MB. Please choose smaller images.', 'error');
      return;
    }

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

      const totalImageSize = values.images.reduce((acc, file) => acc + file.size, 0);
      if (totalImageSize > TOTAL_IMAGE_LIMIT) {
        throw new Error('Total image size exceeds 15 MB. Please remove some images or choose smaller files.');
      }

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
      if (!auctionId) {
        throw new Error('No valid auction id found. Check running plan.');
      }

      const payload = {
        data: {
          status: 'AVAILABLE',
          description: values.description,
          currency: 'UGX',
          reservePrice: calculateReservePrice(values.assets),
          items: values.assets.map((asset) => ({
            description: asset.assetDescription,
            quantity: asset.quantity || 1,
            location: asset.location,
            assetCode: asset.assetNumber,
            assetType: asset.assetCategory,
            costValue: parseFloat(asset.costValue) || parseFloat(asset.reservePrice) || 0
          })),
          bidIncrementInterval: 0,
          lotNumber: lotNumber,
          images: convertedImages
        }
      };

      console.log('Payload:\n', JSON.stringify(payload, null, 2));
      const response = await AuctionPlanApis.createAuctionLot(payload, auctionId);

      if (response?.header?.response_code === 200 || response?.header?.response_code === 202) {
        resetForm();
        setImagePreviews([]);
        handleShowSnackbar('Lot created successfully!', 'success');
        setOpenSuccessDialog(true);
      } else {
        throw new Error('Unexpected response status. Not 200/202.');
      }
    } catch (error) {
      console.error('API Error =>', error);
      let message = 'An error occurred creating the lot.';
      if (error.response) {
        if (error.response.status === 500) {
          message = 'Network error, contact system admin';
        } else if (error.response.status === 413) {
          message = 'Image size too large, reduce images to maximum of 15MBs and try again';
        } else if (error.response.data?.message) {
          message = error.response.data.message;
        }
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


  const handleSuccessDialogOk = () => {
    setOpenSuccessDialog(false);
    setIsRouting(true);
    setTimeout(() => {
      setIsRouting(false);
      navigate('/auction-management/running-auction-plan');
    }, 1000);
  };

  return (
    <MainCard sx={{ p: 3 }}>
      {isRouting && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            bgcolor: 'rgba(255, 255, 255, 0.7)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <CircularProgress size={60} />
        </Box>
      )}


      <Paper
        elevation={2}
        sx={{
          p: { xs: 3, md: 2 },
          mb: 3,
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'flex-start',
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
        <Box sx={{ flex: 1 }}>
          <Stack direction="row" alignItems="center" spacing={2} mb={1}>
            <Button
              variant="contained"
              color="secondary"
              onClick={handleNavigateBack}
              startIcon={<ArrowBackIosNewOutlined />}
              sx={{ fontWeight: 'bold' }}
            >
              Back
            </Button>
            <Typography variant="h5" sx={{ fontWeight: '600' }}>
              Create Auction Lot
            </Typography>
          </Stack>

          <Stack direction="row" spacing={4} sx={{ mt: 1 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <InfoIcon sx={{ color: '#006064' }} />
              <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                Disposal Ref:
              </Typography>
              <Typography variant="body1">{runningPlan?.reference || 'URA/DISP/AUC'}</Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1}>
              <GavelIcon sx={{ color: '#004d40' }} />
              <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                Auction Lot Number:
              </Typography>
              <Typography variant="body1">
                {state?.nextLot ? `Lot ${state.nextLot}` : 'N/A'}
              </Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                Reserve Price:
              </Typography>
              <Typography variant="body1">
                <strong>UGX</strong> {reservePrice > 0 ? reservePrice.toLocaleString() : '0'}
              </Typography>
            </Stack>
          </Stack>
        </Box>

        <Box
          sx={{
            width: '20%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >

        </Box>
      </Paper>

      <Formik
        innerRef={formRef}
        initialValues={{
          auctionPlan: state?.instanceId || '',
          auctionPlanName: state?.auctionPlanName || '',
          auctionLotName: state?.nextLot ? `Lot ${state.nextLot}` : '',
          description: state?.nextLot ? `Lot ${state.nextLot}` : '',
          bidIncrementInterval: 0,
          assets: [],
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
        {({ values, errors, touched, handleChange, setFieldValue, isSubmitting }) => {

          const handleDescriptionChange = (e) => {
            const text = e.target.value;
            if (text.length > CHAR_LIMIT) {
              handleShowSnackbar(`Description cannot exceed ${CHAR_LIMIT} characters. Please delete some text.`, 'error');
              return;
            }
            setDescCharCount(text.length);
            handleChange(e);
          };

          return (
            <Form noValidate>
              <Grid container spacing={3}>

                <Grid item xs={12} md={6}>
                  <Tooltip title={`Character limit: ${CHAR_LIMIT}`}>
                    <TextField
                      fullWidth
                      label="Description"
                      name="description"
                      placeholder="e.g., 'A set of items for auction...'"
                      value={values.description}
                      onChange={handleDescriptionChange}
                      error={touched.description && Boolean(errors.description)}
                      helperText={
                        touched.description && errors.description
                          ? errors.description
                          : `${descCharCount}/${CHAR_LIMIT} characters`
                      }
                      multiline
                      rows={2}
                      InputProps={{
                        startAdornment: <DescriptionIcon sx={{ mr: 1, color: 'blue' }} />
                      }}
                    />
                  </Tooltip>
                </Grid>


                <Grid item xs={12}>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}
                  >
                    <GavelIcon color="primary" />
                    Selected Assets
                  </Typography>
                  {values.assets.length > 0 ? (
                    <Box component="ul" sx={{ listStyleType: 'none', m: 0, p: 0 }}>
                      {values.assets.map((asset, idx) => (
                        <Box component="li" key={idx}>
                          {`${asset.assetNumber} - ${asset.assetDescription}`}
                          <strong> (Reserve: {asset.reservePrice?.toLocaleString() ?? '0'})</strong>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No assets selected.
                    </Typography>
                  )}

                  {touched.assets && errors.assets && (
                    <Box sx={{ color: 'error.main', display: 'flex', alignItems: 'center', mt: 1 }}>
                      <ErrorOutlineIcon fontSize="small" sx={{ mr: 0.5 }} />
                      {errors.assets}
                    </Box>
                  )}

                  <Box sx={{ mt: 1 }}>
                    <Tooltip title="Select assets you wish to include in this auction lot.">
                      <Button
                        variant="contained"
                        color="secondary"
                        onClick={() => setIsAssetSelectorOpen(true)}
                      >
                        Add Assets
                      </Button>
                    </Tooltip>
                  </Box>
                </Grid>

                {/* Images */}
                <Grid item xs={12}>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}
                  >
                    <CollectionsIcon color="primary" />
                    Images
                  </Typography>
                  <Tooltip title="Select one or more images (each ≤5MB and total ≤9MB) to showcase your auction lot.">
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
                    sx={{
                      mt: 2,
                      fontWeight: 'bold',
                      '&:hover': { backgroundColor: '#1976d2' }
                    }}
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
                    setFieldValue('assets', assets);
                  }}
                  onSubmit={(assets) => {
                    setSelectedAssets(assets);
                    setFieldValue('assets', assets);
                    setFieldValue('startingBid', calculateReservePrice(assets));
                    setIsAssetSelectorOpen(false);
                  }}
                  onClose={() => setIsAssetSelectorOpen(false)}
                />
              )}
            </Form>
          );
        }}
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


      <Dialog open={openImageErrorDialog} onClose={() => setOpenImageErrorDialog(false)}>
        <DialogTitle>Image Size Error</DialogTitle>
        <DialogContent>
          <Typography>
            One or more selected images exceed 5 MB, or the total image size exceeds 9 MB.
            Please choose smaller images or reduce the resolution.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenImageErrorDialog(false)} color="primary">
            OK
          </Button>
        </DialogActions>
      </Dialog>


      <Dialog open={openSuccessDialog} onClose={() => { }}>
        <DialogTitle>Success!</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" textAlign="center">
            <CheckCircleOutlineIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
            <Typography variant="h6">Auction Lot Created Successfully</Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              Your auction lot has been created.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={handleSuccessDialogOk}>
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </MainCard>
  );
};

export default AuctionLotForm;
