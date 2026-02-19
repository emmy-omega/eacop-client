// src/modules/applications/pages/application-stepper-components/ContractDetailsStep.jsx
import React, { useMemo, useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  RadioGroup,
  Radio,
  FormControlLabel,
  Divider,
  Chip,
  alpha,
  InputAdornment,
  Paper
} from '@mui/material';

import { Slide } from '@mui/material';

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

const CURRENCY_OPTS = [
  { value: 'UGX', label: 'UGX' },
  { value: 'USD', label: 'USD' },
  { value: 'TZS', label: 'TZS' }
];

const NUMERIC = /^(\d{1,3}(,\d{3})*(\.\d+)?|\d+(\.\d+)?)$/;

const DESC_LIMIT = 200;
const PO_DESC_LIMIT = 200;
const CO_DESC_LIMIT = 200;

const PURPOSES_REQUIRE_REFERENCE = new Set([
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL',
  'LOCAL_SUPPLY_PAYMENT_AMENDMENT'
]);
/* ---------- Date display helpers (store ISO, format for UI) ---------- */

/* ---------- Date display helpers (store ISO, format for UI) ---------- */

// safer parse to avoid timezone shifts on some browsers
function dateFromISO(iso) {
  if (!iso) return null;
  // force local midnight to avoid off-by-one when rendering
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`; // YYYY-MM-DD
}
function fmtDateDMY(iso) {
  const d = dateFromISO(iso);
  if (!d) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
}



export default function ContractDetailsStep({ formData, setFormData, onNext, onBack }) {
  const { contractDetails = {} } = formData;
  const [infoOpen, setInfoOpen] = useState(false);
// Level 2 supplier?
const isLevel2 =
  (formData?.supplierDetails?.applicantLevel || '').toUpperCase() === 'L2';

// EACOP Transaction Certificate Ref validation (required & must start with EACOP for L2)
const txRef = (contractDetails.transactionCertificateRef || '').trim();
const txRefValid = !isLevel2 || (txRef && txRef.toUpperCase().startsWith('EACOP'));
const isLocalSupplyAmendment =
  formData?.applicationPurpose === 'LOCAL_SUPPLY_PAYMENT_AMENDMENT';
  // ----- Amendment mode -----
  const isAmendment = PURPOSES_REQUIRE_REFERENCE.has(formData?.applicationPurpose);
  const hasValidatedRef = !!formData?.transactionDetails?.originalCertificateNumber;
  const amendmentActive = isAmendment && hasValidatedRef;

  // Lock reference-sourced values by default in amendment mode
  const [lockedFromRef, setLockedFromRef] = useState(amendmentActive);

  const isContract = contractDetails.contractCategory === 'CONTRACT';
  const isPO = contractDetails.contractCategory === 'PURCHASE_ORDER';
  const isOthers = contractDetails.contractCategory === 'OTHERS';

  // Amount is mandatory for ALL categories once a category is selected
const amountRequired = !!contractDetails.contractCategory;

// Use displayValue for "filled" checks because it's what user types
const amountText = (contractDetails.displayValue || '').trim();
const amountFilled = amountText.length > 0;

// ✅ required + numeric when category is selected; otherwise don't block (category itself is required anyway)
const amountValid = !amountRequired ? true : (amountFilled && NUMERIC.test(amountText));

const currencyValid = isPO ? (contractDetails.currency ?? '') !== '' : true;
 // --- Dates are mandatory and validated with local-safe parsing ---
const todayIso = todayISO();

const startDateIso = (contractDetails.startDate || '').trim();
const endDateIso = (contractDetails.endDate || '').trim();

const startMissing = !startDateIso;
const endMissing = !endDateIso;

// Start date cannot be in the future (<= sysdate)
const startInFuture =
  !startMissing && dateFromISO(startDateIso) > dateFromISO(todayIso);

// End date cannot be before start date
const endBeforeStart =
  !startMissing && !endMissing && dateFromISO(endDateIso) < dateFromISO(startDateIso);

// Final date validity (MANDATORY + RULES)
const dateValid =
  !startMissing &&
  !endMissing &&
  !startInFuture &&
  !endBeforeStart;


  const descLen = (contractDetails.description || '').length;
  const poDescLen = (contractDetails.purchaseOrderDescription || '').length;
  const coDescLen = (contractDetails.callOffOrderDescription || '').length;

  let isValid =
  !!contractDetails.contractCategory &&
  currencyValid &&
  amountValid &&
  dateValid &&
  txRefValid; // ⬅️ include Level 2 EACOP ref rule


  if (isContract || isOthers) {
    isValid &&=
      (contractDetails.number || '').trim() &&
      (contractDetails.description || '').trim() &&
      descLen <= DESC_LIMIT;
  }

  if (isPO) {
    const poNum = (contractDetails.purchaseOrderNumber || '').trim();
    const poDescOK = poDescLen > 0 && poDescLen <= PO_DESC_LIMIT;
    const radio = !!contractDetails.hasPOContractNumber;
    const contractNumOk =
      contractDetails.hasPOContractNumber === 'yes' ? (contractDetails.number || '').trim() : true;

    isValid &&= poNum && poDescOK && radio && contractNumOk && currencyValid && amountValid;
  }

  const update = (obj) =>
    setFormData({
      ...formData,
      contractDetails: { ...contractDetails, ...obj }
    });
useEffect(() => {
  if (lockedFromRef) return;
  const cur = (contractDetails.currency || '').trim();
  if (!cur) update({ currency: 'UGX' });
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [lockedFromRef, contractDetails.currency]);
  const pretty = (v) =>
    v === '' || v === undefined || v === null ? '' : Number(v).toLocaleString('en-US');

  const sanitizeAmount = (input) => input.replace(/,/g, '');

  const handleAmtChange = (e) => {
    if (lockedFromRef) return; // prevent editing when locked
    const raw = sanitizeAmount(e.target.value);
    if (raw === '' || NUMERIC.test(raw)) {
      update({
        value: raw === '' ? '' : Number(raw),
        displayValue: e.target.value
      });
    }
  };

  const handleAmtBlur = () => {
    if (lockedFromRef) return;
    if (amountFilled) {
      update({ displayValue: pretty(contractDetails.value) });
    }
  };

  // initialize displayValue from value (if parent injected value only)
  useEffect(() => {
    if (amountFilled && contractDetails.displayValue === undefined) {
      update({ displayValue: pretty(contractDetails.value) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
// Auto-fill EACOP Transaction Certificate Ref for Local Supply Amendment
useEffect(() => {
  const ref =
    (formData?.transactionDetails?.originalCertificateNumber || '').trim();

  // Only for Local Supply Payment Amendment and only when we actually have a validated ref
  if (!isLocalSupplyAmendment || !ref) return;

  setFormData((prev) => {
    const current =
      (prev.contractDetails?.transactionCertificateRef || '').trim();

    // Don't override if user already typed/changed something
    if (current) return prev;

    return {
      ...prev,
      contractDetails: {
        ...prev.contractDetails,
        transactionCertificateRef: ref
      }
    };
  });
}, [
  isLocalSupplyAmendment,
  formData?.transactionDetails?.originalCertificateNumber,
  setFormData
]);

  const handleCategoryChange = (e) => {
    if (lockedFromRef) return;
    const category = e.target.value;

    // reset category-specific fields for a clean UX
    update({
      contractCategory: category,
      number: '',
      description: '',
      purchaseOrderNumber: '',
      purchaseOrderDescription: '',
      hasPOContractNumber: '',
      value: '',
      displayValue: '',
       currency: 'UGX'
    });
  };

  const resetAll = () => {
    if (lockedFromRef) return;
    update({
      contractCategory: '',
      number: '',
      description: '',
      purchaseOrderNumber: '',
      purchaseOrderDescription: '',
      hasPOContractNumber: '',
      callOffOrderNumber: '',
      callOffOrderDescription: '',
      currency: '',
      value: '',
      displayValue: '',
      startDate: '',
      endDate: ''
    });
  };

  

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
        <DescriptionIcon sx={{ color: 'primary.main' }} />
        <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          Step&nbsp;4:&nbsp;Contract&nbsp;Details
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        {amendmentActive && (
          <Chip
            size="small"
            color="info"
            variant="outlined"
            icon={<LockOutlinedIcon />}
            label={lockedFromRef ? 'From Reference' : 'Editing'}
          />
        )}
        {amendmentActive && (
          <Tooltip title={lockedFromRef ? 'Allow editing of contract fields' : 'Restore values from reference and lock'}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<EditNoteIcon />}
              onClick={() => setLockedFromRef((s) => !s)}
              sx={{ ml: 1 }}
            >
              {lockedFromRef ? 'Edit' : 'Re-lock'}
            </Button>
          </Tooltip>
        )}
        <Tooltip title="Reset all fields">
          <span>
            <Button
              size="small"
              variant="outlined"
              startIcon={<RestartAltIcon />}
              onClick={resetAll}
              disabled={lockedFromRef}
            >
              Reset
            </Button>
          </span>
        </Tooltip>
        <Tooltip title="Instructions">
          <Button
            size="small"
            variant="outlined"
            startIcon={<InfoOutlinedIcon />}
            onClick={() => setInfoOpen(true)}
          >
            Info
          </Button>
        </Tooltip>
      </Box>

      {/* Accent bar */}
      <Box
        sx={{
          height: 3,
          width: '100%',
          background: 'linear-gradient(135deg,#1976d2 0%,#60a5fa 50%,#FFF9C4 100%)',
          mb: 2,
          borderRadius: 2
        }}
      />

      {/* Summary chips */}
      <Box sx={{ mb: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {contractDetails.contractCategory && (
          <Chip
            size="small"
            color="primary"
            variant="outlined"
            label={`Category: ${formatCategory(contractDetails.contractCategory)}`}
          />
        )}
        {contractDetails.currency && (
          <Chip
            size="small"
            variant="outlined"
            icon={<PaidIcon fontSize="small" />}
            label={`Currency: ${contractDetails.currency}`}
          />
        )}
        {amountFilled && (
          <Chip
            size="small"
            variant="outlined"
            icon={<ReceiptLongIcon fontSize="small" />}
            label={`Amount: ${pretty(contractDetails.value)}`}
          />
        )}
       {(contractDetails.startDate || contractDetails.endDate) && (
  <Chip
    size="small"
    variant="outlined"
    icon={<EventIcon fontSize="small" />}
    label={`${fmtDateDMY(contractDetails.startDate)} → ${fmtDateDMY(contractDetails.endDate)}`}
  />
)}

      </Box>

      {/* Body */}
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          borderRadius: 2,
          borderColor: (t) => alpha(t.palette.primary.main, 0.2),
          background: (t) => alpha(t.palette.primary.main, 0.03)
        }}
      >
        <Grid container spacing={1.5}>
          {/* Category */}
          <Grid item xs={12} sm={6}>
  <FormControl fullWidth size="small" required error={!contractDetails.contractCategory}>
    <InputLabel
      id="cat-lbl"
      sx={{
        fontWeight: 700,
        "& .MuiFormLabel-asterisk": {
          color: "error.main",
          fontWeight: 900,
          fontSize: "1.8em",
          lineHeight: 1,
          marginLeft: "6px",
          textShadow: "0 0 6px rgba(211,47,47,0.65), 0 0 14px rgba(211,47,47,0.35)",
          filter: "drop-shadow(0 0 6px rgba(211,47,47,0.35))",
          animation: "reqPulse 1.15s ease-in-out infinite"
        },
        "@keyframes reqPulse": {
          "0%": { transform: "translateY(-1px) scale(1.0)", opacity: 0.85 },
          "50%": { transform: "translateY(-1px) scale(1.18)", opacity: 1 },
          "100%": { transform: "translateY(-1px) scale(1.0)", opacity: 0.85 }
        }
      }}
    >
      Contract Category
    </InputLabel>

    <Select
      labelId="cat-lbl"
      label="Contract Category"
      value={contractDetails.contractCategory || ""}
      onChange={handleCategoryChange}
      disabled={lockedFromRef}
    >
      <MenuItem value="CONTRACT">Contract</MenuItem>
      <MenuItem value="PURCHASE_ORDER">Purchase Order</MenuItem>
      <MenuItem value="OTHERS">Others</MenuItem>
    </Select>
  </FormControl>
</Grid>

          {/* CONTRACT */}
          {isContract && (
            <>
              <Grid item xs={12} sm={6}>
                <TextField
                  size="small"
                  label="Contract Number *"
                  fullWidth
                  value={contractDetails.number || ''}
                  onChange={(e) => !lockedFromRef && update({ number: e.target.value })}
                  error={!(contractDetails.number || '').trim()}
                  disabled={lockedFromRef}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  size="small"
                  label="Contract Description *"
                  fullWidth
                  multiline
                  rows={2}
                  inputProps={{ maxLength: DESC_LIMIT }}
                  value={contractDetails.description || ''}
                  onChange={(e) => !lockedFromRef && update({ description: e.target.value })}
                  error={!(contractDetails.description || '').trim() || descLen > DESC_LIMIT}
                  helperText={`${descLen}/${DESC_LIMIT}`}
                  disabled={lockedFromRef}
                />
              </Grid>
            </>
          )}

          {/* PURCHASE ORDER */}
          {isPO && (
            <>
              <Grid item xs={12} sm={6}>
                <TextField
                  size="small"
                  label="Purchase Order Number *"
                  fullWidth
                  value={contractDetails.purchaseOrderNumber || ''}
                  onChange={(e) => !lockedFromRef && update({ purchaseOrderNumber: e.target.value })}
                  error={!(contractDetails.purchaseOrderNumber || '').trim()}
                  disabled={lockedFromRef}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  size="small"
                  label="Purchase Order Description *"
                  fullWidth
                  multiline
                  rows={2}
                  inputProps={{ maxLength: PO_DESC_LIMIT }}
                  value={contractDetails.purchaseOrderDescription || ''}
                  onChange={(e) => !lockedFromRef && update({ purchaseOrderDescription: e.target.value })}
                  error={poDescLen === 0 || poDescLen > PO_DESC_LIMIT}
                  helperText={`${poDescLen}/${PO_DESC_LIMIT}`}
                  disabled={lockedFromRef}
                />
              </Grid>

              {/* linked contract */}
              <Grid item xs={12}>
                <FormControl component="fieldset" sx={{ width: '100%' }}>
                  <Typography sx={{ fontWeight: 700, mb: 0.5 }}>
                    Is this Purchase Order linked to a Contract?
                  </Typography>
                  <RadioGroup
                    row
                    value={contractDetails.hasPOContractNumber || ''}
                    onChange={(e) =>
                      !lockedFromRef && update({ hasPOContractNumber: e.target.value, number: '' })
                    }
                  >
                    <FormControlLabel value="yes" control={<Radio size="small" disabled={lockedFromRef} />} label="Yes" />
                    <FormControlLabel value="no" control={<Radio size="small" disabled={lockedFromRef} />} label="No" />
                  </RadioGroup>
                </FormControl>
              </Grid>

              {contractDetails.hasPOContractNumber === 'yes' && (
                <Grid item xs={12} sm={6}>
                  <TextField
                    size="small"
                    label="Contract Number *"
                    fullWidth
                    value={contractDetails.number || ''}
                    onChange={(e) => !lockedFromRef && update({ number: e.target.value })}
                    error={!(contractDetails.number || '').trim()}
                    disabled={lockedFromRef}
                  />
                </Grid>
              )}
            </>
          )}

          {/* OTHERS */}
          {isOthers && (
            <>
              <Grid item xs={12} sm={6}>
                <TextField
                  size="small"
                  label="Reference Number *"
                  fullWidth
                  value={contractDetails.number || ''}
                  onChange={(e) => !lockedFromRef && update({ number: e.target.value })}
                  error={!(contractDetails.number || '').trim()}
                  disabled={lockedFromRef}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  size="small"
                  label="Description *"
                  fullWidth
                  multiline
                  rows={2}
                  inputProps={{ maxLength: DESC_LIMIT }}
                  value={contractDetails.description || ''}
                  onChange={(e) => !lockedFromRef && update({ description: e.target.value })}
                  error={!(contractDetails.description || '').trim() || descLen > DESC_LIMIT}
                  helperText={`${descLen}/${DESC_LIMIT}`}
                  disabled={lockedFromRef}
                />
              </Grid>
            </>
          )}

          {/* Call-off fields (optional) */}
          <Grid item xs={12} sm={6}>
            <TextField
              size="small"
              label="Call-off Order Number"
              fullWidth
              value={contractDetails.callOffOrderNumber || ''}
              onChange={(e) => !lockedFromRef && update({ callOffOrderNumber: e.target.value })}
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
              inputProps={{ maxLength: CO_DESC_LIMIT }}
              value={contractDetails.callOffOrderDescription || ''}
              onChange={(e) => !lockedFromRef && update({ callOffOrderDescription: e.target.value })}
              error={coDescLen > CO_DESC_LIMIT}
              helperText={`${coDescLen}/${CO_DESC_LIMIT}`}
              disabled={lockedFromRef}
            />
          </Grid>

          {/* Currency + Amount */}
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small" error={!currencyValid}>
              <InputLabel id="cur-lbl">Currency {isPO && '*'}</InputLabel>
              <Select
                labelId="cur-lbl"
                label={`Currency ${isPO ? '*' : ''}`}
                value={contractDetails.currency || ''}
                onChange={(e) => !lockedFromRef && update({ currency: e.target.value })}
                disabled={lockedFromRef}
              >
                {CURRENCY_OPTS.map((o) => (
                  <MenuItem key={o.value} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

     <Grid item xs={12} sm={6}>
  <TextField
    size="small"
    label="Amount"
    required={amountRequired}
    value={contractDetails.displayValue || ""}
    onChange={handleAmtChange}
    onBlur={handleAmtBlur}
    fullWidth
    error={!amountValid}
    helperText={
      <Box component="span" sx={{ display: "block" }}>
        {/* validation message */}
        {!amountValid
          ? "Required & numeric( Amount is mandatory to complete EFRIS deeming.)"
          : " "}

        {/* EFRIS note (keep only for PO or make always show — your call) */}
      
      </Box>
    }
    InputProps={{
      startAdornment: contractDetails.currency ? (
        <InputAdornment position="start">{contractDetails.currency}</InputAdornment>
      ) : undefined,
      inputMode: "decimal"
    }}
    disabled={lockedFromRef}
    InputLabelProps={{
      sx: {
        fontWeight: 700,

        "& .MuiFormLabel-asterisk": {
          color: "error.main",
          fontWeight: 900,

          // 🔥 pulse ONLY when required and still empty
          fontSize: (amountRequired && !amountFilled) ? "1.8em" : "1.35em",
          lineHeight: 1,
          marginLeft: "6px",
          transform: "translateY(-1px) scale(1.05)",
          textShadow: (amountRequired && !amountFilled)
            ? "0 0 6px rgba(211,47,47,0.65), 0 0 14px rgba(211,47,47,0.35)"
            : "0 0 4px rgba(211,47,47,0.35)",
          filter: (amountRequired && !amountFilled)
            ? "drop-shadow(0 0 6px rgba(211,47,47,0.35))"
            : "none",
          animation: (amountRequired && !amountFilled)
            ? "reqPulse 1.15s ease-in-out infinite"
            : "none"
        },

        "@keyframes reqPulse": {
          "0%": { transform: "translateY(-1px) scale(1.0)", opacity: 0.85 },
          "50%": { transform: "translateY(-1px) scale(1.18)", opacity: 1 },
          "100%": { transform: "translateY(-1px) scale(1.0)", opacity: 0.85 }
        }
      }
    }}
  />
</Grid>

          {/* Dates */}
   <Grid item xs={12} sm={6}>
  <TextField
    size="small"
    type="date"
    label="Start Date"
    required
    fullWidth
    InputLabelProps={{ shrink: true }}
    value={contractDetails.startDate || ''}
    onChange={(e) => !lockedFromRef && update({ startDate: e.target.value })}
    inputProps={{
      max: todayIso // prevents selecting future date in the picker
    }}
    error={(!lockedFromRef) && (startMissing || startInFuture)}
    helperText={
      startMissing
        ? 'Required'
        : startInFuture
          ? 'Start date cannot be in the future'
          : (contractDetails.startDate ? fmtDateDMY(contractDetails.startDate) : ' ')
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
    value={contractDetails.endDate || ''}
    onChange={(e) => !lockedFromRef && update({ endDate: e.target.value })}
    inputProps={{
      min: startDateIso || undefined // prevents selecting a date before start date
    }}
    error={(!lockedFromRef) && (endMissing || endBeforeStart)}
    helperText={
      endMissing
        ? 'Required'
        : endBeforeStart
          ? 'End date cannot be before start date'
          : (contractDetails.endDate ? fmtDateDMY(contractDetails.endDate) : ' ')
    }
    disabled={lockedFromRef}
  />
</Grid>


         {isLevel2 && (
  <Grid item xs={12}>
    <TextField
      size="small"
      label="EACOP Transaction Certificate Ref *"
      fullWidth
      value={contractDetails.transactionCertificateRef || ''}
      onChange={(e) =>
        !lockedFromRef && update({ transactionCertificateRef: e.target.value })
      }
      disabled={lockedFromRef}
      error={!txRefValid}
      helperText={
  !txRefValid
    ? 'Required for Level 2 contractors and must start with "EACOP".'
    : (isLocalSupplyAmendment
        ? 'Auto-filled from your validated EACOP reference; you may adjust if needed.'
        : ' ')
}

    />
    <Box sx={{ mt: 0.5 }}>
      <Chip
        size="small"
        icon={<TaskAltIcon />}
        label='Mandatory for Level 2 contractors .'
        sx={{ borderRadius: 1.5 }}
      />
    </Box>
  </Grid>
)}

        </Grid>
      </Paper>

      {/* Actions */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
        <Button variant="outlined" onClick={onBack}>
          Back
        </Button>
        <Button variant="contained" disabled={!isValid} onClick={onNext}>
          Next
        </Button>
      </Box>

      <Divider
        sx={{
          my: 2,
          height: 3,
          background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)'
        }}
      />

      {/* Info Dialog */}
      <Dialog
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        TransitionComponent={Slide}
        TransitionProps={{ direction: 'up' }}
        PaperProps={{
          sx: {
            borderRadius: 4,
            boxShadow: '0 8px 32px 0 #1976d220',
            minWidth: { xs: '92vw', sm: 520 },
            background: 'rgba(255,255,255,0.99)'
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5, mt: 2, px: 3 }}>
          <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1, fontSize: 30 }} />
          <DialogTitle
            sx={{
              p: 0,
              fontWeight: 800,
              fontSize: { xs: 18, sm: 22 },
              color: 'primary.main',
              letterSpacing: 0.2
            }}
          >
            Contract Details – Guide
          </DialogTitle>
        </Box>

        <Box
          sx={{
            height: 3,
            width: '100%',
            background: 'linear-gradient(93deg,#1976d2 40%,#FFF9C4 100%)',
            mb: 2,
            borderRadius: 2,
            boxShadow: '0 1px 7px #2196f33c'
          }}
        />

        <DialogContent dividers sx={{ pb: 2.5 }}>
         

          <InfoRow
            icon={<AssignmentIcon color="primary" />}
            title="1. Contract Category"
            body={
              <>
                • Select <strong>Contract</strong>, <strong>Purchase Order</strong> or <strong>Others</strong> first (when editing is enabled).
                <br />• Fields adjust automatically per category.
              </>
            }
          />

          <InfoRow
            icon={<PaidIcon color="success" />}
            title="2. Amount & Currency (PO)"
            body={
              <>
                • <strong>Currency</strong> and <strong>Amount</strong> are <em>mandatory</em> for POs.
                <br />
                <span style={{ color: '#d32f2f', fontWeight: 700 }}>• Ensure the amount is tax-inclusive.</span>
              </>
            }
          />

          <InfoRow
            icon={<DescriptionIcon color="action" />}
            title="3. Contract or Other Types"
            body={
              <>
                • Provide a <strong>Reference/Contract Number</strong> and a clear <strong>Description</strong>.
                <br />• Descriptions allow up to two lines for clarity.
              </>
            }
          />

          <InfoRow
            icon={<StarIcon sx={{ color: '#ff0000' }} />}
            title="4. Level 2 Contractors"
            body={
              <>
                • Quote your associated <strong>EACOP Transaction Certificate reference</strong> from your Level 1 contractor.
              </>
            }
          />

<Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 700, color: 'primary.dark' }}>
            For Amendment Mode
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            These fields are pre-filled from your original EACOP Reference Number. They are <b>locked</b> by default; click <i>Edit</i> to make changes if required.
          </Typography>
        </DialogContent>

        <DialogActions
          sx={{
            py: 1.5,
            bgcolor: 'grey.50',
            borderBottomLeftRadius: 4,
            borderBottomRightRadius: 4
          }}
        >
          <Button
            variant="contained"
            onClick={() => setInfoOpen(false)}
            sx={{ borderRadius: 2, fontWeight: 700, fontSize: 16, boxShadow: '0 2px 8px #1976d218' }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

/* ---------- Helpers ---------- */

function formatCategory(cat) {
  switch (cat) {
    case 'CONTRACT':
      return 'Contract';
    case 'PURCHASE_ORDER':
      return 'Purchase Order';
    case 'OTHERS':
      return 'Others';
    default:
      return cat || '—';
  }
}

function InfoRow({ icon, title, body }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
      <Box sx={{ mr: 1, mt: '3px' }}>{icon}</Box>
      <Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.2 }}>
          {title}
        </Typography>
        <Typography variant="body2">{body}</Typography>
      </Box>
    </Box>
  );
}
