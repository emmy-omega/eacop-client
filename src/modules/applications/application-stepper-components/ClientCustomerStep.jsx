// src/modules/applications/pages/application-stepper-components/ClientCustomerStep.jsx

import React, {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState
} from 'react';

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery
} from '@mui/material';

import { alpha, useTheme } from '@mui/material/styles';
import Slide from '@mui/material/Slide';

import GroupIcon from '@mui/icons-material/Group';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import VerifiedIcon from '@mui/icons-material/Verified';
import PendingOutlinedIcon from '@mui/icons-material/PendingOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import EditNoteIcon from '@mui/icons-material/EditNote';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import ManageSearchOutlinedIcon from '@mui/icons-material/ManageSearchOutlined';
import RuleOutlinedIcon from '@mui/icons-material/RuleOutlined';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';

import TinValidateApi from '../apis/TinValidationApi';

const COLORS = {
  navy: '#061B3A',
  blue: '#0F559F',
  blueDark: '#083D7A',
  gold: '#FFD400',
  ink: '#142238',
  muted: '#5D6B7C',
  line: '#D8E2F0',
  surface: '#FFFFFF',
  softBlue: '#F4F8FD',
  softGold: '#FFF9DA',
  success: '#118A4B',
  warning: '#B7791F',
  danger: '#B42318'
};

const L1_PRESET = {
  clientApplicantLevel: 'EACOP',
  clientTIN: '1019027017',
  clientLegalName: 'East African Crude Oil Pipeline (EACOP) Ltd',
  clientEmailAddress: 'finance.tax.ura@eacop.com',
  phoneNumber: '0776888677',
  brn: '80020002741989'
};

const EMPTY_L2_CLIENT = {
  clientApplicantLevel: 'L1',
  clientTIN: '',
  clientLegalName: '',
  clientEmailAddress: '',
  phoneNumber: '',
  brn: ''
};
const resolveClientApplicantLevel = (applicantLevel) => {
  if (applicantLevel === 'L1') return 'EACOP';
  if (applicantLevel === 'EACOP') return 'EACOP';
  if (applicantLevel === 'L2') return 'L1';
  return '';
};

const buildEmptyClientByApplicantLevel = (applicantLevel) => ({
  clientApplicantLevel: resolveClientApplicantLevel(applicantLevel),
  clientTIN: '',
  clientLegalName: '',
  clientEmailAddress: '',
  phoneNumber: '',
  brn: ''
});
const PURPOSES_REQUIRE_REFERENCE = new Set([
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL',
  'LOCAL_SUPPLY_PAYMENT_AMENDMENT'
]);

const TIN_REGEX = /^\d{10}$/;

const VALID_TIN_REGISTRATION_STATUSES = new Set([
  'ACTIVE',
  'REGISTERED'
]);

const FIELD_ORDER = [
  'clientApplicantLevel',
  'clientTIN',
  'clientLegalName',
  'clientEmailAddress',
  'phoneNumber',
  'brn'
];

const FIELD_META = {
  clientApplicantLevel: {
    label: 'Applicant Level',
    group: 'Classification',
    icon: <AssignmentIndIcon />
  },
  clientTIN: {
    label: 'Client TIN',
    group: 'Tax Identity',
    icon: <BadgeOutlinedIcon />,
    copyable: true
  },
  clientLegalName: {
    label: 'Client Legal Name',
    group: 'Legal Identity',
    icon: <BusinessOutlinedIcon />
  },
  clientEmailAddress: {
    label: 'Client Email',
    group: 'Email',
    icon: <EmailOutlinedIcon />,
    copyable: true
  },
  phoneNumber: {
    label: 'Phone Number',
    group: 'Contact',
    icon: <PhoneAndroidIcon />,
    copyable: true
  },
  brn: {
    label: 'BRN',
    group: 'Business Registration Number',
    icon: <AssignmentIndIcon />,
    copyable: true
  }
};

const GUIDANCE_SECTIONS = [
  {
    title: 'L1 Applicants',
    icon: <LockOutlinedIcon color="info" />,
    items: [
      'Client details are auto-filled as EACOP.',
      'The details are treated as verified and locked for this step.',
      'Proceed to the next step after confirming the displayed client details.'
    ]
  },
  {
    title: 'L2 Applicants',
    icon: <ManageSearchOutlinedIcon color="primary" />,
    items: [
      'Enter the client’s 10-digit TIN.',
      'Click Validate or wait for auto-validation after the 10th digit.',
      'Client details are populated from URA records after successful validation.'
    ]
  },
  {
    title: 'Amendment Applications',
    icon: <EditNoteIcon color="warning" />,
    items: [
      'Client details are loaded from the validated reference.',
      'They are locked by default to protect the original reference context.',
      'Use Edit only when the business process allows correction of client details.'
    ]
  }
];

