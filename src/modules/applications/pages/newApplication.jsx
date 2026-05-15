// src/modules/applications/pages/NewApplication.jsx
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  Backdrop,
  Box,
  CircularProgress,
  Paper,
  Snackbar,
  Step,
  StepConnector,
  StepLabel,
  Stepper,
  Typography
} from '@mui/material';
import Tooltip from '@mui/material/Tooltip';
import Fab from '@mui/material/Fab';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import { styled } from '@mui/material/styles';
import { stepConnectorClasses } from '@mui/material/StepConnector';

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

// ✅ Draft implementation files should exist under:
// src/modules/applications/drafts/
import useApplicationDraftManager from '../drafts/useApplicationDraftManager';
import ApplicationDraftActions from '../drafts/ApplicationDraftActions';
import DraftResumeDialog from '../drafts/DraftResumeDialog';

const steps = [
  'Application Purpose',
  'Supplier Details',
  'Applicant/Client',
  'Contract Details',
  'Transaction Details',
  'Attachments',
  'Preview & Submit'
];

const StyledConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 22
  },
  [`& .${stepConnectorClasses.line}`]: {
    height: 3,
    border: 0,
    backgroundColor: theme.palette.grey[300],
    borderRadius: 1
  }
}));

const StepIconRoot = styled('div')(({ theme, ownerState }) => ({
  backgroundColor: ownerState.active ? theme.palette.primary.main : theme.palette.grey[300],
  color: '#fff',
  width: 32,
  height: 32,
  display: 'flex',
  borderRadius: '50%',
  justifyContent: 'center',
  alignItems: 'center',
  boxShadow: ownerState.active ? theme.shadows[2] : 'none'
}));

