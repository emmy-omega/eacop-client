// src/modules/applications/pages/NewApplication.jsx

import React, { useCallback, useEffect, useMemo, useState } from 'react';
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

const AMEND_MODE = 'AMEND';
const EDIT_DRAFT_MODE = 'EDIT_DRAFT';
const RESUME_DRAFT_MODE = 'RESUME_DRAFT';
const AMENDMENT_PURPOSE = 'LOCAL_SUPPLY_PAYMENT_AMENDMENT';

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

function normalizeMode(value) {
  return String(value || '')
    .trim()
    .toUpperCase()
    .replace(/-/g, '_');
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function cloneValue(value) {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      // fallback below
    }
  }

  return JSON.parse(JSON.stringify(value ?? {}));
}

function deepMerge(target, source) {
  if (Array.isArray(source)) return cloneValue(source);

  if (!isPlainObject(source)) {
    return source === undefined ? cloneValue(target) : source;
  }

  const output = isPlainObject(target) ? cloneValue(target) : {};

  Object.entries(source).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      output[key] = cloneValue(value);
      return;
    }

    if (isPlainObject(value)) {
      output[key] = deepMerge(output[key], value);
      return;
    }

    if (value !== undefined) {
      output[key] = value;
    }
  });

  return output;
}

function normalizeDraftForStepper(routeState) {
  return (
    routeState?.draft ||
    routeState?.formData ||
    routeState?.initialValues ||
    routeState?.draftResume?.formData ||
    routeState?.restoredState?.formData ||
    null
  );
}

function getRouteDraftId(routeState, routeDraft) {
  return (
    routeState?.draftId ||
    routeState?.applicationId ||
    routeState?.restoredState?.draftId ||
    routeState?.draftResume?.draftId ||
    routeDraft?.draftId ||
    routeDraft?.instanceId ||
    routeDraft?.id ||
    routeDraft?.applicationId ||
    routeDraft?.referenceNo ||
    ''
  );
}

function getResumeStepFromRouteState(routeState) {
  const value =
    routeState?.activeStep ??
    routeState?.draftResume?.activeStep ??
    routeState?.restoredState?.activeStep ??
    routeState?.draft?.activeStep ??
    routeState?.draft?.currentStep ??
    routeState?.draft?.draftStep ??
    0;

  const step = Number(value);
  return Number.isInteger(step) && step >= 0 ? Math.min(step, steps.length - 1) : 0;
}

function removeBackendManagedFields(value) {
  if (Array.isArray(value)) {
    return value.map(removeBackendManagedFields);
  }

  if (value && typeof value === 'object') {
    const {
      createdOn,
      createdBy,
      lastUpdatedOn,
      updatedOn,
      updatedBy,
      modifiedOn,
      modifiedBy,
      lastModifiedDate,
      version,
      ...rest
    } = value;

    return Object.fromEntries(
      Object.entries(rest).map(([key, item]) => [key, removeBackendManagedFields(item)])
    );
  }

  return value;
}

function isDraftRouteState(routeState) {
  const mode = normalizeMode(routeState?.mode);

  return (
    mode === EDIT_DRAFT_MODE ||
    mode === RESUME_DRAFT_MODE ||
    Boolean(routeState?.draftResume) ||
    Boolean(routeState?.restoredState) ||
    Boolean(routeState?.draft)
  );
}

function isAmendRouteState(routeState) {
  return normalizeMode(routeState?.mode) === AMEND_MODE;
}

function buildAmendSeed(routeState) {
  const amendPurpose = routeState?.purpose || AMENDMENT_PURPOSE;
  const amendRefNo = routeState?.referenceNo || routeState?.originalCertificateNumber || '';

  return {
    applicationPurpose: amendPurpose,
    transactionDetails: {
      originalCertificateNumber: amendRefNo
    }
  };
}

function buildInitialFormData(routeState) {
  const routeDraft = normalizeDraftForStepper(routeState);
  const isAmendMode = isAmendRouteState(routeState);

  let initial = cloneValue(defaultFormData);

  if (routeDraft) {
    initial = deepMerge(initial, removeBackendManagedFields(routeDraft));
  }

  if (isAmendMode) {
    initial = deepMerge(initial, buildAmendSeed(routeState));
  }

  return initial;
}

