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

// APIs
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
    .min(1, 'Must be >= 1')
    .required(requiredMsg)
});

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
      reader.readAsArrayBuffer(this.#file);
      reader.onload = () => {
        const bytes = new Uint8Array(reader.result);
        let binary = '';

        // Process in chunks to avoid max call stack error
        const chunkSize = 1024;
        for (let i = 0; i < bytes.length; i += chunkSize) {
          binary += String.fromCharCode(...bytes.slice(i, i + chunkSize));
        }

        resolve(btoa(binary)); // Convert to Base64
      };
      reader.onerror = (error) => reject(error);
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
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state;
  const formRef = useRef(null);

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

  const calculateReservePrice = (assets) => {
    return assets.reduce((total, asset) => total + (asset.reservePrice || 0), 0);
  };

  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    try {
      setUploading(true);

      const planId = state?.instanceId || runningPlan?.instanceId || 0;
      if (!planId) throw new Error('No valid planId found.');

      // STEP 1: CREATE AUCTION LOT
      const lotPayload = {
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
        lotNumber: state?.nextLot || 999999
      };

      const lotResponse = await AuctionPlanApis.createAuctionLot(lotPayload, planId);
      const lotInstanceId = lotResponse?.data?.instanceId;

      if (!lotInstanceId) throw new Error('Failed to retrieve lot instance ID.');

      handleShowSnackbar('Auction Lot created. Uploading images...', 'success');

      // STEP 2: UPLOAD IMAGES TO LOT INSTANCE
      for (let file of values.images) {
        const attachment = new LotUpload(file, 'image');
        await attachment.loadFileContent();

        const imagePayload = {
          instanceId: lotInstanceId,
          fileName: attachment.fileName,
          fileContent: attachment.fileContent,
          contentType: attachment.fileType
        };

        await AuctionPlanApis.uploadAttachment(imagePayload);
      }

      handleShowSnackbar('Images uploaded successfully!', 'success');
      resetForm();
      setSelectedAssets([]);
      setImagePreviews([]);
      navigate('/auction-management/running-auction-plan');
    } catch (error) {
      console.error('API Error =>', error);
      let message = 'An error occurred during submission.';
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

  return (
    <MainCard sx={{ p: 3 }}>
      <Stack direction="row" alignItems="center" spacing={2} mb={2}>
        <Button variant="outlined" onClick={() => navigate('/auction-management/running-auction-plan')} type="button" startIcon={<ArrowBackIosNewOutlined />}>
          Back
        </Button>
        <Typography variant="h4">Create Auction Lot</Typography>
      </Stack>

      <Formik
        innerRef={formRef}
        initialValues={{ description: '', startingBid: 0, bidIncrementInterval: 1, images: [] }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ values, setFieldValue, isSubmitting }) => (
          <Form>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="subtitle2">Images</Typography>
                <Button variant="outlined" component="label" startIcon={<AddPhotoAlternateIcon />}>
                  Choose Files
                  <Input type="file" sx={{ display: 'none' }} inputProps={{ accept: 'image/*', multiple: true }} onChange={(e) => {
                    const files = Array.from(e.target.files);
                    setFieldValue('images', [...values.images, ...files]);
                  }} />
                </Button>
              </Grid>

              <Grid item xs={12}>
                <Button type="submit" variant="contained" color="primary" fullWidth disabled={isSubmitting || uploading}>
                  {isSubmitting || uploading ? 'Submitting...' : 'Create Lot'}
                </Button>
              </Grid>
            </Grid>
          </Form>
        )}
      </Formik>

      <Snackbar open={openSnackbar} onClose={handleCloseSnackbar} autoHideDuration={4000} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={handleCloseSnackbar} severity={snackbarSeverity} variant="filled">{snackbarMessage}</Alert>
      </Snackbar>
    </MainCard>
  );
};

export default AuctionLotForm;
