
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
  Badge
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
  ContentCopy as ContentCopyIcon
} from '@mui/icons-material';
import NumbersIcon from '@mui/icons-material/Numbers';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';

import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';


const TAX_OPTIONS = ['VAT', 'EXCISE_DUTY', 'WHT0', 'WHT5', 'WHT10'];
const CURRENCY_OPTIONS = [
  { value: 'UGX', label: 'UGX' },
  { value: 'TZS', label: 'TZS' },
  { value: 'USD', label: 'USD' }
];
const BULK_CACHE_KEY = 'lsft-bulk-items';
const EIGHT_DIGIT = /^\d{8}$/;

const Transition = (props) => <Slide {...props} direction="up" />;


const parseCsv = (txt) => {
  const [hdr, ...lines] = txt.trim().split('\n');
  const headers = hdr.split(',').map((h) => h.trim());
  return lines
    .filter((l) => l.trim())
    .map((line) => {
      const cols = line.split(',').map((c) => c.trim());
      const obj = {};
      headers.forEach((h, i) => (obj[h] = cols[i] ?? ''));
      const qty = +obj['Quantity'] || 0;
      const price = +obj['Unit Price'] || 0;
      const amt = obj['Base Amount'] ? +obj['Base Amount'] : price * qty;
      return {
        efrisCode: (obj['EFRIS code'] || '').replace(/\D/g, '').slice(0, 8),
        productType: (obj['Is it a Service?(Yes/No)'] || '').toLowerCase() === 'yes' ? 'SERVICES' : 'GOODS',
        measureUnit: obj['Unit of measure'] || '',
        quantity: qty.toString(),
        unitPrice: price.toString(),
        amount: amt.toString(),
        currency: obj['Currency'] || '',
        description: obj['Taxpayer transaction Description'] || '',
        benefits: [],
        efrisValid: null,
        hsDesc: '',
        efrisLoading: false
      };
    });
};

