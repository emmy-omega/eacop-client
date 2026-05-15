// src/modules/applications/drafts/DraftableApplicationStepper.jsx
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Snackbar,
  Stack,
  Step,
  StepButton,
  StepLabel,
  Stepper,
  Typography
} from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';
import ApplicationDraftActions from './ApplicationDraftActions';
import DraftResumeDialog from './DraftResumeDialog';
import useApplicationDraftManager from './useApplicationDraftManager';
import { APPLICATION_STEPS } from './applicationDraftUtils';

const DEFAULT_FORM_DATA = {
  applicationPurpose: '',
  supplierDetails: {},
  clientDetails: {},
  contractDetails: {},
  transactionDetails: {
    transactionItems: []
  },
  attachments: []
};

export default function DraftableApplicationStepper({
  initialFormData = DEFAULT_FORM_DATA,
  initialStep = 0,
  initialDraftId = '',
  steps = APPLICATION_STEPS,
  renderStep,
  onBackToDashboard,
  onSubmitSuccess,
  title = 'EACOP Transaction Certificate Application',
  subtitle = 'Complete the application in guided steps. Save a draft at any point and continue later.'
}) {
  const [formData, setFormData] = useState(() => ({
    ...DEFAULT_FORM_DATA,
    ...(initialFormData || {}),
    transactionDetails: {
      ...DEFAULT_FORM_DATA.transactionDetails,
      ...(initialFormData?.transactionDetails || {})
    }
  }));
  const [activeStep, setActiveStep] = useState(Number(initialStep) || 0);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const submitAbortRef = useRef(null);

  const showSnack = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const closeSnack = useCallback((_, reason) => {
    if (reason === 'clickaway') return;
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  const draft = useApplicationDraftManager({
    formData,
    setFormData,
    currentStep: activeStep,
    setCurrentStep: setActiveStep,
    initialDraftId,
    enableAutosave: false,
    autosaveAfterFirstManualSave: true,
    autosaveIntervalMs: 90_000,
    onSaved: ({ draftId, reason }) => {
      if (reason !== 'autosave') {
        showSnack(draftId ? 'Draft saved successfully.' : 'Draft saved.', 'success');
      }
    },
    onLoaded: ({ currentStep }) => {
      setResumeOpen(false);
      showSnack(`Draft loaded. Continue from ${steps[currentStep]?.label || 'your saved step'}.`, 'success');
    },
    onDeleted: () => showSnack('Draft deleted.', 'info'),
    onError: (message) => showSnack(message, 'error')
  });

  const isLastStep = activeStep >= steps.length - 1;
  const canGoBack = activeStep > 0;

  const handleNext = useCallback(() => {
    setActiveStep((prev) => Math.min(prev + 1, steps.length - 1));
  }, [steps.length]);

  const handleBack = useCallback(() => {
    setActiveStep((prev) => Math.max(prev - 1, 0));
  }, []);

  const handleStepClick = useCallback((index) => {
    setActiveStep(index);
  }, []);

  const stepContent = useMemo(() => {
    if (typeof renderStep !== 'function') {
      return (
        <Alert severity="warning">
          Provide a renderStep function that returns your existing step component.
        </Alert>
      );
    }

    return renderStep({
      activeStep,
      formData,
      setFormData,
      onNext: handleNext,
      onBack: handleBack,
      navigateToBulkUpload: () => {},
      saveDraft: draft.saveDraft,
      draftId: draft.draftId
    });
  }, [activeStep, draft.draftId, draft.saveDraft, formData, handleBack, handleNext, renderStep]);

  const handleSubmit = useCallback(async () => {
    submitAbortRef.current?.abort();
    const controller = new AbortController();
    submitAbortRef.current = controller;

    setSubmitting(true);

    try {
      // The final submit uses the cleaned body, so draft-only/client-only fields never leak to POST /applications.
      const payload = draft.buildSubmitPayload();
      const response = await ApplicationsApis.createApplication(payload, controller.signal);

      if (draft.draftId) {
        // Best effort cleanup: final submission succeeded, so the draft should no longer appear as resumable.
        await draft.deleteDraft(draft.draftId);
      }

      draft.resetDraftSession();
      showSnack('Application submitted successfully.', 'success');
      onSubmitSuccess?.({ response, payload });
    } catch (error) {
      if (error?.name === 'AbortError' || error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') return;
      showSnack(error?.response?.data?.message || error?.message || 'Submission failed. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  }, [draft, onSubmitSuccess, showSnack]);

  return (
    <Box sx={{ maxWidth: 1440, mx: 'auto', p: { xs: 1.5, md: 3 } }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 2.5 },
          mb: 2,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper'
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ xs: 'stretch', md: 'center' }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="h5" sx={{ fontWeight: 900, color: 'primary.main' }}>
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          </Box>

          <ApplicationDraftActions
            draftId={draft.draftId}
            saving={draft.saving}
            dirty={draft.dirty}
            canSave={draft.canSave}
            lastSavedAt={draft.lastSavedAt}
            lastError={draft.lastError}
            onSaveDraft={() => draft.saveDraft({ reason: 'manual' })}
            onOpenDrafts={() => setResumeOpen(true)}
            compact
          />
        </Stack>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.5, md: 2 },
          mb: 2,
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper'
        }}
      >
        <Stepper activeStep={activeStep} alternativeLabel sx={{ display: { xs: 'none', md: 'flex' } }}>
          {steps.map((step, index) => (
            <Step key={step.key || step.label} completed={index < activeStep}>
              <StepButton color="inherit" onClick={() => handleStepClick(index)}>
                <StepLabel>{step.label}</StepLabel>
              </StepButton>
            </Step>
          ))}
        </Stepper>

        <Box sx={{ display: { xs: 'block', md: 'none' } }}>
          <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 800 }}>
            Step {activeStep + 1} of {steps.length}
          </Typography>
          <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>
            {steps[activeStep]?.label}
          </Typography>
        </Box>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }}
      >
        {stepContent}

        <Divider />

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', sm: 'center' }}
          sx={{ p: 2 }}
        >
          <Stack direction="row" spacing={1}>
            <Button
              type="button"
              variant="outlined"
              startIcon={<ArrowBackRoundedIcon />}
              disabled={!canGoBack || submitting}
              onClick={handleBack}
            >
              Back
            </Button>

            {onBackToDashboard && (
              <Button type="button" color="inherit" onClick={onBackToDashboard} disabled={submitting}>
                Exit
              </Button>
            )}
          </Stack>

          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button
              type="button"
              variant="outlined"
              disabled={draft.saving || !draft.canSave || submitting}
              onClick={() => draft.saveDraft({ reason: 'manual' })}
            >
              Save Draft
            </Button>

            {isLastStep ? (
              <Button
                type="button"
                variant="contained"
                color="success"
                startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <SendRoundedIcon />}
                disabled={submitting}
                onClick={handleSubmit}
                sx={{ fontWeight: 900 }}
              >
                Submit Application
              </Button>
            ) : (
              <Button
                type="button"
                variant="contained"
                endIcon={<ArrowForwardRoundedIcon />}
                onClick={handleNext}
                disabled={submitting}
                sx={{ fontWeight: 900 }}
              >
                Next
              </Button>
            )}
          </Stack>
        </Stack>
      </Paper>

      <DraftResumeDialog
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        onResume={(draftItem) => draft.loadDraft(draftItem)}
        onDeleted={() => showSnack('Draft deleted.', 'info')}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={closeSnack}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={closeSnack} severity={snackbar.severity} variant="filled" sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
