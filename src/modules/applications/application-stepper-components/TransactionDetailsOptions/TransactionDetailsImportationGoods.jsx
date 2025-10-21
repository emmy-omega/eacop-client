import React, { useEffect, useMemo, useState } from 'react';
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
  OutlinedInput, InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  Snackbar,
  Alert,
  CircularProgress,
  Slide,
  LinearProgress,
  IconButton
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import NumbersIcon from '@mui/icons-material/Numbers';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
 import { getMeasureUnits } from 'modules/applications/apis/ApplicationsApis';

import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';


const CURRENCY_OPTIONS = [
  { value: 'UGX', label: 'UGX' },
  { value: 'USD', label: 'USD' },
  { value: 'TZS', label: 'TZS' }
];

const MODE_OPTIONS = ['AIR', 'ROAD', 'RAIL', 'SEA'];

const DUTY_DISPLAY = [
  'Value Added Tax',
  'Excise duty',
  'Withholding 0%',
  'Withholding 5%',
  'Withholding 10%',
  'Import duty',
  'Environmental levy',
  'Infrastructure Levy'
];


const DUTY_CODE_MAP = {
  'Value Added Tax': 'VAT',
  'Excise duty': 'EXCISE_DUTY',
  'Withholding 0%': 'WHT0',
  'Withholding 5%': 'WHT5',
  'Withholding 10%': 'WHT10',
  'Import duty': 'IMPORT_DUTY',
  'Environmental levy': 'ENVIRONMENT_LEVY',
  'Infrastructure Levy': 'INFRASTRUCTURE_LEVY'
};

const NUMERIC = /^\d+(\.\d+)?$/;
const EIGHT_DIGIT = /^\d{6}$/;
const DESC_LIMIT = 180;
const SlideTransition = (p) => <Slide {...p} direction="down" />;


const fmt = (n) =>
  n || n === 0 ? Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }) : '';

const toUpper = (v) => String(v || '').trim().toUpperCase();


const isValidProductItem = (rec) => {
  if (!rec) return false;
  const typeOk = String(rec.itemType || '').toUpperCase() === 'PRODUCT';
  if (!typeOk) return false;

  const code = String(rec.efrisCode || rec.hsCode || '').trim();
  const qty = Number(rec.quantity);
  const unit = Number(rec.unitPrice);

  const has =
    EIGHT_DIGIT.test(code) &&
    String(rec.measureUnit || '').trim() !== '' &&
    String(rec.currency || '').trim() !== '' &&
    String(rec.modeOfImportation || rec.mode || '').trim() !== '' &&
    !Number.isNaN(qty) &&
    qty > 0 &&
    !Number.isNaN(unit) &&
    unit >= 0 &&
    Array.isArray(rec.benefits) &&
    rec.benefits.length > 0;

  return has;
};

 // Measure units (code + description)


const normalizeItemToRow = (it) => {
  if (!isValidProductItem(it)) return null;
  const hs = String(it.efrisCode || it.hsCode).trim();
  return {
    efrisCode: hs,
    hsCode: hs,
    hsDesc: it.codeDescription || it.hsDesc || '',
    measureUnit: it.measureUnit,
    mode: toUpper(it.modeOfImportation || it.mode),
    quantity: String(+it.quantity),
    unitPrice: String(+it.unitPrice),
    total: String(Number((+it.quantity * +it.unitPrice).toFixed(2))),
    currency: it.currency,
    
    benefits: Array.isArray(it.benefits) ? it.benefits : [],
    desc: it.description || ''
  };
};

