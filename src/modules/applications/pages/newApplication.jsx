// src/modules/applications/pages/NewApplication.jsx
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Paper, Typography, Stepper, Step, StepLabel, StepConnector,
  Box, Snackbar, Alert, CircularProgress, Backdrop
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { stepConnectorClasses } from '@mui/material/StepConnector';

import Tooltip from '@mui/material/Tooltip';
import Fab from '@mui/material/Fab';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';

import ApplicationPurposeStep from '../application-stepper-components/ApplicationPurposeStep';
import SupplierImporterStep from '../application-stepper-components/SupplierImporterStep';
import ClientCustomerStep from '../application-stepper-components/ClientCustomerStep';
import ContractDetailsStep from '../application-stepper-components/ContractDetailsStep';
import TransactionDetailsStep from '../application-stepper-components/TransactionDetailsStep';
import TransactionBulkUpload from '../application-stepper-components/TransactionDetailsOptions/TransactionBulkUpload';
import AttachmentsStep from '../application-stepper-components/AttachmentsStep';
import PreviewSubmitStep from '../application-stepper-components/PreviewSubmitStep';
import ApplicationConsent from './ApplicationConsent';

import ApplicationsApis from '../apis/ApplicationsApis';
import { defaultFormData } from 'api/defaultFormData';
import pipelineMap from 'assets/images/eacop_client_background_image.png';

const StyledConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: { top: 22 },
  [`& .${stepConnectorClasses.line}`]: {
    height: 3, border: 0, backgroundColor: theme.palette.grey[300], borderRadius: 1
  }
}));

const StepIconRoot = styled('div')(({ theme, ownerState }) => ({
  backgroundColor: ownerState.active ? theme.palette.primary.main : theme.palette.grey[300],
  color: '#fff', width: 32, height: 32, display: 'flex', borderRadius: '50%',
  justifyContent: 'center', alignItems: 'center', boxShadow: ownerState.active ? theme.shadows[2] : 'none'
}));

function ColorStepIcon(props) {
  const { active, className, icon } = props;
  return <StepIconRoot ownerState={{ active }} className={className}>{icon}</StepIconRoot>;
}
function BackToDashboardFab({ onClick }) {
  return (
    <Tooltip title="Back to Dashboard" arrow placement="right">
      <Fab
        onClick={onClick}
        size="medium"
        aria-label="Back to Dashboard"
        sx={{
          position: 'fixed',
          top: { xs: 76, md: 88 },          // sits below your fixed header
          left: { xs: 12, md: 20 },
          zIndex: (t) => t.zIndex.drawer,   // stays UNDER Backdrop during submit
          bgcolor: 'background.paper',
          color: 'text.primary',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: 6,
          transition: 'transform .2s ease, background .2s ease',
          '&:hover': {
            transform: 'translateY(-1px)',
            bgcolor: 'primary.main',
            color: 'primary.contrastText'
          }
        }}
      >
        <DashboardRoundedIcon />
      </Fab>
    </Tooltip>
  );
}

