import React, { useEffect, useMemo, useState} from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  FormHelperText,
  Divider,
  Paper,
  Chip,
  OutlinedInput,
  Tooltip,InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  CircularProgress,
  Snackbar,
  Alert
} from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';

import { Slide } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import NumbersIcon from '@mui/icons-material/Numbers';
import DescriptionIcon from '@mui/icons-material/Description';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import  ChecklistIcon  from '@mui/icons-material/Checklist';

import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';
import TransactionsTableLocalSuppliesFirstTime from 'modules/applications/tables/TransactionsTableLocalSuppliesFirstTime';
import TransactionRecordDialog from 'modules/applications/modals/TransactionRecordDialog';
import { getMeasureUnits } from 'modules/applications/apis/ApplicationsApis';
const USAGE_OPTIONS = ['Uganda', 'Tanzania', 'Uganda and Tanzania'];
const CURRENCY_OPTIONS = [
  { value: 'UGX', label: 'UGX' },
  { value: 'TZS', label: 'TZS' },
  { value: 'USD', label: 'USD' }
];
const TAX_OPTIONS = ['VAT', 'EXCISE_DUTY'];
const PRODUCT_TYPES = [
  { value: 'GOODS', label: 'Goods' },
  { value: 'SERVICES', label: 'Service' }
];

const NUMERIC = /^\d+(\.\d+)?$/;
const EIGHT_DIGIT = /^\d{8}$/;

const BULK_CACHE_KEY = 'lsft-bulk-items';

const TAX_LABELS = {
  VAT: 'VAT',
  EXCISE_DUTY: 'Excise Duty',
  // WHT0: 'WithHolding 0%',
  // WHT5: 'WithHolding 5%',
  // WHT10: 'WithHolding 10%'
};
const DESC_LIMIT = 200;
const FIELD_LABELS = {
  efrisCode: 'EFRIS Code',
  
  codeDescription: 'EFRIS Code Description',  // ✅ this is what we send
  taxBenefits: 'Tax Benefits'
};

// --- date display helpers (store ISO, format in UI) ---
const toLocalDate = (iso) => {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d); // local midnight, avoids TZ shifts
};

const formatDMY = (iso) => {
  const dt = toLocalDate(iso);
  return dt
    ? dt.toLocaleDateString(undefined, { day: '2-digit', month: 'long', year: 'numeric' })
    : '—';
};

const fmt = (n) => (n || n === 0 ? Number(n).toLocaleString('en-US') : '');

const isValidProductItem = (rec) => {
    if (!rec) return false;
    const typeOk = String(rec.itemType || '').toUpperCase() === 'PRODUCT';
    if (!typeOk) return false;
  
    const eightDigits = /^\d{8}$/;
    const qty = Number(rec.quantity);
    const unit = Number(rec.unitPrice);
  
    const has =
      eightDigits.test(String(rec.efrisCode || '')) &&
      String(rec.measureUnit || '').trim() !== '' &&
      String(rec.currency || '').trim() !== '' &&
      !Number.isNaN(qty) && qty > 0 &&
      !Number.isNaN(unit) && unit >= 0 &&
    Array.isArray(rec.benefits) && rec.benefits.length === 1;
  
    return has;
  };
  

function SlideTransition(props) {
  return <Slide {...props} direction="down" />;
}

export default function TransactionDetailsLocalSuppliesFirstTime({
  formData,
  setFormData,
  onNext,
  onBack,
  navigateToBulkUpload
}) {
 
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  const [countryOfUsage, setCountryOfUsage] = useState('');
  const [countryOfPerformance, setCountryOfPerformance] = useState('');
// Units from API: [{ typeCode, value, description }]
const [units, setUnits] = useState([]);
  const [attemptedNext, setAttemptedNext] = useState(false);
// ✅ pull contract window + currency from previous step (ContractDetailsStep)
const contractStartIso = (formData?.contractDetails?.startDate || '').trim(); // YYYY-MM-DD
const contractEndIso   = (formData?.contractDetails?.endDate || '').trim();   // YYYY-MM-DD

// default currency for line items from previous step
const contractCurrency =
  (formData?.contractDetails?.currency || 'UGX').trim();

// helper: is contract window present?
const contractWindowPresent = !!contractStartIso && !!contractEndIso;
// Build lookups
const descByValue = useMemo(() => {
  const m = new Map();
  for (const u of units) m.set(String(u.value), u.description);
  return m;
}, [units]);
useEffect(() => {
  // only auto-fill when user hasn't already selected currency
  setItemForm((prev) => {
    if ((prev.currency || '').trim()) return prev;
    return { ...prev, currency: contractCurrency || 'UGX' };
  });
}, [contractCurrency]);
const valueByDesc = useMemo(() => {
  const m = new Map();
  for (const u of units) m.set(u.description, String(u.value));
  return m;
}, [units]);

// Dropdown options: value = code, label = description
const unitOptions = useMemo(
  () => units.map(u => ({ value: String(u.value), label: u.description })),
  [units]
);

// Load units once
useEffect(() => {
  const controller = new AbortController();
  getMeasureUnits(controller.signal)
    .then((data) => setUnits(Array.isArray(data) ? data : []))
    .catch((e) => console.error('[TransactionDetails] getMeasureUnits error:', e));
  return () => controller.abort();
}, []);

 
  const [itemRecords, setItemRecords] = useState([]);
  const blank = {
    productType: 'GOODS',
    efrisCode: '',
    efrisDesc: '',
    hsCode: '',
    measureUnit: '',
    measureUnitCode: '',
    currency: contractCurrency || 'UGX',
    unitPrice: '',
    quantity: '',
    description: '',
    benefits: []
  };
  const [itemForm, setItemForm] = useState(blank);
  const [itemEditIdx, setItemEditIdx] = useState(-1);


  const [efrisLoading, setEfrisLoading] = useState(false);
  const [efrisError, setEfrisError] = useState(false);
  const efrisCodeTrimmed = itemForm.efrisCode.trim();
  const [efrisErrorText, setEfrisErrorText] = useState('');
const [efrisValidated, setEfrisValidated] = useState(false);

  const isEight    = EIGHT_DIGIT.test(itemForm.efrisCode);
const isInvalid  = !!itemForm.efrisCode && (!isEight || efrisError);
const isValid    = !!itemForm.efrisCode && isEight && efrisValidated && !efrisError && !efrisLoading;
  const [infoOpen, setInfoOpen] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [deleteIdx, setDeleteIdx] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [proceedOpen, setProceedOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'error' });