function ColorStepIcon(props) {
  const { active, className, icon } = props;

  return (
    <StepIconRoot ownerState={{ active }} className={className}>
      {icon}
    </StepIconRoot>
  );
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
          top: { xs: 76, md: 88 },
          left: { xs: 12, md: 20 },
          zIndex: (theme) => theme.zIndex.drawer,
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
  const amendPurpose = amendState?.purpose;
  const amendRefNo = amendState?.referenceNo;

  const [consented, setConsented] = useState(false);
  const [activeStep, setActiveStep] = useState(() => (isAmendMode ? 1 : 0));
  const [formData, setFormData] = useState(() => {
    if (!isAmendMode) {
      return defaultFormData;
    }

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
  const [draftDialogOpen, setDraftDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [submittingFinal, setSubmittingFinal] = useState(false);

  const openSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const closeSnackbar = () => {
    setSnackbar((previous) => ({ ...previous, open: false }));
  };

  // ✅ WIRE DRAFT MANAGER HERE: parent owns formData + activeStep, so it is the right place.
  const draft = useApplicationDraftManager({
    formData,
    setFormData,
    currentStep: activeStep,
    setCurrentStep: setActiveStep,
    autosaveAfterFirstManualSave: true,
    onSaved: () => openSnackbar('Draft saved successfully.', 'success'),
    onLoaded: () => {
      setBulkUploadMode(false);
      setConsented(true);
      setDraftDialogOpen(false);
      openSnackbar('Draft loaded successfully. Continue from where you stopped.', 'success');
    },
    onDeleted: () => openSnackbar('Draft deleted.', 'info'),
    onError: (message) => openSnackbar(message || 'Draft operation failed.', 'error')
  });

  const handleNext = () => {
    setActiveStep((step) => Math.min(step + 1, steps.length - 1));
  };

  const handleBack = () => {
    if (isAmendMode && activeStep === 1) {
      navigate(-1);
      return;
    }

    setActiveStep((step) => Math.max(step - 1, 0));
  };

  const handleBulkUploadSubmit = (bulkRecords) => {
    setFormData((previous) => ({
      ...previous,
      transactionDetails: {
        ...previous.transactionDetails,
        transactionItems: [
          ...(previous.transactionDetails?.transactionItems || []),
          ...(Array.isArray(bulkRecords) ? bulkRecords : [])
        ]
      }
    }));
    setBulkUploadMode(false);
  };

  const handleDownload = () => {
    const anchor = document.createElement('a');
    anchor.href = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(formData, null, 2))}`;
    anchor.download = 'application_submission.json';
    anchor.click();
  };

  const handleFinalSubmit = async () => {
    setSubmittingFinal(true);

    // ✅ IMPORTANT: use draft.buildSubmitPayload() so draft-only/client-only fields and DB-managed keys do not leak.
    const payload = {
      ...draft.buildSubmitPayload(),
      status: 'SUBMITTED'
    };

    try {
      await ApplicationsApis.createApplication(payload);

      // ✅ If the user submitted from a saved draft, remove the draft after successful final submission.
      if (draft.draftId) {
        await draft.deleteDraft(draft.draftId);
      }

      draft.resetDraftSession();
      setFormData(defaultFormData);
      setActiveStep(isAmendMode ? 1 : 0);
      setBulkUploadMode(false);

      openSnackbar('Application submitted successfully.', 'success');
      navigate('/applications/all-applications');
    } catch (err) {
      console.error('[NewApplication] handleFinalSubmit Error:', err);
      openSnackbar(
        err?.response?.data?.message || err?.message || 'Submission failed.',
        'error'
      );
    } finally {
      setSubmittingFinal(false);
    }
  };

  useEffect(() => {
    if (!isAmendMode) return;

    setActiveStep(1);
    setFormData((previous) => ({
      ...previous,
      applicationPurpose: amendPurpose || previous.applicationPurpose,
      transactionDetails: {
        ...previous.transactionDetails,
        originalCertificateNumber:
          amendRefNo || previous.transactionDetails?.originalCertificateNumber || ''
      }
    }));
  }, [isAmendMode, amendPurpose, amendRefNo]);

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <ApplicationPurposeStep
            formData={formData}
            setFormData={setFormData}
            onNext={handleNext}
          />
        );

      case 1:
        return (
          <SupplierImporterStep
            formData={formData}
            setFormData={setFormData}
            onNext={handleNext}
            onBack={handleBack}
          />
        );

      case 2:
        return (
          <ClientCustomerStep
            formData={formData}
            setFormData={setFormData}
            onNext={handleNext}
            onBack={handleBack}
          />
        );

      case 3:
        return (
          <ContractDetailsStep
            formData={formData}
            setFormData={setFormData}
            onNext={handleNext}
            onBack={handleBack}
          />
        );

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
        return (
          <AttachmentsStep
            formData={formData}
            setFormData={setFormData}
            onNext={handleNext}
            onBack={handleBack}
          />
        );

      case 6:
        return (
          <PreviewSubmitStep
            formData={formData}
            onDownload={handleDownload}
            onSubmit={handleFinalSubmit}
            onBack={handleBack}
          />
        );

      default:
        return null;
    }
  };

  const blocking = submittingFinal || draft.loadingDraft || draft.deleting;

  return (
    <>
      <ApplicationConsent open={!consented} onAgree={() => setConsented(true)} />

      {consented && (
        <>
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
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 0.4,
                pointerEvents: 'none',
                zIndex: -1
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

              {/* ✅ WIRE DRAFT ACTION BAR HERE: visible on every step. */}
              <Box sx={{ my: 2 }}>
                <ApplicationDraftActions
                  draftId={draft.draftId}
                  saving={draft.saving}
                  dirty={draft.dirty}
                  canSave={draft.canSave}
                  lastSavedAt={draft.lastSavedAt}
                  lastError={draft.lastError}
                  onSaveDraft={() => draft.saveDraft({ reason: 'manual' })}
                  onOpenDrafts={() => setDraftDialogOpen(true)}
                />
              </Box>

              <Stepper alternativeLabel activeStep={activeStep} connector={<StyledConnector />} sx={{ mb: 3 }}>
                {steps.map((label) => (
                  <Step key={label}>
                    <StepLabel StepIconComponent={ColorStepIcon}>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 1,
                  borderColor: 'grey.300',
                  mb: 2,
                  minHeight: '300px'
                }}
              >
                {getStepContent(activeStep)}
              </Paper>
            </Paper>
          </Box>
        </>
      )}

      {/* ✅ WIRE RESUME DIALOG HERE: mount only after consent to avoid modal/focus conflicts. */}
      {consented && (
        <DraftResumeDialog
          open={draftDialogOpen}
          onClose={() => setDraftDialogOpen(false)}
          onResume={(selectedDraft) => draft.loadDraft(selectedDraft)}
          onDeleted={(deletedPayload) => {
            const deletedDraftId = typeof deletedPayload === 'object'
              ? deletedPayload?.draftId
              : deletedPayload;

            if (deletedDraftId && deletedDraftId === draft.draftId) {
              draft.resetDraftSession();
            }
          }}
        />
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

      <Backdrop open={blocking} sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}