const SlideUpTransition = React.forwardRef(function SlideUpTransition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

function normalizeClientDetails(details = {}) {
  return FIELD_ORDER.reduce((acc, field) => {
    acc[field] = details?.[field] ?? '';
    return acc;
  }, {});
}

function extractDigits(value, maxLength) {
  return String(value || '')
    .replace(/\D/g, '')
    .slice(0, maxLength);
}

function isTinValid(value) {
  return TIN_REGEX.test(String(value || '').trim());
}

function isCancelLike(error) {
  return (
    error?.name === 'AbortError' ||
    error?.name === 'CanceledError' ||
    error?.code === 'ERR_CANCELED' ||
    /aborted|cancelled|canceled/i.test(error?.message || '')
  );
}
function normalizeUgPhone(value) {
  const digits = String(value ?? '').replace(/\D/g, '');

  if (!digits) return '';

  // Already in local Uganda format: 07XXXXXXXX or 03XXXXXXXX
  if (/^(07|03)\d{8}$/.test(digits)) {
    return digits;
  }

  // API format: 2567XXXXXXXX or 2563XXXXXXXX
  if (/^256(7|3)\d{8}$/.test(digits)) {
    return `0${digits.slice(3)}`;
  }

  // API may return 00256...
  if (/^00256(7|3)\d{8}$/.test(digits)) {
    return `0${digits.slice(5)}`;
  }

  return digits.slice(0, 10);
}

function extractTinValidationError(
  error,
  fallback = 'TIN lookup failed. Please try again.'
) {
  const status = error?.response?.status;

  if (status === 401) {
    return 'Your session has expired. Sign in again and retry.';
  }

  if (status === 403) {
    return 'You are not authorized to validate this TIN.';
  }

  if (status === 404) {
    return 'No registered taxpayer was found for this TIN.';
  }

  if (status >= 500) {
    return 'The TIN validation service is temporarily unavailable.';
  }

  return (
    error?.response?.data?.data?.errorDescription ||
    error?.response?.data?.errorDescription ||
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}
async function copyText(value) {
  if (!value) return false;

  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(String(value));
      return true;
    }
  } catch {
    // Fallback below.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = String(value);
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();

    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);

    return copied;
  } catch {
    return false;
  }
}

