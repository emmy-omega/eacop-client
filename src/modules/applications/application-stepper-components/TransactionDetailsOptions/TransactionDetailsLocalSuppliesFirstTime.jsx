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
                    <TableContainer component={Paper} sx={{ mb: 2 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    {[
                                        '#', 'HS Description', 'EFRIS/HS Code ', 'Type', ' Description',
                                        'Unit Price', 'Qty', 'Amount', 'Benefits', 'Actions'
                                    ].map(h =>
                                        <TableCell key={h} sx={{ bgcolor: 'primary.main', color: '#fff', p: 1 }}>
                                            {h}
                                        </TableCell>
                                    )}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {itemRecords.map((r, i) => (
                                    <TableRow key={i} hover>
                                        <TableCell>{i + 1}</TableCell>
                                        <TableCell>{r.hsCode}</TableCell>
                                        <TableCell>{r.efrisCode}</TableCell>
                                        <TableCell>{r.productType}</TableCell>
                                        <TableCell>{r.description || '—'}</TableCell>

                                        <TableCell>{fmt(r.unitPrice)}</TableCell>
                                        <TableCell>{fmt(r.quantity)}</TableCell>
                                        <TableCell>{r.currency}{fmt(r.amount)}</TableCell>
                                        <TableCell>{r.benefits.join(', ')}</TableCell>
                                        <TableCell>
                                            <Button size="small" sx={{ mr: 0.5 }} variant="outlined"
                                                onClick={() => editRow(i)}><EditIcon fontSize="small" /></Button>
                                            <Button size="small" sx={{ mr: 0.5 }} variant="outlined"
                                                onClick={() => { setViewItem(r); setViewOpen(true); }}>
                                                <VisibilityIcon fontSize="small" />
                                            </Button>
                                            <Button size="small" variant="outlined" color="error"
                                                onClick={() => { setDeleteIdx(i); setDeleteOpen(true); }}>
                                                <DeleteIcon fontSize="small" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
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

                <Dialog
                    open={infoOpen}
                    onClose={() => setInfoOpen(false)}
                    TransitionComponent={Slide}
                    TransitionProps={{ direction: 'up' }}
                    maxWidth="md"
                    fullWidth
                    PaperProps={{
                        sx: {
                            borderRadius: 4,
                            boxShadow: '0 8px 32px 0 #1976d220',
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
                                letterSpacing: 0.2,
                            }}
                        >
                            Transaction Details Guide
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
                            This section is used to record detailed line items that form part of your transaction (e.g., goods or services). Each item must be entered accurately and completely.
                        </Typography>


                        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                            <ChecklistIcon color="primary" sx={{ mt: '3px', mr: 1 }} />
                            <Box>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.2 }}>
                                    1. Required Fields
                                </Typography>
                                <Typography variant="body2">
                                    • All fields are mandatory except <strong>Start/End Dates</strong> and <strong>Description</strong>.<br />
                                    • Ensure you enter valid, non-empty values before submission.
                                </Typography>
                            </Box>
                        </Box>


                        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                            <NumbersIcon color="info" sx={{ mt: '3px', mr: 1 }} />
                            <Box>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.2 }}>
                                    2. EFRIS Code and Description
                                </Typography>
                                <Typography variant="body2">
                                    • Enter a valid <strong>8-digit EFRIS/HS Code</strong> and allow the system to auto-fetch the product description.<br />
                                    • If the description does not populate, verify the code and internet connection.
                                </Typography>
                            </Box>
                        </Box>


                        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                            <DescriptionIcon color="secondary" sx={{ mt: '3px', mr: 1 }} />
                            <Box>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.2 }}>
                                    3. Quantities and Pricing
                                </Typography>
                                <Typography variant="body2">
                                    • Enter a valid <strong>Quantity</strong> and <strong>Unit Price</strong> (numbers only).<br />
                                    • Use commas as needed for large numbers (e.g., 1,000).
                                </Typography>
                            </Box>
                        </Box>


                        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                            <LocalOfferIcon color="success" sx={{ mt: '3px', mr: 1 }} />
                            <Box>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.2 }}>
                                    4. Tax Benefits
                                </Typography>
                                <Typography variant="body2">
                                    • You must select at least one applicable <strong>Tax Benefit</strong> or exemption.<br />
                                    • Examples include VAT, WHT, Excise, and Import Duty reliefs.
                                </Typography>
                            </Box>
                        </Box>


                        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                            <CloudUploadIcon color="primary" sx={{ mt: '3px', mr: 1 }} />
                            <Box>
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.2 }}>
                                    5. Bulk Uploads
                                </Typography>
                                <Typography variant="body2">
                                    • Use the bulk upload option for large transactions involving multiple items.<br />
                                    • The uploaded file must match the approved template format.
                                </Typography>
                            </Box>
                        </Box>

                        <Typography variant="body2" sx={{ mt: 3 }}>
                            All submitted transaction items will be reviewed before submission to URA. Ensure each line item is correct and complete.
                        </Typography>
                    </DialogContent>

                    <DialogActions sx={{ py: 1.5, bgcolor: 'grey.50', borderBottomLeftRadius: 4, borderBottomRightRadius: 4 }}>
                        <Button
                            variant="contained"
                            onClick={() => setInfoOpen(false)}
                            sx={{
                                borderRadius: 2,
                                fontWeight: 700,
                                fontSize: 16,
                                boxShadow: '0 2px 8px #1976d218'
                            }}
                        >
                            Close
                        </Button>
                    </DialogActions>
                </Dialog>




                <Dialog
                    open={viewOpen}
                    onClose={() => setViewOpen(false)}
                    fullWidth
                    maxWidth="md"
                    TransitionComponent={Slide}
                    TransitionProps={{ direction: 'up' }}
                    PaperProps={{
                        sx: {
                            borderRadius: 4,
                            boxShadow: '0 8px 32px 0 #1976d220',
                            background: 'rgba(255,255,255,0.99)',
                        }
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5, mt: 2, px: 3 }}>
                        <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1, fontSize: 28 }} />
                        <DialogTitle
                            sx={{
                                p: 0,
                                fontWeight: 800,
                                fontSize: { xs: 18, sm: 22 },
                                color: 'primary.main',
                                letterSpacing: 0.2
                            }}
                        >
                            Transaction Record Details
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

                    <DialogContent dividers sx={{ background: 'rgba(245,250,255,0.13)', pb: 2.5 }}>
                        {viewItem ? (
                            <Box sx={{ width: '100%', maxWidth: 900, mx: 'auto' }}>
                                {Object.entries(viewItem).map(([key, value]) => {

                                    let label = FIELD_LABELS[key] || key
                                        .replace(/([A-Z])/g, ' $1')
                                        .replace(/_/g, ' ')
                                        .replace(/\b\w/g, c => c.toUpperCase());


                                    let displayValue = value;
                                    if (key === 'taxBenefits' && Array.isArray(value)) {
                                        displayValue = value.length
                                            ? value.map((v) => TAX_LABELS[v] || v).join(', ')
                                            : '—';
                                    } else if (
                                        [
                                            'hsCodeDescription',
                                            'efrisCodeDescription',
                                            'hsCode',
                                            'efrisCode',
                                        ].includes(key)
                                    ) {
                                        displayValue = value || '—';
                                    } else if (Array.isArray(value)) {
                                        displayValue = value.length ? value.join(', ') : '—';
                                    } else if (typeof value === 'number') {
                                        displayValue = value.toLocaleString();
                                    } else if (!value) {
                                        displayValue = '—';
                                    }


                                    if (key === 'efrisCode' && (viewItem.efrisCodeDescription || viewItem.hsCodeDescription)) {
                                        return (
                                            <Box
                                                key={key}
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    borderBottom: '1px solid #e3e9f6',
                                                    py: 1.2,
                                                    px: { xs: 0.5, sm: 2 },
                                                    gap: 2,
                                                    flexWrap: 'wrap',
                                                    background: 'rgba(244,248,255,0.7)',
                                                    borderRadius: 2,
                                                    mb: 1,
                                                }}
                                            >
                                                <Typography
                                                    variant="subtitle2"
                                                    sx={{ flexBasis: 220, minWidth: 120, color: 'primary.dark', fontWeight: 600 }}
                                                >
                                                    {FIELD_LABELS['efrisCode'] || 'EFRIS/HS Code'}
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                    {viewItem.efrisCode || '—'}
                                                </Typography>
                                                <Divider orientation="vertical" flexItem sx={{ mx: 2, display: { xs: 'none', sm: 'block' } }} />
                                                <Typography
                                                    variant="subtitle2"
                                                    sx={{ flexBasis: 220, minWidth: 120, color: 'primary.dark', fontWeight: 600 }}
                                                >
                                                    {FIELD_LABELS['efrisCodeDescription'] || FIELD_LABELS['hsCodeDescription'] || 'HS/EFRIS Code Description'}
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                    {viewItem.efrisCodeDescription || viewItem.hsCodeDescription || '—'}
                                                </Typography>
                                            </Box>
                                        );
                                    }


                                    return (
                                        <Box
                                            key={key}
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                borderBottom: '1px solid #e3e9f6',
                                                py: 1.2,
                                                px: { xs: 0.5, sm: 2 },
                                                gap: 2,
                                                flexWrap: 'wrap',
                                                background: 'rgba(244,248,255,0.4)',
                                                borderRadius: 2,
                                                mb: 1,
                                            }}
                                        >
                                            <Typography
                                                variant="subtitle2"
                                                sx={{ flexBasis: 220, minWidth: 120, color: 'primary.dark', fontWeight: 600 }}
                                            >
                                                {label}
                                            </Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                {displayValue}
                                            </Typography>
                                        </Box>
                                    );
                                })}
                            </Box>
                        ) : (
                            <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 3 }}>
                                No record selected.
                            </Typography>
                        )}
                    </DialogContent>

                    <DialogActions sx={{
                        py: 1.5,
                        px: 2.5,
                        bgcolor: 'grey.50',
                        borderBottomLeftRadius: 4,
                        borderBottomRightRadius: 4
                    }}>
                        <Button
                            variant="contained"
                            onClick={() => setViewOpen(false)}
                            sx={{
                                borderRadius: 2,
                                fontWeight: 700,
                                fontSize: 16,
                                boxShadow: '0 2px 8px #1976d218'
                            }}
                        >
                            Close
                        </Button>
                    </DialogActions>
                </Dialog>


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

                <Dialog
                    open={proceedOpen}
                    onClose={() => setProceedOpen(false)}
                    maxWidth="xs"
                    fullWidth
                    TransitionComponent={Slide}
                    TransitionProps={{ direction: 'up' }}
                    aria-labelledby="proceed-confirm-title"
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
                            id="proceed-confirm-title"
                            sx={{
                                p: 0,
                                fontWeight: 800,
                                fontSize: { xs: 18, sm: 20 },
                                color: 'primary.main',
                                letterSpacing: 0.2
                            }}
                        >
                            Confirm Proceed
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
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.3,
                            p: 2,
                            mb: 1.5,
                            borderRadius: 3,
                            bgcolor: 'rgba(33,150,243,0.07)'
                        }}>
                            <CheckCircleIcon color="primary" sx={{ fontSize: 28 }} />
                            <DialogContentText sx={{ fontSize: 16, lineHeight: 1.65 }}>
                                You are about to submit the transaction details.<br />
                                <span style={{ color: '#1976d2' }}>Please confirm to proceed.</span>
                            </DialogContentText>
                        </Box>
                    </DialogContent>

                    <DialogActions sx={{
                        py: 2, px: 2.5, bgcolor: 'grey.50',
                        borderBottomLeftRadius: 4, borderBottomRightRadius: 4
                    }}>
                        <Button
                            onClick={() => setProceedOpen(false)}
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
                                '&:hover': { bgcolor: '#f5f5f5' }
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            onClick={() => {
                                setProceedOpen(false);
                                onNext();
                            }}
                            startIcon={<CheckCircleIcon />}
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
