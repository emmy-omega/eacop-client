// src/modules/applications/application-stepper-components/ContractDetailsStep.jsx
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

const CURRENCY_OPTS = [
  { value: 'UGX', label: 'UGX' },
  { value: 'USD', label: 'USD' },
  { value: 'TZS', label: 'TZS' }
];

// Accepts plain digits with optional commas and a decimal part (e.g. 12,345.67)
const NUMERIC = /^(\d{1,3}(,\d{3})*(\.\d+)?|\d+(\.\d+)?)$/;

const DESC_LIMIT = 180;
const PO_DESC_LIMIT = 180;
const CO_DESC_LIMIT = 180;

export default function ContractDetailsStep({ formData, setFormData, onNext, onBack }) {
  const { contractDetails = {}, supplierDetails } = formData;
  const [infoOpen, setInfoOpen] = useState(false);

  const isContract = contractDetails.contractCategory === 'CONTRACT';
  const isPO = contractDetails.contractCategory === 'PURCHASE_ORDER';
  const isOthers = contractDetails.contractCategory === 'OTHERS';

  const amountFilled =
    contractDetails.value !== '' && contractDetails.value !== undefined && contractDetails.value !== null;

  // Amount is required + numeric for PO, numeric (if provided) for others
  const amountValid = amountFilled ? NUMERIC.test(contractDetails.displayValue || '') : !isPO;
  const currencyValid = isPO ? (contractDetails.currency ?? '') !== '' : true;

  const dateValid = useMemo(() => {
    const { startDate, endDate } = contractDetails;
    return !(startDate && endDate) || new Date(endDate) >= new Date(startDate);
  }, [contractDetails]);

  const descLen = (contractDetails.description || '').length;
  const poDescLen = (contractDetails.purchaseOrderDescription || '').length;
  const coDescLen = (contractDetails.callOffOrderDescription || '').length;

  let isValid = !!contractDetails.contractCategory && currencyValid && amountValid && dateValid;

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

  const pretty = (v) =>
    v === '' || v === undefined || v === null ? '' : Number(v).toLocaleString('en-US');

  const sanitizeAmount = (input) => input.replace(/,/g, '');

  const handleAmtChange = (e) => {
    const raw = sanitizeAmount(e.target.value);
    if (raw === '' || NUMERIC.test(raw)) {
      update({
        value: raw === '' ? '' : Number(raw),
        displayValue: e.target.value
      });
    }
  };

  const handleAmtBlur = () => {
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

  const handleCategoryChange = (e) => {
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
      currency: ''
    });
  };

  const resetAll = () => {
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

  const isLevel2 =
    (formData?.supplierDetails?.applicantLevel || '').toUpperCase() === 'L2';

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
        <DescriptionIcon sx={{ color: 'primary.main' }} />
        <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          Step&nbsp;4:&nbsp;Contract&nbsp;Details
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <Tooltip title="Reset all fields">
          <span>
            <Button
              size="small"
              variant="outlined"
              startIcon={<RestartAltIcon />}
              onClick={resetAll}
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
            label={`${contractDetails.startDate || '—'} → ${contractDetails.endDate || '—'}`}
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
            <FormControl fullWidth size="small" error={!contractDetails.contractCategory}>
              <InputLabel id="cat-lbl">Contract Category *</InputLabel>
              <Select
                labelId="cat-lbl"
                label="Contract Category *"
                value={contractDetails.contractCategory || ''}
                onChange={handleCategoryChange}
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
                  onChange={(e) => update({ number: e.target.value })}
                  error={!(contractDetails.number || '').trim()}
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
                  onChange={(e) => update({ description: e.target.value })}
                  error={!(contractDetails.description || '').trim() || descLen > DESC_LIMIT}
                  helperText={`${descLen}/${DESC_LIMIT}`}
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
                  onChange={(e) => update({ purchaseOrderNumber: e.target.value })}
                  error={!(contractDetails.purchaseOrderNumber || '').trim()}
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
                  onChange={(e) => update({ purchaseOrderDescription: e.target.value })}
                  error={poDescLen === 0 || poDescLen > PO_DESC_LIMIT}
                  helperText={`${poDescLen}/${PO_DESC_LIMIT}`}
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
                      update({ hasPOContractNumber: e.target.value, number: '' })
                    }
                  >
                    <FormControlLabel value="yes" control={<Radio size="small" />} label="Yes" />
                    <FormControlLabel value="no" control={<Radio size="small" />} label="No" />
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
                    onChange={(e) => update({ number: e.target.value })}
                    error={!(contractDetails.number || '').trim()}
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
                  onChange={(e) => update({ number: e.target.value })}
                  error={!(contractDetails.number || '').trim()}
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
                  onChange={(e) => update({ description: e.target.value })}
                  error={!(contractDetails.description || '').trim() || descLen > DESC_LIMIT}
                  helperText={`${descLen}/${DESC_LIMIT}`}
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
              onChange={(e) => update({ callOffOrderNumber: e.target.value })}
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
              onChange={(e) => update({ callOffOrderDescription: e.target.value })}
              error={coDescLen > CO_DESC_LIMIT}
              helperText={`${coDescLen}/${CO_DESC_LIMIT}`}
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
                onChange={(e) => update({ currency: e.target.value })}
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
              label={`Amount ${isPO ? '*' : ''}`}
              value={contractDetails.displayValue || ''}
              onChange={handleAmtChange}
              onBlur={handleAmtBlur}
              fullWidth
              error={!amountValid}
              helperText={!amountValid ? (isPO ? 'Required & numeric' : 'Numeric value') : ' '}
              InputProps={{
                startAdornment: contractDetails.currency ? (
                  <InputAdornment position="start">{contractDetails.currency}</InputAdornment>
                ) : undefined,
                inputMode: 'decimal'
              }}
            />
          </Grid>

          {/* Dates */}
          <Grid item xs={12} sm={6}>
            <TextField
              size="small"
              type="date"
              label="Start Date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={contractDetails.startDate || ''}
              onChange={(e) => update({ startDate: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              size="small"
              type="date"
              label="End Date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={contractDetails.endDate || ''}
              onChange={(e) => update({ endDate: e.target.value })}
              error={!dateValid}
              helperText={!dateValid ? 'End date cannot be before start date' : ' '}
            />
          </Grid>

          {/* Level 2 contractors note */}
          {isLevel2 && (
            <Grid item xs={12}>
              <TextField
                size="small"
                label="EACOP Transaction Certificate Ref"
                fullWidth
                value={contractDetails.transactionCertificateRef || ''}
                onChange={(e) => update({ transactionCertificateRef: e.target.value })}
              />
              <Box sx={{ mt: 0.5 }}>
                <Chip
                  size="small"
                  icon={<TaskAltIcon />}
                  label="Required for Level 2 contractors"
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
          <Typography variant="body2" sx={{ mb: 2 }}>
            Please follow the instructions carefully when filling the <strong>Contract Details</strong> section:
          </Typography>

          {/* 1. Contract Category */}
          <InfoRow
            icon={<AssignmentIcon color="primary" />}
            title="1. Contract Category"
            body={
              <>
                • Select <strong>Contract</strong>, <strong>Purchase Order</strong> or <strong>Others</strong> first.
                <br />• Fields adjust automatically per category.
                <br />• <em>This selection is mandatory to proceed.</em>
              </>
            }
          />

          {/* 2. PO */}
          <InfoRow
            icon={<PaidIcon color="success" />}
            title="2. Fields for Purchase Orders"
            body={
              <>
                • <strong>Currency</strong> and <strong>Amount</strong> are <em>mandatory</em> for POs.
                <br />• Indicate if the PO references a Contract; if yes, provide the contract number.
                <br />
                <span style={{ color: '#d32f2f', fontWeight: 700 }}>• Ensure the amount is tax-exclusive.</span>
              </>
            }
          />

          {/* 3. Contract / Others */}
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

          {/* 4. Level 2 */}
          <InfoRow
            icon={<StarIcon sx={{ color: '#ff0000' }} />}
            title="4. Special Note for Level 2 Contractors"
            body={
              <>
                • If you’re a <strong>Level 2 Contractor</strong>, quote your associated{' '}
                <strong>EACOP Transaction Certificate reference</strong> from your Level 1 contractor.
                <br />• This is required for traceability.
              </>
            }
          />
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
