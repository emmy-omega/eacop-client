// src/modules/applications/pages/transaction-bulk/TransactionBulkUpload.jsx
import React, { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Stack,
  Button,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TextField,
  MenuItem,
  Select,
  FormControl,
  OutlinedInput,
  Chip,
  Snackbar,
  Alert,
  Slide,
  useTheme,
  useMediaQuery,
  Divider,
  LinearProgress,
  Badge,
  AppBar,
  Toolbar,
} from '@mui/material';

import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import {
  UploadFile,
  Download as DownloadIcon,
  ArrowBack as ArrowBackIcon,
  Delete as DeleteIcon,
  ErrorOutline as ErrorOutlineIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
  Close as CloseIcon,
  RestartAlt as RestartAltIcon,
  ContentCopy as ContentCopyIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import NumbersIcon from '@mui/icons-material/Numbers';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
//import ExcelJS from 'exceljs';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';
import { getMeasureUnits } from 'modules/applications/apis/ApplicationsApis';

// ------------------- Constants -------------------
const TAX_OPTIONS = ['VAT', 'EXCISE_DUTY']; // single-select only
const CURRENCY_OPTIONS = [
  { value: 'UGX', label: 'UGX' },
  { value: 'TZS', label: 'TZS' },
  { value: 'USD', label: 'USD' }
];
const BULK_CACHE_KEY = 'lsft-bulk-items';
const EIGHT_DIGIT = /^\d{8}$/;

const Transition = (props) => <Slide {...props} direction="up" />;

// ------------------- CSV Parser -------------------
const parseCsv = (txt) => {
  const [hdr, ...lines] = txt.trim().split('\n');
  const headers = hdr.split(',').map((h) => h.trim());
  return lines
    .filter((l) => l.trim())
    .map((line) => {
      const cols = line.split(',').map((c) => c.trim());
      const obj = {};
      headers.forEach((h, i) => (obj[h] = cols[i] ?? ''));

      const qty   = +obj['Quantity'] || 0;
      const price = +obj['Unit Price'] || 0;
      const amt   = obj['Base Amount'] ? +obj['Base Amount'] : price * qty;

      const uomFromCsv = (obj['Unit of measure'] || '').trim();
           const csvCurrency = (obj['Currency'] || '').trim().toUpperCase();
            const allowedCurrencies = new Set(CURRENCY_OPTIONS.map(c => c.value));
            const currency = allowedCurrencies.has(csvCurrency) ? csvCurrency : '';
      
            const taxRaw = (obj['Tax Type'] || '').trim().toUpperCase();
            const taxType = TAX_OPTIONS.includes(taxRaw) ? taxRaw : '';

      return {
        efrisCode: (obj['EFRIS code'] || '').replace(/\D/g, '').slice(0, 8),
        productType: (obj['Is it a Service?(Yes/No)'] || '').toLowerCase() === 'yes' ? 'SERVICES' : 'GOODS',

        // we will resolve to code + label in the editor (auto-match), preview will use label
        measureUnit: '',                      // code (value)
        measureUnitLabelCandidate: uomFromCsv,
        measureUnitLabel: '',

        quantity: qty.toString(),
        unitPrice: price.toString(),
        amount: amt.toString(),
        currency,
        description: obj['Taxpayer transaction Description'] || '',
        taxType, // single select (VAT | EXCISE_DUTY)
        efrisValid: null,
        hsDesc: '',
        efrisLoading: false
      };
    });
};
// ADD: XLSX parser (below parseCsv)



// =================== Fullscreen Bulk Editor ===================
function BulkEditorDialog({
  open,
  onClose,
  rows,
  setRows,
  onApply,
}) {
  const [units, setUnits] = useState([]);
  const [loadingUnits, setLoadingUnits] = useState(false);
  const [validatingAll, setValidatingAll] = useState(false);

  // Build lookup maps
  const unitByValue = useMemo(() => {
    const m = new Map();
    units.forEach(u => m.set(u.value, u.description));
    return m;
  }, [units]);

  const unitByDesc = useMemo(() => {
    const m = new Map();
    units.forEach(u => m.set(u.description.toLowerCase(), u.value));
    return m;
  }, [units]);

  // Fetch measure units once dialog opens
  useEffect(() => {
    if (!open) return;
    const abort = new AbortController();
    async function load() {
      setLoadingUnits(true);
      try {
        const data = await getMeasureUnits(abort.signal); // [{ typeCode, value, description }, ...]
        setUnits(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error('[BulkEditorDialog] getMeasureUnits failed', e);
      } finally {
        setLoadingUnits(false);
      }
    }
    load();
    return () => abort.abort();
  }, [open]);

  // Auto-match CSV UoM labels once units are in
  useEffect(() => {
    if (!open || !units.length) return;
    setRows(prev => {
      const next = prev.map(r => {
        if (r.measureUnit) return r; // already selected
        const key = (r.measureUnitLabelCandidate || '').toLowerCase();
        if (key && unitByDesc.has(key)) {
          const code  = unitByDesc.get(key);
          const label = unitByValue.get(code) || key;
          return { ...r, measureUnit: code, measureUnitLabel: label };
        }
        return r;
      });
      return next;
    });
  }, [open, units, unitByDesc, unitByValue, setRows]);

  const setRowPatch = (idx, patch) =>
    setRows((prev) => {
      const c = [...prev];
      c[idx] = { ...c[idx], ...patch };
      return c;
    });

  const validateRow = useCallback((idx, code) => {
    const sanitized = (code || '').replace(/\D/g, '').slice(0, 8);
    if (!EIGHT_DIGIT.test(sanitized)) {
      setRowPatch(idx, { efrisValid: false, hsDesc: '', efrisLoading: false, efrisCode: sanitized });
      return;
    }
    setRowPatch(idx, { efrisLoading: true, efrisCode: sanitized });
    ApplicationsApis.getEfrisCodeDesc(sanitized)
      .then((data) => {
        const name = data?.commodityCategoryName || '';
        setRowPatch(idx, { efrisValid: !!name, hsDesc: name, efrisLoading: false });
      })
      .catch(() => setRowPatch(idx, { efrisValid: false, hsDesc: '', efrisLoading: false }));
  }, []);

  const validateAll = useCallback(
    async (arr) => {
      setValidatingAll(true);
      for (let i = 0; i < arr.length; i += 1) {
        await new Promise((res) => {
          validateRow(i, arr[i].efrisCode);
          setTimeout(res, 130);
        });
      }
      setValidatingAll(false);
    },
    [validateRow]
  );

  useEffect(() => {
    if (open && rows?.length) validateAll(rows);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const totalsByCurrency = useMemo(() => {
    const m = new Map();
    for (const r of rows) {
      const c = r.currency || '—';
      const amt = +r.amount || (+r.unitPrice || 0) * (+r.quantity || 0);
      m.set(c, (m.get(c) || 0) + amt);
    }
    return [...m.entries()].map(([currency, total]) => ({ currency, total }));
  }, [rows]);

   const rowInvalid = (r) => {
       const hasQty = r.quantity !== '' && +r.quantity >= 0;   // allow 0
       const hasPrice = r.unitPrice !== '' && +r.unitPrice >= 0;
       const hasAmt = r.amount !== '' && +r.amount >= 0;
    return (
      r.efrisValid !== true ||
      !r.measureUnit ||
      !r.currency ||
      !hasQty ||
      !hasPrice ||
      !hasAmt ||
      !r.taxType
    );
  };

  const invalidCount = useMemo(() => rows.filter(rowInvalid).length, [rows]);
  const allValid = rows.length > 0 && invalidCount === 0;

  const update = (i, field, value) => {
    setRows((r) => {
      const c = [...r];
      c[i] = { ...c[i], [field]: value };
      if (field === 'unitPrice' || field === 'quantity') {
        const p = +c[i].unitPrice || 0;
        const q = +c[i].quantity || 0;
        if (!c[i].amount || +c[i].amount === 0) {
          c[i].amount = (p * q).toString();
        }
      }
      if (field === 'amount' && value !== '') {
        c[i].amount = `${+value || 0}`;
      }
      if (field === 'efrisCode') {
        const sanitized = (value || '').replace(/\D/g, '').slice(0, 8);
        c[i].efrisCode = sanitized;
        c[i].efrisValid = null;
        c[i].hsDesc = '';
        c[i].efrisLoading = false;
      }
      if (field === 'measureUnit') {
        const label = unitByValue.get(value) || '';
        c[i].measureUnitLabel = label;
      }
      return c;
    });
    if (field === 'efrisCode') validateRow(i, value);
  };

  const deleteRow = (idx) => setRows((r) => r.filter((_, i) => i !== idx));

  return (
    <Dialog open={open} onClose={onClose} fullScreen TransitionComponent={Transition}>
      <AppBar position="sticky" color="default" elevation={1} sx={{ bgcolor: 'background.paper' }}>
        <Toolbar sx={{ gap: 1 }}>
          <UploadFile color="primary" />
          <Typography variant="h6" fontWeight={800} color="primary">Bulk Editor</Typography>
          <Box sx={{ flex: 1 }} />

          <Badge color={invalidCount ? 'error' : 'success'} badgeContent={invalidCount} sx={{ mr: 1 }}>
            <Chip
              label={invalidCount ? `Invalid: ${invalidCount}` : 'All valid'}
              color={invalidCount ? 'error' : 'success'}
              variant="outlined"
            />
          </Badge>

          <Tooltip title="Re-validate all rows">
            <span>
              <Button
                size="small"
                variant="outlined"
                startIcon={<CheckCircleOutlineIcon />}
                onClick={() => validateAll(rows)}
                disabled={!rows.length || validatingAll}
              >
                Validate All
              </Button>
            </span>
          </Tooltip>

          <Tooltip title="Copy totals to clipboard">
            <IconButton
              size="small"
              onClick={async () => {
                try {
                  const text = totalsByCurrency.map(({ currency, total }) => `${currency}: ${Number(total).toLocaleString()}`).join('\n');
                  await navigator.clipboard.writeText(text || 'No totals');
                } catch {}
              }}
            >
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Divider flexItem orientation="vertical" sx={{ mx: 1 }} />

          <Button onClick={onClose} startIcon={<CloseIcon />}>Cancel</Button>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={!allValid}
            onClick={onApply}
            sx={{ fontWeight: 700 }}
          >
            Apply & Close
          </Button>
        </Toolbar>
      </AppBar>

      <DialogContent sx={{ p: 1.5 }}>
        <Alert severity="info" icon={<InfoOutlinedIcon />} sx={{ mb: 1.5 }}>
          Ensure <b>one Tax Type</b> per item (VAT or EXCISE_DUTY). All required cells must be valid (EFRIS code, UoM, Qty, Price/Amount, Currency, Tax Type).
        </Alert>

        {loadingUnits && (
          <Box sx={{ mb: 1 }}>
            <LinearProgress />
            <Typography variant="caption" color="text.secondary">Loading Units of Measure…</Typography>
          </Box>
        )}

        <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 'calc(100vh - 220px)', borderRadius: 2 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                {[
                  '#',
                  'EFRIS code',
                  'HS Desc',
                  'Service?',
                  'Unit of measure',
                  'Quantity',
                  'Unit Price',
                  'Base Amount',
                  'Currency',
                  'Tax Type',
                  'Description',
                  'Actions'
                ].map((h) => (
                  <TableCell
                    key={h}
                    align="center"
                    sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 800, borderBottom: 0, whiteSpace: 'nowrap' }}
                  >
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {rows.map((r, i) => {
                const invalid =
                  r.efrisValid !== true ||
                  !r.measureUnit ||
                  !r.currency ||
                  r.quantity === '' || +r.quantity <= 0 ||
                  r.unitPrice === '' ||
                  r.amount === '' ||
                  !r.taxType;

                return (
                  <TableRow key={i} hover sx={{ bgcolor: invalid ? 'rgba(244,67,54,0.06)' : 'inherit' }}>
                    <TableCell align="center">{i + 1}</TableCell>

                    {/* EFRIS code */}
                    <TableCell sx={{ minWidth: 140 }}>
                      <TextField
                        variant="standard"
                        fullWidth
                        required
                        value={r.efrisCode}
                        onChange={(e) => update(i, 'efrisCode', e.target.value)}
                        error={r.efrisValid === false}
                        helperText={r.efrisLoading ? 'Validating…' : r.efrisValid === false ? 'Invalid' : ' '}
                        InputProps={{
                          endAdornment:
                            r.efrisValid === true ? (
                              <CheckCircleOutlineIcon color="success" fontSize="small" />
                            ) : r.efrisValid === false ? (
                              <ErrorOutlineIcon color="error" fontSize="small" />
                            ) : null
                        }}
                      />
                    </TableCell>

                    {/* HS Desc */}
                    <TableCell sx={{ minWidth: 200 }}>
                      <Typography variant="body2" color="text.secondary">{r.hsDesc}</Typography>
                    </TableCell>

                    {/* Service? */}
                    <TableCell sx={{ minWidth: 120 }}>
                      <FormControl fullWidth size="small" variant="standard">
                        <Select
                          value={r.productType}
                          onChange={(e) => update(i, 'productType', e.target.value)}
                        >
                          <MenuItem value="GOODS">No (Goods)</MenuItem>
                          <MenuItem value="SERVICES">Yes (Services)</MenuItem>
                        </Select>
                      </FormControl>
                    </TableCell>

                    {/* Unit of measure */}
                    <TableCell sx={{ minWidth: 200 }}>
                      <FormControl fullWidth size="small" variant="standard" error={!r.measureUnit}>
                        <Select
                          value={r.measureUnit}
                          onChange={(e) => update(i, 'measureUnit', e.target.value)}
                          displayEmpty
                        >
                          <MenuItem value="" disabled>Select UoM</MenuItem>
                          {units.map(u => (
                            <MenuItem key={u.value} value={u.value}>{u.description}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </TableCell>

                    {/* Qty */}
                    <TableCell sx={{ minWidth: 110 }}>
                      <TextField
                        variant="standard"
                        type="number"
                        inputProps={{ step: 'any', min: 0 }}
                        fullWidth
                        required
                        value={r.quantity}
                        onChange={(e) => update(i, 'quantity', e.target.value)}
                        error={!(r.quantity !== '' && +r.quantity > 0)}
                      />
                    </TableCell>

                    {/* Unit Price */}
                    <TableCell sx={{ minWidth: 130 }}>
                      <TextField
                        variant="standard"
                        type="number"
                        inputProps={{ step: 'any' }}
                        fullWidth
                        required
                        value={r.unitPrice}
                        onChange={(e) => update(i, 'unitPrice', e.target.value)}
                        error={r.unitPrice === ''}
                      />
                    </TableCell>

                    {/* Base Amount */}
                    <TableCell sx={{ minWidth: 140 }}>
                      <TextField
                        variant="standard"
                        type="number"
                        inputProps={{ step: 'any' }}
                        fullWidth
                        required
                        value={r.amount}
                        onChange={(e) => update(i, 'amount', e.target.value)}
                        error={r.amount === ''}
                      />
                    </TableCell>

                    {/* Currency */}
                    <TableCell sx={{ minWidth: 120 }}>
                      <FormControl fullWidth size="small" variant="standard" error={!r.currency}>
                        <Select
                          value={r.currency}
                          onChange={(e) => update(i, 'currency', e.target.value)}
                          displayEmpty
                        >
                          <MenuItem value="" disabled>Select</MenuItem>
                          {CURRENCY_OPTIONS.map((o) => (
                            <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </TableCell>

                    {/* Tax Type (single) */}
                    <TableCell sx={{ minWidth: 160 }}>
                      <FormControl fullWidth variant="standard" error={!r.taxType}>
                        <Select
                          value={r.taxType}
                          onChange={(e) => update(i, 'taxType', e.target.value)}
                          displayEmpty
                        >
                          <MenuItem value="" disabled>Select Tax Type</MenuItem>
                          {TAX_OPTIONS.map((t) => (
                            <MenuItem key={t} value={t}>{t}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </TableCell>

                    {/* Description */}
                    <TableCell sx={{ minWidth: 240 }}>
                      <TextField
                        variant="standard"
                        fullWidth
                        value={r.description}
                        onChange={(e) => update(i, 'description', e.target.value)}
                      />
                    </TableCell>

                    {/* Actions */}
                    <TableCell align="center">
                      <Tooltip title="Delete row">
                        <IconButton color="error" onClick={() => deleteRow(i)}>
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {validatingAll && (
          <Box sx={{ mt: 1 }}>
            <LinearProgress />
            <Typography variant="caption" color="text.secondary">Validating rows…</Typography>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}

// =================== Main Component ===================
export default function TransactionBulkUpload({ onCancel }) {
  const [file, setFile] = useState(null);
  const [rows, setRows] = useState([]);
  const [rowsBackup, setRowsBackup] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [alert, setAlert] = useState({ open: false, msg: '', severity: 'info' });
  const [dragActive, setDragActive] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);

  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down('sm'));
  const inputRef = useRef(null);

  const showAlert = (msg, sev = 'info') => setAlert({ open: true, msg, severity: sev });
  const closeAlert = () => setAlert((a) => ({ ...a, open: false }));

  const totalsByCurrency = useMemo(() => {
    const m = new Map();
    for (const r of rows) {
      const c = r.currency || '—';
      const amt = +r.amount || (+r.unitPrice || 0) * (+r.quantity || 0);
      m.set(c, (m.get(c) || 0) + amt);
    }
    return [...m.entries()].map(([currency, total]) => ({ currency, total }));
  }, [rows]);

  const invalidCount = useMemo(() => {
    return rows.filter(r =>
      r.efrisValid !== true ||
      !r.measureUnit ||
      !r.currency ||
      r.quantity === '' || +r.quantity <= 0 ||
      r.unitPrice === '' ||
      r.amount === '' ||
      !r.taxType
    ).length;
  }, [rows]);

  const allValid = rows.length > 0 && invalidCount === 0;

  // ---------- File Load → Open Fullscreen Editor ----------
  const openEditorWith = (parsed, sourceFile) => {
    setRowsBackup(rows); // backup current preview
    setRows(parsed);
    if (sourceFile) setFile(sourceFile);
    setEditorOpen(true);
  };

  // REPLACE: loadRowsFromFile
  const loadRowsFromFile = (f) => {
      if (!f) return;
      const isCsv = f.type === 'text/csv' || f.name.toLowerCase().endsWith('.csv');
      if (!isCsv) {
        showAlert('Please choose a CSV file (.csv).', 'warning');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const parsed = parseCsv(ev.target.result || '');
        openEditorWith(parsed, f);
      };
      reader.readAsText(f);
    };

  const handleChoose = (e) => loadRowsFromFile(e.target.files?.[0]);

  // ---------- Drag & Drop ----------
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (['dragenter', 'dragover'].includes(e.type)) setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      const f = e.dataTransfer.files[0];
      if (f.type === 'text/csv' || f.name.endsWith('.csv')) {
        loadRowsFromFile(f);
      } else {
        showAlert('Please drop a CSV file.', 'warning');
      }
      e.dataTransfer.clearData();
    }
  };

  // ---------- Paste CSV ----------
  useEffect(() => {
    const onPaste = async (e) => {
      if (!e.clipboardData) return;
      const txt = e.clipboardData.getData('text/plain');
      if (!txt || !txt.includes('EFRIS code')) return;
      e.preventDefault();
      try {
        const parsed = parseCsv(txt);
        openEditorWith(parsed, null);
        showAlert('CSV pasted from clipboard.', 'info');
      } catch {
        showAlert('Failed to parse pasted CSV.', 'error');
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Editor callbacks ----------
  const handleEditorCancel = () => {
    setRows(rowsBackup); // restore
    setEditorOpen(false);
  };

  const handleEditorApply = () => {
    setEditorOpen(false);
  };

  // ---------- Clear ----------
  const clearAll = () => {
    setRows([]);
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  // ---------- Submit ----------
  const confirmSave = () => {
    if (!allValid) {
      showAlert('Please correct invalid rows before submitting.', 'warning');
      return;
    }
    const mapped = rows.map((r) => ({
      itemType: 'Product',
      productType: r.productType,
      efrisCode: r.efrisCode,
      hsCode: r.hsDesc,
      measureUnit: r.measureUnit,                    // code (string)
      currency: r.currency,
      unitPrice: +r.unitPrice,
      quantity: +r.quantity,
      amount: +r.amount,
      description: r.description,
      benefits: r.taxType ? [r.taxType] : []        // single tax type -> array payload
    }));
    localStorage.setItem(BULK_CACHE_KEY, JSON.stringify(mapped));
    showAlert('Bulk records saved successfully!', 'success');
    setConfirmOpen(false);
    onCancel();
  };

  // ---------- Download Template ----------
  const downloadTemplate = () => {
      const headers = [
         'EFRIS code',
         'Is it a Service?(Yes/No)',
         'Unit of measure',
         'Quantity',
         'Unit Price',
         'Base Amount',
         'Currency',
         'Tax Type',
         'Taxpayer transaction Description'
       ];
       const sample = [
             '12345678',      // 8 digits
             'No',            // Yes / No
             'piece',         // UoM label (will be auto-mapped to code)
             '1',             // Quantity (>= 0)
             '1000',          // Unit Price (>= 0)
             '1000',          // Base Amount (Qty*Unit Price)
             'UGX',           // UGX | USD | TZS
             'VAT',           // VAT | EXCISE_DUTY
             'Sample item'    // Description
           ];
       const csv = [headers.join(','), sample.join(','), ''].join('\n');
       const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
       const url = URL.createObjectURL(blob);
       const a = document.createElement('a');
       a.href = url;
       a.download = 'EACOP_LocalSupplies_Bulk_Template.csv';
       a.click();
       URL.revokeObjectURL(url);
     };

  return (
    <Container sx={{ maxWidth: 1900, py: isSm ? 1 : 1 }}>
      {/* Fullscreen Editor */}
      <BulkEditorDialog
        open={editorOpen}
        onClose={handleEditorCancel}
        onApply={handleEditorApply}
        rows={rows}
        setRows={setRows}
      />

      {/* Drop area + header */}
      <Paper
        elevation={2}
        sx={{
          px: { xs: 1.2, md: 1 },
          py: { xs: 1, md: 2 },
          mb: 3,
          borderRadius: 2,
          position: 'relative',
          overflow: 'hidden'
        }}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        {dragActive && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(25,118,210,0.06)',
              border: '2px dashed rgba(25,118,210,0.5)',
              display: 'grid',
              placeItems: 'center',
              zIndex: 1,
              borderRadius: 4
            }}
          >
            <Stack alignItems="center" spacing={1}>
              <UploadFile color="primary" fontSize="large" />
              <Typography fontWeight={700}>Drop CSV to upload</Typography>
            </Stack>
          </Box>
        )}

        <Stack direction="row" alignItems="center" spacing={2} mb={1}>
          <UploadFile color="primary" fontSize="large" />
          <Typography variant="h5" color="primary" fontWeight={800}>
            Bulk Upload Transaction Items
          </Typography>
          <Box flexGrow={1} />

          <Button
            variant="contained"
            color="primary"
            component="label"
            startIcon={<UploadFile />}
            sx={{ minWidth: 140, fontWeight: 700, borderRadius: 2 }}
          >
            Choose CSV
           
            <input ref={inputRef} type="file" accept=".csv" hidden onChange={handleChoose} />

          </Button>

          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            sx={{ minWidth: 170, fontWeight: 700, borderRadius: 2 }}
            onClick={downloadTemplate}
          >
            Download Template
          </Button>

          <Tooltip title="Step Instructions">
            <Button size="small" variant="outlined" startIcon={<InfoOutlinedIcon />} onClick={() => setInfoOpen(true)}>
              Info
            </Button>
          </Tooltip>
        </Stack>

        <Divider sx={{ height: 4, borderRadius: 2, background: 'linear-gradient(90deg,#1976d2,#ffeb3b)' }} />

        <Stack direction="row" alignItems="center" spacing={2} mt={2} flexWrap="wrap">
          <Typography color="text.secondary" fontSize={16}>
            Load a CSV to open the full-screen editor. Review & fix all rows there, then apply to return and submit.
          </Typography>

          {file && (
            <Chip
              size="small"
              color="success"
              variant="outlined"
              label={`Loaded: ${file.name}`}
              icon={<CheckCircleOutlineIcon color="success" />}
            />
          )}
        </Stack>
      </Paper>

      {/* ======= Preview after closing the editor ======= */}
      {!!rows.length && !editorOpen && (
        <>
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, mb: 2 }}>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
              <Chip label={`Rows: ${rows.length}`} />
              <Badge color={invalidCount ? 'error' : 'success'} badgeContent={invalidCount} sx={{ '& .MuiBadge-badge': { right: -6 } }}>
                <Chip
                  label={invalidCount ? `Invalid: ${invalidCount}` : 'All valid'}
                  color={invalidCount ? 'error' : 'success'}
                  variant="outlined"
                />
              </Badge>
              <Box flex={1} />
              <Tooltip title="Copy totals to clipboard">
                <IconButton
                  size="small"
                  onClick={async () => {
                    try {
                      const text = totalsByCurrency.map(({ currency, total }) => `${currency}: ${Number(total).toLocaleString()}`).join('\n');
                      await navigator.clipboard.writeText(text || 'No totals');
                      showAlert('Totals copied.', 'info');
                    } catch {
                      showAlert('Copy failed.', 'error');
                    }
                  }}
                >
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Button size="small" variant="outlined" onClick={() => setEditorOpen(true)}>
                Re-open Editor
              </Button>
            </Stack>

            {/* Compact read-only preview table */}
            <TableContainer component={Paper} variant="outlined" sx={{ mt: 1.5, maxHeight: 360, borderRadius: 2 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    {[
                      '#',
                      'EFRIS code',
                      'HS Desc',
                      'Service?',
                      'UoM',
                      'Qty',
                      'Unit Price',
                      'Base Amount',
                      'Currency',
                      'Tax Type',
                      'Description'
                    ].map((h) => (
                      <TableCell
                        key={h}
                        align="center"
                        sx={{ bgcolor: 'grey.100', fontWeight: 700, borderBottom: 0, whiteSpace: 'nowrap' }}
                      >
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((r, i) => (
                    <TableRow key={i} hover>
                      <TableCell align="center">{i + 1}</TableCell>
                      <TableCell align="center">
                        <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center">
                          <Typography variant="body2">{r.efrisCode}</Typography>
                          {r.efrisValid === true && <CheckCircleOutlineIcon fontSize="inherit" color="success" />}
                          {r.efrisValid === false && <ErrorOutlineIcon fontSize="inherit" color="error" />}
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">{r.hsDesc}</Typography>
                      </TableCell>
                      <TableCell align="center">{r.productType === 'SERVICES' ? 'Yes' : 'No'}</TableCell>
                      <TableCell align="center">{r.measureUnitLabel || r.measureUnit || '—'}</TableCell>
                      <TableCell align="right">{r.quantity}</TableCell>
                      <TableCell align="right">{Number(r.unitPrice || 0).toLocaleString()}</TableCell>
                      <TableCell align="right">{Number(r.amount || 0).toLocaleString()}</TableCell>
                      <TableCell align="center">{r.currency || '—'}</TableCell>
                      <TableCell align="center">{r.taxType || '—'}</TableCell>
                      <TableCell>
                        <Typography variant="body2">{r.description}</Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>

          {/* Sticky actions */}
          <Paper
            elevation={0}
            sx={{
              position: 'sticky',
              bottom: 0,
              zIndex: 5,
              py: 1.5,
              px: { xs: 1, md: 0 },
              bgcolor: 'background.paper',
              borderTop: '1px solid',
              borderColor: 'divider',
              mt: 1
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
              <Button
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                onClick={onCancel}
                sx={{ borderRadius: 2, fontWeight: 600 }}
              >
                Back
              </Button>

              <Stack direction="row" spacing={1}>
                <Tooltip title="Clear everything">
                  <span>
                    <Button
                      variant="text"
                      color="inherit"
                      startIcon={<RestartAltIcon />}
                      onClick={clearAll}
                      disabled={!rows.length && !file}
                    >
                      Clear All
                    </Button>
                  </span>
                </Tooltip>

                <Button
                  variant="contained"
                  color="primary"
                  startIcon={allValid ? <CheckCircleOutlineIcon /> : <ErrorOutlineIcon />}
                  disabled={!allValid}
                  onClick={() => setConfirmOpen(true)}
                  sx={{ borderRadius: 2, fontWeight: 700, minWidth: 140 }}
                >
                  Submit
                </Button>
              </Stack>
            </Box>
          </Paper>
        </>
      )}

      {/* Confirm Submit */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
        TransitionComponent={Slide}
        TransitionProps={{ direction: 'up' }}
        aria-labelledby="confirm-dialog-title"
        PaperProps={{
          sx: {
            borderRadius: 4,
            boxShadow: '0 8px 32px 0 #1976d222',
            background: 'rgba(255,255,255,0.98)'
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
          <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1, fontSize: 28 }} />
          <DialogTitle
            id="confirm-dialog-title"
            sx={{
              p: 0,
              fontWeight: 800,
              fontSize: { xs: 18, sm: 20 },
              color: 'primary.main',
              letterSpacing: 0.2
            }}
          >
            Confirm Submission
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

        <DialogContent dividers>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.3,
              p: 2,
              mb: 1.5,
              borderRadius: 3,
              bgcolor: 'rgba(33,150,243,0.07)'
            }}
          >
            <CheckCircleOutlineIcon color="success" sx={{ fontSize: 28 }} />
            <DialogContentText sx={{ fontSize: 16, lineHeight: 1.65 }}>
              You are about to submit <strong>{rows.length}</strong> record{rows.length > 1 ? 's' : ''}.<br />
              <span style={{ color: '#1976d2' }}>Please confirm that all data is correct.</span>
            </DialogContentText>
          </Box>
        </DialogContent>

        <DialogActions sx={{ py: 2, px: 2.5, bgcolor: 'grey.50', borderBottomLeftRadius: 4, borderBottomRightRadius: 4 }}>
          <Button
            onClick={() => setConfirmOpen(false)}
            startIcon={<CloseIcon />}
            variant="outlined"
            color="inherit"
            sx={{
              borderRadius: 2,
              fontWeight: 600,
              minWidth: 98,
              boxShadow: 'none',
              bgcolor: 'white',
              borderColor: '#eee',
              '&:hover': {
                bgcolor: '#f5f5f5'
              }
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={confirmSave}
            startIcon={<CheckCircleOutlineIcon />}
            color="primary"
            sx={{
              borderRadius: 2,
              fontWeight: 700,
              minWidth: 128,
              fontSize: 16,
              boxShadow: '0 2px 8px #1976d218',
              background: 'linear-gradient(93deg,#2463eb 40%,#1976d2 100%)',
              '&:hover': {
                background: 'linear-gradient(93deg,#1976d2 10%,#2463eb 100%)'
              }
            }}
          >
            Yes, Submit
          </Button>
        </DialogActions>
      </Dialog>

      {/* Info dialog */}
      <Dialog
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        maxWidth="sm"
        fullWidth
        TransitionComponent={Slide}
        TransitionProps={{ direction: 'up' }}
        aria-labelledby="info-dialog-title"
        PaperProps={{
          sx: {
            borderRadius: 4,
            boxShadow: '0 8px 32px 0 #1976d220',
            background: 'rgba(255,255,255,0.98)'
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mt: 1.2, mb: 0.5, px: 1 }}>
          <InfoOutlinedIcon color="primary" sx={{ fontSize: 30 }} />
          <DialogTitle
            id="info-dialog-title"
            sx={{
              p: 0,
              fontWeight: 800,
              fontSize: { xs: 18, sm: 21 },
              color: 'primary.main',
              letterSpacing: 0.2
            }}
          >
            Bulk Upload Instructions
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

        <DialogContent sx={{ pb: 2.5 }}>
          <Box component="ul" sx={{ pl: 0, m: 0, listStyle: 'none' }}>
            <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start', mb: 1.2 }}>
              <DownloadIcon color="primary" sx={{ mt: '3px', mr: 1 }} />
              <span>Download and fill in the <b>CSV template</b>.</span>
            </Box>
            <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start', mb: 1.2 }}>
              <NumbersIcon color="info" sx={{ mt: '3px', mr: 1 }} />
              <span>Each row must have a valid <b>8-digit EFRIS code</b>.</span>
            </Box>
            <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start', mb: 1.2 }}>
              <ErrorOutlineIcon color="error" sx={{ mt: '3px', mr: 1 }} />
              <span>Invalid rows appear <b>in red</b> with a tooltip.</span>
            </Box>
            <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start', mb: 1.2 }}>
              <LocalOfferIcon color="success" sx={{ mt: '3px', mr: 1 }} />
              <span>Select <b>exactly one Tax Type</b> per item (VAT or EXCISE_DUTY).</span>
            </Box>
            <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start' }}>
              <CheckCircleOutlineIcon color="primary" sx={{ mt: '3px', mr: 1 }} />
              <span>Submit only when <b>all rows are valid</b>.</span>
            </Box>
            <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start' }}>
              <Chip size="small" label="Tip" sx={{ mr: 1 }} />
              <span>You can also <b>paste CSV</b> directly (Ctrl/Cmd + V) — we’ll parse and validate it.</span>
            </Box>
            <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start' }}>
              <Chip size="small" label="Note" sx={{ mr: 1, bgcolor: 'warning.light' }} />
              <span style={{ color: '#d32f2f', fontWeight: 600 }}>Ensure the amount is <b>tax-inclusive</b>.</span>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ py: 1.5, bgcolor: 'grey.50', borderBottomLeftRadius: 4, borderBottomRightRadius: 4 }}>
          <Button
            variant="contained"
            onClick={() => setInfoOpen(false)}
            sx={{ borderRadius: 2, fontWeight: 700, fontSize: 16, boxShadow: '0 2px 8px #1976d218' }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Alerts */}
      <Snackbar
        open={alert.open}
        autoHideDuration={3600}
        onClose={closeAlert}
        TransitionComponent={Transition}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={alert.severity} variant="filled" onClose={closeAlert} sx={{ fontWeight: 600, fontSize: 15, borderRadius: 2 }}>
          {alert.msg}
        </Alert>
      </Snackbar>
    </Container>
  );
}