useEffect(() => {
    if (!formData?.transactionDetails) return;
    const t = formData.transactionDetails;
  
    setStartDate(t.transactionStartDate || '');
    setEndDate(t.transactionEndDate || '');
    setDescription(t.description || '');
    setCountryOfUsage(t.countryOfUsage || '');
    setCountryOfPerformance(t.countryOfPerformance || '');
  
    const items = Array.isArray(t.transactionItems) ? t.transactionItems : [];
    const validProducts = items.filter(isValidProductItem);
  
    setItemRecords(validProducts); 
  }, [formData]);
  

 
  useEffect(() => {
    const raw = localStorage.getItem(BULK_CACHE_KEY);
    if (raw) {
      try {
        const bulk = JSON.parse(raw);
        setItemRecords(bulk);
      } catch {}
      localStorage.removeItem(BULK_CACHE_KEY);
    }
  }, []);

  
 // Strict EFRIS validator: requires 8 digits + a positive match from API
useEffect(() => {
  const code = efrisCodeTrimmed;

  // reset when code is empty or not 8 digits
  if (!code || !EIGHT_DIGIT.test(code)) {
    setEfrisLoading(false);
    setEfrisError(false);
    setEfrisErrorText('');
    setEfrisValidated(false);
    setItemForm((f) => ({ ...f, efrisDesc: '', hsCode: '' }));
    return;
  }

  let cancelled = false;
  setEfrisLoading(true);
  setEfrisError(false);
  setEfrisErrorText('');
  setEfrisValidated(false);

  const t = setTimeout(async () => {
    try {
      const data = await ApplicationsApis.getEfrisCodeDesc(code);

      // Guard against late responses for older codes
      if (cancelled || code !== (itemForm.efrisCode || '').trim()) return;

      // Try common name/code properties; adjust if your API returns different keys
      const name =
        data?.commodityCategoryName ||
        data?.description ||
        data?.name ||
        '';
      const hs =
        data?.hsCode ||
        data?.commodityCategoryCode ||
        data?.code ||
        '';

      if (!name) {
        // Not found / invalid
        setItemForm((f) => ({ ...f, efrisDesc: '', hsCode: '' }));
        setEfrisError(true);
        setEfrisErrorText('EFRIS code not found. Please check the 8-digit code.');
        setEfrisValidated(false);
      } else {
        // Valid
        setItemForm((f) => ({ ...f, efrisDesc: name, hsCode: hs }));
        setEfrisError(false);
        setEfrisErrorText('');
        setEfrisValidated(true);
      }
    } catch (err) {
      if (cancelled) return;
      setItemForm((f) => ({ ...f, efrisDesc: '', hsCode: '' }));
      setEfrisError(true);
      setEfrisErrorText(
        String(err?.message || '').includes('404')
          ? 'EFRIS code not found.'
          : 'Could not validate EFRIS code. Try again.'
      );
      setEfrisValidated(false);
    } finally {
      if (!cancelled) setEfrisLoading(false);
    }
  }, 350);

  return () => {
    cancelled = true;
    clearTimeout(t);
  };
}, [efrisCodeTrimmed]); // eslint-disable-line react-hooks/exhaustive-deps


 
  const computedAmount = useMemo(() => {
    const p = parseFloat(itemForm.unitPrice);
    const q = parseFloat(itemForm.quantity);
    return !Number.isNaN(p) && !Number.isNaN(q) ? p * q : 0;
  }, [itemForm.unitPrice, itemForm.quantity]);
    // --- description length helpers (header + item) ---
  const descLen = description ? description.length : 0;
  const itemDescLen = itemForm.description ? itemForm.description.length : 0;


  const dateWindowValid = useMemo(() => {
    if (!startDate || !endDate) return true;
    return toLocalDate(endDate) >= toLocalDate(startDate);
  }, [startDate, endDate]);
  