function ClientCustomerStep({ formData = {}, setFormData, onNext, onBack }) {
  const theme = useTheme();
  const fullScreenDialog = useMediaQuery(theme.breakpoints.down('sm'));

  const infoTitleId = useId();

const mountedRef = useRef(true);
const validationSeqRef = useRef(0);
const initializedModeRef = useRef('');
const referenceSnapshotRef = useRef(null);

// Prevent continuous auto-validation of the same failed TIN.
const lastTinAttemptRef = useRef('');

  const supplierLevel = formData?.supplierDetails?.applicantLevel || '';
  const client = formData?.clientDetails || {};

  const isAmendment = PURPOSES_REQUIRE_REFERENCE.has(formData?.applicationPurpose);
  const hasValidatedRef = Boolean(formData?.transactionDetails?.originalCertificateNumber);
  const amendmentActive = isAmendment && hasValidatedRef;

const [tinValidated, setTinValidated] = useState(false);
const [loading, setLoading] = useState(false);

const [tinFeedback, setTinFeedback] = useState({
  message: '',
  severity: 'info'
});
  const [openInfo, setOpenInfo] = useState(false);
  const [lockedFromRef, setLockedFromRef] = useState(amendmentActive);
  const [alert, setAlert] = useState({
    open: false,
    msg: '',
    sev: 'info'
  });

const isL1 = supplierLevel === 'L1';
const isL2 = supplierLevel === 'L2';

const resolvedClientApplicantLevel = useMemo(
  () => resolveClientApplicantLevel(supplierLevel),
  [supplierLevel]
);

  const modeKey = amendmentActive ? 'AMENDMENT_REFERENCE' : supplierLevel || 'UNKNOWN';

  const setClient = useCallback(
    (patch) => {
      setFormData((previous) => ({
        ...(previous || {}),
        clientDetails: {
          ...(previous?.clientDetails || {}),
          ...patch
        }
      }));
    },
    [setFormData]
  );

  const replaceClient = useCallback(
    (nextClient) => {
      setFormData((previous) => ({
        ...(previous || {}),
        clientDetails: {
          ...(nextClient || {})
        }
      }));
    },
    [setFormData]
  );

  const openAlert = useCallback((msg, sev = 'info') => {
    setAlert({
      open: true,
      msg,
      sev
    });
  }, []);

  const closeAlert = useCallback((_event, reason) => {
    if (reason === 'clickaway') return;

    setAlert((current) => ({
      ...current,
      open: false
    }));
  }, []);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      validationSeqRef.current += 1;
    };
  }, []);

  useEffect(() => {
    if (initializedModeRef.current === modeKey) return;

    initializedModeRef.current = modeKey;

    if (amendmentActive) {
      referenceSnapshotRef.current = normalizeClientDetails(client);
      setTinValidated(true);
      setLockedFromRef(true);
      return;
    }

    referenceSnapshotRef.current = null;
    setLockedFromRef(false);
if (isL1) {
  replaceClient({
    ...L1_PRESET,
    clientApplicantLevel: resolvedClientApplicantLevel
  });
  setTinValidated(true);
  return;
}

if (isL2) {
  replaceClient(buildEmptyClientByApplicantLevel(supplierLevel));
  setTinValidated(false);
  return;
}

    setTinValidated(false);
  }, [
  modeKey,
  amendmentActive,
  isL1,
  isL2,
  supplierLevel,
  resolvedClientApplicantLevel,
  replaceClient
]); // intentionally avoids client dependency to prevent resetting user edits

  const currentTin = client?.clientTIN?.trim() || '';

  const handleDigitsKeyDown = useCallback((event) => {
    const allowedKeys = [
      'Backspace',
      'Delete',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Home',
      'End',
      'Tab'
    ];

    const allowedShortcut =
      event.ctrlKey &&
      ['a', 'A', 'c', 'C', 'v', 'V', 'x', 'X'].includes(event.key);

    if (!allowedKeys.includes(event.key) && !allowedShortcut && !/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }, []);

 const handleValidateTin = useCallback(async () => {
  if (lockedFromRef) return false;

  const tin = String(currentTin || '').trim();

  if (!TIN_REGEX.test(tin)) {
    const message = 'Enter a valid 10-digit TIN.';

    setTinValidated(false);
    setTinFeedback({
      message,
      severity: 'error'
    });
    openAlert(message, 'error');

    return false;
  }

  const requestSeq = validationSeqRef.current + 1;
  validationSeqRef.current = requestSeq;
  lastTinAttemptRef.current = tin;

  setLoading(true);
  setTinValidated(false);
  setTinFeedback({
    message: 'Validating TIN against URA records…',
    severity: 'info'
  });

  try {
    const response = await TinValidateApi.getTinDetails(tin);

    if (
      !mountedRef.current ||
      validationSeqRef.current !== requestSeq
    ) {
      return false;
    }

    const returnedTin = String(response?.tin || '').trim();
    const taxpayerName = String(
      response?.taxpayerName || ''
    ).trim();

    const registrationStatus = String(
      response?.registrationStatus || ''
    )
      .trim()
      .toUpperCase();

    /*
     * TinValidationApi should already enforce these rules,
     * but this protects the page from malformed responses.
     */
    if (returnedTin && returnedTin !== tin) {
      throw new Error(
        'The returned taxpayer record does not match the entered TIN.'
      );
    }

    if (!taxpayerName) {
      throw new Error(
        'TIN validation succeeded, but no registered taxpayer name was returned.'
      );
    }

    if (
      registrationStatus &&
      !VALID_TIN_REGISTRATION_STATUSES.has(registrationStatus)
    ) {
      throw new Error(
        `TIN status is ${registrationStatus.toLowerCase()}. Please contact URA.`
      );
    }

    const phoneNumber = normalizeUgPhone(
      response?.mobileNumber ||
        response?.contactNumber ||
        response?.telephoneNumber
    );

    setClient({
      clientApplicantLevel: resolvedClientApplicantLevel,
      clientTIN: returnedTin || tin,
      clientLegalName: taxpayerName,
      clientEmailAddress:
        response?.taxpayerEmail ||
        response?.emailAddress ||
        response?.email ||
        '',
      phoneNumber,
      brn: String(response?.brn || '').trim()
    });

    const successMessage = `TIN registered — ${taxpayerName}.`;

    setTinValidated(true);
    setTinFeedback({
      message: successMessage,
      severity: 'success'
    });
    openAlert(successMessage, 'success');

    return true;
  } catch (error) {
    if (
      !mountedRef.current ||
      validationSeqRef.current !== requestSeq ||
      isCancelLike(error)
    ) {
      return false;
    }

    const message = extractTinValidationError(error);

    console.error('[ClientCustomerStep] TIN lookup failed:', {
      tin,
      message,
      status: error?.response?.status,
      response: error?.response?.data
    });

    setTinValidated(false);
    setTinFeedback({
      message,
      severity: 'error'
    });
    openAlert(message, 'error');

    return false;
  } finally {
    if (
      mountedRef.current &&
      validationSeqRef.current === requestSeq
    ) {
      setLoading(false);
    }
  }
}, [
  currentTin,
  lockedFromRef,
  openAlert,
  resolvedClientApplicantLevel,
  setClient
]);
 useEffect(() => {
  if (amendmentActive) return;
  if (!isL2) return;
  if (tinValidated) return;
  if (loading) return;
  if (!isTinValid(currentTin)) return;

  // Do not continuously retry the same failed TIN.
  if (lastTinAttemptRef.current === currentTin) return;

  const timer = window.setTimeout(() => {
    handleValidateTin();
  }, 450);

  return () => window.clearTimeout(timer);
}, [
  amendmentActive,
  currentTin,
  handleValidateTin,
  isL2,
  loading,
  tinValidated
]);
 const canProceed = amendmentActive
  ? lockedFromRef || tinValidated
  : isL1
    ? true
    : tinValidated;
  const statusChip = useMemo(() => {
    if (amendmentActive && lockedFromRef) {
      return (
        <Chip
          icon={<LockOutlinedIcon />}
          label="From Reference"
          color="info"
          size="small"
          variant="outlined"
          sx={statusChipSx}
        />
      );
    }

    if (isL1) {
      return (
        <Chip
          icon={<LockOutlinedIcon />}
          label="Auto-filled L1"
          color="info"
          size="small"
          variant="outlined"
          sx={statusChipSx}
        />
      );
    }

    if (tinValidated) {
      return (
        <Chip
          icon={<VerifiedIcon />}
          label="Validated"
          color="success"
          size="small"
          variant="outlined"
          sx={statusChipSx}
        />
      );
    }

    return (
      <Chip
        icon={<PendingOutlinedIcon />}
        label="Not validated"
        color="warning"
        size="small"
        variant="outlined"
        sx={statusChipSx}
      />
    );
  }, [amendmentActive, lockedFromRef, isL1, tinValidated]);

  const classificationSummary = useMemo(() => {
    if (amendmentActive) {
      return {
        mode: 'Amendment',
        source: lockedFromRef ? 'Reference record' : 'Editable reference details',
        task: lockedFromRef ? 'Review locked client details' : 'Edit and validate where required'
      };
    }

    if (isL1) {
      return {
        mode: 'L1 Applicant',
        source: 'EACOP preset',
        task: 'Review auto-filled client details'
      };
    }

    if (isL2) {
      return {
        mode: 'L2 Applicant',
        source: 'URA TIN lookup',
        task: 'Enter and validate client TIN'
      };
    }

    return {
      mode: 'Applicant level missing',
      source: 'Previous step',
      task: 'Return and select applicant level'
    };
  }, [amendmentActive, lockedFromRef, isL1, isL2]);

 const handleTinChange = useCallback(
  (event) => {
    const value = extractDigits(event.target.value, 10);

    validationSeqRef.current += 1;
    lastTinAttemptRef.current = '';

    setClient({
      clientApplicantLevel: resolvedClientApplicantLevel,
      clientTIN: value,
      clientLegalName: '',
      clientEmailAddress: '',
      phoneNumber: '',
      brn: ''
    });

    setTinValidated(false);
    setTinFeedback({
      message: '',
      severity: 'info'
    });
  },
  [resolvedClientApplicantLevel, setClient]
);

const handleClearTin = useCallback(() => {
  validationSeqRef.current += 1;
  lastTinAttemptRef.current = '';

  setClient({
    clientApplicantLevel: resolvedClientApplicantLevel,
    clientTIN: '',
    clientLegalName: '',
    clientEmailAddress: '',
    phoneNumber: '',
    brn: ''
  });

  setTinValidated(false);
  setLoading(false);
  setTinFeedback({
    message: '',
    severity: 'info'
  });
}, [resolvedClientApplicantLevel, setClient]);

  const handleToggleReferenceLock = useCallback(() => {
    if (lockedFromRef) {
      setLockedFromRef(false);
      return;
    }

    if (referenceSnapshotRef.current) {
      replaceClient(referenceSnapshotRef.current);
    }

    setTinValidated(true);
    setLockedFromRef(true);
  }, [lockedFromRef, replaceClient]);

  const handleCopy = useCallback(
    async (value, label = 'Value') => {
      const copied = await copyText(value);
      openAlert(copied ? `${label} copied.` : `Could not copy ${label.toLowerCase()}.`, copied ? 'info' : 'error');
    },
    [openAlert]
  );

  const handleBack = useCallback(() => {
    onBack?.();
  }, [onBack]);

  const handleNext = useCallback(() => {
    if (!canProceed) {
      openAlert('Validate TIN and resolve pending client details before continuing.', 'warning');
      return;
    }

    onNext?.();
  }, [canProceed, onNext, openAlert]);

  const showReadOnlyPreview = (amendmentActive && lockedFromRef) || (!amendmentActive && isL1);
  const showTinLookup = (!amendmentActive && isL2) || (amendmentActive && !lockedFromRef);

  return (
    <Box
      sx={{
        p: {
          xs: 2,
          sm: 3
        }
      }}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1.5}
        alignItems={{ xs: 'stretch', md: 'center' }}
        sx={{ mb: 2 }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              flex: '0 0 auto',
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2.5,
              color: COLORS.blue,
              backgroundColor: alpha(COLORS.blue, 0.08),
              border: `1px solid ${alpha(COLORS.blue, 0.18)}`
            }}
          >
            <GroupIcon />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h6"
              sx={{
                color: COLORS.navy,
                fontWeight: 900,
                letterSpacing: -0.15,
                lineHeight: 1.2
              }}
            >
              Step 3 · Client / Applicant Details
            </Typography>

          
          </Box>
        </Stack>

        <Box sx={{ flex: 1 }} />

        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center">
          {statusChip}

          <Tooltip title="Page instructions">
            <Button
              variant="outlined"
              size="small"
              startIcon={<InfoOutlinedIcon />}
              onClick={() => setOpenInfo(true)}
              sx={utilityButtonSx}
            >
              Info
            </Button>
          </Tooltip>

          {amendmentActive && (
            <Tooltip
              title={
                lockedFromRef
                  ? 'Allow editing of client fields'
                  : 'Restore the reference values and lock this section'
              }
            >
              <Button
                size="small"
                variant="outlined"
                color={lockedFromRef ? 'warning' : 'info'}
                startIcon={lockedFromRef ? <EditNoteIcon /> : <RestartAltRoundedIcon />}
                onClick={handleToggleReferenceLock}
                sx={utilityButtonSx}
              >
                {lockedFromRef ? 'Edit' : 'Re-lock'}
              </Button>
            </Tooltip>
          )}
        </Stack>
      </Stack>

      <Box
        sx={{
          width: 80,
          height: 4,
          borderRadius: 999,
          mb: 2,
          backgroundColor: COLORS.gold
        }}
      />

      {/* <ClassificationBanner summary={classificationSummary} /> */}

      {!supplierLevel && (
        <Alert
          severity="warning"
          sx={{
            mb: 2,
            borderRadius: 2,
            border: `1px solid ${alpha(COLORS.warning, 0.25)}`
          }}
        >
          Applicant level is missing. Go back and select the applicant level before completing
          client details.
        </Alert>
      )}

      {showReadOnlyPreview && (
        <PreviewBlock
          heading={amendmentActive ? 'Client Details from Validated Reference' : 'Client Details Auto-filled for L1'}
          caption={
            amendmentActive
              ? 'These details were loaded from the original reference. They are locked to preserve audit context.'
              : 'L1 applications use EACOP as the fixed client/applicant context.'
          }
          details={client}
          source={amendmentActive ? 'Reference' : 'Preset'}
          locked
          onCopy={handleCopy}
        />
      )}

      {showTinLookup && (
      <TinLookupPanel
  client={client}
  currentTin={currentTin}
  tinValidated={tinValidated}
  loading={loading}
  validationMessage={tinFeedback.message}
  validationSeverity={tinFeedback.severity}
  onTinChange={handleTinChange}
  onDigitsKeyDown={handleDigitsKeyDown}
  onValidate={handleValidateTin}
  onClear={handleClearTin}
  onCopy={handleCopy}
/>
      )}

      <Box
        sx={{
          mt: 3,
          pt: 2,
          borderTop: `1px solid ${COLORS.line}`,
          display: 'flex',
          justifyContent: 'space-between',
          gap: 1.5,
          flexWrap: 'wrap'
        }}
      >
        <Button
          variant="outlined"
          onClick={handleBack}
          startIcon={<ArrowBackRoundedIcon />}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 800
          }}
        >
          Back
        </Button>

        <Tooltip title={!canProceed ? 'Validate TIN and/or fix pending client details' : ''}>
          <span>
            <Button
              variant="contained"
              disabled={!canProceed}
              onClick={handleNext}
              startIcon={canProceed ? <CheckCircleRoundedIcon /> : <ErrorOutlineRoundedIcon />}
              endIcon={<ArrowForwardRoundedIcon />}
              sx={{
                minWidth: 118,
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 900,
                backgroundColor: COLORS.blue,
                boxShadow: `0 10px 22px ${alpha(COLORS.blue, 0.18)}`,
                '&:hover': {
                  backgroundColor: COLORS.navy,
                  boxShadow: `0 12px 26px ${alpha(COLORS.navy, 0.22)}`
                },
                '&.Mui-disabled': {
                  backgroundColor: alpha(COLORS.blue, 0.28),
                  color: alpha('#FFFFFF', 0.82)
                }
              }}
            >
              Next
            </Button>
          </span>
        </Tooltip>
      </Box>

      <Divider sx={{ my: 2.5, borderColor: COLORS.line }} />

      <InfoDialog
        open={openInfo}
        onClose={() => setOpenInfo(false)}
        titleId={infoTitleId}
        fullScreen={fullScreenDialog}
      />

      <Snackbar
        open={alert.open}
        autoHideDuration={3500}
        onClose={closeAlert}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}
      >
        <Alert
          severity={alert.sev}
          onClose={closeAlert}
          variant="filled"
          sx={{
            width: '100%',
            borderRadius: 2,
            fontWeight: 700
          }}
        >
          {alert.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}

