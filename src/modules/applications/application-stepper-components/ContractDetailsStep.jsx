// src/modules/applications/pages/application-stepper-components/ContractDetailsStep.jsx
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  alpha,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';

import DescriptionIcon from '@mui/icons-material/Description';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import EventIcon from '@mui/icons-material/Event';
import PaidIcon from '@mui/icons-material/Paid';
import AssignmentIcon from '@mui/icons-material/Assignment';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import StarIcon from '@mui/icons-material/Star';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import EditNoteIcon from '@mui/icons-material/EditNote';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';

const CURRENCY_OPTIONS = Object.freeze([
  { value: 'UGX', label: 'UGX' },
  { value: 'USD', label: 'USD' },
  { value: 'TZS', label: 'TZS' }
]);

const CONTRACT_CATEGORIES = Object.freeze([
  {
    value: 'CONTRACT',
    label: 'Contract',
    example: 'Example: EACOP/L1/SUPPLY/2026/014'
  },
  {
    value: 'PURCHASE_ORDER',
    label: 'Purchase Order',
    example: 'Example: PO-UG-2026-00481'
  },
  {
    value: 'OTHERS',
    label: 'Others',
    example: 'Example: call-off note, framework reference, or approved memo'
  }
]);

const DESCRIPTION_LIMIT = 200;
const PURCHASE_ORDER_DESCRIPTION_LIMIT = 200;
const CALL_OFF_DESCRIPTION_LIMIT = 200;
const MONEY_INPUT_PATTERN = /^(\d+(\.\d*)?|\.\d*)?$/;
const MONEY_VALID_PATTERN = /^\d+(\.\d+)?$/;

const PURPOSES_REQUIRE_REFERENCE = new Set([
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL',
  'LOCAL_SUPPLY_PAYMENT_AMENDMENT'
]);

const safeString = (value) => String(value ?? '').trim();

function dateFromISO(iso) {
  const value = safeString(iso);
  if (!value) return null;

  const [year, month, day] = value.split('-').map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
}

function todayISO() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatDateDMY(iso) {
  const date = dateFromISO(iso);
  if (!date) return '—';

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

function sanitizeAmount(value) {
  return String(value ?? '')
    .replace(/,/g, '')
    .replace(/\s/g, '')
    .trim();
}
function toContractAmountNumber(value) {
  const raw = sanitizeAmount(value);

  if (raw === '') return 0;

  const numericValue = Number(raw);

  return Number.isFinite(numericValue) ? numericValue : 0;
}
function isValidMoney(value) {
  const raw = sanitizeAmount(value);
  return raw !== '' && MONEY_VALID_PATTERN.test(raw) && Number.isFinite(Number(raw));
}

function formatAmount(value) {
  const raw = sanitizeAmount(value);

  if (!isValidMoney(raw)) return '';

  return Number(raw).toLocaleString('en-US', {
    maximumFractionDigits: 2
  });
}

function formatCategory(category) {
  switch (category) {
    case 'CONTRACT':
      return 'Contract';
    case 'PURCHASE_ORDER':
      return 'Purchase Order';
    case 'OTHERS':
      return 'Others';
    default:
      return category || '—';
  }
}

function getCategoryExample(category) {
  return CONTRACT_CATEGORIES.find((item) => item.value === category)?.example || '';
}

const InfoRow = memo(function InfoRow({ icon, title, body }) {
  return (
    <Stack direction="row" spacing={1.25} alignItems="flex-start" sx={{ py: 1.25 }}>
      <Box sx={{ mt: 0.25, display: 'grid', placeItems: 'center' }} aria-hidden="true">
        {icon}
      </Box>
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'text.primary' }}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, lineHeight: 1.65 }}>
          {body}
        </Typography>
      </Box>
    </Stack>
  );
});

function SectionHeader({ number, title, description }) {
  const theme = useTheme();

  return (
    <Stack direction="row" spacing={1.25} alignItems="flex-start" sx={{ mb: 1.5 }}>
      <Box
        sx={{
          width: 28,
          height: 28,
          borderRadius: 1.5,
          display: 'grid',
          placeItems: 'center',
          bgcolor: alpha(theme.palette.primary.main, 0.09),
          color: 'primary.main',
          fontWeight: 900,
          fontSize: 13,
          flexShrink: 0
        }}
      >
        {number}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'text.primary' }}>
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, lineHeight: 1.55 }}>
            {description}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}

