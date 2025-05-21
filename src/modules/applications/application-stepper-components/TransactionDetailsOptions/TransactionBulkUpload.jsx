// src/pages/TransactionBulkUpload.jsx

import React, { useState } from 'react';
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
    useMediaQuery
} from '@mui/material';
import {
    UploadFile,
    Download as DownloadIcon,
    InfoOutlined as InfoOutlinedIcon,
    ArrowBack as ArrowBackIcon,
    Delete as DeleteIcon,
    ErrorOutline as ErrorOutlineIcon,
    CheckCircleOutline as CheckCircleOutlineIcon
} from '@mui/icons-material';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';

const TAX_OPTIONS = ['VAT', 'EXCISE_DUTY', 'WHT0', 'WHT5', 'WHT10'];
const CURRENCY_OPTIONS = [
    { value: 'UGX', label: 'UGX' },
    { value: 'TZS', label: 'TZS' },
    { value: 'USD', label: 'USD' },
    // { value: 'EUR', label: 'EUR' },
    // { value: 'GBR', label: 'GBR' }
];
const BULK_CACHE_KEY = 'lsft-bulk-items';

// CSV → rows
const parseCsv = txt => {
    const [hdr, ...lines] = txt.trim().split('\n');
    const headers = hdr.split(',').map(h => h.trim());
    return lines.filter(l => l.trim()).map(line => {
        const cols = line.split(',').map(c => c.trim());
        const obj = {}; headers.forEach((h, i) => obj[h] = cols[i] || '');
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
            efrisValid: null,
            hsDesc: '',
            efrisLoading: false
        };
    });
};

const Transition = (props) => <Slide {...props} direction="up" />;