// ✅ Transaction dates must fall within Contract period
const txWithinContract = useMemo(() => {
  // if contract dates not present, don't hard-crash UI; block later in proceed
  if (!contractWindowPresent) return true;

  // only validate when tx dates exist
  const txStart = startDate ? toLocalDate(startDate) : null;
  const txEnd   = endDate ? toLocalDate(endDate) : null;

  const cStart = toLocalDate(contractStartIso);
  const cEnd   = toLocalDate(contractEndIso);

  // start date must be within contract
  const startOk =
    !txStart ? true : (txStart >= cStart && txStart <= cEnd);

  // strongly recommended: end date must also be within contract
  const endOk =
    !txEnd ? true : (txEnd >= cStart && txEnd <= cEnd);

  return startOk && endOk;
}, [startDate, endDate, contractStartIso, contractEndIso, contractWindowPresent]);
  const windowDays = useMemo(() => {
    if (!startDate || !endDate) return null;
    const ms = new Date(endDate).getTime() - new Date(startDate).getTime();
    if (Number.isNaN(ms) || ms < 0) return null;
    return Math.round(ms / (1000 * 60 * 60 * 24)) + 1;
  }, [startDate, endDate]);
// ✅ ADD: local "today" in YYYY-MM-DD (avoids UTC shift issues)
const todayIso = useMemo(() => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}, []);

// ✅ ADD: max allowed for START date = min(contractEnd, today)
const startDateMaxIso = useMemo(() => {
  if (!contractEndIso) return todayIso;

  const cEnd = toLocalDate(contractEndIso);
  const tdy = toLocalDate(todayIso);

  // if contract ends before today -> cap at contract end
  return cEnd && tdy && cEnd < tdy ? contractEndIso : todayIso;
}, [contractEndIso, todayIso]);

// ✅ ADD: start date must not be in future
const startNotFuture = useMemo(() => {
  if (!startDate) return true;
  return toLocalDate(startDate) <= toLocalDate(todayIso);
}, [startDate, todayIso]);
  const currencies = useMemo(
    () => Array.from(new Set(itemRecords.map((r) => r.currency).filter(Boolean))),
    [itemRecords]
  );
  const grandTotal = useMemo(
    () =>
      itemRecords.reduce((acc, r) => acc + (typeof r.amount === 'number' ? r.amount : (r.unitPrice || 0) * (r.quantity || 0)), 0),
    [itemRecords]
  );

  
  const showSnackbar = (message, severity = 'error') => setSnackbar({ open: true, message, severity });
  const closeSnackbar = () => setSnackbar((s) => ({ ...s, open: false }));

  
  const isItemValid = () => {
    if (!itemForm.efrisCode) return showSnackbar('EFRIS code required');
  if (!EIGHT_DIGIT.test(itemForm.efrisCode))
    return showSnackbar('EFRIS code must be 8 digits');

  if (efrisLoading)
    return showSnackbar('Please wait for EFRIS validation to complete.');
  if (!efrisValidated)
    return showSnackbar(efrisErrorText || 'EFRIS code not found or not validated.');
        if (!itemForm.measureUnitCode) return showSnackbar('Measure Unit required');
          if (itemForm.description && itemForm.description.length > DESC_LIMIT) {
      return showSnackbar(`Item description must not exceed ${DESC_LIMIT} characters.`);
    }
    if (!itemForm.currency) return showSnackbar('Currency required');
    if (!itemForm.quantity || !NUMERIC.test(itemForm.quantity)) return showSnackbar('Quantity must be numeric');
    if (itemForm.unitPrice && !NUMERIC.test(itemForm.unitPrice)) return showSnackbar('Unit Price must be numeric');
    if (!Array.isArray(itemForm.benefits) || itemForm.benefits.length !== 1) {
      return showSnackbar('Select exactly one Tax Type');
    }
    return true;
  };
