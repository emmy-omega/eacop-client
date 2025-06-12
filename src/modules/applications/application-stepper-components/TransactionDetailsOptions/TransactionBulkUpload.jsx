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
    useMediaQuery,
    Divider
} from '@mui/material';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import {
    UploadFile,
    Download as DownloadIcon,
    InfoOutlined as InfoOutlinedIcon,
    ArrowBack as ArrowBackIcon,
    Delete as DeleteIcon,
    ErrorOutline as ErrorOutlineIcon,
    CheckCircleOutline as CheckCircleOutlineIcon
} from '@mui/icons-material';

import CloseIcon from '@mui/icons-material/Close';

import StarIcon from '@mui/icons-material/Star';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import NumbersIcon from '@mui/icons-material/Numbers';

import LocalOfferIcon from '@mui/icons-material/LocalOffer';


import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';

const TAX_OPTIONS = ['VAT', 'EXCISE_DUTY', 'WHT0', 'WHT5', 'WHT10'];
const CURRENCY_OPTIONS = [
    { value: 'UGX', label: 'UGX' },
    { value: 'TZS', label: 'TZS' },
    { value: 'USD', label: 'USD' },
];
const BULK_CACHE_KEY = 'lsft-bulk-items';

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
        localStorage.setItem(BULK_CACHE_KEY, JSON.stringify(mapped));
        showAlert('Bulk records saved successfully!', 'success');
        setConfirmOpen(false);
        onCancel();
    };

    return (
        <Container sx={{ maxWidth: 1700, py: isSm ? 2 : 4 }}>

            <Paper elevation={2} sx={{ px: { xs: 2, md: 4 }, py: { xs: 2, md: 3 }, mb: 3, borderRadius: 4 }}>
                <Stack direction="row" alignItems="center" spacing={2} mb={1}>
                    <UploadFile color="primary" fontSize="large" />
                    <Typography variant="h5" color="primary" fontWeight={700}>
                        Bulk Upload Transaction Items
                    </Typography>
                    <Box flexGrow={1} />

                    <Button
                        variant="contained"
                        color="primary"
                        component="label"
                        startIcon={<UploadFile />}
                        sx={{ minWidth: 140, fontWeight: 600, borderRadius: 2 }}
                    >
                        Choose CSV
                        <input type="file" accept=".csv" hidden onChange={handleChoose} />
                    </Button>
                    <Button
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        sx={{ minWidth: 170, fontWeight: 600, borderRadius: 2 }}
                        onClick={downloadTemplate}
                    >
                        Download Template
                    </Button>

                    <Tooltip title="Step Instructions">
                        <Button size="small" variant="outlined"
                            startIcon={<InfoOutlined />} onClick={() => setInfoOpen(true)}>
                            Info
                        </Button>
                    </Tooltip>
                </Stack>
                <Divider sx={{
                    height: 4,
                    borderRadius: 2,
                    background: 'linear-gradient(90deg,#1976d2,#ffeb3b)'
                }} />
                <Typography color="text.secondary" fontSize={16} mt={2}>
                    Import multiple items for your transaction by uploading a correctly filled CSV file.
                    You can download the template below, and edit or validate each row before submitting.
                </Typography>
                <Alert severity="warning" icon={<InfoOutlinedIcon />} sx={{ mt: 2, mb: 1, fontWeight: 500 }}>
                    <span>
                        <span style={{ color: '#d32f2f', fontWeight: 700 }}>
                            • Ensure the amount is <strong>tax-exclusive</strong>.
                        </span>
                        <br />
                        All rows must be valid. Invalid EFRIS codes, missing measure units, or missing benefits will prevent submission.
                    </span>
                </Alert>
            </Paper>

            {/* Upload/download buttons */}
            <Stack direction={isSm ? 'column' : 'row'} spacing={2} alignItems="center" sx={{ mb: 3 }}>

                {file && (
                    <Typography variant="body2" color="success.main" fontWeight={600}>
                        <CheckCircleOutlineIcon color="success" fontSize="small" sx={{ mb: '-2px', mr: '4px' }} />
                        {file.name} loaded!
                    </Typography>
                )}
            </Stack>

            {/* Table */}
            {rows.length > 0 && (
                <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 440, borderRadius: 3, mb: 3 }}>
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                {['#', 'EFRIS Code', 'HS Desc', 'Type', 'UoM', 'Qty', 'Price', 'Amount', 'Currency', 'Tax Types', 'Actions']
                                    .map(h => (
                                        <TableCell key={h} align="center" sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700 }}>
                                            {h}
                                        </TableCell>
                                    ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rows.map((r, i) => (
                                <Tooltip
                                    key={i}
                                    title={
                                        r.efrisValid === false
                                            ? 'Invalid EFRIS code or details missing. Please correct or delete this row.'
                                            : ''
                                    }
                                    arrow
                                    disableHoverListener={r.efrisValid !== false}
                                >
                                    <TableRow
                                        sx={{
                                            bgcolor: r.efrisValid === false ? 'rgba(244,67,54,0.15)' : 'inherit',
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
                                                error={r.efrisValid === false}
                                                onChange={e => update(i, 'efrisCode', e.target.value)}
                                                helperText={r.efrisLoading ? 'Validating…' : ''}
                                                InputProps={{
                                                    endAdornment: r.efrisValid === true ? (
                                                        <CheckCircleOutlineIcon color="success" fontSize="small" />
                                                    ) : r.efrisValid === false ? (
                                                        <ErrorOutlineIcon color="error" fontSize="small" />
                                                    ) : null
                                                }}
                                                label={
                                                    <span>
                                                        EFRIS Code
                                                        <Typography component="span" color="error" fontWeight={700}>*</Typography>
                                                    </span>
                                                }
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" color="text.secondary">
                                                {r.hsDesc}
                                            </Typography>
                                        </TableCell>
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
                                                variant="standard"
                                                fullWidth
                                                required
                                                value={r.measureUnit}
                                                onChange={e => update(i, 'measureUnit', e.target.value)}
                                                label={
                                                    <span>
                                                        UoM
                                                        <Typography component="span" color="error" fontWeight={700}>*</Typography>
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
                                                onChange={e => update(i, 'quantity', e.target.value)}
                                                label={
                                                    <span>
                                                        Qty
                                                        <Typography component="span" color="error" fontWeight={700}>*</Typography>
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
                                                onChange={e => update(i, 'unitPrice', e.target.value)}
                                                label={
                                                    <span>
                                                        Price
                                                        <Typography component="span" color="error" fontWeight={700}>*</Typography>
                                                    </span>
                                                }
                                            />
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 500 }}>
                                            <Typography color="primary" fontWeight={600}>
                                                {Number(r.amount).toLocaleString()}
                                            </Typography>
                                        </TableCell>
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
                                            <Tooltip title="Delete row">
                                                <IconButton color="error" onClick={() => deleteRow(i)}>
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                </Tooltip>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* Bottom buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3, mb: 2 }}>
                <Button
                    variant="outlined"
                    startIcon={<ArrowBackIcon />}
                    onClick={onCancel}
                    sx={{ borderRadius: 2, fontWeight: 600 }}
                >
                    Back
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={allValid ? <CheckCircleOutlineIcon /> : <ErrorOutlineIcon />}
                    disabled={!allValid}
                    onClick={() => setConfirmOpen(true)}
                    sx={{ borderRadius: 2, fontWeight: 600, minWidth: 140 }}
                >
                    Submit
                </Button>
            </Box>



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
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.3,
                        p: 2,
                        mb: 1.5,
                        borderRadius: 3,
                        bgcolor: 'rgba(33,150,243,0.07)'
                    }}>
                        <CheckCircleIcon color="success" sx={{ fontSize: 28 }} />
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
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mt: 2, mb: 1.5, px: 3 }}>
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
                            <CheckCircleIcon color="primary" sx={{ mt: '3px', mr: 1 }} />
                            <span>Submit only when <b>all rows are valid</b>.</span>
                        </Box>
                        <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start' }}>
                            <StarIcon sx={{ color: '#ff0000 ', mt: '3px', mr: 1 }} />
                            <span style={{ color: '#d32f2f', fontWeight: 600 }}>
                                Ensure the amount is <strong>tax-exclusive</strong>.
                            </span>
                        </Box>
                    </Box>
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


            <Snackbar
                open={alert.open}
                autoHideDuration={3500}
                onClose={() => setAlert(a => ({ ...a, open: false }))}
                TransitionComponent={Transition}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert
                    severity={alert.severity}
                    variant="filled"
                    onClose={() => setAlert(a => ({ ...a, open: false }))}
                    sx={{ fontWeight: 600, fontSize: 15, borderRadius: 2 }}
                >
                    {alert.msg}
                </Alert>
            </Snackbar>
        </Container>
    );
}