export default function TransactionBulkUpload({ onCancel }) {
  const [file, setFile] = useState(null);
  const [rows, setRows] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [alert, setAlert] = useState({ open: false, msg: '', severity: 'info' });
  const [validatingAll, setValidatingAll] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down('sm'));

  const inputRef = useRef(null);

  const showAlert = (msg, sev = 'info') => setAlert({ open: true, msg, severity: sev });
  const closeAlert = () => setAlert((a) => ({ ...a, open: false }));

  
  const invalidCount = useMemo(
    () => rows.filter((r) => r.efrisValid === false || !r.measureUnit || !r.currency || !r.quantity || !r.unitPrice || (r.benefits || []).length === 0).length,
    [rows]
  );

  const allValid =
    rows.length > 0 &&
    invalidCount === 0 &&
    rows.every((r) => r.efrisValid === true && r.measureUnit && r.currency && r.quantity && r.unitPrice && (r.benefits || []).length > 0);

  const totalsByCurrency = useMemo(() => {
    const m = new Map();
    for (const r of rows) {
      const c = r.currency || '—';
      const amt = +r.amount || (+r.unitPrice || 0) * (+r.quantity || 0);
      m.set(c, (m.get(c) || 0) + amt);
    }
    return [...m.entries()].map(([currency, total]) => ({ currency, total }));
  }, [rows]);

 
  const setRowPatch = (idx, patch) =>
    setRows((prev) => {
      const c = [...prev];
      c[idx] = { ...c[idx], ...patch };
      return c;
    });

  const validateRow = useCallback((idx, code) => {
    if (!EIGHT_DIGIT.test(code)) {
      setRowPatch(idx, { efrisValid: false, hsDesc: '', efrisLoading: false });
      return;
    }
    setRowPatch(idx, { efrisLoading: true });
    ApplicationsApis.getEfrisCodeDesc(code)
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


  const loadRowsFromFile = (f) => {
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const parsed = parseCsv(ev.target.result || '');
      setRows(parsed);
      validateAll(parsed);
    };
    reader.readAsText(f);
  };

  const handleChoose = (e) => loadRowsFromFile(e.target.files?.[0]);

  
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

  
  const update = (i, field, value) => {
    setRows((r) => {
      const c = [...r];
      c[i] = { ...c[i], [field]: value };
      if (field === 'unitPrice' || field === 'quantity') {
        const p = +c[i].unitPrice || 0,
          q = +c[i].quantity || 0;
        c[i].amount = (p * q).toString();
      }
      if (field === 'efrisCode') {
        const sanitized = (value || '').replace(/\D/g, '').slice(0, 8);
        c[i].efrisCode = sanitized;
        c[i].efrisValid = null;
        c[i].hsDesc = '';
        c[i].efrisLoading = false;
      }
      return c;
    });
    if (field === 'efrisCode') validateRow(i, value.replace(/\D/g, '').slice(0, 8));
  };

  const deleteRow = (idx) => setRows((r) => r.filter((_, i) => i !== idx));
  const clearAll = () => {
    setRows([]);
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

 
  const downloadTemplate = () => {
    const tpl = [
      'EFRIS code,Is it a Service?(Yes/No),Unit of measure,Quantity,Unit Price,Base Amount,Currency,Taxpayer transaction Description',
      ''
    ].join('\n');
    const blob = new Blob([tpl], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

 
  const confirmSave = () => {
    if (!allValid) {
      showAlert('Please correct errors in red rows before submitting.', 'warning');
      return;
    }
    const mapped = rows.map((r) => ({
      itemType: 'Product',
      productType: r.productType,
      efrisCode: r.efrisCode,
      hsCode: r.hsDesc,
      measureUnit: r.measureUnit,
      currency: r.currency,
      unitPrice: +r.unitPrice,
      quantity: +r.quantity,
      amount: +r.amount,
      description: r.description,
      benefits: [...(r.benefits || [])]
    }));
    localStorage.setItem(BULK_CACHE_KEY, JSON.stringify(mapped));
    showAlert('Bulk records saved successfully!', 'success');
    setConfirmOpen(false);
    onCancel();
  };


  useEffect(() => {
    const onPaste = async (e) => {
      if (!e.clipboardData) return;
      const txt = e.clipboardData.getData('text/plain');
      if (!txt || !txt.includes('EFRIS code')) return;
      e.preventDefault();
      try {
        const parsed = parseCsv(txt);
        setRows(parsed);
        validateAll(parsed);
        showAlert('CSV pasted from clipboard.', 'info');
      } catch {
        showAlert('Failed to parse pasted CSV.', 'error');
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [validateAll]);

  return (
    <Container sx={{ maxWidth: 1900, py: isSm ? 1 : 1 }}>
     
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

        <Divider
          sx={{
            height: 4,
            borderRadius: 2,
            background: 'linear-gradient(90deg,#1976d2,#ffeb3b)'
          }}
        />

        <Stack direction="row" alignItems="center" spacing={2} mt={2} flexWrap="wrap">
          <Typography color="text.secondary" fontSize={16}>
            Import multiple items via CSV. You can edit and validate each row before submitting.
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

          <Box sx={{ flex: 1 }} />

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

          <Tooltip title="Clear all rows">
            <span>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                startIcon={<RestartAltIcon />}
                onClick={clearAll}
                disabled={!rows.length && !file}
              >
                Clear
              </Button>
            </span>
          </Tooltip>
        </Stack>

        <Alert
          severity="warning"
          icon={<InfoOutlinedIcon />}
          sx={{ mt: 2, mb: 1, fontWeight: 500 }}
        >
          <span>
            <span style={{ color: '#d32f2f', fontWeight: 700 }}>• Ensure the amount is <strong>tax-exclusive</strong>.</span>
            <br />
            All rows must be valid. Invalid EFRIS codes, missing measure units, or missing benefits will prevent submission.
          </span>
        </Alert>

        {validatingAll && (
          <Box sx={{ mt: 1 }}>
            <LinearProgress />
            <Typography variant="caption" color="text.secondary">Validating rows…</Typography>
          </Box>
        )}
      </Paper>

     
      {!!rows.length && (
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
          </Stack>
        </Paper>
      )}

      
      {rows.length > 0 && (
        <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 480, borderRadius: 3, mb: 3 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                {['#', 'EFRIS Code', 'HS Desc', 'Type', 'UoM', 'Qty', 'Price', 'Amount', 'Currency', 'Tax Types', 'Actions'].map((h) => (
                  <TableCell
                    key={h}
                    align="center"
                    sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 800, borderBottom: 0 }}
                  >
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {rows.map((r, i) => {
                const rowInvalid =
                  r.efrisValid === false || !r.measureUnit || !r.currency || !r.quantity || !r.unitPrice || (r.benefits || []).length === 0;

                return (
                  <Tooltip
                    key={i}
                    title={rowInvalid ? 'Invalid row. Fix highlighted fields or delete the row.' : ''}
                    arrow
                    disableHoverListener={!rowInvalid}
                  >
                    <TableRow
                      hover
                      sx={{
                        bgcolor: rowInvalid ? 'rgba(244,67,54,0.08)' : 'inherit',
                        transition: 'background 0.25s'
                      }}
                    >
                      <TableCell align="center">{i + 1}</TableCell>

                      <TableCell>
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
                          label={
                            <span>
                              EFRIS Code <Typography component="span" color="error" fontWeight={700}>*</Typography>
                            </span>
                          }
                        />
                      </TableCell>

                      <TableCell sx={{ minWidth: 180 }}>
                        <Typography variant="body2" color="text.secondary">
                          {r.hsDesc}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <FormControl fullWidth size="small" variant="standard">
                          <Select value={r.productType} onChange={(e) => update(i, 'productType', e.target.value)}>
                            <MenuItem value="GOODS">Goods</MenuItem>
                            <MenuItem value="SERVICES">Services</MenuItem>
                          </Select>
                        </FormControl>
                      </TableCell>

                      <TableCell>
                        <TextField
                          variant="standard"
                          fullWidth
                          required
                          value={r.measureUnit}
                          onChange={(e) => update(i, 'measureUnit', e.target.value)}
                          error={!r.measureUnit}
                          label={
                            <span>
                              UoM <Typography component="span" color="error" fontWeight={700}>*</Typography>
                            </span>
                          }
                        />
                      </TableCell>

                      <TableCell>
                        <TextField
                          variant="standard"
                          type="number"
                          fullWidth
                          required
                          value={r.quantity}
                          onChange={(e) => update(i, 'quantity', e.target.value)}
                          error={!r.quantity}
                          label={
                            <span>
                              Qty <Typography component="span" color="error" fontWeight={700}>*</Typography>
                            </span>
                          }
                        />
                      </TableCell>

                      <TableCell>
                        <TextField
                          variant="standard"
                          type="number"
                          fullWidth
                          required
                          value={r.unitPrice}
                          onChange={(e) => update(i, 'unitPrice', e.target.value)}
                          error={!r.unitPrice}
                          label={
                            <span>
                              Price <Typography component="span" color="error" fontWeight={700}>*</Typography>
                            </span>
                          }
                        />
                      </TableCell>

                      <TableCell align="right" sx={{ fontWeight: 600, minWidth: 120 }}>
                        <Typography color="primary">{Number(r.amount || 0).toLocaleString()}</Typography>
                      </TableCell>

                      <TableCell>
                        <FormControl fullWidth size="small" variant="standard" error={!r.currency}>
                          <Select value={r.currency} onChange={(e) => update(i, 'currency', e.target.value)}>
                            {CURRENCY_OPTIONS.map((o) => (
                              <MenuItem key={o.value} value={o.value}>
                                {o.label}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </TableCell>

                      <TableCell sx={{ minWidth: 220 }}>
                        <FormControl fullWidth variant="standard" error={!(r.benefits || []).length}>
                          <Select
                            multiple
                            value={r.benefits}
                            onChange={(e) =>
                              update(
                                i,
                                'benefits',
                                typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value
                              )
                            }
                            input={<OutlinedInput />}
                            renderValue={(selected) => (
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {selected.map((v) => (
                                  <Chip key={v} label={v} size="small" />
                                ))}
                              </Box>
                            )}
                          >
                            {TAX_OPTIONS.map((t) => (
                              <MenuItem key={t} value={t}>
                                {t}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </TableCell>

                      <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
                        <Tooltip title="Delete row">
                          <IconButton color="error" onClick={() => deleteRow(i)}>
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  </Tooltip>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

 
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
              <span>Select <b>at least one Tax Type</b> per item.</span>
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
              <span style={{ color: '#d32f2f', fontWeight: 600 }}>Ensure the amount is <b>tax-exclusive</b>.</span>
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
