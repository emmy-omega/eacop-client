
import React, { useState, useEffect, useMemo } from 'react';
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
    Divider,
    Paper,
    Chip,
    OutlinedInput,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip
} from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';


const USAGE_OPTIONS = ['Uganda', 'Tanzania', 'Uganda and Tanzania'];
const CURRENCY_OPTIONS = [
    { value: 'UGX', label: 'UGX' },
    { value: 'TZS', label: 'TZS' },
    { value: 'USD', label: 'USD' }
];
const TAX_OPTIONS = ['VAT', 'EXCISE_DUTY', 'WHT0', 'WHT5', 'WHT10'];
const PRODUCT_TYPES = [
    { value: 'GOODS', label: 'Goods' },
    { value: 'SERVICES', label: 'Service' }
];
const EFRIS_CODE_LIST = [
    { code: '80141607', name: 'Events management' },
    { code: '46181605', name: 'Safety shoes' },
    { code: '72151501', name: 'Structural steel beams' },
    { code: '12191801', name: 'Lubricating oils' },
    { code: '56101501', name: 'Office chairs' },
    { code: '73152102', name: 'Printed books' },
    { code: '43211703', name: 'Network routers' },
    { code: '81151504', name: 'Air-conditioning maintenance' }
];
const NUMERIC = /^\d+(\.\d+)?$/;


const BULK_CACHE_KEY = 'lsft-bulk-items';
const LOCAL_CACHE_KEY = 'lsft-items';

const fieldLabelMap = {
    itemType: 'Item Type',
    productType: 'Product Type',
    efrisCode: 'EFRIS / HS Code',
    efrisDesc: 'EFRIS Description',
    measureUnit: 'Measure Unit',
    currency: 'Currency',
    unitPrice: 'Unit Price',
    quantity: 'Quantity',
    amount: 'Amount',
    description: 'Description',
    benefits: 'Tax Benefits'
};

const fmt = (n) => n?.toLocaleString('en-US') ?? '—';

const mergeBulkCache = (arr) => {
    const tmp = localStorage.getItem(BULK_CACHE_KEY);
    if (!tmp) return arr;
    try {
        const parsed = JSON.parse(tmp);
        if (Array.isArray(parsed) && parsed.length) {
            localStorage.removeItem(BULK_CACHE_KEY);
            return [...arr, ...parsed];
        }
    } catch {/* ignore */ }
    return arr;
};