const syncTransactionDetailsToPayload = (updatedItems) => {
  setFormData((prev) => ({
    ...prev,
    transactionDetails: {
      ...(prev.transactionDetails || {}),
      description,
      transactionStartDate: startDate,
      transactionEndDate: endDate,
      countryOfUsage,
      countryOfPerformance,
      isFirstTimeImport: 'Y',
      transactionItems: updatedItems
    }
  }));
};

  
  const pushRow = () => {
  if (!isItemValid()) return;

  const row = {
    itemType: 'Product',
    productType: itemForm.productType,
    efrisCode: itemForm.efrisCode.trim(),
    hsCode: itemForm.hsCode,
    codeDescription: itemForm.efrisDesc,  // ✅ EFRIS Description → codeDescription
   measureUnit: String(itemForm.measureUnitCode || ''), // ✅ send code/value
    currency: itemForm.currency,
    unitPrice: +itemForm.unitPrice || 0,
    quantity: +itemForm.quantity || 0,
    amount: computedAmount,
    description: itemForm.description,    // ✅ Item Description stays here
    benefits: [...itemForm.benefits],
  };

  // build the new records array
  const updatedRecords = (() => {
    const copy = [...itemRecords];
    if (itemEditIdx === -1) copy.push(row);
    else copy[itemEditIdx] = row;
    return copy;
  })();

  // update local table
setItemRecords(updatedRecords);

// 🔄 sync all transaction details (header + lines) to payload
syncTransactionDetailsToPayload(updatedRecords);


  // reset form
 setItemForm({ ...blank, currency: contractCurrency || 'UGX' });
  setItemEditIdx(-1);
  showSnackbar(itemEditIdx === -1 ? 'Item added.' : 'Item updated.', 'success');
};


  const editRow = (idx) => {
   const r = itemRecords[idx];
const rawMu = String(r.measureUnit || '');

// If rawMu is already a valid code, use it. Otherwise treat it as description and map to code.
const code =
  r.measureUnitCode ||
  (descByValue.has(rawMu) ? rawMu : valueByDesc.get(rawMu)) ||
  '';
setItemForm({
  productType: r.productType,
  efrisCode: r.efrisCode,
  efrisDesc: r.codeDescription || '',
  hsCode: r.hsCode,
  measureUnitCode: code,
  measureUnit: code ? (descByValue.get(code) || '') : '', // ✅ description for UI
  currency: r.currency,
  unitPrice: String(r.unitPrice ?? ''),
  quantity: String(r.quantity ?? ''),
  description: r.description || '',
  benefits: [...r.benefits]
});

    setItemEditIdx(idx);
  };

  const handleViewRow = (row) => {
    setViewItem(row);
    setViewOpen(true);
  };

 
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Enter' && (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA')) {
        e.preventDefault();
        pushRow();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    
  }, [itemForm, itemEditIdx]);

 const periodPresent = !!startDate && !!endDate;
const mainValid =
  itemRecords.length > 0 &&
  periodPresent &&
  dateWindowValid &&
  txWithinContract &&
  contractWindowPresent; // contract must exist (previous step)


const handleProceed = () => {
  setAttemptedNext(true);

  // ✅ contract window must exist (previous step)
  if (!contractWindowPresent) {
    showSnackbar('Contract period is missing. Please go back and enter Contract Start/End dates.');
    return;
  }

  if (!startDate || !endDate) {
    showSnackbar('Transaction period is required: select Start Date and End Date.');
    return;
  }
// ✅ ADD: start date must be today or earlier (EFRIS processing requirement)
if (startDate && toLocalDate(startDate) > toLocalDate(todayIso)) {
  showSnackbar(
    `Transaction Start Date cannot be after today (${formatDMY(todayIso)}). This is required for EFRIS processing.`
  );
  return;
}
  if (!dateWindowValid) {
    showSnackbar('End date cannot be before start date.');
    return;
  }

  if (!txWithinContract) {
    showSnackbar(
      `Transaction dates must fall within the Contract period (${formatDMY(contractStartIso)} → ${formatDMY(contractEndIso)}).`
    );
    return;
  }

  if (itemRecords.length < 1) {
    showSnackbar('Add at least one item.');
    return;
  }

  // ensure latest header + items are in parent payload
  syncTransactionDetailsToPayload(itemRecords);
  setProceedOpen(true);
};

