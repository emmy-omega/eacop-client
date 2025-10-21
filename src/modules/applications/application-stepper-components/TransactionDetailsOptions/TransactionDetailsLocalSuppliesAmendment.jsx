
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
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  CircularProgress,
  Snackbar,
  Alert
} from '@mui/material';
import { Slide } from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

import VisibilityIcon from '@mui/icons-material/Visibility';
import CloseIcon from '@mui/icons-material/Close';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import NumbersIcon from '@mui/icons-material/Numbers';
import DescriptionIcon from '@mui/icons-material/Description';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import ChecklistIcon from '@mui/icons-material/Checklist';
import SearchIcon from '@mui/icons-material/Search';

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

const BULK_CACHE_KEY = 'lsam-bulk-items'; 

const TAX_LABELS = {
  VAT: 'VAT',
  EXCISE_DUTY: 'Excise Duty'
  // ,
  // WHT0: 'WithHolding 0%',
  // WHT5: 'WithHolding 5%',
  // WHT10: 'WithHolding 10%'
};

const FIELD_LABELS = {
  efrisCode: 'EFRIS/HS Code',
  hsCode: 'HS/EFRIS Code Description',
  hsCodeDescription: 'HS/EFRIS Code Description',
  efrisCodeDescription: 'HS/EFRIS Code Description',
  taxBenefits: 'Tax Benefits'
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
    Array.isArray(rec.benefits) && rec.benefits.length > 0;

  return has;
};


const MOCK_MODE = true;
const MOCK_DELAY_MS = 650;
const MOCK_APPS = [
  {
    ref: 'EACOP-REF-001',
    transactionDetails: {
      transactionStartDate: '2025-08-01',
      transactionEndDate: '2025-09-15',
      description: 'Supply of pipes (tax exclusive)',
      countryOfUsage: 'Uganda',
      countryOfPerformance: 'Uganda and Tanzania',
      transactionItems: [
        {
          itemType: 'Product',
          productType: 'GOODS',
          efrisCode: '12345678',
          hsCode: 'HS-PIPE',
          measureUnit: 'PCS',
          currency: 'USD',
          unitPrice: 1200,
          quantity: 10,
          amount: 12000,
          description: 'High-grade pipeline sections',
          benefits: ['VAT', 'WHT5']
        }
      ]
    }
  },
  {
    ref: 'EACOP-REF-ABC',
    transactionDetails: {
      transactionStartDate: '2025-07-10',
      transactionEndDate: '2025-08-30',
      description: 'Local transport and warehousing services',
      countryOfUsage: 'Tanzania',
      countryOfPerformance: 'Tanzania',
      transactionItems: []
    }
  }
];


function SlideTransition(props) {
  return <Slide {...props} direction="down" />;
}