export default function TransactionBulkUpload({ onCancel }) {
    const [file, setFile] = useState(null);
    const [rows, setRows] = useState([]);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [infoOpen, setInfoOpen] = useState(false);
    const [alert, setAlert] = useState({ open: false, msg: '', severity: 'info' });

    const theme = useTheme();
    const isSm = useMediaQuery(theme.breakpoints.down('sm'));

    const showAlert = (msg, sev = 'info') => setAlert({ open: true, msg, severity: sev });

    // validate a single EFRIS code
    const validateRow = (idx, code) => {
        setRows(r => {
            const c = [...r]; c[idx].efrisLoading = true; return c;
        });
        ApplicationsApis.getEfrisCodeDesc(code)
            .then(data => {
                const name = data?.commodityCategoryName;
                setRows(r => {
                    const c = [...r];
                    c[idx] = { ...c[idx], efrisValid: !!name, hsDesc: name || '', efrisLoading: false };
                    return c;
                });
            })
            .catch(() => {
                setRows(r => {
                    const c = [...r];
                    c[idx] = { ...c[idx], efrisValid: false, hsDesc: '', efrisLoading: false };
                    return c;
                });
            });
    };

    const validateAll = arr => arr.forEach((_, i) => validateRow(i, arr[i].efrisCode));

    // file selected
    const handleChoose = e => {
        const f = e.target.files[0];
        if (!f) return;
        setFile(f);
        const reader = new FileReader();
        reader.onload = ev => {
            const parsed = parseCsv(ev.target.result);
            setRows(parsed);
            validateAll(parsed);
        };
        reader.readAsText(f);
    };

    // cell update
    const update = (i, field, value) => {
        setRows(r => {
            const c = [...r];
            c[i] = { ...c[i], [field]: value };
            if (field === 'unitPrice' || field === 'quantity') {
                const p = +c[i].unitPrice || 0, q = +c[i].quantity || 0;
                c[i].amount = (p * q).toString();
            }
            if (field === 'efrisCode') {
                c[i].efrisValid = null; c[i].hsDesc = '';
                validateRow(i, value);
            }
            return c;
        });
    };

    const deleteRow = idx => setRows(r => r.filter((_, i) => i !== idx));

    const allValid = rows.length > 0 && rows.every(r =>
        r.efrisValid === true &&
        r.measureUnit && r.currency &&
        r.quantity && r.unitPrice &&
        r.benefits.length > 0
    );

    const downloadTemplate = () => {
        const tpl = [
            'EFRIS code,Is it a Service?(Yes/No),Unit of measure,Quantity,Unit Price,Base Amount,Currency,Taxpayer transaction Description',
            ''
        ].join('\n');
        const blob = new Blob([tpl], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'template.csv'; a.click();
        URL.revokeObjectURL(url);
    };

    // confirm bulk submission
    const confirmSave = () => {
        if (!allValid) {
            showAlert('Please correct errors in red rows before submitting.', 'warning');
            return;
        }
        const mapped = rows.map(r => ({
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
            benefits: [...r.benefits]
        }));
        console.log('[BulkUpload] mapped:', mapped);
        console.log('[BulkUpload] JSON:', JSON.stringify(mapped, null, 2));
        localStorage.setItem(BULK_CACHE_KEY, JSON.stringify(mapped));
        showAlert('Bulk records saved successfully!', 'success');
        setConfirmOpen(false);
        onCancel();
    };

    return (
        <Container sx={{ py: 2 }}>

            <Stack direction={isSm ? 'column' : 'row'} alignItems="center" spacing={2}>
                <UploadFile color="primary" fontSize="large" />
                <Typography variant="h5" color="primary" sx={{ flexGrow: 1, fontWeight: 600 }}>
                    Bulk Upload Transaction Items
                </Typography>
                <Tooltip title="Instructions">
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<InfoOutlinedIcon />}
                        onClick={() => setInfoOpen(true)}
                    >Help</Button>
                </Tooltip>
            </Stack>

            <Box sx={{ mt: 4, mb: 2 }}>
                <Stack direction={isSm ? 'column' : 'row'} spacing={2}>
                    <Button variant="contained" component="label" startIcon={<UploadFile />}>
                        Choose CSV
                        <input type="file" accept=".csv" hidden onChange={handleChoose} />
                    </Button>
                    <Button variant="outlined" startIcon={<DownloadIcon />} onClick={downloadTemplate}>
                        Download Template
                    </Button>
                </Stack>
                {file && (
                    <Typography variant="body2" sx={{ mt: 2 }}>
                        Selected file: <strong>{file.name}</strong>
                    </Typography>
                )}
            </Box>

            {rows.length > 0 && (
                <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 400 }}>
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                {['#', 'EFRIS Code', 'HS Desc', 'Type', 'UoM', 'Qty', 'Price', 'Amount', 'Currency', 'Tax Types', 'Actions']
                                    .map(h => (
                                        <TableCell key={h} align="center" sx={{ bgcolor: 'primary.main', color: '#fff' }}>
                                            {h}
                                        </TableCell>
                                    ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rows.map((r, i) => (
                                <Tooltip
                                    key={i}
                                    title={r.efrisValid === false ? 'Validation failed: edit or delete this row' : ''}
                                    arrow
                                    disableHoverListener={r.efrisValid !== false}
                                >
                                    <TableRow sx={{ bgcolor: r.efrisValid === false ? 'rgba(244,67,54,0.2)' : 'inherit' }}>
                                        <TableCell align="center">{i + 1}</TableCell>
                                        <TableCell>
                                            <TextField
                                                variant="standard" fullWidth
                                                value={r.efrisCode}
                                                error={r.efrisValid === false}
                                                onChange={e => update(i, 'efrisCode', e.target.value)}
                                                helperText={r.efrisLoading ? 'Validating…' : ''}
                                            />
                                        </TableCell>
                                        <TableCell>{r.hsDesc}</TableCell>
                                        <TableCell>
                                            <FormControl fullWidth size="small">
                                                <Select
                                                    value={r.productType}
                                                    onChange={e => update(i, 'productType', e.target.value)}
                                                >
                                                    <MenuItem value="GOODS">Goods</MenuItem>
                                                    <MenuItem value="SERVICES">Services</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                variant="standard" fullWidth
                                                value={r.measureUnit}
                                                onChange={e => update(i, 'measureUnit', e.target.value)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                variant="standard" type="number" fullWidth
                                                value={r.quantity}
                                                onChange={e => update(i, 'quantity', e.target.value)}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <TextField
                                                variant="standard" type="number" fullWidth
                                                value={r.unitPrice}
                                                onChange={e => update(i, 'unitPrice', e.target.value)}
                                            />
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 500 }}>{r.amount}</TableCell>
                                        <TableCell>
                                            <FormControl fullWidth size="small">
                                                <Select
                                                    value={r.currency}
                                                    onChange={e => update(i, 'currency', e.target.value)}
                                                >
                                                    {CURRENCY_OPTIONS.map(o => (
                                                        <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </TableCell>
                                        <TableCell>
                                            <FormControl fullWidth variant="standard">
                                                <Select
                                                    multiple
                                                    value={r.benefits}
                                                    onChange={e => update(i, 'benefits',
                                                        typeof e.target.value === 'string'
                                                            ? e.target.value.split(',')
                                                            : e.target.value
                                                    )}
                                                    input={<OutlinedInput />}
                                                    renderValue={selected => (
                                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                            {selected.map(v => <Chip key={v} label={v} size="small" />)}
                                                        </Box>
                                                    )}
                                                >
                                                    {TAX_OPTIONS.map(t => (
                                                        <MenuItem key={t} value={t}>{t}</MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </TableCell>
                                        <TableCell align="center">
                                            <IconButton color="error" onClick={() => deleteRow(i)}>
                                                <DeleteIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                </Tooltip>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* Actions */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button
                    variant="outlined"
                    startIcon={<ArrowBackIcon />}
                    onClick={onCancel}
                >
                    Back
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={allValid ? <CheckCircleOutlineIcon /> : <ErrorOutlineIcon />}
                    disabled={!allValid}
                    onClick={() => setConfirmOpen(true)}
                >
                    Submit
                </Button>
            </Box>


            {/* Confirm Dialog */}
            {/* ---------- confirm-submission dialog ---------- */}
            <Dialog
                open={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                maxWidth="xs"
                fullWidth
                aria-labelledby="confirm-dialog-title"
            >

                {/* header */}
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
                    <InfoOutlinedIcon sx={{ color: 'primary.main', mr: 1 }} />
                    <DialogTitle
                        id="confirm-dialog-title"
                        sx={{ p: 0, fontWeight: 'bold', fontSize: { xs: 18, sm: 20 } }}
                    >
                        Confirm Submission
                    </DialogTitle>
                </Box>

                {/* decorative divider */}
                <Box
                    sx={{
                        height: 2,
                        width: '100%',
                        background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)',
                        mb: 2
                    }}
                />

                {/* body */}
                <DialogContent dividers>
                    <DialogContentText sx={{ fontSize: 15, lineHeight: 1.6 }}>
                        You are about to submit <strong>{rows.length}</strong> record
                        {rows.length > 1 ? 's' : ''}.<br />
                        Please confirm that all data is correct.
                    </DialogContentText>
                </DialogContent>

                {/* actions */}
                <DialogActions sx={{ bgcolor: 'grey.50' }}>
                    <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={confirmSave}>
                        Yes, Submit
                    </Button>
                </DialogActions>
            </Dialog>


            {/* Info Dialog */}
            <Dialog
                open={infoOpen}
                onClose={() => setInfoOpen(false)}
                maxWidth="sm"
                fullWidth
                aria-labelledby="info-dialog-title"
            >
                <DialogTitle id="info-dialog-title" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <InfoOutlinedIcon color="primary" /> Bulk Upload Instructions
                </DialogTitle>
                <DialogContent>
                    <DialogContentText component="div">
                        <ul>
                            <li>Download and fill in the CSV template.</li>
                            <li>Each row must have a valid 8-digit EFRIS code.</li>
                            <li>Invalid rows appear in red with a tooltip.</li>
                            <li>Select at least one Tax Type per item.</li>
                            <li>Submit only when all rows are valid.</li>
                        </ul>
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setInfoOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar */}
            <Snackbar
                open={alert.open}
                autoHideDuration={3000}
                onClose={() => setAlert(a => ({ ...a, open: false }))}
                TransitionComponent={Transition}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={alert.severity} variant="filled" onClose={() => setAlert(a => ({ ...a, open: false }))}>
                    {alert.msg}
                </Alert>
            </Snackbar>
        </Container>
    );
}