export default function NewApplication() {
  const navigate = useNavigate();
  const location = useLocation();

  const amendState = location.state;
  const isAmendMode = amendState?.mode === 'AMEND';
  const amendPurpose = amendState?.purpose;      // expected LOCAL_SUPPLY_PAYMENT_AMENDMENT
  const amendRefNo = amendState?.referenceNo;    // expected referenceNo
  const [consented, setConsented] = useState(false);
    const [activeStep, setActiveStep] = useState(() => (isAmendMode ? 1 : 0));

  const [formData, setFormData] = useState(() => {
    if (!isAmendMode) return defaultFormData;

    return {
      ...defaultFormData,
      applicationPurpose: amendPurpose || defaultFormData.applicationPurpose,
      transactionDetails: {
        ...defaultFormData.transactionDetails,
        originalCertificateNumber: amendRefNo || ''
      }
    };
  });
  const [bulkUploadMode, setBulkUploadMode] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [submittingFinal, setSubmittingFinal] = useState(false);

  const steps = [
    'Application Purpose',
    'Supplier Details',
    'Applicant/Client',
    'Contract Details',
    'Transaction Details',
    'Attachments',
    'Preview & Submit'
  ];

  const openSnackbar = (message, severity = 'success') =>
    setSnackbar({ open: true, message, severity });
  const closeSnackbar = () => setSnackbar((s) => ({ ...s, open: false }));

  const handleNext = () => setActiveStep((s) => s + 1);
    const handleBack = () => {
    // In amend mode, step 1 is the first meaningful step; back should return user to previous page
    if (isAmendMode && activeStep === 1) {
      navigate(-1);
      return;
    }
    setActiveStep((s) => s - 1);
  };

  const handleBulkUploadSubmit = (bulkRecords) => {
    setFormData((prev) => ({
      ...prev,
      transactionDetails: {
        ...prev.transactionDetails,
        transactionItems: [
          ...(prev.transactionDetails.transactionItems || []),
          ...bulkRecords
        ]
      }
    }));
    setBulkUploadMode(false);
  };

  /** Final JSON download (optional utility) */
  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(formData, null, 2));
    a.download = 'application_submission.json';
    a.click();
  };

  /** Final Submit (non-draft) */
  const handleFinalSubmit = async () => {
    setSubmittingFinal(true);
    const payload = { ...formData, status: 'SUBMITTED' };
    try {
      await ApplicationsApis.createApplication(payload);
      openSnackbar('Application submitted successfully.', 'success');

      // reset
      setFormData(defaultFormData);
      setActiveStep(0);

      navigate('/applications/all-applications');
    } catch (err) {
      console.error('[NewApplication] handleFinalSubmit Error:', err);
      openSnackbar('Submission failed.', 'error');
    } finally {
      setSubmittingFinal(false);
    }
  };
  useEffect(() => {
    if (!isAmendMode) return;

    setActiveStep(1);
    setFormData((prev) => ({
      ...prev,
      applicationPurpose: amendPurpose || prev.applicationPurpose,
      transactionDetails: {
        ...prev.transactionDetails,
        originalCertificateNumber: amendRefNo || prev.transactionDetails?.originalCertificateNumber || ''
      }
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAmendMode, amendPurpose, amendRefNo]);
  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return <ApplicationPurposeStep formData={formData} setFormData={setFormData} onNext={handleNext} />;
      case 1:
        return <SupplierImporterStep formData={formData} setFormData={setFormData} onNext={handleNext} onBack={handleBack} />;
      case 2:
        return <ClientCustomerStep formData={formData} setFormData={setFormData} onNext={handleNext} onBack={handleBack} />;
      case 3:
        return <ContractDetailsStep formData={formData} setFormData={setFormData} onNext={handleNext} onBack={handleBack} />;
      case 4:
        return bulkUploadMode ? (
          <TransactionBulkUpload
            onBulkUploadSubmit={handleBulkUploadSubmit}
            onCancel={() => setBulkUploadMode(false)}
          />
        ) : (
          <TransactionDetailsStep
            formData={formData}
            setFormData={setFormData}
            onNext={handleNext}
            onBack={handleBack}
            navigateToBulkUpload={() => setBulkUploadMode(true)}
          />
        );
      case 5:
        return <AttachmentsStep formData={formData} setFormData={setFormData} onNext={handleNext} onBack={handleBack} />;
      case 6:
        return <PreviewSubmitStep formData={formData} onDownload={handleDownload} onSubmit={handleFinalSubmit} onBack={handleBack} />;
      default:
        return null;
    }
  };

  return (
    <>
      <ApplicationConsent open={!consented} onAgree={() => setConsented(true)} />

      {consented && (<> 
        <BackToDashboardFab onClick={() => navigate('/dashboard')} />
        <Box
          sx={{
            position: 'relative',
            overflow: 'hidden',
            minHeight: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            pt: { xs: 6, md: 10 }
          }}
        >
          <Box
            component="img"
            src={pipelineMap}
            alt=""
            sx={{
              position: 'absolute', inset: 0, width: '100%', height: '100%',
              objectFit: 'cover', opacity: 0.4, pointerEvents: 'none', zIndex: -1
            }}
          />
          <Paper
            sx={{
              p: { xs: 1, md: 1 },
              width: { xs: '100%', sm: '95%', md: '95%', lg: '90%' },
              maxWidth: 5000,
              borderRadius: 2,
              backgroundColor: 'grey.50',
              backgroundImage:
                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
            }}
            elevation={2}
          >
            <Typography
              variant="h4"
              color="primary"
              align="center"
              fontWeight={800}
              sx={{ textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}
            >
              EACOP Transaction-Certificate Application
            </Typography>

            <Stepper alternativeLabel activeStep={activeStep} connector={<StyledConnector />} sx={{ mb: 3 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel StepIconComponent={ColorStepIcon}>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            <Paper variant="outlined" sx={{ p: 3, borderRadius: 1, borderColor: 'grey.300', mb: 2, minHeight: '300px' }}>
              {getStepContent(activeStep)}
            </Paper>
          </Paper>
        </Box>
        </>
      )}

      <Snackbar
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={closeSnackbar}
      >
        <Alert onClose={closeSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <Backdrop open={submittingFinal} sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}