export default function TransactionDetailsLocalSuppliesAmendment({
  formData,
  setFormData,
  onNext,
  onBack,
  navigateToBulkUpload
}) {

  const [referenceNo, setReferenceNo] = useState('');

 
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  const [countryOfUsage, setCountryOfUsage] = useState('');
  const [countryOfPerformance, setCountryOfPerformance] = useState('');
  const [itemRecords, setItemRecords] = useState([]);
  const blank = {
    productType: 'GOODS',
    efrisCode: '',
    efrisDesc: '',
    hsCode: '',
    measureUnit: '',
    currency: '',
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
  const [infoOpen, setInfoOpen] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [deleteIdx, setDeleteIdx] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [proceedOpen, setProceedOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'error' });
 const [efrisValidated, setEfrisValidated] = useState(false);
 const [efrisErrorText, setEfrisErrorText] = useState('');
 const isEight = EIGHT_DIGIT.test(itemForm.efrisCode);

  useEffect(() => {
    if (!formData?.transactionDetails) return;
    const t = formData.transactionDetails;

    setReferenceNo(t.referenceNo || '');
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


 useEffect(() => {
    const code = efrisCodeTrimmed;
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
        if (cancelled) return;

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
          setItemForm((f) => ({ ...f, efrisDesc: '', hsCode: '' }));
          setEfrisError(true);
          setEfrisErrorText('EFRIS code not found. Please check the 8-digit code.');
          setEfrisValidated(false);
        } else {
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
  }, [efrisCodeTrimmed]);

 const efrisHelperNode = (() => {
   if (efrisLoading) {
     return (
       <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'info.main' }}>
         <CircularProgress size={14} thickness={6} />
         <span>Validating…</span>
       </Box>
     );
   }
   if (itemForm.efrisCode) {
     if (!isEight || efrisError) {
       return (
         <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'error.main', fontWeight: 600 }}>
           <ErrorOutlineIcon fontSize="small" />
           <span>{efrisErrorText || (!isEight ? '8 digits required' : 'Invalid code')}</span>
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
   return 'Enter 8-digit code';
 })();

 const measureUnitValid = Boolean(itemForm.measureUnit?.trim());
 const measureUnitHelperNode = (() => {
   if (!measureUnitValid) {
     return (
       <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'error.main', fontWeight: 600 }}>
         <ErrorOutlineIcon fontSize="small" />
         <span>This field is required</span>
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

  const computedAmount = useMemo(() => {
    const p = parseFloat(itemForm.unitPrice);
    const q = parseFloat(itemForm.quantity);
    return !Number.isNaN(p) && !Number.isNaN(q) ? p * q : 0;
  }, [itemForm.unitPrice, itemForm.quantity]);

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

  const currencies = useMemo(
    () => Array.from(new Set(itemRecords.map((r) => r.currency).filter(Boolean))),
    [itemRecords]
  );
  const grandTotal = useMemo(
    () =>
      itemRecords.reduce(
        (acc, r) =>
          acc +
          (typeof r.amount === 'number' ? r.amount : (Number(r.unitPrice) || 0) * (Number(r.quantity) || 0)),
        0
      ),
    [itemRecords]
  );

 
  const showSnackbar = (message, severity = 'error') => setSnackbar({ open: true, message, severity });
  const closeSnackbar = () => setSnackbar((s) => ({ ...s, open: false }));
  const isItemValid = () => {
    if (!itemForm.efrisCode) return showSnackbar('EFRIS code required');
    if (!EIGHT_DIGIT.test(itemForm.efrisCode)) return showSnackbar('EFRIS code must be 8 digits');
    if (efrisError) return showSnackbar('Invalid EFRIS code');
    if (!itemForm.measureUnit) return showSnackbar('Measure Unit required');
    if (!itemForm.currency) return showSnackbar('Currency required');
    if (!itemForm.quantity || !NUMERIC.test(itemForm.quantity)) return showSnackbar('Quantity must be numeric');
    if (itemForm.unitPrice === '' || !NUMERIC.test(itemForm.unitPrice)) return showSnackbar('Unit Price must be numeric');
    if (itemForm.benefits.length === 0) return showSnackbar('Select at least one Tax Benefit');
    return true;
  };

  const pushRow = () => {
    if (!isItemValid()) return;
    const row = {
      itemType: 'Product',
      productType: itemForm.productType,
      efrisCode: itemForm.efrisCode.trim(),
      hsCode: itemForm.hsCode,
      measureUnit: itemForm.measureUnit,
      currency: itemForm.currency,
      unitPrice: +itemForm.unitPrice || 0,
      quantity: +itemForm.quantity || 0,
      amount: computedAmount,
      description: itemForm.description,
      benefits: [...itemForm.benefits]
    };
    setItemRecords((r) => {
      const copy = [...r];
      if (itemEditIdx === -1) copy.push(row);
      else copy[itemEditIdx] = row;
      return copy;
    });
    setItemForm(blank);
    setItemEditIdx(-1);
    showSnackbar(itemEditIdx === -1 ? 'Item added.' : 'Item updated.', 'success');
  };

  const editRow = (idx) => {
    const r = itemRecords[idx];
    setItemForm({
      productType: r.productType,
      efrisCode: r.efrisCode,
      efrisDesc: r.hsCode,
      hsCode: r.hsCode,
      measureUnit: r.measureUnit,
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

 
  const mainValid = itemRecords.length > 0 && dateWindowValid;

  const handleProceed = () => {
    if (!mainValid) return;
    const cleanedItems = itemRecords.map(({ instanceId, ...rest }) => rest);
    setFormData({
      ...formData,
      transactionDetails: {
        ...formData.transactionDetails,
        referenceNo,
        description,
        transactionStartDate: startDate,
        transactionEndDate: endDate,
        countryOfUsage,
        countryOfPerformance,
        isFirstTimeImport: 'N', 
        transactionItems: cleanedItems
      }
    });
    setProceedOpen(true);
  };


  

  return (
    <>
      <Box sx={{ p: 2 }}>
        
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, gap: 1 }}>
          <LocalShippingIcon sx={{ color: 'primary.main' }} />
          <Typography variant="h6" sx={{ fontWeight: 800, flexGrow: 1 }}>
            Transaction Details – Local Supplies (Amendment)
          </Typography>

          <Tooltip title="Reset all fields">
            <span>
              <Button
                size="small"
                variant="outlined"
                startIcon={<RestartAltIcon />}
                onClick={() => {
                  setReferenceNo('');
                  setStartDate('');
                  setEndDate('');
                  setDescription('');
                  setCountryOfUsage('');
                  setCountryOfPerformance('');
                  setItemRecords([]);
                  setItemForm(blank);
                  setItemEditIdx(-1);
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

       
        {/* <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 2,
            borderRadius: 2,
            border: '1px dashed',
            borderColor: 'rgba(25,118,210,0.35)',
            background: 'rgba(25,118,210,0.02)'
          }}
        >
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} md={7}>
              <TextField
                size="small"
                label="Original EACOP Transaction Certificate Number (Reference No) *"
                fullWidth
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchByReference()}
              />
            </Grid>
            <Grid item xs={12} md="auto">
              <Button
                size="small"
                variant="contained"
                startIcon={<SearchIcon />}
                onClick={fetchByReference}
                disabled={!referenceNo.trim()}
              >
                Fetch
              </Button>
            </Grid>
          </Grid>
        </Paper> */}

     
        <Box sx={{ mb: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {referenceNo && (
            <Chip size="small" variant="outlined" icon={<NumbersIcon />} label={`Ref: ${referenceNo}`} />
          )}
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
              label="Start Date"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              size="small"
              label="End Date"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              error={!dateWindowValid}
              helperText={!dateWindowValid ? 'End date cannot be before start date' : ' '}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              size="small"
              label="Description (optional)"
              multiline
              rows={3}
              fullWidth
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
                    setItemForm(blank);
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
                label="EFRIS  Code *"
                fullWidth
                value={itemForm.efrisCode}
                onChange={(e) =>
                  setItemForm({
                    ...itemForm,
                    efrisCode: e.target.value.replace(/\D/g, '').slice(0, 8)
                  })
                }
                inputProps={{ inputMode: 'numeric', pattern: '\\d*', maxLength: 8, 'aria-live': 'polite' }}
                error={Boolean(itemForm.efrisCode && (!isEight || efrisError))}
                helperText={efrisHelperNode}
                FormHelperTextProps={{ component: 'div', sx: { m: 0, mt: 0.5 } }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      {efrisLoading ? (
                        <CircularProgress size={16} thickness={6} />
                      ) : itemForm.efrisCode && isEight && efrisValidated && !efrisError ? (
                        <CheckCircleRoundedIcon color="success" fontSize="small" />
                      ) : itemForm.efrisCode && (!isEight || efrisError) ? (
                        <ErrorOutlineIcon color="error" fontSize="small" />
                      ) : null}
                    </InputAdornment>
                  )
                }}
                sx={{
                  '& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': {
                    borderColor:
                      itemForm.efrisCode && isEight && efrisValidated && !efrisError
                        ? 'success.main'
                        : itemForm.efrisCode && (!isEight || efrisError)
                        ? 'error.main'
                        : 'primary.main'
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor:
                      itemForm.efrisCode && isEight && efrisValidated && !efrisError
                        ? 'success.main'
                        : itemForm.efrisCode && (!isEight || efrisError)
                        ? 'error.main'
                        : 'primary.main'
                  },
                  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor:
                      itemForm.efrisCode && isEight && efrisValidated && !efrisError
                        ? 'success.main'
                        : itemForm.efrisCode && (!isEight || efrisError)
                        ? 'error.main'
                        : 'primary.main',
                    borderWidth: 2
                  },
                  '& .MuiInputLabel-root': {
                    color:
                      itemForm.efrisCode && isEight && efrisValidated && !efrisError
                        ? 'success.main'
                        : itemForm.efrisCode && (!isEight || efrisError)
                        ? 'error.main'
                        : 'primary.main'
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color:
                      itemForm.efrisCode && isEight && efrisValidated && !efrisError
                        ? 'success.main'
                        : itemForm.efrisCode && (!isEight || efrisError)
                        ? 'error.main'
                        : 'primary.main',
                    fontWeight: 700
                 }
                }}
              />
           </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                size="small"
                label="EFRIS Description"
                fullWidth
                InputProps={{ readOnly: true }}
                value={itemForm.efrisDesc}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                size="small"
                label="Item Description (optional)"
                multiline
                rows={2}
                fullWidth
                value={itemForm.description}
                onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
              />
            </Grid>

             <Grid item xs={12} sm={6} md={3}>
              <TextField
                size="small"
                label="Measure Unit *"
                fullWidth
                value={itemForm.measureUnit}
                onChange={(e) => setItemForm({ ...itemForm, measureUnit: e.target.value })}
                error={!measureUnitValid}
                helperText={measureUnitHelperNode}
                FormHelperTextProps={{ component: 'div', sx: { m: 0, mt: 0.5 } }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      {measureUnitValid ? (
                        <CheckCircleRoundedIcon color="success" fontSize="small" />
                      ) : (
                        <ErrorOutlineIcon color="error" fontSize="small" />
                      )}
                    </InputAdornment>
                  )
                }}
                sx={{
                  '& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': {
                    borderColor: measureUnitValid ? 'success.main' : 'error.main'
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: measureUnitValid ? 'success.main' : 'error.main'
                  },
                  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: measureUnitValid ? 'success.main' : 'error.main',
                    borderWidth: 2
                  },
                  '& .MuiInputLabel-root': {
                    color: measureUnitValid ? 'success.main' : 'error.main'
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: measureUnitValid ? 'success.main' : 'error.main',
                    fontWeight: 700
                  }
                }}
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
              <TextField
                size="small"
                label="Amount"
                fullWidth
                value={fmt(computedAmount)}
                InputProps={{ readOnly: true }}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth size="small" error={!itemForm.benefits || itemForm.benefits.length === 0}>
                <InputLabel id="benef">Tax Benefits *</InputLabel>
                <Select
                  labelId="benef"
                  multiple
                  input={<OutlinedInput label="Tax Benefits *" />}
                  value={itemForm.benefits}
                  onChange={(e) => {
                    const v = typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value;
                    setItemForm({ ...itemForm, benefits: v });
                  }}
                  renderValue={(sel) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {sel.map((v) => (
                        <Chip key={v} label={TAX_LABELS[v] || v} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {TAX_OPTIONS.map((t) => (
                    <MenuItem key={t} value={t}>
                      {TAX_LABELS[t] || t}
                    </MenuItem>
                  ))}
                </Select>
                {(!itemForm.benefits || itemForm.benefits.length === 0) && (
                  <FormHelperText>Provide at least one tax benefit</FormHelperText>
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
              disabled={efrisLoading}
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
            (No transaction items – fetch by reference or add one above.)
          </Paper>
        )}

     
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Button variant="outlined" onClick={onBack}>
            Back
          </Button>
          <Tooltip
            title={
              !mainValid ? (!dateWindowValid ? 'Fix date window' : 'Add at least one item') : ''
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
        />

       
        <Dialog
          open={deleteOpen}
          onClose={() => setDeleteOpen(false)}
          maxWidth="xs"
          fullWidth
          aria-labelledby="delete-confirm-title"
        >
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
            <InfoOutlinedIcon sx={{ color: 'error.main', mr: 1 }} />
            <DialogTitle
              id="delete-confirm-title"
              sx={{ p: 0, fontWeight: 800, fontSize: { xs: 18, sm: 20 } }}
            >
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
                setItemRecords((prev) => prev.filter((_, i) => i !== deleteIdx));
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
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(250,250,255,0.98) 100%)'
            }
          }}
        >
          <DialogTitle id="proceed-confirm-title" sx={{ pb: 1.5, pt: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <InfoOutlinedIcon sx={{ color: 'primary.main' }} />
              <Typography
                variant="h6"
                component="span"
                sx={{ fontWeight: 800, letterSpacing: 0.2 }}
              >
                Confirm Submission
              </Typography>
              <Box sx={{ flex: 1 }} />
              <Tooltip title="Close (Esc)">
                <Button
                  onClick={() => setProceedOpen(false)}
                  size="small"
                  startIcon={<CloseIcon fontSize="small" />}
                >
                  Close
                </Button>
              </Tooltip>
            </Box>
            <Box
              sx={{
                mt: 1.25,
                height: 3,
                width: '100%',
                background:
                  'linear-gradient(93deg,#1976d2 0%,#60a5fa 50%,#FFF9C4 100%)',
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
                You’re about to submit the transaction details for processing. Please review and
                confirm.
              </DialogContentText>
            </Box>

            {/* quick facts */}
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6} md={3}>
                <Chip icon={<ChecklistIcon />} label={`Items: ${itemRecords.length}`} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Chip
                  icon={<DescriptionIcon />}
                  label={`Total: ${fmt(grandTotal)}`}
                  color="primary"
                  variant="outlined"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Chip
                  icon={<NumbersIcon />}
                  label={`Window: ${startDate || '—'} → ${endDate || '—'}`}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Chip
                  icon={<LocalOfferIcon />}
                  label={
                    currencies.length > 1
                      ? `Currencies: ${currencies.join(', ')}`
                      : `Currency: ${currencies[0] || '—'}`
                  }
                  color={currencies.length > 1 ? 'warning' : 'default'}
                  variant="outlined"
                />
              </Grid>
            </Grid>

            {currencies.length > 1 && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                You have multiple currencies in your items. Ensure this is intentional and supported
                by your contract.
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
            background:
              snackbar.severity === 'error'
                ? 'linear-gradient(90deg,rgb(236,21,53) 0%,rgb(228,28,58) 100%)'
                : undefined
          }}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