function buildInitialStep(routeState) {
  if (isDraftRouteState(routeState)) {
    return getResumeStepFromRouteState(routeState);
  }

  if (isAmendRouteState(routeState)) {
    return 1;
  }

  return 0;
}

function buildFinalPayload({
  formPayload,
  formData,
  isAmendMode,
  amendPurpose,
  amendRefNo
}) {
  const base = removeBackendManagedFields(formPayload || formData || {});

  const payload = {
    ...base,
    status: 'SUBMITTED'
  };

  if (isAmendMode) {
    payload.applicationPurpose = amendPurpose || payload.applicationPurpose || AMENDMENT_PURPOSE;
    payload.transactionDetails = {
      ...(payload.transactionDetails || {}),
      originalCertificateNumber:
        amendRefNo ||
        payload.transactionDetails?.originalCertificateNumber ||
        ''
    };
  }

  return payload;
}

function buildDraftPayload({
  formData,
  activeStep,
  isAmendMode,
  amendPurpose,
  amendRefNo
}) {
  const payload = removeBackendManagedFields(formData || {});

  const next = {
    ...payload,
    status: 'DRAFTED',
    activeStep,
    currentStep: activeStep,
    draftStep: activeStep
  };

  if (isAmendMode) {
    next.applicationPurpose = amendPurpose || next.applicationPurpose || AMENDMENT_PURPOSE;
    next.transactionDetails = {
      ...(next.transactionDetails || {}),
      originalCertificateNumber:
        amendRefNo ||
        next.transactionDetails?.originalCertificateNumber ||
        ''
    };
  }

  return next;
}