function ReadOnlyBanner({ lockedFromRef, onToggleLock }) {
  const theme = useTheme();

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        mb: 2,
        borderRadius: 2,
        borderColor: alpha(theme.palette.info.main, 0.28),
        bgcolor: alpha(theme.palette.info.main, 0.055)
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.25}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
      >
        <Stack direction="row" spacing={1} alignItems="flex-start">
          <LockOutlinedIcon color="info" fontSize="small" sx={{ mt: 0.15 }} />
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
              Amendment reference mode
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
              Contract details were pre-filled from the validated EACOP reference. They are locked by default to protect audit traceability.
            </Typography>
          </Box>
        </Stack>

        <Button
          type="button"
          size="small"
          variant="outlined"
          startIcon={lockedFromRef ? <EditNoteIcon /> : <LockOutlinedIcon />}
          onClick={onToggleLock}
          sx={{ borderRadius: 2, fontWeight: 800, flexShrink: 0 }}
        >
          {lockedFromRef ? 'Edit fields' : 'Lock fields'}
        </Button>
      </Stack>
    </Paper>
  );
}

function InfoDialog({ open, onClose }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      maxWidth="sm"
      fullWidth
      aria-labelledby="contract-details-guide-title"
      PaperProps={{
        sx: {
          borderRadius: { xs: 0, sm: 3 },
          overflow: 'hidden',
          border: { xs: 'none', sm: `1px solid ${alpha(theme.palette.primary.main, 0.16)}` }
        }
      }}
    >
      <DialogTitle
        id="contract-details-guide-title"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          fontWeight: 900,
          color: 'text.primary',
          pb: 1.25
        }}
      >
        <InfoOutlinedIcon color="primary" />
        Contract Details Guide
      </DialogTitle>

      <Box sx={{ height: 3, bgcolor: 'primary.main' }} />

      <DialogContent dividers sx={{ px: { xs: 2, sm: 3 } }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, lineHeight: 1.7 }}>
          Start by classifying the agreement. The form then reveals only the fields needed for that category, while keeping value, dates, and Level 2 reference rules visible.
        </Typography>

        <Divider sx={{ my: 1 }} />

        <InfoRow
          icon={<AssignmentIcon color="primary" fontSize="small" />}
          title="1. Classify the contract object"
          body="Choose Contract, Purchase Order, or Others. Each category has its own number and description requirements."
        />
      <InfoRow
  icon={<PaidIcon color="success" fontSize="small" />}
  title="2. Capture value and currency"
  body="Contract amount is optional for Contracts and Others, but mandatory for Purchase Orders. Where an amount is provided, currency is required and transaction item totals cannot exceed that amount."
