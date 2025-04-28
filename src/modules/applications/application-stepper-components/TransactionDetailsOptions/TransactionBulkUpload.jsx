
import React, { useState } from 'react';
import {
    Box, Button, Tooltip, IconButton, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
    Grid, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
    MenuItem, Select, InputLabel, FormControl, OutlinedInput, Chip, Snackbar, Alert
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import { UploadFile, CloudUpload, WarningAmber } from '@mui/icons-material';

const TAX_OPTIONS = ['VAT', 'EXCISE_DUTY', 'WHT0', 'WHT5', 'WHT10'];
const CURRENCY_OPTIONS = [{ value: 'UGX', label: 'UGX' }, { value: 'TZS', label: 'TZS' }, { value: 'USD', label: 'USD' }];
const BULK_CACHE_KEY = 'lsft-bulk-items';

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
const VALID_CODES = EFRIS_CODE_LIST.map(e => e.code);

const parseCsv = (txt) => {
    const [headerLine, ...lines] = txt.trim().split('\n');
    const hdrs = headerLine.split(',').map(h => h.trim());
    return lines.filter(l => l.trim()).map(raw => {
        const cols = raw.split(',').map(c => c.trim());
        const obj = {}; hdrs.forEach((h, i) => obj[h] = cols[i] || '');
        const qty = +obj['Quantity'] || 0;
        const price = +obj['Unit Price'] || 0;
        const amt = obj['Base Amount'] ? +obj['Base Amount'] : price * qty;
        return {
            efrisCode: obj['EFRIS code'],
            productType: obj['Is it a Service?(Yes/No)'].toLowerCase() === 'yes' ? 'SERVICES' : 'GOODS',
            measureUnit: obj['Unit of measure'],
            quantity: qty.toString(),
            unitPrice: price.toString(),
            amount: amt.toString(),
            currency: obj['Currency'],
            description: obj['Taxpayer transaction Description'],
            benefits: [],
            efrisValid: VALID_CODES.includes(obj['EFRIS code'])
        };
    });
};

const TransactionBulkUpload = ({ onCancel }) => {
    const [file, setFile] = useState(null);
    const [rows, setRows] = useState([]);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [infoOpen, setInfoOpen] = useState(false);
    const [alert, setAlert] = useState({ open: false, msg: '', severity: 'error' });

    const showAlert = (msg, severity = 'error') => setAlert({ open: true, msg, severity });

    const handleChoose = (e) => {
        const f = e.target.files[0];
        if (!f) return;
        setFile(f);
        const r = new FileReader();
        r.onload = ev => {
            const parsedRows = parseCsv(ev.target.result);
            setRows(parsedRows);
        };
        r.readAsText(f);
    };

    const update = (i, field, value) => {
        setRows(prev => {
            const copy = [...prev];
            copy[i] = { ...copy[i], [field]: value };
            if (field === 'unitPrice' || field === 'quantity') {
                const p = +copy[i].unitPrice || 0, q = +copy[i].quantity || 0;
                copy[i].amount = (p * q).toString();
            }
            if (field === 'efrisCode') {
                copy[i].efrisValid = VALID_CODES.includes(value);
            }
            return copy;
        });
    };

    const deleteRow = (idx) => {
        setRows(prev => prev.filter((_, i) => i !== idx));
    };

    const allValid = rows.length > 0 &&
        rows.every(r =>
            r.description && r.measureUnit && r.currency &&
            r.quantity && r.unitPrice && r.benefits.length && r.efrisValid);

    const downloadTemplate = () => {
        const TEMPLATE = `EFRIS code,Is it a Service?(Yes/No),Unit of measure,Quantity,Unit Price,Base Amount,Currency,Taxpayer transaction Description\n`;
        const blob = new Blob([TEMPLATE], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'transaction_items_template.csv'; a.click();
        URL.revokeObjectURL(url);
    };

    const confirmSave = () => {
        if (!allValid) {
            showAlert('Some EFRIS codes are invalid or required fields are missing. Edit the highlighted rows or consult URA Tax Support.');
            return;
        }
        const mapped = rows.map(r => ({
            itemType: 'Product',
            productType: r.productType,
            hsCode: 'Y',
            efrisCode: r.efrisCode,
            measureUnit: r.measureUnit,
            currency: r.currency,
            unitPrice: +r.unitPrice,
            quantity: +r.quantity,
            amount: +r.amount,
            description: r.description,
            benefits: [...r.benefits]
        }));
        localStorage.setItem(BULK_CACHE_KEY, JSON.stringify(mapped));
        setConfirmOpen(false);
        onCancel();
    };

    return (
        <Box sx={{ p: { xs: 2, md: 3 }, borderLeft: '6px solid', borderColor: 'primary.main' }}>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <UploadFile sx={{ color: 'primary.main', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    Bulk Upload Transaction Items
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="Instructions for CSV Upload">

                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<InfoOutlinedIcon />}
                        onClick={() => setInfoOpen(true)}>
                        Info
                    </Button>
                </Tooltip>
            </Box>
            <Box sx={{ height: 2, mb: 2, background: 'linear-gradient(135deg, #2196f3 0%, #bbdefb 35%, #e3f2fd 100%)' }} />


            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
                <Button variant="outlined" component="label">
                    Select CSV File
                    <input type="file" accept=".csv" hidden onChange={handleChoose} />
                </Button>
                <Button variant="outlined" startIcon={<DownloadIcon />} onClick={downloadTemplate}>
                    Download Template
                </Button>
            </Box>


            {file && (
                <Typography variant="body2" sx={{ mb: 2 }}>
                    Selected: <strong>{file.name}</strong>
                </Typography>
            )}


            {rows.length > 0 && (
                <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow sx={{ '& th': { backgroundColor: 'primary.light', color: '#fff', py: 0.5 } }}>
                                {['#', 'EFRIS Code', 'Type', 'Description', 'UoM', 'Qty', 'Unit Price', 'Amount', 'Currency', 'Tax Types', 'Actions'].map(h => (
                                    <TableCell key={h}>{h}</TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rows.map((r, i) => (
                                <TableRow key={i} sx={{ bgcolor: !r.efrisValid ? 'error.light' : 'inherit' }}>
                                    <TableCell sx={{ width: 40 }}>{i + 1}</TableCell>

                                    <TableCell sx={{ width: 140 }}>
                                        <TextField variant="standard" value={r.efrisCode}
                                            error={!r.efrisValid}
                                            onChange={e => update(i, 'efrisCode', e.target.value)} />
                                    </TableCell>

                                    <TableCell sx={{ width: 100 }}>
                                        <Select size="small" value={r.productType}
                                            onChange={e => update(i, 'productType', e.target.value)}>
                                            <MenuItem value="GOODS">Goods</MenuItem>
                                            <MenuItem value="SERVICES">Services</MenuItem>
                                        </Select>
                                    </TableCell>

                                    <TableCell sx={{ width: 200 }}>
                                        <TextField variant="standard" fullWidth value={r.description}
                                            onChange={e => update(i, 'description', e.target.value)} />
                                    </TableCell>

                                    <TableCell sx={{ width: 80 }}>
                                        <TextField variant="standard" value={r.measureUnit}
                                            onChange={e => update(i, 'measureUnit', e.target.value)} />
                                    </TableCell>

                                    <TableCell sx={{ width: 70 }}>
                                        <TextField variant="standard" type="number" value={r.quantity}
                                            onChange={e => update(i, 'quantity', e.target.value)} />
                                    </TableCell>

                                    <TableCell sx={{ width: 100 }}>
                                        <TextField variant="standard" type="number" value={r.unitPrice}
                                            onChange={e => update(i, 'unitPrice', e.target.value)} />
                                    </TableCell>

                                    <TableCell sx={{ width: 100 }}>
                                        <TextField variant="standard" type="number" value={r.amount}
                                            onChange={e => update(i, 'amount', e.target.value)} />
                                    </TableCell>

                                    <TableCell sx={{ width: 100 }}>
                                        <Select size="small" value={r.currency}
                                            onChange={e => update(i, 'currency', e.target.value)}>
                                            {CURRENCY_OPTIONS.map(opt => (
                                                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                                            ))}
                                        </Select>
                                    </TableCell>

                                    <TableCell sx={{ minWidth: 200 }}>
                                        <FormControl fullWidth variant="standard">
                                            <Select multiple value={r.benefits}
                                                onChange={e => {
                                                    const v = typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value;
                                                    update(i, 'benefits', v);
                                                }}
                                                input={<OutlinedInput />}
                                                renderValue={(sel) => (
                                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                        {sel.map(v => <Chip key={v} label={v} size="small" />)}
                                                    </Box>
                                                )}>
                                                {TAX_OPTIONS.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                                            </Select>
                                        </FormControl>
                                    </TableCell>

                                    <TableCell sx={{ width: 60 }}>
                                        <Tooltip title="Delete Record">
                                            <IconButton color="error" onClick={() => deleteRow(i)}>
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}


            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={onCancel}>
                    Back
                </Button>
                <Button variant="contained" disabled={!allValid}
                    onClick={() => setConfirmOpen(true)}>
                    Submit Bulk Records
                </Button>
            </Box>


            <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>

                <Box sx={{ display: 'flex', alignItems: 'center', p: 2, pb: 0 }}>
                    <InfoOutlinedIcon color="primary" sx={{ mr: 1 }} />
                    <DialogTitle sx={{ p: 0, fontWeight: 'bold', fontSize: { xs: 18, sm: 20 }, flexGrow: 1 }}>
                        Confirm Bulk Submission
                    </DialogTitle>
                </Box>

                <Box
                    sx={{
                        height: 2,
                        width: '100%',
                        background: 'linear-gradient(135deg,#2196F3 0%,#BBDEFB 100%)',
                        mb: 2,
                    }}
                />

                <DialogContent dividers>
                    <DialogContentText sx={{ fontSize: 15, lineHeight: 1.6 }}>
                        You are about to submit <strong>{rows.length}</strong> transaction record{rows.length !== 1 && 's'}.
                        <br /><br />
                        These records will be immediately merged into your current transaction form.
                        <br /><br />
                        <b>Ensure:</b> All highlighted errors (if any) have been corrected before proceeding.
                    </DialogContentText>
                </DialogContent>

                <DialogActions sx={{ bgcolor: 'grey.50' }}>
                    <Button onClick={() => setConfirmOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={confirmSave} variant="contained" color="primary">
                        Confirm & Merge
                    </Button>
                </DialogActions>

            </Dialog>



            <Dialog open={infoOpen} onClose={() => setInfoOpen(false)}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, mt: 2, px: 3 }}>
                    <InfoOutlinedIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <DialogTitle id="client-info-title" sx={{ p: 0, fontWeight: 'bold' }}>
                        Bulk Upload Instructions
                    </DialogTitle>
                </Box>
                <Box sx={{
                    height: 2,
                    width: '100%',
                    background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)',
                    mb: 2
                }} />
                <DialogContent dividers>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                        Please follow the instructions carefully to ensure a smooth bulk upload process:
                    </Typography>
                    <ul style={{ marginLeft: 20, paddingLeft: 10 }}>
                        <li style={{ marginBottom: 8 }}>
                            <b>Download the CSV Template:</b> Use the provided template to ensure correct format and columns.
                        </li>
                        <li style={{ marginBottom: 8 }}>
                            <b>Fill in all required fields:</b> Each transaction item must have a valid
                            <b> EFRIS Code</b>, <b>Description</b>, <b>Quantity</b>, <b>Unit Price</b>,
                            <b>Currency</b>, and <b>Tax Type(s)</b>.
                        </li>
                        <li style={{ marginBottom: 8 }}>
                            <b>Ensure correct EFRIS Codes:</b> Only official EFRIS codes are accepted.
                            Invalid codes will be <span style={{ color: 'red', fontWeight: 'bold' }}>highlighted in red</span>
                            for your attention.
                        </li>
                        <li style={{ marginBottom: 8 }}>
                            <b>Edit or Delete Invalid Records:</b> You must correct or remove highlighted records before submission.
                        </li>
                        <li style={{ marginBottom: 8 }}>
                            <b>Base Amount:</b> If not provided in the file, it will auto-calculate from Unit Price × Quantity.
                        </li>
                        <li style={{ marginBottom: 8 }}>
                            <b>Multiple Tax Benefits:</b> You can select more than one tax type (e.g., VAT, WHT5) per item.
                        </li>
                        <li style={{ marginBottom: 8 }}>
                            <b>Submit only after validation:</b> All records must be complete and validated before final submission.
                        </li>
                        <li style={{ marginBottom: 8 }}>
                            <b>Assistance:</b> If you are unsure about any EFRIS code, please contact
                            <b> URA Tax Support</b> for guidance before proceeding.
                        </li>
                    </ul>

                    <Typography variant="body2" sx={{ mt: 2, fontStyle: 'italic', color: 'text.secondary' }}>
                        Note: Submitting incomplete or invalid records will block the upload process until all issues are resolved.
                    </Typography>
                </DialogContent>

                <DialogActions sx={{ bgcolor: 'grey.50' }}>
                    <Button variant="contained" onClick={() => setInfoOpen(false)}>
                        Close
                    </Button>
                </DialogActions>
            </Dialog>



            <Snackbar
                open={alert.open}
                autoHideDuration={4000}
                onClose={() => setAlert({ ...alert, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert onClose={() => setAlert({ ...alert, open: false })} severity={alert.severity}>
                    {alert.msg}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default TransactionBulkUpload;