const helperNode = (() => {
  if (efrisLoading) {
    return (
      <Box sx={{ display:'flex', alignItems:'center', gap:1, color:'info.main' }}>
        <CircularProgress size={14} thickness={6} />
        <span>Validating…</span>
      </Box>
    );
  }
  if (isValid) {
    return (
      <Box sx={{ display:'flex', alignItems:'center', gap:0.75, color:'success.main', fontWeight:700 }}>
        <CheckCircleRoundedIcon fontSize="small" />
        <span>Code validated ✓</span>
      </Box>
    );
  }
  if (isInvalid) {
    return (
      <Box sx={{ display:'flex', alignItems:'center', gap:0.75, color:'error.main', fontWeight:600 }}>
        <ErrorOutlineIcon fontSize="small" />
        <span>{efrisErrorText || (!isEight ? '8 digits required' : 'Invalid code')}</span>
      </Box>
    );
  }
  return itemForm.efrisCode ? '8 digits required' : 'Enter 8-digit code';
})();
  return (
    <>
      <Box sx={{ p: 2 }}>
    
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, gap: 1 }}>
          <LocalShippingIcon sx={{ color: 'primary.main' }} />
          <Typography variant="h6" sx={{ fontWeight: 800, flexGrow: 1 }}>
            Transaction Details – Local Supplies (First-Time)
          </Typography>

          <Tooltip title="Reset all filters & dates">
            <span>
              <Button
                size="small"
                variant="outlined"
                startIcon={<RestartAltIcon />}
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                  setDescription('');
                  setCountryOfUsage('');
                  setCountryOfPerformance('');
                   setAttemptedNext(false); 
                }}
              >
                Reset
              </Button>
            </span>
          </Tooltip>

          <Tooltip title="Help / Guidance">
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

      
        <Box
          sx={{
            height: 3,
            mb: 2,
            borderRadius: 2,
            background: 'linear-gradient(135deg,#1976d2 0%,#60a5fa 50%,#FFF9C4 100%)'
          }}
        />

       
        <Box sx={{ mb: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {(startDate || endDate) && (
            <Chip
            size="small"
            variant="outlined"
            icon={<NumbersIcon />}
            label={`Window: ${formatDMY(startDate)} → ${formatDMY(endDate)}`}
          />
          
          )}
          {typeof windowDays === 'number' && <Chip size="small" variant="outlined" label={`${windowDays} day${windowDays === 1 ? '' : 's'}`} />}
          <Chip size="small" color={itemRecords.length ? 'success' : 'default'} variant="outlined" label={`Items: ${itemRecords.length}`} />
         
        </Box>

        {!dateWindowValid && (
          <Alert severity="warning" sx={{ mb: 1, borderLeft: '4px solid', borderColor: 'warning.main' }}>
            End date cannot be before start date.
          </Alert>
        )}

     
        <Grid container spacing={1.5}>
        <Grid item xs={12} sm={4}>
<TextField
  size="small"
  label="Start Date *"
  type="date"
  fullWidth
  required
  InputLabelProps={{ shrink: true }}
  value={startDate}
  onChange={(e) => setStartDate(e.target.value)}
  inputProps={{
    min: contractStartIso || undefined,
    max: startDateMaxIso || undefined // ✅ CHANGE: cap to today/contractEnd
  }}
  error={
    (attemptedNext && !startDate) ||
    (contractWindowPresent && !!startDate && !txWithinContract) ||
    (!!startDate && !startNotFuture) // ✅ ADD: no future
  }
  helperText={
    attemptedNext && !startDate
      ? 'Start date is required (EFRIS validation requirement).'
      : !!startDate && !startNotFuture
      ? `Start date cannot be in the future. Required for EFRIS processing (max ${formatDMY(todayIso)}).`
      : contractWindowPresent &&
        !!startDate &&
        !(toLocalDate(startDate) >= toLocalDate(contractStartIso) &&
          toLocalDate(startDate) <= toLocalDate(contractEndIso))
      ? `Must be within contract period (${formatDMY(contractStartIso)} → ${formatDMY(contractEndIso)}).`
      : startDate
      ? `${formatDMY(startDate)} — EFRIS requires start date to be today or earlier.`
      : ' '
  }
/>
</Grid>

<Grid item xs={12} sm={4}>
<TextField
  size="small"
  label="End Date *"
  type="date"
  fullWidth
  required
  InputLabelProps={{ shrink: true }}
  value={endDate}
  onChange={(e) => setEndDate(e.target.value)}
  inputProps={{
    min: startDate || contractStartIso || undefined,
    max: contractEndIso || undefined
  }}
  error={
    (attemptedNext && !endDate) ||
    (!dateWindowValid && !!startDate && !!endDate) ||
    (contractWindowPresent && !!endDate && !txWithinContract)
  }
  helperText={
    attemptedNext && !endDate
      ? 'End date is required'
      : !dateWindowValid && !!startDate && !!endDate
      ? 'End date cannot be before start date'
      : contractWindowPresent && !!endDate && !(toLocalDate(endDate) >= toLocalDate(contractStartIso) && toLocalDate(endDate) <= toLocalDate(contractEndIso))
      ? `Must be within contract period (${formatDMY(contractStartIso)} → ${formatDMY(contractEndIso)})`
      : endDate
      ? formatDMY(endDate)
      : ' '
  }
/>
</Grid>

          <Grid item xs={12} sm={4}>
           <TextField
  size="small"
  label="Description (optional)"
  multiline
  rows={2}
  fullWidth
  value={description}
  inputProps={{ maxLength: DESC_LIMIT }}
  onChange={(e) => {
    const value = (e.target.value || '').slice(0, DESC_LIMIT);
    setDescription(value);
  }}
  helperText={`${descLen}/${DESC_LIMIT}`}
/>

          </Grid>

          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel id="usage">Country of Usage</InputLabel>
              <Select
                labelId="usage"
                label="Country of Usage"
                value={countryOfUsage}
                onChange={(e) => setCountryOfUsage(e.target.value)}
              >
                {USAGE_OPTIONS.map((o) => (
                  <MenuItem key={o} value={o}>
                    {o}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel id="perf">Country of Performance</InputLabel>
              <Select
                labelId="perf"
                label="Country of Performance"
                value={countryOfPerformance}
                onChange={(e) => setCountryOfPerformance(e.target.value)}
              >
                {USAGE_OPTIONS.map((o) => (
                  <MenuItem key={o} value={o}>
                    {o}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4} sx={{ display: 'flex', alignItems: 'flex-end' }}>
            <Button variant="outlined" onClick={navigateToBulkUpload}>
              Bulk Upload Items
            </Button>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

      
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 3,
            borderRadius: 2,
            border: '1px dashed',
            borderColor: 'rgba(25,118,210,0.35)',
            background: 'rgba(25,118,210,0.02)'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.25, gap: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, flexGrow: 1 }}>
              {itemEditIdx === -1 ? 'Add Good / Service Record' : 'Editing Record'}
            </Typography>
            {itemEditIdx !== -1 && <Chip label="Editing" color="warning" size="small" />}
            <Tooltip title="Clear form">
              <span>
                <Button
                  size="small"
                  variant="text"
                  startIcon={<RestartAltIcon />}
                  onClick={() => {
                    setItemForm({ ...blank, currency: contractCurrency || 'UGX' });
                    setItemEditIdx(-1);
                  }}
                >
                  Clear
                </Button>
              </span>
            </Tooltip>
          </Box>

          <Grid container spacing={1.5}>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel id="ptype">Product Type</InputLabel>
                <Select
                  labelId="ptype"
                  label="Product Type"
                  value={itemForm.productType}
                  onChange={(e) => setItemForm({ ...itemForm, productType: e.target.value })}
                >
                  {PRODUCT_TYPES.map(({ value, label }) => (
                    <MenuItem key={value} value={value}>
                      {label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
   <TextField
  id="efris-code"
  size="small"
  label="EFRIS Code *"
  fullWidth
  value={itemForm.efrisCode}
  onChange={(e) =>
    setItemForm({
      ...itemForm,
      efrisCode: e.target.value.replace(/\D/g, '').slice(0, 8)
    })
  }
  inputProps={{
    inputMode: 'numeric',
    pattern: '\\d*',
    maxLength: 8,
    'aria-live': 'polite'
  }}
  error={isInvalid}
  helperText={helperNode}
  FormHelperTextProps={{ component: 'div', sx: { m: 0, mt: 0.5 } }}
  InputProps={{
    endAdornment: (
      <InputAdornment position="end">
        {efrisLoading ? (
          <CircularProgress size={16} thickness={6} />
        ) : isValid ? (
          <CheckCircleRoundedIcon color="success" fontSize="small" />
        ) : isInvalid ? (
          <ErrorOutlineIcon color="error" fontSize="small" />
        ) : null}
      </InputAdornment>
    ),
  }}
  sx={{
    // outline color (default/hover/focus) → success/error/primary
    '& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': {
      borderColor: isValid ? 'success.main' : isInvalid ? 'error.main' : 'primary.main',
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: isValid ? 'success.main' : isInvalid ? 'error.main' : 'primary.main',
    },
    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: isValid ? 'success.main' : isInvalid ? 'error.main' : 'primary.main',
      borderWidth: 2,
    },
    // label color follows state too
    '& .MuiInputLabel-root': {
      color: isValid ? 'success.main' : isInvalid ? 'error.main' : 'primary.main',
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: isValid ? 'success.main' : isInvalid ? 'error.main' : 'primary.main',
      fontWeight: 700,
    },
  }}
/>

            </Grid>

            <Grid item xs={12} md={6}>
              <TextField size="small" label="EFRIS Description" fullWidth InputProps={{ readOnly: true }} value={itemForm.efrisDesc} />
            </Grid>

            <Grid item xs={12}>
             <TextField
  size="small"
  label="Item Description (optional)"
  multiline
  rows={2}
  fullWidth
  value={itemForm.description}
  inputProps={{ maxLength: DESC_LIMIT }}
  onChange={(e) => {
    const value = (e.target.value || '').slice(0, DESC_LIMIT);
    setItemForm((prev) => ({
      ...prev,
      description: value
    }));
  }}
  helperText={`${itemDescLen}/${DESC_LIMIT}`}
/>

            </Grid>

        <Grid item xs={12} sm={6} md={3}>
  <Autocomplete
    size="small"
    fullWidth
    options={unitOptions} // [{ value, label }]
    getOptionLabel={(option) => option?.label || ''}
    // current value: find by code
    value={
      unitOptions.find((o) => o.value === String(itemForm.measureUnitCode || '')) || null
    }
    onChange={(_, newValue) => {
      const code = newValue?.value || '';
      const desc = newValue?.label || '';
      setItemForm((prev) => ({
        ...prev,
        measureUnitCode: code,
        measureUnit: desc
      }));
    }}
    isOptionEqualToValue={(option, value) =>
      option.value === (value?.value || value)
    }
    // nicer dropdown: show description + code
    renderOption={(props, option) => (
      <li {...props}>
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography variant="body2">{option.label}</Typography>
          <Typography variant="caption" color="text.secondary">
            Code: {option.value}
          </Typography>
        </Box>
      </li>
    )}
    renderInput={(params) => (
      <TextField
        {...params}
        label="Measure Unit *"
        required
        error={!itemForm.measureUnitCode}
        helperText={!itemForm.measureUnitCode ? 'This field is required' : ' '}
      />
    )}
  />
</Grid>



            <Grid item xs={6} sm={3} md={2}>
              <FormControl fullWidth size="small" error={!itemForm.currency}>
                <InputLabel id="cur">Currency *</InputLabel>
                <Select
                  labelId="cur"
                  label="Currency *"
                  value={itemForm.currency}
                  onChange={(e) => setItemForm({ ...itemForm, currency: e.target.value })}
                >
                  {CURRENCY_OPTIONS.map((o) => (
                    <MenuItem key={o.value} value={o.value}>
                      {o.label}
                    </MenuItem>
                  ))}
                </Select>
                {!itemForm.currency && <FormHelperText>Currency is required</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
              <TextField
                size="small"
                label="Unit Price"
                type="number"
                fullWidth
                value={itemForm.unitPrice}
                error={!itemForm.unitPrice}
                helperText={!itemForm.unitPrice ? 'Unit Price is required' : ' '}
                onChange={(e) => setItemForm({ ...itemForm, unitPrice: e.target.value })}
              />
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
              <TextField
                size="small"
                label="Quantity *"
                type="number"
                fullWidth
                value={itemForm.quantity}
                error={!itemForm.quantity}
                helperText={!itemForm.quantity ? 'Provide quantity' : ' '}
                onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })}
              />
            </Grid>

            <Grid item xs={6} sm={3} md={3}>
              <TextField size="small" label="Amount" fullWidth value={fmt(computedAmount)} InputProps={{ readOnly: true }} />
            </Grid>

            <Grid item xs={12}>
  <FormControl
    fullWidth
    size="small"
    error={!itemForm.benefits || itemForm.benefits.length !== 1}
  >
    <InputLabel id="tax-type">Tax Type for Exemption *</InputLabel>
    <Select
      labelId="tax-type"
      label="Tax Type *"
      // single value in UI, still keep array in state
      value={itemForm.benefits?.[0] ?? ''}
      onChange={(e) =>
        setItemForm({
          ...itemForm,
          benefits: e.target.value ? [e.target.value] : []
        })
      }
    >
      {TAX_OPTIONS.map((t) => (
        <MenuItem key={t} value={t}>
          {TAX_LABELS[t] || t}
        </MenuItem>
      ))}
    </Select>
    {(!itemForm.benefits || itemForm.benefits.length !== 1) && (
      <FormHelperText>Select exactly one tax type</FormHelperText>
    )}
  </FormControl>
</Grid>

          </Grid>

          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Tooltip title="Copy line summary">
              <span>
                <Button
                  variant="text"
                  startIcon={<ContentCopyIcon />}
                  onClick={async () => {
                    try {
                      const summary = `${itemForm.productType} • ${itemForm.efrisCode} • ${itemForm.measureUnit} • ${itemForm.currency} ${itemForm.unitPrice} × ${itemForm.quantity}`;
                      await navigator.clipboard.writeText(summary);
                      showSnackbar('Copied summary.', 'info');
                    } catch {
                      showSnackbar('Copy failed.', 'error');
                    }
                  }}
                  disabled={!itemForm.efrisCode}
                >
                  Copy
                </Button>
              </span>
            </Tooltip>
            <Button
              variant="contained"
              onClick={pushRow}
              startIcon={itemEditIdx !== -1 ? <EditIcon /> : undefined}
              disabled={efrisLoading || !efrisValidated}
              sx={{ minWidth: 140, fontWeight: 700, borderRadius: 2 }}
            >
              {itemEditIdx === -1 ? 'Add Record' : 'Save Changes'}
            </Button>
          </Box>
        </Paper>

       
        {itemRecords.length ? (
          <TransactionsTableLocalSuppliesFirstTime
            itemRecords={itemRecords}
            onEditRow={(i) => editRow(i)}
            onViewRow={handleViewRow}
            onDeleteRow={(i) => {
              setDeleteIdx(i);
              setDeleteOpen(true);
            }}
          />
        ) : (
          <Paper
            elevation={0}
            sx={{
              py: 4,
              mb: 2,
              border: '1px dashed',
              borderColor: 'primary.light',
              textAlign: 'center',
              color: 'text.secondary',
              fontStyle: 'italic'
            }}
          >
            (No transaction items – please add one above.)
          </Paper>
        )}

      
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Button variant="outlined" onClick={onBack}>
            Back
          </Button>
         <Tooltip
  title={
    !mainValid
      ? (!startDate || !endDate
          ? 'Select Start Date and End Date'
          : !dateWindowValid
          ? 'Fix date window'
          : 'Add at least one item')
      : ''
  }
>
            <span>
              <Button variant="contained" disabled={!mainValid} onClick={handleProceed}>
                Next
              </Button>
            </span>
          </Tooltip>
        </Box>

        <Divider
          sx={{
            my: 2,
            height: 3,
            background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)'
          }}
        />

      
        <TransactionRecordDialog
          open={viewOpen}
          onClose={() => setViewOpen(false)}
          record={viewItem}
          title="Transaction Record Details"
          FIELD_LABELS={FIELD_LABELS}
          TAX_LABELS={TAX_LABELS}
          applicationPurpose={formData?.applicationPurpose} 
        />

      
        <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth aria-labelledby="delete-confirm-title">
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
            <InfoOutlinedIcon sx={{ color: 'error.main', mr: 1 }} />
            <DialogTitle id="delete-confirm-title" sx={{ p: 0, fontWeight: 800, fontSize: { xs: 18, sm: 20 } }}>
              Confirm Deletion
            </DialogTitle>
          </Box>
          <Box
            sx={{
              height: 2,
              width: '100%',
              background: 'linear-gradient(135deg, #f44336 0%, #FFCDD2 100%)',
              mb: 2
            }}
          />
          <DialogContent dividers>
            <DialogContentText sx={{ fontSize: 15, lineHeight: 1.6 }}>
              Are you sure you want to delete this record? This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ bgcolor: 'grey.50' }}>
            <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button
  variant="contained"
  color="error"
 onClick={() => {
  const updated = itemRecords.filter((_, i) => i !== deleteIdx);

  // update local table
  setItemRecords(updated);

  // 🔄 sync all transaction details (header + lines) to payload
  syncTransactionDetailsToPayload(updated);

  setDeleteOpen(false);
  showSnackbar('Record deleted.', 'info');
}}

>
  Delete
</Button>

          </DialogActions>
        </Dialog>

       
        <Dialog
          open={proceedOpen}
          onClose={() => setProceedOpen(false)}
          maxWidth="sm"
          fullWidth
          TransitionComponent={Slide}
          aria-labelledby="proceed-confirm-title"
          PaperProps={{
            sx: {
              borderRadius: 4,
              boxShadow: '0 24px 72px rgba(25,118,210,0.22)',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(250,250,255,0.98) 100%)'
            }
          }}
        >
          <DialogTitle id="proceed-confirm-title" sx={{ pb: 1.5, pt: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <InfoOutlinedIcon sx={{ color: 'primary.main' }} />
              <Typography variant="h6" component="span" sx={{ fontWeight: 800, letterSpacing: 0.2 }}>
                Confirm Submission
              </Typography>
              <Box sx={{ flex: 1 }} />
              <Tooltip title="Close (Esc)">
                <Button onClick={() => setProceedOpen(false)} size="small" startIcon={<CloseIcon fontSize="small" />}>
                  Close
                </Button>
              </Tooltip>
            </Box>
            <Box
              sx={{
                mt: 1.25,
                height: 3,
                width: '100%',
                background: 'linear-gradient(93deg,#1976d2 0%,#60a5fa 50%,#FFF9C4 100%)',
                borderRadius: 2,
                boxShadow: '0 1px 7px #2196f33c'
              }}
            />
          </DialogTitle>

          <DialogContent dividers sx={{ pt: 2 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1.4,
                p: 2,
                mb: 2,
                borderRadius: 3,
                bgcolor: 'rgba(33,150,243,0.06)',
                border: '1px dashed rgba(33,150,243,0.35)'
              }}
            >
              <CheckCircleIcon color="primary" sx={{ fontSize: 28, mt: '2px' }} />
              <DialogContentText sx={{ fontSize: 15.5, lineHeight: 1.7 }}>
                You’re about to submit the transaction details for processing. Please review and confirm.
              </DialogContentText>
            </Box>

         
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6} md={3}>
                <Chip icon={<ChecklistIcon />} label={`Items: ${itemRecords.length}`} />
              </Grid>
             
              
            </Grid>

            {currencies.length > 1 && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                You have multiple currencies in your items. Ensure this is intentional and supported by your contract.
              </Alert>
            )}
          </DialogContent>

          <DialogActions
            sx={{
              py: 2,
              px: 2.5,
              bgcolor: 'rgba(245,245,245,0.6)',
              borderTop: '1px solid rgba(0,0,0,0.08)',
              borderBottomLeftRadius: 16,
              borderBottomRightRadius: 16
            }}
          >
            <Button
              onClick={() => setProceedOpen(false)}
              startIcon={<CloseIcon />}
              variant="outlined"
              color="inherit"
              sx={{ borderRadius: 2, fontWeight: 600, minWidth: 108, bgcolor: 'white', borderColor: '#eee', '&:hover': { bgcolor: '#f7f7f7' } }}
            >
              Cancel
            </Button>
            <Box sx={{ flex: 1 }} />
            <Button
              onClick={() => {
                setProceedOpen(false);
                onNext();
              }}
              startIcon={<CheckCircleIcon />}
              variant="contained"
              color="primary"
              autoFocus
              sx={{
                borderRadius: 2,
                fontWeight: 700,
                minWidth: 140,
                fontSize: 16,
                boxShadow: '0 2px 10px rgba(25,118,210,0.18)',
                background: 'linear-gradient(93deg,#2463eb 40%,#1976d2 100%)',
                '&:hover': { background: 'linear-gradient(93deg,#1976d2 10%,#2463eb 100%)' }
              }}
            >
              Proceed
            </Button>
          </DialogActions>
        </Dialog>
      </Box>

     
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={closeSnackbar}
        TransitionComponent={SlideTransition}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbar.severity}
          sx={{
            width: '100%',
            fontWeight: 600,
            fontSize: 15,
            boxShadow: 2,
            borderRadius: 2,
            background: snackbar.severity === 'error' ? 'linear-gradient(90deg,rgb(236,21,53) 0%,rgb(228,28,58) 100%)' : undefined
          }}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