const TransactionDetailsLocalSuppliesFirstTime = ({
    formData,
    setFormData,
    onNext,
    onBack,
    navigateToBulkUpload
}) => {
    const initialItems = (() => {
        const existing = formData.transactionDetails?.transactionItems || [];
        if (existing.length === 0) {

            localStorage.removeItem(LOCAL_CACHE_KEY);
            localStorage.removeItem(BULK_CACHE_KEY);
            return [];
        }

        return mergeBulkCache(existing);
    })();
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [description, setDescription] = useState('');
    const [countryOfUsage, setCountryOfUsage] = useState('');
    const [countryOfPerformance, setCountryOfPerformance] = useState('');
    const dateOK = startDate && endDate && new Date(endDate) >= new Date(startDate);

    const [itemRecords, setItemRecords] = useState(initialItems);


    const blankItem = {
        productType: 'GOODS',
        description: '',
        efrisCode: '',
        efrisDesc: '',
        measureUnit: '',
        currency: '',
        unitPrice: '',
        quantity: '',
        benefits: []
    };
    const [itemForm, setItemForm] = useState(blankItem);
    const [itemEditIdx, setItemEditIdx] = useState(-1);
    const [efrisError, setEfrisError] = useState(false);


    const [infoOpen, setInfoOpen] = useState(false);
    const [viewItem, setViewItem] = useState(null);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteIdx, setDeleteIdx] = useState(null);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [proceedOpen, setProceedOpen] = useState(false);


    const computedAmount = useMemo(() => {
        const p = parseFloat(itemForm.unitPrice);
        const q = parseFloat(itemForm.quantity);
        return !isNaN(p) && !isNaN(q) ? p * q : 0;
    }, [itemForm.unitPrice, itemForm.quantity]);
    const fmt = (n) => (n || n === 0 ? Number(n).toLocaleString('en-US') : '');


    useEffect(() => {
        localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(itemRecords));
    }, [itemRecords]);

    useEffect(() => {
        setItemRecords((prev) => mergeBulkCache(prev));
    }, []);

    useEffect(() => {
        const hit = EFRIS_CODE_LIST.find((c) => c.code === itemForm.efrisCode);
        setEfrisError(!hit && itemForm.efrisCode !== '');
        setItemForm((prev) => ({ ...prev, efrisDesc: hit ? hit.name : '' }));
    }, [itemForm.efrisCode]);


    const isItemValid = () => {
        const { description: d, efrisCode, measureUnit, currency,
            unitPrice, quantity, benefits } = itemForm;
        const err =
            (!d.trim() && 'Description') ||
            (!efrisCode || efrisError && 'EFRIS/HS Code') ||
            (!measureUnit && 'Measure Unit') ||
            (!currency && 'Currency') ||
            (!quantity || !NUMERIC.test(quantity) && 'Quantity (numeric)') ||
            (unitPrice && !NUMERIC.test(unitPrice) && 'Unit Price') ||
            (benefits.length === 0 && 'Tax Benefit');
        if (err) { alert(`Please fix: ${err}`); return false; }
        return true;
    };


    const pushRow = () => {
        if (!isItemValid()) return;
        const row = {
            itemType: 'Product',
            productType: itemForm.productType,
            hsCode: 'Y',
            efrisCode: itemForm.efrisCode,
            measureUnit: itemForm.measureUnit,
            currency: itemForm.currency,
            unitPrice: itemForm.unitPrice ? Number(itemForm.unitPrice) : 0,
            quantity: Number(itemForm.quantity),
            amount: computedAmount,
            description: itemForm.description,
            benefits: [...itemForm.benefits]
        };
        setItemRecords((prev) => {
            const copy = [...prev];
            itemEditIdx === -1 ? copy.push(row) : (copy[itemEditIdx] = row);
            return copy;
        });
        setItemForm(blankItem);
        setItemEditIdx(-1);
    };

    const editRow = (idx) => {
        const r = itemRecords[idx];
        setItemForm({
            productType: r.productType,
            description: r.description,
            efrisCode: r.efrisCode,
            efrisDesc: r.efrisDesc,
            measureUnit: r.measureUnit,
            currency: r.currency,
            unitPrice: r.unitPrice.toString(),
            quantity: r.quantity.toString(),
            benefits: [...r.benefits]
        });
        setItemEditIdx(idx);
    };


    const mainValid =
        description.trim() &&
        countryOfUsage &&
        countryOfPerformance &&
        dateOK &&
        itemRecords.length > 0;

    const handleProceed = () => {
        if (!mainValid) return;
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
        <Box sx={{ p: 2 }}>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <LocalShippingIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
                    Transaction Details – Local Supplies (First-Time)
                </Typography>
                <Tooltip title="Page information">
                    <Button size="small" variant="outlined"
                        onClick={() => setInfoOpen(true)}
                        startIcon={<InfoOutlinedIcon />}>
                        Info
                    </Button>
                </Tooltip>
            </Box>
            <Box sx={{
                height: 2, mb: 2, background:
                    'linear-gradient(135deg,#2196f3 0%,#bbdefb 35%,#e3f2fd 100%)'
            }} />


            <Grid container spacing={1.5}>
                <Grid item xs={12} sm={4}>
                    <TextField size="small" label="Start Date *" type="date" fullWidth
                        InputLabelProps={{ shrink: true }} value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        error={!dateOK} />
                </Grid>
                <Grid item xs={12} sm={4}>
                    <TextField size="small" label="End Date *" type="date" fullWidth
                        InputLabelProps={{ shrink: true }} value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        error={!dateOK}
                        helperText={!dateOK ? 'End date cannot be before start date' : ''} />
                </Grid>
                <Grid item xs={12} sm={4}>
                    <TextField size="small" label="Description (tax-exclusive) *"
                        rows={3} multiline fullWidth
                        value={description} onChange={(e) => setDescription(e.target.value)} />
                </Grid>

                <Grid item xs={12} sm={4}>
                    <FormControl fullWidth size="small" error={!countryOfUsage}>
                        <InputLabel id="usage">Country of Usage *</InputLabel>
                        <Select labelId="usage" label="Country of Usage *"
                            value={countryOfUsage}
                            onChange={(e) => setCountryOfUsage(e.target.value)}>
                            {USAGE_OPTIONS.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <FormControl fullWidth size="small" error={!countryOfPerformance}>
                        <InputLabel id="perf">Country of Performance *</InputLabel>
                        <Select labelId="perf" label="Country of Performance *"
                            value={countryOfPerformance}
                            onChange={(e) => setCountryOfPerformance(e.target.value)}>
                            {USAGE_OPTIONS.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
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
                p: 3, mb: 3, borderRadius: 2, borderLeft: '5px solid', borderColor: 'primary.main'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, flexGrow: 1 }}>
                        Add Good / Service Record
                    </Typography>
                    {itemEditIdx !== -1 && <Chip label="Editing" color="warning" size="small" />}
                </Box>

                <Grid container spacing={2}>
                    <Grid item xs={12} md={3}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="ptype">Product Type</InputLabel>
                            <Select labelId="ptype" label="Product Type"
                                value={itemForm.productType}
                                onChange={(e) => setItemForm({ ...itemForm, productType: e.target.value })}>
                                {PRODUCT_TYPES.map(({ value, label }) => (
                                    <MenuItem key={value} value={value}>{label}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={12} md={3}>
                        <TextField size="small" label="EFRIS / HS Code *" fullWidth
                            value={itemForm.efrisCode}
                            onChange={(e) => setItemForm({ ...itemForm, efrisCode: e.target.value.trim() })}
                            error={efrisError}
                            helperText={efrisError ? 'Invalid code' : 'Enter 8-digit code'} />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField size="small" label="EFRIS Description" fullWidth
                            InputProps={{ readOnly: true }} value={itemForm.efrisDesc} />
                    </Grid>

                    <Grid item xs={12}>
                        <TextField size="small" label="Item Description *" multiline rows={2} fullWidth
                            value={itemForm.description}
                            onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} />
                    </Grid>

                    <Grid item xs={12} sm={6} md={3}>
                        <TextField size="small" label="Measure Unit *" fullWidth
                            value={itemForm.measureUnit}
                            onChange={(e) => setItemForm({ ...itemForm, measureUnit: e.target.value })} />
                    </Grid>

                    <Grid item xs={6} sm={3} md={2}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="cur">Currency *</InputLabel>
                            <Select labelId="cur" label="Currency *" value={itemForm.currency}
                                onChange={(e) => setItemForm({ ...itemForm, currency: e.target.value })}>
                                {CURRENCY_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={6} sm={3} md={2}>
                        <TextField size="small" label="Unit Price" type="number" fullWidth
                            value={itemForm.unitPrice}
                            onChange={(e) => setItemForm({ ...itemForm, unitPrice: e.target.value })} />
                    </Grid>

                    <Grid item xs={6} sm={3} md={2}>
                        <TextField size="small" label="Quantity *" type="number" fullWidth
                            value={itemForm.quantity}
                            onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })} />
                    </Grid>

                    <Grid item xs={6} sm={3} md={3}>
                        <TextField size="small" label="Amount" fullWidth
                            value={fmt(computedAmount)} InputProps={{ readOnly: true }} />
                    </Grid>

                    <Grid item xs={12}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="benef">Tax Benefits *</InputLabel>
                            <Select labelId="benef" multiple
                                input={<OutlinedInput label="Tax Benefits *" />}
                                value={itemForm.benefits}
                                onChange={(e) => {
                                    const v = typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value;
                                    setItemForm({ ...itemForm, benefits: v });
                                }}
                                renderValue={(sel) => (
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {sel.map(v => <Chip key={v} label={v} size="small" />)}
                                    </Box>
                                )}>
                                {TAX_OPTIONS.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>

                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button variant="contained" onClick={pushRow}
                        startIcon={itemEditIdx !== -1 ? <EditIcon /> : undefined}>
                        {itemEditIdx === -1 ? 'Add Record' : 'Save Changes'}
                    </Button>
                </Box>
            </Paper>

            {/* table */}
            {itemRecords.length ? (
                <TableContainer component={Paper} sx={{ mb: 2 }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                {['#', 'Description', 'Type', 'EFRIS Code', 'Currency', 'Unit Price',
                                    'Qty', 'Amount', 'Benefits', 'Actions'].map(h => (
                                        <TableCell key={h} sx={{ backgroundColor: 'primary.main', color: '#fff', p: 1 }}>
                                            {h}
                                        </TableCell>
                                    ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {itemRecords.map((r, i) => (
                                <TableRow key={i} hover>
                                    <TableCell>{i + 1}</TableCell>
                                    <TableCell>{r.description}</TableCell>
                                    <TableCell>{r.productType}</TableCell>
                                    <TableCell>{r.efrisCode}</TableCell>
                                    <TableCell>{r.currency}</TableCell>
                                    <TableCell>{fmt(r.unitPrice)}</TableCell>
                                    <TableCell>{fmt(r.quantity)}</TableCell>
                                    <TableCell>{fmt(r.amount)}</TableCell>
                                    <TableCell>{r.benefits.join(', ')}</TableCell>
                                    <TableCell>
                                        <Button size="small" sx={{ mr: 0.5 }} variant="outlined"
                                            onClick={() => editRow(i)}><EditIcon fontSize="small" /></Button>
                                        <Button size="small" sx={{ mr: 0.5 }} variant="outlined"
                                            onClick={() => { setViewItem(r); setViewOpen(true); }}>
                                            <VisibilityIcon fontSize="small" /></Button>
                                        <Button size="small" variant="outlined" color="error"
                                            onClick={() => { setDeleteIdx(i); setDeleteOpen(true); }}>
                                            <DeleteIcon fontSize="small" /></Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            ) : (
                <Paper elevation={0} sx={{
                    py: 4, mb: 2, border: '1px dashed', borderColor: 'primary.light',
                    textAlign: 'center', color: 'text.secondary'
                }}>
                    (No transaction items selected – please add a transaction item.)
                </Paper>
            )}
            {/* <pre style={{ backgroundColor: '#f6f8fa', padding: '10px', borderRadius: '5px', width: '100%', overflowX: 'auto', marginTop: '15px' }}>
                {JSON.stringify(formData, null, 2)}
            </pre> */}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                <Button variant="outlined" onClick={onBack}>Back</Button>
                <Button variant="contained" disabled={!mainValid} onClick={handleProceed}>
                    Next
                </Button>
            </Box>


            <Dialog open={infoOpen} onClose={() => setInfoOpen(false)}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mt: 2, px: 3 }}>
                    <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1 }} />
                    <DialogTitle sx={{ p: 0, fontWeight: 'bold' }}>
                        Transaction Details – Help
                    </DialogTitle>
                </Box>

                <Box
                    sx={{
                        height: '2px',
                        width: '100%',
                        background: 'linear-gradient(135deg, #2196F3 0%, #FFF9C4 100%)',
                        mb: 2
                    }}
                />

                <DialogContent dividers>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        Please carefully follow these instructions while filling in the <strong>Transaction Details</strong>:
                    </Typography>

                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                        1. Description of Transaction
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        • Provide a brief, clear description of the overall transaction.
                        <br />
                        • The description should reflect the nature of goods or services (exclusive of taxes).
                    </Typography>

                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                        2. Start and End Dates
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        • Both Start Date and End Date are <strong>mandatory</strong> for first-time local supplies.
                        <br />
                        • The End Date must not be earlier than the Start Date.
                    </Typography>

                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                        3. EFRIS / HS Codes
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        • Every item must have a valid <strong>8-digit EFRIS or HS Code</strong>.
                        <br />
                        • Codes ensure items are properly classified according to tax regulations.
                    </Typography>

                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                        4. Amount Calculation
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        • <strong>Amount</strong> is automatically calculated by multiplying Unit Price × Quantity.
                        <br />
                        • Comma separators (e.g., 10,000) are added automatically for better readability.
                    </Typography>

                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                        5. Bulk Upload Option
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        • For large transactions, use the <strong>Bulk Upload</strong> feature to import multiple items quickly.
                        <br />
                        • Uploaded records will automatically merge with your current transaction item list.
                    </Typography>

                    <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.100', borderRadius: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                            Tip: You can edit or delete individual transaction records after adding them, before proceeding.
                        </Typography>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ bgcolor: 'grey.50' }}>
                    <Button variant="contained" onClick={() => setInfoOpen(false)}>
                        Close
                    </Button>
                </DialogActions>
            </Dialog>


            <Dialog open={viewOpen} onClose={() => setViewOpen(false)}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mt: 2, px: 3 }}>
                    <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1 }} />
                    <DialogTitle sx={{ p: 0, fontWeight: 'bold' }}>
                        Transaction Record Details
                    </DialogTitle>
                </Box>

                <Box
                    sx={{
                        height: '2px',
                        width: '100%',
                        background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)',
                        mb: 2
                    }}
                />

                <DialogContent dividers>
                    {viewItem ? (
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                            {Object.entries(viewItem).map(([key, value]) => (
                                <Box key={key}>
                                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                        {fieldLabelMap[key] || key}
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                        {Array.isArray(value)
                                            ? value.join(', ')
                                            : typeof value === 'number'
                                                ? fmt(value)
                                                : value || '—'}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            No record selected.
                        </Typography>
                    )}
                </DialogContent>

                <DialogActions sx={{ bgcolor: 'grey.50' }}>
                    <Button variant="contained" onClick={() => setViewOpen(false)}>
                        Close
                    </Button>
                </DialogActions>
            </Dialog>



            <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mt: 2, px: 3 }}>
                    <DialogTitle sx={{ p: 0, fontWeight: 'bold', color: 'error.main' }}>
                        Confirm Deletion
                    </DialogTitle>
                </Box>

                <Box
                    sx={{
                        height: '2px',
                        width: '100%',
                        background: 'linear-gradient(135deg,#f44336 0%,#ffcdd2 100%)',
                        mb: 2
                    }}
                />

                <DialogContent dividers>
                    <DialogContentText sx={{ fontSize: 15, lineHeight: 1.6 }}>
                        Are you sure you want to permanently delete this record?
                        <br />
                        <b>This action cannot be undone.</b>
                    </DialogContentText>
                </DialogContent>

                <DialogActions sx={{ bgcolor: 'grey.50' }}>
                    <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        color="error"
                        onClick={() => {
                            setItemRecords(itemRecords.filter((_, i) => i !== deleteIdx));
                            setDeleteOpen(false);
                        }}
                    >
                        Delete Record
                    </Button>
                </DialogActions>
            </Dialog>



            <Dialog open={proceedOpen} onClose={() => setProceedOpen(false)}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mt: 2, px: 3 }}>
                    <DialogTitle sx={{ p: 0, fontWeight: 'bold', color: 'primary.main' }}>
                        Confirm Proceed
                    </DialogTitle>
                </Box>

                <Box
                    sx={{
                        height: '2px',
                        width: '100%',
                        background: 'linear-gradient(135deg,#2196F3 0%,#BBDEFB 100%)',
                        mb: 2
                    }}
                />

                <DialogContent dividers>
                    <DialogContentText sx={{ fontSize: 15, lineHeight: 1.6 }}>
                        You are about to submit the entered transaction details.
                        <br />
                        Please review carefully before proceeding.
                    </DialogContentText>
                </DialogContent>

                <DialogActions sx={{ bgcolor: 'grey.50' }}>
                    <Button onClick={() => setProceedOpen(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        onClick={onNext}
                    >
                        Proceed
                    </Button>
                </DialogActions>
            </Dialog>

        </Box>
    );
};

export default TransactionDetailsLocalSuppliesFirstTime;