function ClassificationBanner({ summary }) {
  const items = [
    {
      label: 'Mode',
      value: summary.mode,
      icon: <AssignmentIndIcon />
    },
    {
      label: 'Source',
      value: summary.source,
      icon: <RuleOutlinedIcon />
    },
    {
      label: 'Current Task',
      value: summary.task,
      icon: <ManageSearchOutlinedIcon />
    }
  ];

  return (
    <Box
      sx={{
        mb: 2,
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          md: 'repeat(3, 1fr)'
        },
        gap: 1.25
      }}
    >
      {items.map((item) => (
        <Box
          key={item.label}
          sx={{
            p: 1.5,
            borderRadius: 2.5,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.line}`,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1.25
          }}
        >
          <Box
            sx={{
              width: 34,
              height: 34,
              display: 'grid',
              placeItems: 'center',
              flex: '0 0 auto',
              borderRadius: 2,
              color: COLORS.blue,
              backgroundColor: alpha(COLORS.blue, 0.08)
            }}
          >
            {item.icon}
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                color: COLORS.muted,
                fontSize: 11.5,
                fontWeight: 900,
                textTransform: 'uppercase',
                letterSpacing: 0.45
              }}
            >
              {item.label}
            </Typography>
            <Typography
              sx={{
                mt: 0.25,
                color: COLORS.ink,
                fontSize: 13.5,
                fontWeight: 800,
                lineHeight: 1.4
              }}
            >
              {item.value || '—'}
            </Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function TinLookupPanel({
  client,
  currentTin,
  tinValidated,
  loading,
  validationMessage,
  validationSeverity,
  onTinChange,
  onDigitsKeyDown,
  onValidate,
  onClear,
  onCopy
}) {
  const canValidate = isTinValid(currentTin) && !loading;

  return (
    <Box
      sx={{
        p: {
          xs: 1.5,
          sm: 2
        },
        borderRadius: 3,
        border: `1px solid ${COLORS.line}`,
        backgroundColor: COLORS.surface
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        sx={{ mb: 2 }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography
            sx={{
              color: COLORS.navy,
              fontWeight: 900,
              fontSize: 15.5
            }}
          >
            Validate Client TIN
          </Typography>

          <Typography
            sx={{
              mt: 0.35,
              color: COLORS.muted,
              fontSize: 13.2,
              lineHeight: 1.55
            }}
          >
            Enter a valid 10-digit TIN for the Client. 
            
          </Typography>
        </Box>

        <Chip
          size="small"
          color={tinValidated ? 'success' : 'warning'}
          variant="outlined"
          icon={tinValidated ? <VerifiedIcon /> : <PendingOutlinedIcon />}
          label={tinValidated ? 'TIN Validated' : 'Validation Required'}
          sx={{
            borderRadius: 2,
            fontWeight: 850
          }}
        />
      </Stack>

      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="flex-start">
            <TextField
  size="small"
  label="Applicant Level"
  value={client?.clientApplicantLevel || '—'}
  InputProps={{
    readOnly: true,
    startAdornment: (
      <Box sx={{ mr: 1, color: COLORS.blue, display: 'flex' }}>
        <AssignmentIndIcon fontSize="small" />
      </Box>
    )
  }}
  sx={{
    ...fieldSx,
    minWidth: {
      xs: '100%',
      sm: 150
    }
  }}
/>
          <TextField
  size="small"
  label="Client TIN"
  fullWidth
  required
  value={currentTin}
  onChange={onTinChange}
  onKeyDown={onDigitsKeyDown}
  error={
    Boolean(currentTin) &&
    (!isTinValid(currentTin) ||
      (validationSeverity === 'error' && Boolean(validationMessage)))
  }
  helperText={
    tinValidated
      ? `Registered taxpayer: ${client?.clientLegalName || 'Verified'}`
      : currentTin && !isTinValid(currentTin)
        ? 'TIN must be exactly 10 digits.'
        : '10-digit taxpayer identification number.'
  }
  inputProps={{
    inputMode: 'numeric',
    maxLength: 10,
    pattern: '[0-9]{10}',
    'aria-label': 'Client TIN'
  }}
  InputProps={{
    startAdornment: (
      <Box
        sx={{
          mr: 1,
          color: tinValidated ? COLORS.success : COLORS.blue,
          display: 'flex'
        }}
      >
        {tinValidated ? (
          <CheckCircleRoundedIcon fontSize="small" />
        ) : (
          <BadgeOutlinedIcon fontSize="small" />
        )}
      </Box>
    )
  }}
  sx={{
    ...fieldSx,

    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
      backgroundColor: '#FFFFFF',

      '& fieldset': {
        borderColor: tinValidated
          ? COLORS.success
          : undefined
      },

      '&:hover fieldset': {
        borderColor: tinValidated
          ? COLORS.success
          : undefined
      },

      '&.Mui-focused fieldset': {
        borderColor: tinValidated
          ? COLORS.success
          : COLORS.blue
      }
    },

    '& .MuiInputLabel-root': {
      color: tinValidated
        ? COLORS.success
        : undefined
    },

    '& .MuiFormHelperText-root': {
      color: tinValidated
        ? COLORS.success
        : undefined,
      fontWeight: tinValidated
        ? 750
        : undefined
    }
  }}
/>

            <Tooltip title="Validate TIN against URA records">
              <span>
                <Button
                  variant="outlined"
                  onClick={onValidate}
                  disabled={!canValidate}
                  sx={{
                    minWidth: 126,
                    minHeight: 40,
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 850
                  }}
                >
                {loading ? (
  <CircularProgress size={20} />
) : tinValidated ? (
  <>
    <CheckCircleRoundedIcon sx={{ mr: 0.75, fontSize: 18 }} />
    Revalidate
  </>
) : (
  'Validate'
)}
                </Button>
              </span>
            </Tooltip>

            {Boolean(currentTin) && (
              <Tooltip title="Clear TIN and validated details">
                <IconButton
                  onClick={onClear}
                  disabled={loading}
                  sx={{
                    border: `1px solid ${COLORS.line}`,
                    borderRadius: 2
                  }}
                >
                  <RestartAltIcon />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </Grid>

        <Grid item xs={12} md={5}>
          <Alert
            severity="info"
            icon={<InfoOutlinedIcon />}
            sx={{
              borderRadius: 2,
              backgroundColor: alpha(COLORS.blue, 0.06),
              border: `1px solid ${alpha(COLORS.blue, 0.16)}`,
              '& .MuiAlert-message': {
                fontSize: 13,
                lineHeight: 1.55,
                fontWeight: 600
              }
            }}
          >
            Enter a valid client TIN, then validate to reveal legal name, email,
            phone number, and BRN.
          </Alert>
        </Grid>
{validationMessage && (
  <Grid item xs={12}>
    <Alert
      severity={validationSeverity || 'info'}
      icon={
        validationSeverity === 'success' ? (
          <CheckCircleRoundedIcon />
        ) : validationSeverity === 'error' ? (
          <ErrorOutlineRoundedIcon />
        ) : (
          <InfoOutlinedIcon />
        )
      }
      sx={{
        borderRadius: 2,
        fontWeight: 750,
        border: `1px solid ${
          validationSeverity === 'success'
            ? alpha(COLORS.success, 0.25)
            : validationSeverity === 'error'
              ? alpha(COLORS.danger, 0.25)
              : alpha(COLORS.blue, 0.18)
        }`,
        backgroundColor:
          validationSeverity === 'success'
            ? alpha(COLORS.success, 0.06)
            : validationSeverity === 'error'
              ? alpha(COLORS.danger, 0.06)
              : alpha(COLORS.blue, 0.05)
      }}
    >
      {validationMessage}
    </Alert>
  </Grid>
)}
     {tinValidated && (
  <Grid item xs={12}>
    <PreviewBlock
      heading="Validated Client Details"
      caption="These details were returned from URA records after TIN validation."
      details={{
        clientApplicantLevel: client.clientApplicantLevel,
        clientTIN: client.clientTIN,
        clientLegalName: client.clientLegalName,
        clientEmailAddress: client.clientEmailAddress,
        phoneNumber: client.phoneNumber || '—',
        brn: client.brn || '—'
      }}
      source="TIN Lookup"
      locked={false}
      onCopy={onCopy}
    />
  </Grid>
)}
      </Grid>
    </Box>
  );
}

function PreviewBlock({ heading, caption, details, source, locked = false, onCopy }) {
  const rows = useMemo(() => {
    const normalized = normalizeClientDetails(details || {});

    return FIELD_ORDER.filter((field) => normalized[field] !== undefined).map((field) => ({
      key: field,
      value: normalized[field] || '—',
      ...FIELD_META[field]
    }));
  }, [details]);

  return (
    <Box
      sx={{
        borderRadius: 3,
        p: {
          xs: 1.5,
          sm: 2
        },
        mb: 2,
        border: `1px solid ${COLORS.line}`,
        backgroundColor: COLORS.surface
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        sx={{ mb: 1.5 }}
      >
        <Box>
          <Typography
            variant="subtitle2"
            sx={{
              color: COLORS.navy,
              fontWeight: 900,
              fontSize: 15,
              letterSpacing: 0.1
            }}
          >
            {heading}
          </Typography>

          {caption && (
            <Typography
              sx={{
                mt: 0.35,
                color: COLORS.muted,
                fontSize: 13.2,
                lineHeight: 1.55
              }}
            >
              {caption}
            </Typography>
          )}
        </Box>

        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
          {source && (
            <Chip
              size="small"
              label={source}
              variant="outlined"
              sx={{
                borderRadius: 2,
                fontWeight: 800
              }}
            />
          )}

          {locked && (
            <Chip
              size="small"
              icon={<LockOutlinedIcon />}
              label="Locked"
              color="info"
              variant="outlined"
              sx={{
                borderRadius: 2,
                fontWeight: 800
              }}
            />
          )}
        </Stack>
      </Stack>

      <Grid container spacing={1.25}>
        {rows.map((row) => (
          <Grid key={row.key} item xs={12} sm={6} md={4}>
            <Box
              sx={{
                height: '100%',
                p: 1.25,
                borderRadius: 2,
                border: `1px solid ${COLORS.line}`,
                backgroundColor: alpha(COLORS.blue, 0.025)
              }}
            >
              <Stack direction="row" alignItems="flex-start" spacing={1}>
                <Box
                  sx={{
                    width: 30,
                    height: 30,
                    flex: '0 0 auto',
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: 1.5,
                    color: COLORS.blue,
                    backgroundColor: alpha(COLORS.blue, 0.08)
                  }}
                >
                  {row.icon}
                </Box>

                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                    <Typography
                      sx={{
                        color: COLORS.muted,
                        fontSize: 11.3,
                        fontWeight: 900,
                        textTransform: 'uppercase',
                        letterSpacing: 0.35
                      }}
                    >
                      {row.label}
                    </Typography>

                    {row.copyable && row.value !== '—' && (
                      <Tooltip title={`Copy ${row.label}`}>
                        <IconButton
                          size="small"
                          onClick={() => onCopy?.(row.value, row.label)}
                          aria-label={`Copy ${row.label}`}
                          sx={{ p: 0.25 }}
                        >
                          <ContentCopyIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Stack>

                  <Typography
                    sx={{
                      mt: 0.35,
                      color: COLORS.ink,
                      fontSize: 13.6,
                      lineHeight: 1.5,
                      fontWeight: 800,
                      wordBreak: 'break-word'
                    }}
                  >
                    {row.value}
                  </Typography>

                  <Typography
                    sx={{
                      mt: 0.25,
                      color: COLORS.muted,
                      fontSize: 11.5,
                      lineHeight: 1.35
                    }}
                  >
                    {row.group}
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

function InfoDialog({ open, onClose, titleId, fullScreen }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="sm"
      TransitionComponent={SlideUpTransition}
      aria-labelledby={titleId}
      PaperProps={{
        sx: {
          borderRadius: {
            xs: 0,
            sm: 3
          },
          overflow: 'hidden',
          border: {
            xs: 'none',
            sm: `1px solid ${COLORS.line}`
          }
        }
      }}
    >
      <Box
        sx={{
          px: {
            xs: 2.25,
            sm: 3
          },
          py: 2.25,
          backgroundColor: COLORS.navy,
          color: '#FFFFFF'
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 38,
              height: 38,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2,
              color: COLORS.navy,
              backgroundColor: COLORS.gold
            }}
          >
            <InfoOutlinedIcon />
          </Box>

          <DialogTitle
            id={titleId}
            sx={{
              p: 0,
              color: '#FFFFFF',
              fontWeight: 900,
              fontSize: {
                xs: 18,
                sm: 20
              }
            }}
          >
            Client / Applicant Instructions
          </DialogTitle>
        </Stack>

        <Box
          sx={{
            mt: 1.5,
            width: 88,
            height: 4,
            borderRadius: 999,
            backgroundColor: COLORS.gold
          }}
        />
      </Box>

      <DialogContent
        dividers
        sx={{
          p: {
            xs: 2,
            sm: 2.5
          },
          backgroundColor: COLORS.surface
        }}
      >
        <Alert
          severity="info"
          icon={<RuleOutlinedIcon />}
          sx={{
            mb: 2,
            borderRadius: 2,
            backgroundColor: alpha(COLORS.blue, 0.06),
            border: `1px solid ${alpha(COLORS.blue, 0.16)}`
          }}
        >
          This page is organized by applicant level and validation source so users can quickly
          identify where they are, what applies, and what to do next.
        </Alert>

        <Stack spacing={1.5}>
          {GUIDANCE_SECTIONS.map((section) => (
            <Box
              key={section.title}
              sx={{
                p: 1.5,
                borderRadius: 2.5,
                border: `1px solid ${COLORS.line}`,
                backgroundColor: COLORS.surface
              }}
            >
              <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 0.75 }}>
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: 2,
                    backgroundColor: alpha(COLORS.blue, 0.07)
                  }}
                >
                  {section.icon}
                </Box>

                <Typography
                  sx={{
                    color: COLORS.navy,
                    fontWeight: 900,
                    fontSize: 14.5
                  }}
                >
                  {section.title}
                </Typography>
              </Stack>

              <List dense disablePadding>
                {section.items.map((item) => (
                  <ListItem key={item} disableGutters sx={{ py: 0.35 }}>
                    <ListItemIcon sx={{ minWidth: 30 }}>
                      <CheckCircleRoundedIcon sx={{ color: COLORS.success, fontSize: 18 }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={item}
                      primaryTypographyProps={{
                        color: COLORS.ink,
                        fontSize: 13.5,
                        lineHeight: 1.5,
                        fontWeight: 600
                      }}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          ))}
        </Stack>
      </DialogContent>

      <DialogActions
        sx={{
          px: {
            xs: 2,
            sm: 2.5
          },
          py: 1.5,
          backgroundColor: COLORS.softBlue,
          borderTop: `1px solid ${COLORS.line}`
        }}
      >
        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 900,
            backgroundColor: COLORS.blue,
            boxShadow: 'none',
            '&:hover': {
              backgroundColor: COLORS.navy,
              boxShadow: 'none'
            }
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    backgroundColor: '#FFFFFF'
  }
};

const statusChipSx = {
  borderRadius: 2,
  fontWeight: 850
};

const utilityButtonSx = {
  borderRadius: 2,
  textTransform: 'none',
  fontWeight: 850
};

export default memo(ClientCustomerStep);