export default function NewApplication() {
  const navigate = useNavigate();
  const location = useLocation();

  const routeState = location.state || {};
  const routeMode = normalizeMode(routeState.mode);
  const routeDraft = useMemo(() => normalizeDraftForStepper(routeState), [routeState]);

  const routeDraftId = useMemo(
    () => getRouteDraftId(routeState, routeDraft),
    [routeState, routeDraft]
  );

  const isAmendMode = routeMode === AMEND_MODE;
  const isEditingDraft = routeMode === EDIT_DRAFT_MODE || routeMode === RESUME_DRAFT_MODE || isDraftRouteState(routeState);

  const amendPurpose = routeState?.purpose || AMENDMENT_PURPOSE;
  const amendRefNo = routeState?.referenceNo || routeState?.originalCertificateNumber || '';

  const [consented, setConsented] = useState(() => isEditingDraft || isAmendMode);
  const [activeStep, setActiveStep] = useState(() => buildInitialStep(routeState));
  const [formData, setFormData] = useState(() => buildInitialFormData(routeState));

  const [bulkUploadMode, setBulkUploadMode] = useState(false);
  const [draftDialogOpen, setDraftDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [submittingFinal, setSubmittingFinal] = useState(false);

  useEffect(() => {
    if (!isEditingDraft && !isAmendMode) return;

    setFormData(buildInitialFormData(routeState));
    setActiveStep(buildInitialStep(routeState));
    setBulkUploadMode(false);
    setConsented(true);
  }, [location.key]); // intentionally reset only when navigation state changes

  const openSnackbar = useCallback((message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const closeSnackbar = useCallback(() => {
    setSnackbar((previous) => ({ ...previous, open: false }));
  }, []);

  const draft = useApplicationDraftManager({
    formData,
    setFormData,
    currentStep: activeStep,
    setCurrentStep: setActiveStep,

    /**
     * These two values are harmless if your hook ignores unknown properties,
     * but useful if the hook supports updating an existing draft.
     */
    initialDraftId: routeDraftId,
    initialDraft: routeDraft,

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

  const currentDraftId = draft.draftId || routeDraftId;

  const handleNext = useCallback(() => {
    setActiveStep((step) => Math.min(step + 1, steps.length - 1));
  }, []);

  const handleBack = useCallback(() => {
    if (isAmendMode && activeStep === 1 && !isEditingDraft) {
      navigate(-1);
      return;
    }

    setActiveStep((step) => Math.max(step - 1, 0));
  }, [activeStep, isAmendMode, isEditingDraft, navigate]);

  const handleBulkUploadSubmit = useCallback((bulkRecords) => {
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
  }, []);

  const handleDownload = useCallback(() => {
    const anchor = document.createElement('a');
    anchor.href = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(formData, null, 2))}`;
    anchor.download = 'application_submission.json';
    anchor.click();
  }, [formData]);

  const handleManualSaveDraft = useCallback(() => {
    const payload = buildDraftPayload({
      formData,
      activeStep,
      isAmendMode,
      amendPurpose,
      amendRefNo
    });

    return draft.saveDraft({
      reason: isEditingDraft ? 'edit-draft' : 'manual',
      draftId: currentDraftId,
      formData: payload,
      activeStep
    });
  }, [
    activeStep,
    amendPurpose,
    amendRefNo,
    currentDraftId,
    draft,
    formData,
    isAmendMode,
    isEditingDraft
  ]);

  const handleFinalSubmit = useCallback(async () => {
    setSubmittingFinal(true);

    const draftPayload =
      typeof draft.buildSubmitPayload === 'function'
        ? draft.buildSubmitPayload()
        : formData;

    const payload = buildFinalPayload({
      formPayload: draftPayload,
      formData,
      isAmendMode,
      amendPurpose,
      amendRefNo
    });

    try {
      await ApplicationsApis.createApplication(payload);

      /**
       * If submitted from a saved draft, remove it after successful final submission.
       */
      if (currentDraftId && typeof draft.deleteDraft === 'function') {
        await draft.deleteDraft(currentDraftId);
      }

      if (typeof draft.resetDraftSession === 'function') {
        draft.resetDraftSession();
      }

      setFormData(isAmendMode ? deepMerge(defaultFormData, buildAmendSeed(routeState)) : defaultFormData);
      setActiveStep(isAmendMode ? 1 : 0);
      setBulkUploadMode(false);

      openSnackbar('Application submitted successfully.', 'success');
      navigate('/applications/all-applications');
    } catch (err) {
      console.error('[NewApplication] handleFinalSubmit Error:', err);
      openSnackbar(
        err?.response?.data?.header?.message ||
          err?.response?.data?.message ||
          err?.message ||
          'Submission failed.',
        'error'
      );
    } finally {
      setSubmittingFinal(false);
    }
  }, [
    amendPurpose,
    amendRefNo,
    currentDraftId,
    draft,
    formData,
    isAmendMode,
    navigate,
    openSnackbar,
    routeState
  ]);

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
  const pageTitle = isAmendMode
    ? 'EACOP Transaction-Certificate Amendment'
    : isEditingDraft
      ? 'Edit Draft EACOP Transaction-Certificate Application'
      : 'EACOP Transaction-Certificate Application';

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
                {pageTitle}
              </Typography>

              {isAmendMode && amendRefNo && (
                <Alert severity="info" sx={{ mt: 2, mx: { xs: 0, md: 2 } }}>
                  You are creating an amendment for certificate/reference{' '}
                  <strong>{amendRefNo}</strong>. The original certificate number has been restored
                  into the transaction details.
                </Alert>
              )}

              {isEditingDraft && (
                <Alert severity="warning" sx={{ mt: 2, mx: { xs: 0, md: 2 } }}>
                  You are editing a saved draft. Continue from the restored step, then save again
                  or submit when ready.
                </Alert>
              )}

              <Box sx={{ my: 2 }}>
                <ApplicationDraftActions
                  draftId={currentDraftId}
                  saving={draft.saving}
                  dirty={draft.dirty}
                  canSave={draft.canSave}
                  lastSavedAt={draft.lastSavedAt}
                  lastError={draft.lastError}
                  onSaveDraft={handleManualSaveDraft}
                  onOpenDrafts={() => setDraftDialogOpen(true)}
                />
              </Box>

              <Stepper
                alternativeLabel
                activeStep={activeStep}
                connector={<StyledConnector />}
                sx={{ mb: 3 }}
              >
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

      {consented && (
        <DraftResumeDialog
          open={draftDialogOpen}
          onClose={() => setDraftDialogOpen(false)}
          onResume={(selectedDraft) => draft.loadDraft(selectedDraft)}
          onDeleted={(deletedPayload) => {
            const deletedDraftId =
              typeof deletedPayload === 'object'
                ? deletedPayload?.draftId
                : deletedPayload;

            if (deletedDraftId && deletedDraftId === currentDraftId) {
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