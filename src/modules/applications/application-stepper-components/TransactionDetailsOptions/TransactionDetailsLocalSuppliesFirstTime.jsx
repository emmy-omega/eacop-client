import React, { useState, useEffect, useMemo } from 'react';
import {
    Box, Typography, Grid, TextField, Button,
    MenuItem, Select, InputLabel, FormControl,
    Divider, Paper, Chip, OutlinedInput,
    Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Tooltip, Dialog,
    DialogTitle, DialogContent, DialogActions,
    DialogContentText, CircularProgress
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ChecklistIcon from '@mui/icons-material/Checklist';
import NumbersIcon from '@mui/icons-material/Numbers';
import DescriptionIcon from '@mui/icons-material/Description';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { Slide } from '@mui/material';
import { Snackbar, Alert } from '@mui/material';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';
import TransactionsTableLocalSuppliesFirstTime from 'modules/applications/tables/TransactionsTableLocalSuppliesFirstTime';
import TransactionRecordDialog from 'modules/applications/modals/TransactionRecordDialog';
const USAGE_OPTIONS = ['Uganda', 'Tanzania', 'Uganda and Tanzania'];
const CURRENCY_OPTIONS = [{ value: 'UGX', label: 'UGX' }, { value: 'TZS', label: 'TZS' }, { value: 'USD', label: 'USD' }];
const TAX_OPTIONS = ['VAT', 'EXCISE_DUTY', 'WHT0', 'WHT5', 'WHT10'];
const PRODUCT_TYPES = [{ value: 'GOODS', label: 'Goods' }, { value: 'SERVICES', label: 'Service' }];
const NUMERIC = /^\d+(\.\d+)?$/;
const BULK_CACHE_KEY = 'lsft-bulk-items';
const TAX_LABELS = {
    VAT: 'VAT',
    EXCISE_DUTY: 'Excise Duty',
    WHT0: 'WithHolding 0%',
    WHT5: 'WithHolding 5%',
    WHT10: 'WithHolding 10%',
};
const FIELD_LABELS = {
    efrisCode: 'EFRIS/HS Code',
    hsCode: 'HS/EFRIS Code Description',
    hsCodeDescription: 'HS/EFRIS Code Description',
    efrisCodeDescription: 'HS/EFRIS Code Description',
    taxBenefits: 'Tax Benefits',
};

const fmt = n => (n || n === 0 ? Number(n).toLocaleString('en-US') : '');
function SlideTransition(props) {
    return <Slide {...props} direction="down" />;
}
export default function TransactionDetailsLocalSuppliesFirstTime({
    formData, setFormData, onNext, onBack, navigateToBulkUpload
}) {

    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [description, setDescription] = useState('');
    const [countryOfUsage, setCountryOfUsage] = useState('');
    const [countryOfPerformance, setCountryOfPerformance] = useState('');

    const [itemRecords, setItemRecords] = useState([]);


    const blank = {
        productType: 'GOODS', efrisCode: '', efrisDesc: '', hsCode: '',
        measureUnit: '', currency: '', unitPrice: '', quantity: '',
        description: '', benefits: []
    };
    const [itemForm, setItemForm] = useState(blank);
    const [itemEditIdx, setItemEditIdx] = useState(-1);

    const [efrisLoading, setEfrisLoading] = useState(false);
    const [efrisError, setEfrisError] = useState(false);

    const [infoOpen, setInfoOpen] = useState(false);
    const [viewItem, setViewItem] = useState(null);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteIdx, setDeleteIdx] = useState(null);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [proceedOpen, setProceedOpen] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'error' });

    const handleViewRow = (row) => {
        setViewItem(row);
        setViewOpen(true);
      };


    const showSnackbar = (message, severity = 'error') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleClose = () => {
        setSnackbar({ ...snackbar, open: false });
    };
    const computedAmount = useMemo(() => {
        const p = parseFloat(itemForm.unitPrice), q = parseFloat(itemForm.quantity);
        return (!isNaN(p) && !isNaN(q) ? p * q : 0);
    }, [itemForm.unitPrice, itemForm.quantity]);

    useEffect(() => {
        if (formData?.transactionDetails) {
          const t = formData.transactionDetails;
          setStartDate(t.transactionStartDate || '');
          setEndDate(t.transactionEndDate || '');
          setDescription(t.description || '');
          setCountryOfUsage(t.countryOfUsage || '');
          setCountryOfPerformance(t.countryOfPerformance || '');
        }
      }, [formData]);
      
    useEffect(() => {
        const raw = localStorage.getItem(BULK_CACHE_KEY);
        if (raw) {
            const bulk = JSON.parse(raw);
            console.log('[TransactionDetails] applying bulk items:', JSON.stringify(bulk, null, 2));
            setItemRecords(bulk);
            localStorage.removeItem(BULK_CACHE_KEY);
        }
    }, []);


    useEffect(() => {
        console.log('[TransactionDetails] itemRecords updated:', JSON.stringify(itemRecords, null, 2));
    }, [itemRecords]);


    useEffect(() => {
        const code = itemForm.efrisCode.trim();
        if (code.length === 8) {
            console.log('[TransactionDetails] lookup code', code);
            setEfrisLoading(true);
            ApplicationsApis.getEfrisCodeDesc(code)
                .then(data => {
                    console.log('[TransactionDetails] got HS desc', data.commodityCategoryName);
                    setItemForm(f => ({
                        ...f,
                        efrisDesc: data.commodityCategoryName,
                        hsCode: data.commodityCategoryName
                    }));
                    setEfrisError(false);
                })
                .catch(err => {
                    console.error('[TransactionDetails] lookup failed', err);
                    setItemForm(f => ({ ...f, efrisDesc: '', hsCode: '' }));
                    setEfrisError(true);
                })
                .finally(() => setEfrisLoading(false));
        } else {
            setItemForm(f => ({ ...f, efrisDesc: '', hsCode: '' }));
            setEfrisError(false);
        }
    }, [itemForm.efrisCode]);

    const isItemValid = () => {
        if (!itemForm.efrisCode) { showSnackbar('EFRIS code required'); return false; }
        if (efrisError) { showSnackbar('Invalid EFRIS code'); return false; }
        if (!itemForm.measureUnit) { showSnackbar('Measure Unit required'); return false; }
        if (!itemForm.currency) { showSnackbar('Currency required'); return false; }
        if (!NUMERIC.test(itemForm.quantity)) { showSnackbar('Quantity must be numeric'); return false; }
        if (itemForm.unitPrice && !NUMERIC.test(itemForm.unitPrice)) { showSnackbar('Unit Price must be numeric'); return false; }
        if (itemForm.benefits.length === 0) { showSnackbar('Select at least one Tax Benefit'); return false; }
        return true;
    };

    const pushRow = () => {
        if (!isItemValid()) return;
        const row = {
            itemType: 'Product',
            productType: itemForm.productType,
            efrisCode: itemForm.efrisCode,
            hsCode: itemForm.hsCode,
            measureUnit: itemForm.measureUnit,
            currency: itemForm.currency,
            unitPrice: +itemForm.unitPrice || 0,
            quantity: +itemForm.quantity || 0,
            amount: computedAmount,
            description: itemForm.description,
            benefits: [...itemForm.benefits]
        };
        console.log('[TransactionDetails] pushRow →', row);
        setItemRecords(r => {
            const copy = [...r];
            if (itemEditIdx === -1) copy.push(row);
            else copy[itemEditIdx] = row;
            return copy;
        });
        setItemForm(blank);
        setItemEditIdx(-1);
    };

    const editRow = idx => {
        const r = itemRecords[idx];
        console.log('[TransactionDetails] editRow idx=', idx, r);
        setItemForm({
            productType: r.productType,
            efrisCode: r.efrisCode,
            efrisDesc: r.hsCode,
            hsCode: r.hsCode,
            measureUnit: r.measureUnit,
            currency: r.currency,
            unitPrice: r.unitPrice.toString(),
            quantity: r.quantity.toString(),
            description: r.description,
            benefits: [...r.benefits]
        });
        setItemEditIdx(idx);
    };

    const deleteRow = idx => {
        console.log('[TransactionDetails] deleteRow idx=', idx);
        setItemRecords(r => r.filter((_, i) => i !== idx));
    };

    const mainValid = itemRecords.length > 0;

    const handleProceed = () => {
        if (!mainValid) return;
        console.log('[TransactionDetails] Proceed with', JSON.stringify(itemRecords, null, 2));
        setFormData({
            ...formData,
            transactionDetails: {
                ...formData.transactionDetails,
                description,
                transactionStartDate: startDate,
                transactionEndDate: endDate,
                countryOfUsage,
                countryOfPerformance,
                isFirstTimeImport: 'Y',
                transactionItems: itemRecords
            }
        });
        setProceedOpen(true);
    };

    return (
        <>
            <Box sx={{ p: 2 }}>
                {/* Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <LocalShippingIcon sx={{ color: 'primary.main', mr: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
                        Transaction Details – Local Supplies (First-Time)
                    </Typography>
                    <Tooltip title="Help">
                        <Button
                            size="small" variant="outlined"
                            onClick={() => setInfoOpen(true)}
                            startIcon={<InfoOutlinedIcon />}
                        >Info</Button>
                    </Tooltip>
                </Box>
                <Box sx={{
                    height: 2, mb: 2,
                    background: 'linear-gradient(135deg,#2196f3 0%,#bbdefb 35%,#e3f2fd 100%)'
                }} />

                <Grid container spacing={1.5}>
                    <Grid item xs={12} sm={4}>
                        <TextField
                            size="small" label="Start Date" type="date" fullWidth
                            InputLabelProps={{ shrink: true }}
                            value={startDate} onChange={e => setStartDate(e.target.value)}
                        />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <TextField
                            size="small" label="End Date" type="date" fullWidth
                            InputLabelProps={{ shrink: true }}
                            value={endDate} onChange={e => setEndDate(e.target.value)}
                        />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <TextField
                            size="small" label="Description (optional)"
                            multiline rows={3} fullWidth
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                        />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="usage">Country of Usage</InputLabel>
                            <Select
                                labelId="usage" label="Country of Usage"
                                value={countryOfUsage}
                                onChange={e => setCountryOfUsage(e.target.value)}
                            >
                                {USAGE_OPTIONS.map(o => (
                                    <MenuItem key={o} value={o}>{o}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="perf">Country of Performance</InputLabel>
                            <Select
                                labelId="perf" label="Country of Performance"
                                value={countryOfPerformance}
                                onChange={e => setCountryOfPerformance(e.target.value)}
                            >
                                {USAGE_OPTIONS.map(o => (
                                    <MenuItem key={o} value={o}>{o}</MenuItem>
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


                <Paper elevation={3} sx={{
                    p: 3, mb: 3, borderRadius: 2,
                    borderLeft: '5px solid', borderColor: 'primary.main'
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, flexGrow: 1 }}>
                            {itemEditIdx === -1 ? 'Add Good / Service Record' : 'Editing Record'}
                        </Typography>
                        {itemEditIdx !== -1 && <Chip label="Editing" color="warning" size="small" />}
                    </Box>

                    <Grid container spacing={2}>
                        <Grid item xs={12} md={3}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="ptype">Product Type</InputLabel>
                                <Select
                                    labelId="ptype" label="Product Type"
                                    value={itemForm.productType}
                                    onChange={e => setItemForm({ ...itemForm, productType: e.target.value })}
                                >
                                    {PRODUCT_TYPES.map(({ value, label }) => (
                                        <MenuItem key={value} value={value}>{label}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} md={3}>
                            <TextField
                                size="small" label="EFRIS / HS Code *" fullWidth

                                value={itemForm.efrisCode}
                                onChange={e => setItemForm({ ...itemForm, efrisCode: e.target.value.trim() })}
                                error={efrisError}
                                helperText={efrisLoading ? 'Looking up…' : efrisError ? 'Invalid code' : 'Enter 8-digit code'}
                                InputProps={{ endAdornment: efrisLoading && <CircularProgress size={16} /> }}
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                size="small" label="EFRIS Description" fullWidth
                                InputProps={{ readOnly: true }}
                                value={itemForm.efrisDesc}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                size="small" label="Item Description (optional)" multiline rows={2}
                                fullWidth value={itemForm.description}
                                onChange={e => setItemForm({ ...itemForm, description: e.target.value })}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={3}>
                            <TextField
                                size="small" label="Measure Unit *" fullWidth
                                error={!itemForm.measureUnit}
                                helperText={!itemForm.measureUnit ? "This field is required" : " "}
                                value={itemForm.measureUnit}
                                onChange={e => setItemForm({ ...itemForm, measureUnit: e.target.value })}
                            />
                        </Grid>

                        <Grid item xs={6} sm={3} md={2}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="cur">Currency *</InputLabel>
                                <Select
                                    labelId="cur" label="Currency *"
                                    value={itemForm.currency}
                                    error={!itemForm.currency}
                                    helperText={!itemForm.currency ? "Currency is required" : " "}
                                    onChange={e => setItemForm({ ...itemForm, currency: e.target.value })}
                                >
                                    {CURRENCY_OPTIONS.map(o =>
                                        <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
                                    )}
                                </Select>
                            </FormControl>
                        </Grid>

                        <Grid item xs={6} sm={3} md={2}>
                            <TextField
                                size="small" label="Unit Price" type="number" fullWidth
                                value={itemForm.unitPrice}
                                error={!itemForm.unitPrice}
                                helperText={!itemForm.unitPrice ? "Unit Price is required" : " "}
                                onChange={e => setItemForm({ ...itemForm, unitPrice: e.target.value })}
                            />
                        </Grid>

                        <Grid item xs={6} sm={3} md={2}>
                            <TextField
                                size="small" label="Quantity *" type="number" fullWidth
                                value={itemForm.quantity}
                                error={!itemForm.quantity}
                                helperText={!itemForm.quantity ? "Provide quantity" : " "}
                                onChange={e => setItemForm({ ...itemForm, quantity: e.target.value })}
                            />
                        </Grid>

                        <Grid item xs={6} sm={3} md={3}>
                            <TextField
                                size="small" label="Amount" fullWidth
                                value={fmt(computedAmount)} InputProps={{ readOnly: true }}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="benef">Tax Benefits *</InputLabel>
                                <Select
                                    labelId="benef" multiple
                                    input={<OutlinedInput label="Tax Benefits *" />}
                                    value={itemForm.benefits}
                                    error={!itemForm.benefits}
                                    helperText={!itemForm.benefits ? "Provide atleast one tax benefit" : " "}
                                    onChange={e => {
                                        const v = typeof e.target.value === 'string'
                                            ? e.target.value.split(',') : e.target.value;
                                        setItemForm({ ...itemForm, benefits: v });
                                    }}
                                    renderValue={sel => (
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                            {sel.map(v => <Chip key={v} label={v} size="small" />)}
                                        </Box>
                                    )}
                                >
                                    {TAX_OPTIONS.map(t => (
                                        <MenuItem key={t} value={t}>{t}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>

                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            variant="contained"
                            onClick={pushRow}
                            startIcon={itemEditIdx !== -1 ? <EditIcon /> : undefined}
                            disabled={efrisLoading}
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
                //    onViewRow={(row) => { setViewItem(row); setViewOpen(true); }}
                   onDeleteRow={(i) => { setDeleteIdx(i); setDeleteOpen(true); }}
                 />
                ) : (
                    <Paper elevation={0} sx={{
                        py: 4, mb: 2, border: '1px dashed', fontStyle: 'italic', borderColor: 'primary.light',
                        textAlign: 'center', color: 'text.secondary'
                    }}>
                        (No transaction items – please add one above.)
                    </Paper>
                )}


                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                    <Button variant="outlined" onClick={onBack}>Back</Button>
                    <Button variant="contained" disabled={!mainValid} onClick={handleProceed}>
                        Next
                    </Button>
                </Box>

                <Divider
                    sx={{
                        my: 2,
                        height: '3px',
                        background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)',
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
                            sx={{ p: 0, fontWeight: 'bold', fontSize: { xs: 18, sm: 20 } }}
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
                                setItemRecords(prev => prev.filter((_, i) => i !== deleteIdx));
                                setDeleteOpen(false);
                            }}
                        >
                            Delete
                        </Button>
                    </DialogActions>
                </Dialog>

           {/* Confirm Proceed Dialog (clean version) */}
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
      background: 'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(250,250,255,0.98) 100%)',
    },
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
        <Button
          onClick={() => setProceedOpen(false)}
          size="small"
          startIcon={<CloseIcon fontSize="small" />}
        >
          Close
        </Button>
      </Tooltip>
    </Box>

    {/* Accent underline */}
    <Box
      sx={{
        mt: 1.25,
        height: 3,
        width: '100%',
        background: 'linear-gradient(93deg,#1976d2 0%,#60a5fa 50%,#FFF9C4 100%)',
        borderRadius: 2,
        boxShadow: '0 1px 7px #2196f33c',
      }}
    />
  </DialogTitle>

  <DialogContent dividers sx={{ pt: 2 }}>
    {/* Lead-in message */}
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.4,
        p: 2,
        mb: 2,
        borderRadius: 3,
        bgcolor: 'rgba(33,150,243,0.06)',
        border: '1px dashed rgba(33,150,243,0.35)',
      }}
    >
      <CheckCircleIcon color="primary" sx={{ fontSize: 28, mt: '2px' }} />
      <DialogContentText sx={{ fontSize: 15.5, lineHeight: 1.7 }}>
        You’re about to submit the transaction details for processing. Please review and confirm.
      </DialogContentText>
    </Box>

  
  </DialogContent>

  <DialogActions
    sx={{
      py: 2,
      px: 2.5,
      bgcolor: 'rgba(245,245,245,0.6)',
      borderTop: '1px solid rgba(0,0,0,0.08)',
      borderBottomLeftRadius: 16,
      borderBottomRightRadius: 16,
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
        '&:hover': { bgcolor: '#f7f7f7' },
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
        '&:hover': { background: 'linear-gradient(93deg,#1976d2 10%,#2463eb 100%)' },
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
                onClose={handleClose}
                TransitionComponent={SlideTransition}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert
                    onClose={handleClose}
                    severity={snackbar.severity}
                    sx={{
                        width: '100%',
                        fontWeight: 600,
                        fontSize: 15,
                        boxShadow: 2,
                        borderRadius: 2,
                        background: snackbar.severity === 'error'
                            ? 'linear-gradient(90deg,rgb(236, 21, 53) 0%,rgb(228, 28, 58) 100%)'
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