/>
        <InfoRow
          icon={<EventIcon color="action" fontSize="small" />}
          title="3. Confirm contract dates"
          body="Start date cannot be in the future. End date cannot be before the start date."
        />
        <InfoRow
          icon={<StarIcon sx={{ color: theme.palette.warning.main }} fontSize="small" />}
          title="4. Level 2 contractors"
          body="Level 2 contractors must provide an EACOP Transaction Certificate reference starting with EACOP."
        />
        <InfoRow
          icon={<LockOutlinedIcon color="info" fontSize="small" />}
          title="5. Amendment mode"
          body="When a validated reference pre-fills this step, fields are locked by default. Use Edit fields only where a correction is required."
        />
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 2 }}>
        <Button type="button" variant="contained" onClick={onClose} fullWidth={fullScreen} sx={{ borderRadius: 2, fontWeight: 900 }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function ValidationSummary({ errors }) {
  const theme = useTheme();

  if (!errors.length) return null;

  return (
    <Paper
      variant="outlined"
      sx={{
        mt: 2,
        p: 1.5,
        borderRadius: 2,
        borderColor: alpha(theme.palette.warning.main, 0.35),
        bgcolor: alpha(theme.palette.warning.main, 0.06)
      }}
    >
      <Stack direction="row" spacing={1} alignItems="flex-start">
        <WarningAmberRoundedIcon color="warning" fontSize="small" sx={{ mt: 0.1 }} />
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
            Complete the required contract details to continue
          </Typography>
          <Box component="ul" sx={{ mt: 0.75, mb: 0, pl: 2.2 }}>
            {errors.slice(0, 4).map((error) => (
              <Typography component="li" key={error} variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
                {error}
              </Typography>
            ))}
          </Box>
        </Box>
      </Stack>
    </Paper>
  );
}

export default function ContractDetailsStep({ formData = {}, setFormData, onNext, onBack }) {
  const theme = useTheme();
  const [infoOpen, setInfoOpen] = useState(false);
  const [attemptedNext, setAttemptedNext] = useState(false);

  const contractDetails = formData?.contractDetails || {};
  const supplierLevel = safeString(formData?.supplierDetails?.applicantLevel).toUpperCase();
  const isLevel2 = supplierLevel === 'L2';
  const isLocalSupplyAmendment = formData?.applicationPurpose === 'LOCAL_SUPPLY_PAYMENT_AMENDMENT';
  const isAmendment = PURPOSES_REQUIRE_REFERENCE.has(formData?.applicationPurpose);
  const hasValidatedRef = Boolean(safeString(formData?.transactionDetails?.originalCertificateNumber));
  const amendmentActive = isAmendment && hasValidatedRef;

  const [lockedFromRef, setLockedFromRef] = useState(amendmentActive);

  useEffect(() => {
    setLockedFromRef(Boolean(amendmentActive));
  }, [amendmentActive]);

  const updateContract = useCallback(
    (patchOrProducer) => {
      setFormData((previous) => {
        const safePrevious = previous || {};
        const previousContractDetails = safePrevious.contractDetails || {};
        const patch =
          typeof patchOrProducer === 'function'
            ? patchOrProducer(previousContractDetails, safePrevious)
            : patchOrProducer;

        return {
          ...safePrevious,
          contractDetails: {
            ...previousContractDetails,
            ...patch
          }
        };
      });
    },
    [setFormData]
  );

  const category = safeString(contractDetails.contractCategory);
  const isContract = category === 'CONTRACT';
  const isPurchaseOrder = category === 'PURCHASE_ORDER';
  const isOthers = category === 'OTHERS';

  const descriptionLength = String(contractDetails.description || '').length;
  const purchaseOrderDescriptionLength = String(contractDetails.purchaseOrderDescription || '').length;
  const callOffDescriptionLength = String(contractDetails.callOffOrderDescription || '').length;

  const todayIso = useMemo(() => todayISO(), []);
  const startDateIso = safeString(contractDetails.startDate);
  const endDateIso = safeString(contractDetails.endDate);
  const startDate = dateFromISO(startDateIso);
  const endDate = dateFromISO(endDateIso);
  const todayDate = dateFromISO(todayIso);

  const startMissing = !startDateIso;
  const endMissing = !endDateIso;
  const startInFuture = Boolean(startDate && todayDate && startDate > todayDate);
  const endBeforeStart = Boolean(startDate && endDate && endDate < startDate);

const amountText = safeString(contractDetails.displayValue ?? contractDetails.value);
const amountRaw = sanitizeAmount(amountText);
const amountFilled = amountRaw.length > 0;

// New rule:
// - Contract amount is optional for CONTRACT and OTHERS.
// - Contract amount is mandatory for PURCHASE_ORDER.
// - If supplied for any category, it activates transaction total cap validation.
const amountRequired = isPurchaseOrder;

const amountValid = amountFilled
  ? isValidMoney(amountRaw)
  : !amountRequired;

const currencyRequired = isPurchaseOrder || amountFilled;

const currencyValid =
  !currencyRequired || Boolean(safeString(contractDetails.currency));

const transactionCertificateRef = safeString(contractDetails.transactionCertificateRef);
const txRefValid =
  !isLevel2 ||
  (transactionCertificateRef &&
    transactionCertificateRef.toUpperCase().startsWith('EACOP'));
  const validationErrors = useMemo(() => {
    const errors = [];

    if (!category) {
      errors.push('Contract Category is required.');
    }

    if (isContract) {
      if (!safeString(contractDetails.number)) errors.push('Contract Number is required.');
      if (!safeString(contractDetails.description)) errors.push('Contract Description is required.');
      if (descriptionLength > DESCRIPTION_LIMIT) errors.push(`Contract Description must not exceed ${DESCRIPTION_LIMIT} characters.`);
    }

    if (isPurchaseOrder) {
      if (!safeString(contractDetails.purchaseOrderNumber)) errors.push('Purchase Order Number is required.');
      if (!safeString(contractDetails.purchaseOrderDescription)) errors.push('Purchase Order Description is required.');
      if (purchaseOrderDescriptionLength > PURCHASE_ORDER_DESCRIPTION_LIMIT) {
        errors.push(`Purchase Order Description must not exceed ${PURCHASE_ORDER_DESCRIPTION_LIMIT} characters.`);
      }
      if (!safeString(contractDetails.hasPOContractNumber)) errors.push('Confirm whether the Purchase Order is linked to a Contract.');
      if (contractDetails.hasPOContractNumber === 'yes' && !safeString(contractDetails.number)) {
        errors.push('Linked Contract Number is required.');
      }
      if (!currencyValid) errors.push('Currency is required for Purchase Orders.');
    }

    if (isOthers) {
      if (!safeString(contractDetails.number)) errors.push('Reference Number is required.');
      if (!safeString(contractDetails.description)) errors.push('Description is required.');
      if (descriptionLength > DESCRIPTION_LIMIT) errors.push(`Description must not exceed ${DESCRIPTION_LIMIT} characters.`);
    }

    if (callOffDescriptionLength > CALL_OFF_DESCRIPTION_LIMIT) {
      errors.push(`Call-off Order Description must not exceed ${CALL_OFF_DESCRIPTION_LIMIT} characters.`);
    }

if (amountRequired && !amountFilled) {
  errors.push('Contract Amount is required for Purchase Orders.');
} else if (amountFilled && !amountValid) {
  errors.push('Contract Amount must be a valid numeric value.');
}

if (currencyRequired && !safeString(contractDetails.currency)) {
  errors.push(
    isPurchaseOrder
      ? 'Currency is required for Purchase Orders.'
      : 'Currency is required when Contract Amount is provided.'
  );
}

    if (startMissing) errors.push('Start Date is required.');
    if (!startMissing && startInFuture) errors.push('Start Date cannot be in the future.');
    if (endMissing) errors.push('End Date is required.');
    if (!endMissing && endBeforeStart) errors.push('End Date cannot be before Start Date.');

    if (isLevel2 && !transactionCertificateRef) {
      errors.push('EACOP Transaction Certificate Ref is required for Level 2 contractors.');
    } else if (isLevel2 && !txRefValid) {
      errors.push('EACOP Transaction Certificate Ref must start with “EACOP”.');
    }

    return errors;
  }, [
    
  amountFilled,
  amountRequired,
  amountValid,
  callOffDescriptionLength,
  category,
  contractDetails.currency,
currencyRequired,
    contractDetails.description,
    contractDetails.hasPOContractNumber,
    contractDetails.number,
    contractDetails.purchaseOrderDescription,
    contractDetails.purchaseOrderNumber,
    currencyValid,
    descriptionLength,
    endBeforeStart,
    endMissing,
    isContract,
    isLevel2,
    isOthers,
    isPurchaseOrder,
    purchaseOrderDescriptionLength,
    startInFuture,
    startMissing,
    transactionCertificateRef,
    txRefValid
  ]);

  const isValid = validationErrors.length === 0;

  useEffect(() => {
    if (lockedFromRef) return;
    if (safeString(contractDetails.currency)) return;

    updateContract({ currency: 'UGX' });
  }, [contractDetails.currency, lockedFromRef, updateContract]);
useEffect(() => {
  const currentValue = contractDetails.value;

  /*
   * Leave valid numeric values unchanged.
   */
  if (
    typeof currentValue === 'number' &&
    Number.isFinite(currentValue)
  ) {
    return;
  }

  /*
   * Converts:
   * undefined -> 0
   * null      -> 0
   * ''        -> 0
   * '15000'   -> 15000
   */
  updateContract({
    value: toContractAmountNumber(currentValue)
  });
}, [contractDetails.value, updateContract]);
 useEffect(() => {
  if (contractDetails.displayValue !== undefined) return;

  const numericValue = toContractAmountNumber(
    contractDetails.value
  );

  /*
   * Keep the visible input blank when the stored value is zero.
   */
  updateContract({
    displayValue:
      numericValue === 0
        ? ''
        : formatAmount(numericValue)
  });
}, [
  contractDetails.displayValue,
  contractDetails.value,
  updateContract
]);
  useEffect(() => {
    const referenceNumber = safeString(formData?.transactionDetails?.originalCertificateNumber);

    if (!isLocalSupplyAmendment || !referenceNumber) return;

    updateContract((current) => {
      if (safeString(current.transactionCertificateRef)) return {};
      return { transactionCertificateRef: referenceNumber };
    });
  }, [formData?.transactionDetails?.originalCertificateNumber, isLocalSupplyAmendment, updateContract]);

  const handleCategoryChange = useCallback(
    (event) => {
      if (lockedFromRef) return;

      const nextCategory = event.target.value;

      updateContract({
        contractCategory: nextCategory,
        number: '',
        description: '',
        purchaseOrderNumber: '',
        purchaseOrderDescription: '',
        hasPOContractNumber: '',
        value: 0,
        displayValue: '',
        currency: 'UGX'
      });
    },
    [lockedFromRef, updateContract]
  );

 const handleAmountChange = useCallback(
  (event) => {
    if (lockedFromRef) return;

    const inputValue = event.target.value;
    const raw = sanitizeAmount(inputValue);

    if (!MONEY_INPUT_PATTERN.test(raw)) return;

    updateContract({
      displayValue: inputValue,

      // Always store a JavaScript number.
      // Empty input is stored as numeric zero.
      value: toContractAmountNumber(raw)
    });
  },
  [lockedFromRef, updateContract]
);
const handleAmountBlur = useCallback(() => {
  if (lockedFromRef) return;

  if (!amountFilled) {
    updateContract({
      value: 0,
      displayValue: ''
    });
    return;
  }

  if (!isValidMoney(amountRaw)) return;

  updateContract({
    value: toContractAmountNumber(amountRaw),
    displayValue: formatAmount(amountRaw)
  });
}, [amountFilled, amountRaw, lockedFromRef, updateContract]);

  const handleReset = useCallback(() => {
    if (lockedFromRef) return;

    updateContract({
      contractCategory: '',
      number: '',
      description: '',
      purchaseOrderNumber: '',
      purchaseOrderDescription: '',
      hasPOContractNumber: '',
      callOffOrderNumber: '',
      callOffOrderDescription: '',
      currency: '',
      value: 0,
      displayValue: '',
      startDate: '',
      endDate: '',
      transactionCertificateRef: ''
    });
    setAttemptedNext(false);
  }, [lockedFromRef, updateContract]);

  const handleNext = useCallback(() => {
    setAttemptedNext(true);

    if (!isValid) return;
    if (typeof onNext === 'function') onNext();
  }, [isValid, onNext]);

  const showValidationSummary = attemptedNext && !isValid;

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.25}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        sx={{ mb: 1.5 }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2,
              display: 'grid',
              placeItems: 'center',
              bgcolor: alpha(theme.palette.primary.main, 0.09),
              color: 'primary.main'
            }}
          >
            <DescriptionIcon fontSize="small" />
          </Box>

          <Box>
            <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 900, lineHeight: 1 }}>
              Step 4
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 900, color: 'text.primary', lineHeight: 1.2 }}>
              Contract Details
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          {amendmentActive && (
            <Chip
              size="small"
              color="info"
              variant="outlined"
              icon={<LockOutlinedIcon />}
              label={lockedFromRef ? 'From reference' : 'Editing reference values'}
              sx={{ borderRadius: 1.5, fontWeight: 800 }}
            />
          )}

          <Tooltip title="Reset contract details" arrow>
            <span>
              <Button
                type="button"
                size="small"
                variant="outlined"
                startIcon={<RestartAltIcon />}
                onClick={handleReset}
                disabled={lockedFromRef}
                sx={{ borderRadius: 2, fontWeight: 800 }}
              >
                Reset
              </Button>
            </span>
          </Tooltip>

          <Tooltip title="Open contract details guide" arrow>
            <Button
              type="button"
              size="small"
              variant="outlined"
              startIcon={<InfoOutlinedIcon />}
              onClick={() => setInfoOpen(true)}
              sx={{ borderRadius: 2, fontWeight: 800 }}
            >
              Info
            </Button>
          </Tooltip>
        </Stack>
      </Stack>

      <Divider sx={{ mb: 2, borderColor: alpha(theme.palette.primary.main, 0.16) }} />

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
        {category && (
          <Chip size="small" color="primary" variant="outlined" label={`Category: ${formatCategory(category)}`} sx={{ borderRadius: 1.5 }} />
        )}
        {contractDetails.currency && (
          <Chip
            size="small"
            variant="outlined"
            icon={<PaidIcon fontSize="small" />}
            label={`Currency: ${contractDetails.currency}`}
            sx={{ borderRadius: 1.5 }}
          />
        )}
        {amountFilled && amountValid && (
          <Chip
            size="small"
            variant="outlined"
            icon={<ReceiptLongIcon fontSize="small" />}
            label={`Amount: ${formatAmount(amountRaw)}`}
            sx={{ borderRadius: 1.5 }}
          />
        )}
        {(startDateIso || endDateIso) && (
          <Chip
            size="small"
            variant="outlined"
            icon={<EventIcon fontSize="small" />}
            label={`${formatDateDMY(startDateIso)} → ${formatDateDMY(endDateIso)}`}
            sx={{ borderRadius: 1.5 }}
          />
        )}
        {isLevel2 && (
          <Chip
            size="small"
            variant="outlined"
            icon={<TaskAltIcon fontSize="small" />}
            label="Level 2 reference required"
            sx={{ borderRadius: 1.5 }}
          />
        )}
      </Stack>

      {amendmentActive && (
        <ReadOnlyBanner lockedFromRef={lockedFromRef} onToggleLock={() => setLockedFromRef((current) => !current)} />
      )}

      <Paper
        variant="outlined"
        sx={{
          p: { xs: 1.75, md: 2 },
          borderRadius: 3,
          borderColor: alpha(theme.palette.primary.main, 0.18),
          bgcolor: theme.palette.background.paper
        }}
      >
        <SectionHeader
          number="1"
          title="Classify the contract object"
          description="Select the category first. The form reveals the right fields for that category."
        />

        <Grid container spacing={1.5}>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small" required error={attemptedNext && !category}>
              <InputLabel id="contract-category-label">Contract Category</InputLabel>
              <Select
                labelId="contract-category-label"
                label="Contract Category"
                value={category}
                onChange={handleCategoryChange}
                disabled={lockedFromRef}
              >
                {CONTRACT_CATEGORIES.map((item) => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75, lineHeight: 1.45 }}>
              {category ? getCategoryExample(category) : 'Example: Contract, Purchase Order, or approved alternative reference.'}
            </Typography>
          </Grid>

          {isContract && (
            <>
              <Grid item xs={12} sm={6}>
                <TextField
                  size="small"
                  label="Contract Number"
                  required
                  fullWidth
                  value={contractDetails.number || ''}
                  onChange={(event) => !lockedFromRef && updateContract({ number: event.target.value })}
                  error={attemptedNext && !safeString(contractDetails.number)}
                  helperText={attemptedNext && !safeString(contractDetails.number) ? 'Required' : 'Example: EACOP/L1/SUPPLY/2026/014'}
                  disabled={lockedFromRef}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  size="small"
                  label="Contract Description"
                  required
                  fullWidth
                  multiline
                  rows={2}
                  inputProps={{ maxLength: DESCRIPTION_LIMIT }}
                  value={contractDetails.description || ''}
                  onChange={(event) => !lockedFromRef && updateContract({ description: event.target.value })}
                  error={attemptedNext && (!safeString(contractDetails.description) || descriptionLength > DESCRIPTION_LIMIT)}
                  helperText={`${descriptionLength}/${DESCRIPTION_LIMIT}`}
                  disabled={lockedFromRef}
                />
              </Grid>
            </>
          )}

          {isPurchaseOrder && (
            <>
              <Grid item xs={12} sm={6}>
                <TextField
                  size="small"
                  label="Purchase Order Number"
                  required
                  fullWidth
                  value={contractDetails.purchaseOrderNumber || ''}
                  onChange={(event) => !lockedFromRef && updateContract({ purchaseOrderNumber: event.target.value })}
                  error={attemptedNext && !safeString(contractDetails.purchaseOrderNumber)}
                  helperText={attemptedNext && !safeString(contractDetails.purchaseOrderNumber) ? 'Required' : 'Example: PO-UG-2026-00481'}
                  disabled={lockedFromRef}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  size="small"
                  label="Purchase Order Description"
                  required
                  fullWidth
                  multiline
                  rows={2}
                  inputProps={{ maxLength: PURCHASE_ORDER_DESCRIPTION_LIMIT }}
                  value={contractDetails.purchaseOrderDescription || ''}
                  onChange={(event) => !lockedFromRef && updateContract({ purchaseOrderDescription: event.target.value })}
                  error={
                    attemptedNext &&
                    (!safeString(contractDetails.purchaseOrderDescription) ||
                      purchaseOrderDescriptionLength > PURCHASE_ORDER_DESCRIPTION_LIMIT)
                  }
                  helperText={`${purchaseOrderDescriptionLength}/${PURCHASE_ORDER_DESCRIPTION_LIMIT}`}
                  disabled={lockedFromRef}
                />
              </Grid>

              <Grid item xs={12}>
                <FormControl component="fieldset" fullWidth error={attemptedNext && !safeString(contractDetails.hasPOContractNumber)}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, mb: 0.5 }}>
                    Is this Purchase Order linked to a Contract?
                  </Typography>
                  <RadioGroup
                    row
                    value={contractDetails.hasPOContractNumber || ''}
                    onChange={(event) =>
                      !lockedFromRef &&
                      updateContract({
                        hasPOContractNumber: event.target.value,
                        number: ''
                      })
                    }
                  >
                    <FormControlLabel value="yes" control={<Radio size="small" disabled={lockedFromRef} />} label="Yes" />
                    <FormControlLabel value="no" control={<Radio size="small" disabled={lockedFromRef} />} label="No" />
                  </RadioGroup>
                  {attemptedNext && !safeString(contractDetails.hasPOContractNumber) && (
                    <Typography variant="caption" color="error.main">
                      Required
                    </Typography>
                  )}
                </FormControl>
              </Grid>

              {contractDetails.hasPOContractNumber === 'yes' && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    size="small"
                    label="Linked Contract Number"
                    required
                    fullWidth
                    value={contractDetails.number || ''}
                    onChange={(event) => !lockedFromRef && updateContract({ number: event.target.value })}
                    error={attemptedNext && !safeString(contractDetails.number)}
                    helperText={attemptedNext && !safeString(contractDetails.number) ? 'Required' : 'Example: EACOP/L1/SUPPLY/2026/014'}
                    disabled={lockedFromRef}
                  />
                </Grid>
              )}
            </>
          )}

          {isOthers && (
            <>
              <Grid item xs={12} sm={6}>
                <TextField
                  size="small"
                  label="Reference Number"
                  required
                  fullWidth
                  value={contractDetails.number || ''}
                  onChange={(event) => !lockedFromRef && updateContract({ number: event.target.value })}
                  error={attemptedNext && !safeString(contractDetails.number)}
                  helperText={attemptedNext && !safeString(contractDetails.number) ? 'Required' : 'Example: MEMO/EACOP/2026/009'}
                  disabled={lockedFromRef}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  size="small"
                  label="Description"
                  required
                  fullWidth
                  multiline
                  rows={2}
                  inputProps={{ maxLength: DESCRIPTION_LIMIT }}
                  value={contractDetails.description || ''}
                  onChange={(event) => !lockedFromRef && updateContract({ description: event.target.value })}
                  error={attemptedNext && (!safeString(contractDetails.description) || descriptionLength > DESCRIPTION_LIMIT)}
                  helperText={`${descriptionLength}/${DESCRIPTION_LIMIT}`}
                  disabled={lockedFromRef}
                />
              </Grid>
            </>
          )}
        </Grid>

        <Divider sx={{ my: 2.25 }} />

        <SectionHeader
          number="2"
          title="Capture optional call-off details"
          description="Use this where the contract or purchase order is executed through a call-off order."
        />

        <Grid container spacing={1.5}>
          <Grid item xs={12} sm={6}>
            <TextField
              size="small"
              label="Call-off Order Number"
              fullWidth
              value={contractDetails.callOffOrderNumber || ''}
              onChange={(event) => !lockedFromRef && updateContract({ callOffOrderNumber: event.target.value })}
              disabled={lockedFromRef}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              size="small"
              label="Call-off Order Description"
              fullWidth
              multiline
              rows={2}
              inputProps={{ maxLength: CALL_OFF_DESCRIPTION_LIMIT }}
              value={contractDetails.callOffOrderDescription || ''}
              onChange={(event) => !lockedFromRef && updateContract({ callOffOrderDescription: event.target.value })}
              error={attemptedNext && callOffDescriptionLength > CALL_OFF_DESCRIPTION_LIMIT}
              helperText={`${callOffDescriptionLength}/${CALL_OFF_DESCRIPTION_LIMIT}`}
              disabled={lockedFromRef}
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: 2.25 }} />

        <SectionHeader
          number="3"
          title="Confirm value and dates"
          description="These values support EFRIS deeming, audit review, and contract period validation."
        />

        <Grid container spacing={1.5}>
          <Grid item xs={12} sm={6}>