export default function TransactionDetailsImportationGoods({
  formData,
  setFormData,
  onNext,
  onBack
}) {
 
  const td = formData?.transactionDetails || {};
  const [startDate, setStartDate] = useState(td.transactionStartDate || '');
  const [endDate, setEndDate] = useState(td.transactionEndDate || '');
  const [description, setDescription] = useState(td.description || '');
  const initialRecords = useMemo(() => {
    const src = Array.isArray(td.transactionItems)
      ? td.transactionItems
      : Array.isArray(td.goodsRecords)
      ? td.goodsRecords
      : [];
    return src.map(normalizeItemToRow).filter(Boolean);
  }, [td]);

  const blank = {
    efrisCode: '',
    hsCode: '',
    hsDesc: '',
      measureUnit: '',        // human label
   measureUnitCode: '',    // code (value)
    mode: '',
    quantity: '',
    unitPrice: '',
    total: '',
    currency: '',
    duties: [],
    desc: ''
  };

  const [itemForm, setItemForm] = useState(blank);
  const [itemEditIdx, setItemEditIdx] = useState(-1);
  const [itemRecords, setItemRecords] = useState(initialRecords);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewRecord, setViewRecord] = useState(null);
  const [efrisLoading, setEfrisLoading] = useState(false);
  const [efrisError, setEfrisError] = useState(false);
   const [efrisValidated, setEfrisValidated] = useState(false);
 const [efrisErrorText, setEfrisErrorText] = useState('');
  const efrisCodeTrimmed = itemForm.efrisCode.trim();
  const isSix = EIGHT_DIGIT.test(efrisCodeTrimmed);
 const [units, setUnits] = useState([]);
 const descByValue = useMemo(() => {
   const m = new Map();
   for (const u of units) m.set(String(u.value), u.description);
   return m;
 }, [units]);
 const valueByDesc = useMemo(() => {
   const m = new Map();
   for (const u of units) m.set(u.description, String(u.value));
   return m;
 }, [units]);
 const unitOptions = useMemo(
   () => units.map((u) => ({ value: String(u.value), label: u.description })),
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
 useEffect(() => {
    const code = efrisCodeTrimmed;
    if (!code || !EIGHT_DIGIT.test(code)) {
      setEfrisLoading(false);
      setEfrisError(false);
      setEfrisErrorText('');
      setEfrisValidated(false);
      setItemForm((f) => ({ ...f, hsDesc: '', hsCode: f.efrisCode }));
      return;
    }
    let cancelled = false;
    setEfrisLoading(true);
    setEfrisError(false);
    setEfrisErrorText('');
    setEfrisValidated(false);

    const t = setTimeout(async () => {
      try {
        const resp = await ApplicationsApis.getHSCodeDesc(code);
        if (cancelled) return;
        // sample response: { status, message, data: [{hsCode, hsDescription, ...}, ...] }
        const arr = Array.isArray(resp?.data) ? resp.data : (Array.isArray(resp) ? resp : []);
        const first = arr[0] || {};
        const desc = first?.hsDescription || '';
        if (!desc) {
          setItemForm((f) => ({ ...f, hsDesc: '', hsCode: f.efrisCode }));
          setEfrisError(true);
          setEfrisErrorText('HS code not found.');
          setEfrisValidated(false);
        } else {
          setItemForm((f) => ({ ...f, hsDesc: desc, hsCode: f.efrisCode }));
          setEfrisError(false);
          setEfrisErrorText('');
          setEfrisValidated(true);
        }
      } catch (err) {
        if (cancelled) return;
        setItemForm((f) => ({ ...f, hsDesc: '', hsCode: f.efrisCode }));
        setEfrisError(true);
        setEfrisErrorText('Could not validate HS code. Try again.');
        setEfrisValidated(false);
      } finally {
        if (!cancelled) setEfrisLoading(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [efrisCodeTrimmed]);

  const hsHelperNode = (() => {
    if (efrisLoading) {
      return (
       <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'info.main' }}>
          <CircularProgress size={14} thickness={6} />
          <span>Validating…</span>
        </Box>
      );
    }
    if (itemForm.efrisCode) {
      if (!isSix || efrisError) {
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'error.main', fontWeight: 600 }}>
            <ErrorOutlineIcon fontSize="small" />
            <span>{efrisErrorText || (!isSix ? '6 digits required' : 'Invalid code')}</span>
          </Box>
        );
      }
      if (efrisValidated) {
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'success.main', fontWeight: 700 }}>
            <CheckCircleRoundedIcon fontSize="small" />
            <span>Code validated ✓</span>
          </Box>
        );
      }
    }
    return 'Enter 6-digit HS code';
  })();

  const measureUnitValid = Boolean(itemForm.measureUnit?.trim());
  const measureUnitHelperNode = (() => {
    if (!measureUnitValid) {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'error.main', fontWeight: 600 }}>
          <ErrorOutlineIcon fontSize="small" />
          <span>Required</span>
        </Box>
      );
    }
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'success.main', fontWeight: 700 }}>
        <CheckCircleRoundedIcon fontSize="small" />
        <span>Looks good ✓</span>
      </Box>
    );
  })();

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

 
  const dateWindowValid = useMemo(() => {
    if (!startDate || !endDate) return true;
    return new Date(endDate) >= new Date(startDate);
  }, [startDate, endDate]);

  const windowDays = useMemo(() => {
    if (!startDate || !endDate) return null;
    const ms = new Date(endDate).getTime() - new Date(startDate).getTime();
    if (Number.isNaN(ms) || ms < 0) return null;
    return Math.round(ms / (1000 * 60 * 60 * 24)) + 1;
  }, [startDate, endDate]);

  const computedAmount = useMemo(() => {
    const p = parseFloat(itemForm.unitPrice);
    const q = parseFloat(itemForm.quantity);
    return !Number.isNaN(p) && !Number.isNaN(q) ? p * q : 0;
  }, [itemForm.unitPrice, itemForm.quantity]);

  const currencies = useMemo(
    () => Array.from(new Set(itemRecords.map((r) => r.currency).filter(Boolean))),
    [itemRecords]
  );

  const grandTotal = useMemo(
    () =>
      itemRecords.reduce((acc, r) => {
        const amount = Number(r.total || (r.unitPrice || 0) * (r.quantity || 0));
        return acc + (Number.isFinite(amount) ? amount : 0);
      }, 0),
    [itemRecords]
  );

  const mainValid =
    !!startDate &&
    !!endDate &&
    dateWindowValid &&
    description.trim().length > 0 &&
    itemRecords.length > 0;

 
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'info' });
  const toast = (message, severity = 'info') => setSnack({ open: true, message, severity });
  const closeSnack = () => setSnack((s) => ({ ...s, open: false }));

  
  const clearForm = () => {
    setItemForm(blank);
    setItemEditIdx(-1);
  };

  const validateForm = () => {
       if (!EIGHT_DIGIT.test(itemForm.efrisCode)) return toast('HS code must be 6 digits', 'error');
    if (efrisError) return toast('HS/EFRIS code not recognised', 'error');
 if (!itemForm.measureUnitCode) return toast('Measure Unit is required', 'error');
    if (!itemForm.mode) return toast('Mode of importation is required', 'error');
    if (!itemForm.quantity || !NUMERIC.test(itemForm.quantity)) return toast('Quantity must be numeric', 'error');
    if (!itemForm.unitPrice || !NUMERIC.test(itemForm.unitPrice)) return toast('Unit price must be numeric', 'error');
    if (!itemForm.currency) return toast('Currency is required', 'error');
    if (!itemForm.duties || itemForm.duties.length === 0) return toast('Select at least one duty', 'error');
    if (itemForm.desc.length > DESC_LIMIT) return toast(`Description cannot exceed ${DESC_LIMIT} characters`, 'error');
    return true;
  };

  const pushRow = () => {
    if (validateForm() !== true) return;

    const benefits = itemForm.duties.map((d) => DUTY_CODE_MAP[d] ?? d);
    const row = {
      efrisCode: itemForm.efrisCode.trim(),
      hsCode: itemForm.efrisCode.trim(),
      hsDesc: itemForm.hsDesc,
         measureUnit: itemForm.measureUnit,          // label
     measureUnitCode: itemForm.measureUnitCode,  // code
      mode: toUpper(itemForm.mode),
      quantity: String(+itemForm.quantity),
      unitPrice: String(+itemForm.unitPrice),
      total: String(Number(computedAmount.toFixed(2))),
      currency: itemForm.currency,
      benefits,
      desc: itemForm.desc || ''
    };

    setItemRecords((prev) => {
      const copy = [...prev];
      if (itemEditIdx === -1) copy.push(row);
      else copy[itemEditIdx] = row;
      return copy;
    });

    clearForm();
    toast(itemEditIdx === -1 ? 'Goods record added.' : 'Goods record updated.', 'success');
  };

  const editRow = (idx) => {
    const r = itemRecords[idx];
    const code = r.measureUnitCode || (r.measureUnit ? valueByDesc.get(r.measureUnit) : '') || '';
    setItemForm({
      efrisCode: r.efrisCode,
      hsCode: r.hsCode,
      hsDesc: r.hsDesc,
      measureUnitCode: code,
     measureUnit: code ? (descByValue.get(String(code)) || r.measureUnit || '') : '',
      mode: r.mode,
      quantity: r.quantity,
      unitPrice: r.unitPrice,
      total: r.total,
      currency: r.currency,
      
      duties: Array.isArray(r.benefits)
        ? r.benefits.map((code) => {
            const entry = Object.entries(DUTY_CODE_MAP).find(([, c]) => c === code);
            return entry ? entry[0] : code;
          })
        : [],
      desc: r.desc || ''
    });
    setItemEditIdx(idx);
  };

  const deleteRow = (idx) => {
    setItemRecords((prev) => prev.filter((_, i) => i !== idx));
    toast('Record deleted.', 'info');
  };

  const copyRowSummary = async (row) => {
    try {
      const summary = `HS ${row.hsCode} • ${row.measureUnit} • ${row.mode} • ${row.currency} ${fmt(
        row.unitPrice
      )} × ${fmt(row.quantity)} = ${fmt(row.total)}`;
      await navigator.clipboard.writeText(summary);
      toast('Copied summary.', 'info');
    } catch {
      toast('Copy failed.', 'error');
    }
  };


 const mapToTransactionItems = () =>
    itemRecords.map((r) => ({
      itemType: 'Product',
      productType: 'GOODS',
      description: r.desc || '',
      efrisCode: r.efrisCode,
      hsCode: r.hsCode,
      codeDescription: r.hsDesc,
      modeOfImportation: r.mode,            // 'AIR' | 'ROAD' | 'RAIL' | 'SEA'
      measureUnit: r.measureUnit,
     measureUnitCode: r.measureUnitCode || '',
      currency: r.currency,
      unitPrice: Number(r.unitPrice),
      quantity: Number(r.quantity),
      amount: Number(r.total || (r.unitPrice || 0) * (r.quantity || 0)),
      customsDuty: 0,
      entryNumber: '',                       // optional; leave blank if you don't have it
      benefits: Array.isArray(r.benefits) ? r.benefits : [],
      benefitsBreakDown: (Array.isArray(r.benefits) ? r.benefits : []).map((b) => ({
       
        benefit: b,
        amount: 0,
       
        taxHead: b
      }))
     
    }));


  const [confirmOpen, setConfirmOpen] = useState(false);
  const openConfirm = () => {
    if (!mainValid) {
      if (!dateWindowValid) return toast('Fix date window (End date ≥ Start date).', 'error');
      if (!startDate || !endDate) return toast('Provide Start and End dates.', 'error');
      if (!description.trim()) return toast('Provide a short description.', 'error');
      return toast('Add at least one goods record.', 'error');
    }
    setConfirmOpen(true);
  };

  const proceed = () => {
    const payload = {
      referenceNo: formData.referenceNo || '',
      applicationPurpose: 'IMPORTATION_OF_GOODS',  
      verificationLevel: 'NONE',
  
      supplierDetails: formData.supplierDetails,
      clientDetails: formData.clientDetails,
      contractDetails: formData.contractDetails,
  
      transactionDetails: {
        description,
        transactionStartDate: startDate,
        transactionEndDate: endDate,
        originalCertificateNumber: '',
        countryOfUsage: formData.transactionDetails?.countryOfUsage || '',
        countryOfPerformance: formData.transactionDetails?.countryOfPerformance || '',
        isFirstTimeImport: 'Y',
        transactionItems: mapToTransactionItems()
      },
  
      attachments: formData.attachments ?? [],
      remarks: []                               
      
    };
  
    setFormData({ ...formData, finalPayload: payload });
    onNext();
  };
  
  return (
    <>
      <Box sx={{ p: 2 }}>
      
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, gap: 1 }}>
          <LocalShippingIcon sx={{ color: 'primary.main' }} />
          <Typography variant="h6" sx={{ fontWeight: 800, flexGrow: 1 }}>
            Transaction Details — Importation of Goods
          </Typography>

          <Tooltip title="Reset dates & description">
            <span>
              <Button
                size="small"
                variant="outlined"
                startIcon={<RestartAltIcon />}
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                  setDescription('');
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
              onClick={() =>
                toast('Fill in HS code, quantities, duties, and dates. You can edit items before submitting.', 'info')
              }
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
              label={`Window: ${startDate || '—'} → ${endDate || '—'}`}
            />
          )}
          {typeof windowDays === 'number' && (
            <Chip size="small" variant="outlined" label={`${windowDays} day${windowDays === 1 ? '' : 's'}`} />
          )}
          <Chip
            size="small"
            color={itemRecords.length ? 'success' : 'default'}
            variant="outlined"
            label={`Items: ${itemRecords.length}`}
          />
          {!!currencies.length && (
            <Chip
              size="small"
              icon={<LocalOfferIcon />}
              variant="outlined"
              label={currencies.length > 1 ? `Currencies: ${currencies.join(', ')}` : `Currency: ${currencies[0]}`}
              color={currencies.length > 1 ? 'warning' : 'default'}
            />
          )}
        </Box>

        {!dateWindowValid && (
          <Alert
            severity="warning"
            icon={<WarningAmberIcon />}
            sx={{ mb: 1, borderLeft: '4px solid', borderColor: 'warning.main' }}
          >
            End date cannot be before Start date.
          </Alert>
        )}

      
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            mb: 2,
            borderRadius: 2,
            borderColor: (t) => alpha(t.palette.primary.main, 0.2),
            background: (t) => alpha(t.palette.primary.main, 0.03)
          }}
        >
          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={6}>
              <TextField
                size="small"
                label="Start Date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                size="small"
                label="End Date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                error={!!startDate && !!endDate && !dateWindowValid}
                helperText={!!startDate && !!endDate && !dateWindowValid ? 'End date cannot be before Start date' : ' '}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                size="small"
                label="Description (tax-inclusive)"
                fullWidth
                multiline
                rows={3}
                inputProps={{ maxLength: DESC_LIMIT }}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                helperText={`${description.length}/${DESC_LIMIT}`}
              />
            </Grid>
          </Grid>
        </Paper>

       
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 3,
            borderRadius: 2,
            border: '1px dashed',
            borderColor: (t) => alpha(t.palette.primary.main, 0.35),
            background: (t) => alpha(t.palette.primary.main, 0.02)
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.25, gap: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, flexGrow: 1 }}>
              {itemEditIdx === -1 ? 'Add Goods Record' : 'Editing Goods Record'}
            </Typography>

            {itemEditIdx !== -1 && <Chip label="Editing" color="warning" size="small" />}

            <Tooltip title="Clear form">
              <span>
                <Button size="small" variant="text" startIcon={<RestartAltIcon />} onClick={clearForm}>
                  Clear
                </Button>
              </span>
            </Tooltip>
          </Box>

          {efrisLoading && <LinearProgress sx={{ mb: 1 }} />}

          <Grid container spacing={1.5}>
           <Grid item xs={12} sm={4} md={3}>
              <TextField
                id="hs-code"
                size="small"
              label="HS Code *"
                fullWidth
                value={itemForm.efrisCode}
                onChange={(e) =>
                  setItemForm((f) => ({ ...f, efrisCode: e.target.value.replace(/\D/g, '').slice(0, 6) }))
                }
                inputProps={{ inputMode: 'numeric', pattern: '\\d*', maxLength: 6, 'aria-live': 'polite' }}
                error={Boolean(itemForm.efrisCode && (!isSix || efrisError))}
                helperText={hsHelperNode}
                FormHelperTextProps={{ component: 'div', sx: { m: 0, mt: 0.5 } }}
               InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      {efrisLoading ? (
                       <CircularProgress size={16} thickness={6} />
                      ) : itemForm.efrisCode && isSix && efrisValidated && !efrisError ? (
                        <CheckCircleRoundedIcon color="success" fontSize="small" />
                      ) : itemForm.efrisCode && (!isSix || efrisError) ? (
                        <ErrorOutlineIcon color="error" fontSize="small" />
                      ) : null}
                    </InputAdornment>
                  )
                }}
                sx={{
                  '& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': {
                    borderColor:
                      itemForm.efrisCode && isSix && efrisValidated && !efrisError
                        ? 'success.main'
                        : itemForm.efrisCode && (!isSix || efrisError)
                        ? 'error.main'
                        : 'primary.main'
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor:
                      itemForm.efrisCode && isSix && efrisValidated && !efrisError
                        ? 'success.main'
                        : itemForm.efrisCode && (!isSix || efrisError)
                        ? 'error.main'
                        : 'primary.main'
                  },
                  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor:
                      itemForm.efrisCode && isSix && efrisValidated && !efrisError
                        ? 'success.main'
                        : itemForm.efrisCode && (!isSix || efrisError)
                        ? 'error.main'
                        : 'primary.main',
                    borderWidth: 2
                  },
                  '& .MuiInputLabel-root': {
                    color:
                      itemForm.efrisCode && isSix && efrisValidated && !efrisError
                        ? 'success.main'
                        : itemForm.efrisCode && (!isSix || efrisError)
                        ? 'error.main'
                        : 'primary.main'
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color:
                      itemForm.efrisCode && isSix && efrisValidated && !efrisError
                        ? 'success.main'
                        : itemForm.efrisCode && (!isSix || efrisError)
                        ? 'error.main'
                        : 'primary.main',
                    fontWeight: 700
                  }
                }}
              />
            </Grid>
           <Grid item xs={12} sm={8} md={5}>
              <TextField
                size="small"
                label="HS Description"
                fullWidth
                InputProps={{ readOnly: true }}
                value={itemForm.hsDesc}
              />
            </Grid>

       <Grid item xs={12} sm={6} md={3}>
   <FormControl fullWidth size="small" error={!itemForm.measureUnitCode}>
     <InputLabel id="uom">Measure Unit *</InputLabel>
     <Select
       labelId="uom"
       label="Measure Unit *"
       value={itemForm.measureUnitCode || ''}
       onChange={(e) => {
         const code = String(e.target.value || '');
         const desc = code ? (descByValue.get(code) || '') : '';
         setItemForm((f) => ({ ...f, measureUnitCode: code, measureUnit: desc }));
       }}
       input={<OutlinedInput label="Measure Unit *" />}
       renderValue={(val) => (val ? (descByValue.get(String(val)) || '') : '')}
     >
       {unitOptions.map((o) => (
         <MenuItem key={o.value} value={o.value}>
           {o.label}
         </MenuItem>
       ))}
     </Select>
     {!itemForm.measureUnitCode && <FormHelperText>Required</FormHelperText>}
  </FormControl>
 </Grid>

            <Grid item xs={6} sm={3} md={2}>
              <FormControl fullWidth size="small" error={!itemForm.mode} required>
                <InputLabel id="mode">Mode *</InputLabel>
                <Select
                  labelId="mode"
                  label="Mode *"
                  value={itemForm.mode}
                  onChange={(e) => setItemForm((f) => ({ ...f, mode: e.target.value }))}
                >
                  {MODE_OPTIONS.map((m) => (
                    <MenuItem key={m} value={m}>
                      {m}
                    </MenuItem>
                  ))}
                </Select>
                {!itemForm.mode && <FormHelperText>Required</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
              <TextField
                size="small"
                label="Quantity *"
                type="number"
                fullWidth
                value={itemForm.quantity}
                error={!itemForm.quantity}
                helperText={!itemForm.quantity ? 'Required' : ' '}
                onChange={(e) => setItemForm((f) => ({ ...f, quantity: e.target.value }))}
              />
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
              <TextField
                size="small"
                label="Unit Price *"
                type="number"
                fullWidth
                value={itemForm.unitPrice}
                error={!itemForm.unitPrice}
                helperText={!itemForm.unitPrice ? 'Required' : ' '}
                onChange={(e) => setItemForm((f) => ({ ...f, unitPrice: e.target.value }))}
              />
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
              <TextField size="small" label="Amount" fullWidth value={fmt(computedAmount)} InputProps={{ readOnly: true }} />
            </Grid>

            <Grid item xs={6} sm={3} md={2}>
              <FormControl fullWidth size="small" error={!itemForm.currency} required>
                <InputLabel id="cur">Currency *</InputLabel>
                <Select
                  labelId="cur"
                  label="Currency *"
                  value={itemForm.currency}
                  onChange={(e) => setItemForm((f) => ({ ...f, currency: e.target.value }))}
                >
                  {CURRENCY_OPTIONS.map((c) => (
                    <MenuItem key={c.value} value={c.value}>
                      {c.label}
                    </MenuItem>
                  ))}
                </Select>
                {!itemForm.currency && <FormHelperText>Required</FormHelperText>}
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth size="small" error={!itemForm.duties || itemForm.duties.length === 0} required>
                <InputLabel id="duty">Duty on Goods *</InputLabel>
                <Select
                  labelId="duty"
                  multiple
                  input={<OutlinedInput label="Duty on Goods *" />}
                  value={itemForm.duties}
                  onChange={(e) => {
                    const v = typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value;
                    setItemForm((f) => ({ ...f, duties: v }));
                  }}
                  renderValue={(sel) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {sel.map((d) => (
                        <Chip key={d} label={d} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {DUTY_DISPLAY.map((d) => (
                    <MenuItem key={d} value={d}>
                      {d}
                    </MenuItem>
                  ))}
                </Select>
                {(!itemForm.duties || itemForm.duties.length === 0) && (
                  <FormHelperText>Select at least one</FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                size="small"
                label="Item Description (optional)"
                fullWidth
                multiline
                rows={2}
                inputProps={{ maxLength: DESC_LIMIT }}
                value={itemForm.desc}
                onChange={(e) => setItemForm((f) => ({ ...f, desc: e.target.value }))}
                helperText={`${itemForm.desc.length}/${DESC_LIMIT}`}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Tooltip title="Copy line summary">
              <span>
                <Button
                  variant="text"
                  startIcon={<ContentCopyIcon />}
                  onClick={() =>
                    copyRowSummary({
                      ...itemForm,
                      hsCode: itemForm.efrisCode,
                      total: computedAmount
                    })
                  }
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
              disabled={efrisLoading}
              sx={{ minWidth: 140, fontWeight: 700, borderRadius: 2 }}
            >
              {itemEditIdx === -1 ? 'Add Goods' : 'Save Changes'}
            </Button>
          </Box>
        </Paper>

       
        {itemRecords.length ? (
          <TableContainer
            component={Paper}
            sx={{
              my: 3,
              borderRadius: 2,
              boxShadow: '0 2px 12px rgba(24,68,136,0.08)'
            }}
          >
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow
                  sx={{
                    '& th': {
                      bgcolor: 'primary.main',
                      color: '#fff',
                      fontWeight: 800,
                      py: 1
                    }
                  }}
                >
                  {[
                    '#',
                    'HS  Description',
                    'HS  Code',
                    'Measure',
                    'Qty',
                    'Unit Price',
                    'Amount',
                    'Currency',
                    'Mode',
                    'Benefits',
                    'Actions'
                  ].map((h) => (
                    <TableCell key={h}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {itemRecords.map((r, i) => (
                  <TableRow
                    key={`${r.hsCode}-${i}`}
                    hover
                    sx={{
                      '&:nth-of-type(odd)': (t) => ({
                        backgroundColor: alpha(t.palette.primary.light, 0.04)
                      })
                    }}
                  >
                    <TableCell>{i + 1}</TableCell>
                    <TableCell>{r.hsDesc || '—'}</TableCell>
                    <TableCell>{r.hsCode}</TableCell>
                    <TableCell>{r.measureUnit}</TableCell>
                    <TableCell>{fmt(r.quantity)}</TableCell>
                    <TableCell>{fmt(r.unitPrice)}</TableCell>
                    <TableCell>{fmt(r.total)}</TableCell>
                    <TableCell>{r.currency}</TableCell>
                    <TableCell>{r.mode}</TableCell>
                    <TableCell>{(r.benefits || []).join(', ') || '—'}</TableCell>
                    <TableCell>
                      <Tooltip title="View">
                        <IconButton
                          size="small"
                          onClick={() => {
                            setViewRecord(r);
                            setViewOpen(true);
                          }}
                          sx={{ mr: 0.5 }}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => editRow(i)} sx={{ mr: 0.5 }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => deleteRow(i)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
               
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Paper
            elevation={0}
            sx={{
              my: 3,
              py: 4,
              textAlign: 'center',
              fontStyle: 'italic',
              border: '1px dashed',
              borderColor: 'primary.light',
              color: 'text.secondary'
            }}
          >
            (No goods records — please add one above.)
          </Paper>
        )}

       
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Button variant="outlined" onClick={onBack}>
            Back
          </Button>
          <Tooltip
            title={
              !mainValid
                ? !dateWindowValid
                  ? 'Fix date window'
                  : !startDate || !endDate
                  ? 'Provide Start & End dates'
                  : !description.trim()
                  ? 'Provide a short description'
                  : 'Add at least one record'
                : ''
            }
          >
            <span>
              <Button variant="contained" disabled={!mainValid} onClick={openConfirm}>
                Next
              </Button>
            </span>
          </Tooltip>
        </Box>
      </Box>

     
      <ViewDialog open={viewOpen} onClose={() => setViewOpen(false)} record={viewRecord} />

     
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        maxWidth="sm"
        fullWidth
        TransitionComponent={SlideTransition}
        PaperProps={{
          sx: {
            borderRadius: 4,
            boxShadow: '0 24px 72px rgba(25,118,210,0.22)',
            background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(250,250,255,0.98) 100%)'
          }
        }}
      >
        <DialogTitle sx={{ pb: 1.5, pt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <InfoOutlinedIcon sx={{ color: 'primary.main' }} />
            <Typography variant="h6" component="span" sx={{ fontWeight: 800, letterSpacing: 0.2 }}>
              Confirm Submission
            </Typography>
            <Box sx={{ flex: 1 }} />
            <Tooltip title="Close (Esc)">
              <Button onClick={() => setConfirmOpen(false)} size="small" startIcon={<CloseIcon fontSize="small" />}>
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
            <Grid item xs={12} sm={4}>
              <Chip icon={<NumbersIcon />} label={`Items: ${itemRecords.length}`} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Chip icon={<NumbersIcon />} label={`Window: ${startDate || '—'} → ${endDate || '—'}`} />
            </Grid>
           
          </Grid>

          {!!grandTotal && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Estimated total (sum of line amounts): {fmt(grandTotal)}
            </Alert>
          )}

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
            onClick={() => setConfirmOpen(false)}
            startIcon={<CloseIcon />}
            variant="outlined"
            color="inherit"
            sx={{
              borderRadius: 2,
              fontWeight: 600,
              minWidth: 108,
              bgcolor: 'white',
              borderColor: '#eee',
              '&:hover': { bgcolor: '#f7f7f7' }
            }}
          >
            Cancel
          </Button>
          <Box sx={{ flex: 1 }} />
          <Button
            onClick={proceed}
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

   
      <Snackbar
        open={snack.open}
        autoHideDuration={3500}
        onClose={closeSnack}
        TransitionComponent={SlideTransition}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={closeSnack}
          severity={snack.severity}
          variant="filled"
          sx={{
            width: '100%',
            fontWeight: 600,
            fontSize: 15,
            boxShadow: 2,
            borderRadius: 2,
            background: snack.severity === 'error' ? 'linear-gradient(90deg,rgb(236,21,53) 0%,rgb(228,28,58) 100%)' : undefined
          }}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </>
  );
}

function ViewDialog({ open, onClose, record }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      TransitionComponent={Slide}
      TransitionProps={{ direction: 'up' }}
      PaperProps={{
        sx: {
          borderRadius: 4,
          boxShadow: '0 24px 72px rgba(25,118,210,0.22)',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(250,250,255,0.98) 100%)'
        }
      }}
    >
      <DialogTitle sx={{ pb: 1.5, pt: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <InfoOutlinedIcon sx={{ color: 'primary.main' }} />
          <Typography variant="h6" component="span" sx={{ fontWeight: 800, letterSpacing: 0.2 }}>
            Goods Record Details
          </Typography>
          <Box sx={{ flex: 1 }} />
          <Tooltip title="Close (Esc)">
            <Button onClick={onClose} size="small" startIcon={<CloseIcon fontSize="small" />}>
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
        {record ? (
          <Grid container spacing={1.5}>
            {[
              ['HS  Code', record.hsCode || '—'],
              ['HS  Description', record.hsDesc || '—'],
              ['Measure Unit', record.measureUnit || '—'],
              ['Mode of Importation', record.mode || '—'],
              ['Quantity', fmt(record.quantity) || '—'],
              ['Unit Price', fmt(record.unitPrice) || '—'],
              ['Amount', fmt(record.total) || '—'],
              ['Currency', record.currency || '—'],
              ['Item Description', record.desc || '—']
            ].map(([label, value]) => (
              <Grid key={label} item xs={12} sm={6}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 0.25 }}>
                  {label}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, backgroundColor: 'grey.100', p: 1, borderRadius: 1 }}>
                  {value}
                </Typography>
              </Grid>
            ))}

            <Grid item xs={12}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                Duties / Benefits
              </Typography>
              {Array.isArray(record.benefits) && record.benefits.length > 0 ? (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                  {record.benefits.map((b) => (
                    <Chip key={b} label={b} size="small" icon={<LocalOfferIcon />} variant="outlined" />
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.disabled' }}>
                  —
                </Typography>
              )}
            </Grid>
          </Grid>
        ) : (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            No record selected.
          </Typography>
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
        <Box sx={{ flex: 1 }} />
        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            borderRadius: 2,
            fontWeight: 700,
            minWidth: 120,
            boxShadow: '0 2px 10px rgba(25,118,210,0.18)',
            background: 'linear-gradient(93deg,#2463eb 40%,#1976d2 100%)',
            '&:hover': { background: 'linear-gradient(93deg,#1976d2 10%,#2463eb 100%)' }
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