<FormControl
  fullWidth
  size="small"
  required={currencyRequired}
  error={attemptedNext && !currencyValid}
>
  <InputLabel id="currency-label">
    Currency{currencyRequired ? ' *' : ''}
  </InputLabel>

  <Select
    labelId="currency-label"
    label={`Currency${currencyRequired ? ' *' : ''}`}
    value={contractDetails.currency || ''}
    onChange={(event) =>
      !lockedFromRef && updateContract({ currency: event.target.value })
    }
    disabled={lockedFromRef}
  >
    {CURRENCY_OPTIONS.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </Select>
</FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
         <TextField
  size="small"
  label="Contract Amount"
  required={amountRequired}
  fullWidth
  value={contractDetails.displayValue || ''}
  onChange={handleAmountChange}
  onBlur={handleAmountBlur}
  error={attemptedNext && !amountValid}
  helperText={
    attemptedNext && amountRequired && !amountFilled
      ? 'Required for Purchase Orders'
      : attemptedNext && !amountValid
        ? 'Enter a valid numeric amount'
        : amountFilled
          ? 'Transaction item total will not be allowed to exceed this contract amount.'
          : isPurchaseOrder
            ? 'Required for Purchase Orders.'
            : 'Optional. If left blank, transaction amount ceiling validation will not be enforced.'
  }
  InputProps={{
    startAdornment: contractDetails.currency ? (
      <InputAdornment position="start">{contractDetails.currency}</InputAdornment>
    ) : undefined,
    inputMode: 'decimal'
  }}
  inputProps={{ inputMode: 'decimal' }}
  disabled={lockedFromRef}
/>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              size="small"
              type="date"
              label="Start Date"
              required
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={startDateIso}
              onChange={(event) => !lockedFromRef && updateContract({ startDate: event.target.value })}
              inputProps={{ max: todayIso }}
              error={attemptedNext && (startMissing || startInFuture)}
              helperText={
                attemptedNext && startMissing
                  ? 'Required'
                  : attemptedNext && startInFuture
                    ? 'Start date cannot be in the future'
                    : startDateIso
                      ? formatDateDMY(startDateIso)
                      : ' '
              }
              disabled={lockedFromRef}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              size="small"
              type="date"
              label="End Date"
              required
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={endDateIso}
              onChange={(event) => !lockedFromRef && updateContract({ endDate: event.target.value })}
              inputProps={{ min: startDateIso || undefined }}
              error={attemptedNext && (endMissing || endBeforeStart)}
              helperText={
                attemptedNext && endMissing
                  ? 'Required'
                  : attemptedNext && endBeforeStart
                    ? 'End date cannot be before start date'
                    : endDateIso
                      ? formatDateDMY(endDateIso)
                      : ' '
              }
              disabled={lockedFromRef}
            />
          </Grid>

          {isLevel2 && (
            <Grid item xs={12}>
              <TextField
                size="small"
                label="EACOP Transaction Certificate Ref"
                required
                fullWidth
                value={contractDetails.transactionCertificateRef || ''}
                onChange={(event) => !lockedFromRef && updateContract({ transactionCertificateRef: event.target.value })}
                disabled={lockedFromRef}
                error={attemptedNext && !txRefValid}
                helperText={
                  attemptedNext && !transactionCertificateRef
                    ? 'Required for Level 2 contractors'
                    : attemptedNext && !txRefValid
                      ? 'Reference must start with “EACOP”'
                      : isLocalSupplyAmendment
                        ? 'Auto-filled from the validated EACOP reference; edit only if required.'
                        : ''
                }
              />
              <Chip
                size="small"
                icon={<TaskAltIcon />}
                label="Mandatory for Level 2 contractors"
                sx={{ mt: 0.75, borderRadius: 1.5 }}
              />
            </Grid>
          )}
        </Grid>
      </Paper>

      <ValidationSummary errors={showValidationSummary ? validationErrors : []} />

      <Stack direction="row" justifyContent="space-between" spacing={1.5} sx={{ mt: 2.5 }}>
        <Button type="button" variant="outlined" onClick={onBack} sx={{ borderRadius: 2, fontWeight: 800 }}>
          Back
        </Button>

        <Button type="button" variant="contained" onClick={handleNext} sx={{ borderRadius: 2, fontWeight: 900, minWidth: 120 }}>
          Next
        </Button>
      </Stack>

      <Divider sx={{ my: 2, borderColor: alpha(theme.palette.primary.main, 0.16) }} />

      <InfoDialog open={infoOpen} onClose={() => setInfoOpen(false)} />
    </Box>
  );
}
