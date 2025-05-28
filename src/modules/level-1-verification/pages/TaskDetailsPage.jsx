
import React, { useEffect, useState, forwardRef } from 'react';
import {
    Box,
    Typography,
    Paper,
    CircularProgress,
    Button,
    Tabs,
    Tab,
    Grid,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Tooltip,
    IconButton,
    Modal,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Divider,
    Snackbar,
    Alert,
    useTheme,
    alpha
} from '@mui/material';
import {
    ArrowBack,
    Download as DownloadIcon,
    InfoOutlined as InfoIcon,
    Visibility as VisibilityIcon,
    Close as CloseIcon,
    CheckCircle as ApproveIcon,
    Cancel as RejectIcon,
    Code as JsonIcon
} from '@mui/icons-material';
import BusinessIcon from '@mui/icons-material/Business';
import GroupIcon from '@mui/icons-material/Group';
import DescriptionIcon from '@mui/icons-material/Description';
import TimelineIcon from '@mui/icons-material/Timeline';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { useParams, useNavigate } from 'react-router-dom';

import {
    getApplicationByTask,
    verifyContractor
} from '../VerificationApis';

import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import pipelineBg from 'assets/images/eacop_client_background_image.png';



const labelise = k => k.replace(/([A-Z])/g, ' $1').toUpperCase();
const fmt = v =>
    v == null
        ? '—'
        : Array.isArray(v)
            ? `${v.length} item${v.length === 1 ? '' : 's'}`
            : typeof v === 'object'
                ? JSON.stringify(v)
                : v.toString();
const formatNumber = v => {
    if (v == null || v === '') return '—';
    const n = typeof v === 'number' ? v : Number(v);
    return Number.isNaN(n) ? fmt(v) : n.toLocaleString();
};

const SmartLine = ({ k, v }) => (
    <Grid container sx={{ mb: 1 }}>
        <Grid item xs={5} sm={4}>
            <Typography variant="body2" color="text.secondary">
                {labelise(k)}
            </Typography>
        </Grid>
        <Grid item xs={7} sm={8}>
            <Typography variant="body2" fontWeight={500} sx={{ wordBreak: 'break-word' }}>
                {k.toLowerCase() === 'amount' ? formatNumber(v) : fmt(v)}
            </Typography>
        </Grid>
    </Grid>
);

const toHeaderLabel = str =>
    str
        .replace(/([A-Z])/g, ' $1')
        .replace(/[_\-]/g, ' ')
        .replace(/^./, s => s.toUpperCase())
        .trim();

const Pane = ({ title, icon, children }) => (
    <Paper
        elevation={0}
        sx={{
            p: 3,
            mb: 3,
            position: 'relative',
            border: '1px solid',
            borderColor: 'grey.200',
            borderRadius: 2,
            backgroundColor: alpha('#fff', 0.9),
            backgroundImage:
                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
        }}
    >
        <Box
            sx={{
                position: 'absolute',
                top: -12,
                left: 20,
                display: 'flex',
                alignItems: 'center',
                bgcolor: '#fff',
                px: 1
            }}
        >
            {icon && <Box sx={{ mr: 0.5, color: 'primary.main' }}>{icon}</Box>}
            <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                {title}
            </Typography>
        </Box>
        {children}
    </Paper>
);

const CardShell = forwardRef(({ children }, ref) => (
    <Box
        ref={ref}
        sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%,-50%)',
            width: { xs: '90%', sm: 480 },
            bgcolor: '#fff',
            borderRadius: 2,
            boxShadow: 24,
            p: 3
        }}
    >
        {children}
    </Box>
));



export default function TaskDetailsPage() {
    const { taskId } = useParams();
    const nav = useNavigate();
    const theme = useTheme();
    const [app, setApp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [tab, setTab] = useState(0);
    const [itemOpen, setItemOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);

    const [verifyDlg, setVerifyDlg] = useState({ open: false, type: null });
    const [remarks, setRemarks] = useState('');
    const [name, setName] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const [snack, setSnack] = useState({ show: false, type: 'success' });


    useEffect(() => {
        const ctrl = new AbortController();
        getApplicationByTask(taskId, ctrl.signal)
            .then(res => setApp(res.data ?? res))
            .catch(() => setError('Failed to load application details.'))
            .finally(() => setLoading(false));
        return () => ctrl.abort();
    }, [taskId]);


    const tx = app?.transactionDetails || {};
    const items = Array.isArray(tx.transactionItems) ? tx.transactionItems : [];
    const allCols = items.length ? Object.keys(items[0]) : [];
    const cols = allCols.filter(c => !['instanceId', 'reviews'].includes(c));


    const downloadJSON = () => {
        const blob = new Blob([JSON.stringify(app, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${app.referenceNo}.json`;
        a.click();
    };

    const exportPDF = async () => {
        const doc = new jsPDF({ unit: 'pt', format: 'a4' });
        doc.setFontSize(14).text('CONTRACTOR VERIFICATION', 40, 50);
        doc.setFontSize(11)
            .text(`Task ID   : ${taskId}`, 40, 80)
            .text(`Reference : ${app.referenceNo}`, 40, 95)
            .text(`Status    : ${app.status}`, 40, 110);
        const node = document.getElementById('summary-pane');
        if (node) {
            const canvas = await html2canvas(node, { scale: 1, backgroundColor: '#fff' });
            const img = canvas.toDataURL('image/png');
            const w = 500;
            const h = (canvas.height / canvas.width) * w;
            doc.addImage(img, 'PNG', 40, 140, w, h);
        }
        doc.save(`task-${taskId}.pdf`);
    };

    const submitVerification = async (verified) => {
        const payload = {
            taskId,
            verified,
            remarks: remarks.trim() + (name.trim() ? ` – ${name.trim()}` : '')
        };
        setSubmitting(true);
        try {
            await verifyContractor(payload);    // <-- new endpoint
            // dynamic confirmation:
            if (verified) {
                setSnack({
                    show: true,
                    type: 'success',
                    message: `Application ${app.referenceNo} has been successfully sent to EACOP for verification.`
                });
            } else {
                setSnack({
                    show: true,
                    type: 'error',
                    message: `Application ${app.referenceNo} was rejected for reason "${remarks.trim()}" and sent back to L2 Supplier.`
                });
            }
            // auto‐navigate after brief delay
            setTimeout(() => nav('/verifications/lvl1-verification'), 2500);
        } catch (e) {
            console.error(e);
            alert('Submission failed – please try again.');
        } finally {
            setSubmitting(false);
            setVerifyDlg({ open: false, type: null });
        }
    };


    if (loading)
        return (
            <Box textAlign="center" mt={8}>
                <CircularProgress />
            </Box>
        );
    if (error)
        return (
            <Box textAlign="center" mt={8}>
                <Typography color="error" mb={2}>{error}</Typography>
                <Button variant="outlined" onClick={() => nav(-1)}>Back</Button>
            </Box>
        );

    /* ——— UI ——— */
    return (
        <Box sx={{ position: 'relative', overflow: 'hidden', minHeight: '100vh' }}>

            <Box
                component="img"
                src={pipelineBg}
                alt=""
                sx={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.3,
                    pointerEvents: 'none',
                    zIndex: -1
                }}
            />

            <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, mx: 'auto' }}>

                <Paper
                    elevation={3}
                    sx={{
                        p: 2,
                        mb: 3,
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: 3,
                        background: 'linear-gradient(135deg,#2196F3 0%,#FFF59D 100%)',
                        color: '#fff'
                    }}
                >
                    <img src={URALogo} alt="URA" style={{ width: 60, marginRight: 16 }} />
                    <Box>
                        <Typography variant="h6" fontWeight={700}>
                            Task #{taskId}
                        </Typography>
                        <Typography variant="body2">Status&nbsp;:&nbsp;{app.status}</Typography>
                    </Box>
                    <Box flexGrow={1} />
                    <Tooltip title="Download JSON">
                        <IconButton sx={{ color: '#fff' }} onClick={downloadJSON}>
                            <JsonIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Export PDF">
                        <IconButton sx={{ color: '#fff' }} onClick={exportPDF}>
                            <DownloadIcon />
                        </IconButton>
                    </Tooltip>
                    <Button
                        startIcon={<ArrowBack />}
                        sx={{ ml: 2, color: '#fff' }}
                        onClick={() => nav(-1)}
                    >
                        Back
                    </Button>
                </Paper>

                <Tabs
                    value={tab}
                    onChange={(_, v) => setTab(v)}
                    variant="scrollable"
                    allowScrollButtonsMobile
                    sx={{ mb: 3 }}
                >
                    <Tab icon={<InfoIcon />} label="Summary" />
                    <Tab icon={<BusinessIcon />} label="Supplier" />
                    <Tab icon={<GroupIcon />} label="Client" />
                    <Tab icon={<DescriptionIcon />} label="Contract" />
                    <Tab icon={<TimelineIcon />} label="Transaction" />
                    <Tab icon={<AttachFileIcon />} label="Attachments" />
                    <Tab icon={<InfoIcon />} label="Remarks" />
                </Tabs>


                {tab === 0 && (
                    <Paper
                        id="summary-pane"
                        sx={{
                            p: 3,
                            borderRadius: 3,
                            backgroundColor: alpha('#fff', 0.9),
                            backgroundImage:
                                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
                        }}
                    >
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <Pane title="Purpose" icon={<InfoIcon />}>
                                    <Typography variant="body2">{app.applicationPurpose}</Typography>
                                </Pane>

                                <Pane title="Supplier Details" icon={<BusinessIcon />}>
                                    {Object.entries(app.supplierDetails || {}).map(([k, v]) => (
                                        <SmartLine key={k} k={k} v={v} />
                                    ))}
                                </Pane>

                                <Pane title="Client Details" icon={<GroupIcon />}>
                                    {Object.entries(app.clientDetails || {}).map(([k, v]) => (
                                        <SmartLine key={k} k={k} v={v} />
                                    ))}
                                </Pane>
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Pane title="Contract Details" icon={<DescriptionIcon />}>
                                    {Object.entries(app.contractDetails || {}).map(([k, v]) => (
                                        <SmartLine key={k} k={k} v={v} />
                                    ))}
                                </Pane>
                            </Grid>
                        </Grid>
                    </Paper>
                )}


                {tab === 1 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {Object.entries(app.supplierDetails || {}).map(([k, v]) => (
                            <SmartLine key={k} k={k} v={v} />
                        ))}
                    </Paper>
                )}


                {tab === 2 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {Object.entries(app.clientDetails || {}).map(([k, v]) => (
                            <SmartLine key={k} k={k} v={v} />
                        ))}
                    </Paper>
                )}


                {tab === 3 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {Object.entries(app.contractDetails || {}).map(([k, v]) => (
                            <SmartLine key={k} k={k} v={v} />
                        ))}
                    </Paper>
                )}


                {tab === 4 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        <Pane title="Transaction Details" icon={<TimelineIcon />}>
                            {Object.entries(tx)
                                .filter(([k]) => k !== 'transactionItems')
                                .map(([k, v]) => (
                                    <SmartLine key={k} k={k} v={v} />
                                ))}
                        </Pane>

                        <Pane title={`Transaction Items (${items.length})`} icon={<TimelineIcon />}>
                            <Box overflow="auto">
                                <TableContainer component={Paper} elevation={1} sx={{ minWidth: 600 }}>
                                    <Table size="small" stickyHeader>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell align="center">View</TableCell>
                                                {cols.map(c => (
                                                    <TableCell key={c}>{toHeaderLabel(c)}</TableCell>
                                                ))}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {items.map(it => (
                                                <TableRow key={it.instanceId} hover>
                                                    <TableCell align="center">
                                                        <IconButton size="small" onClick={() => { setCurrentItem(it); setItemOpen(true); }}>
                                                            <VisibilityIcon fontSize="small" />
                                                        </IconButton>
                                                    </TableCell>
                                                    {cols.map(c => (
                                                        <TableCell
                                                            key={c}
                                                            align={c.toLowerCase() === 'amount' ? 'right' : 'left'}
                                                        >
                                                            {c.toLowerCase() === 'amount' ? formatNumber(it[c]) : fmt(it[c])}
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                            ))}
                                            {items.length === 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={cols.length + 1} align="center">
                                                        — No transaction items —
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Box>
                        </Pane>
                    </Paper>
                )}


                {tab === 5 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {(app.attachments || []).length === 0 ? (
                            <Typography variant="body2">— No files —</Typography>
                        ) : (
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            {['#', 'Type', 'File name', 'Description', 'Action'].map(h => (
                                                <TableCell key={h}>{h}</TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {app.attachments.map((att, i) => (
                                            <TableRow key={i}>
                                                <TableCell>{i + 1}</TableCell>
                                                <TableCell>{att.attachmentType}</TableCell>
                                                <TableCell>{att.fileName}</TableCell>
                                                <TableCell>{att.fileDescription ?? '—'}</TableCell>
                                                <TableCell>
                                                    <Button
                                                        size="small"
                                                        startIcon={<DownloadIcon />}
                                                        onClick={() => console.log('Download file', att.fileName)}
                                                    >
                                                        Download
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}
                    </Paper>
                )}


                {tab === 6 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {(Array.isArray(app.remarks) ? app.remarks : []).length ? (
                            app.remarks.map((r, i) => (
                                <Box key={i} sx={{ mb: 2 }}>
                                    <Typography variant="subtitle2" fontWeight={600}>
                                        {r.author}&nbsp;—&nbsp;
                                        <Typography component="span" color="text.secondary">
                                            {new Date(r.timestamp).toLocaleString()}
                                        </Typography>
                                    </Typography>
                                    <Typography variant="body2" sx={{ ml: 2 }}>{r.message}</Typography>
                                    {i < app.remarks.length - 1 && <Divider sx={{ my: 2 }} />}
                                </Box>
                            ))
                        ) : (
                            <Typography variant="body2">— No remarks —</Typography>
                        )}
                    </Paper>
                )}


                <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2, flexWrap: 'wrap' }}>
                    <Button
                        variant="contained" color="error" startIcon={<RejectIcon />}
                        onClick={() => {
                            setVerifyDlg({ open: true, type: 'reject' });
                            setRemarks(''); setName('');
                        }}
                    >
                        Reject
                    </Button>
                    <Button
                        variant="contained" color="success" startIcon={<ApproveIcon />}
                        onClick={() => {
                            setVerifyDlg({ open: true, type: 'approve' });
                            setRemarks(''); setName('');
                        }}
                    >
                        Approve
                    </Button>
                </Box>
            </Box>


            <Dialog open={verifyDlg.open} onClose={() => setVerifyDlg({ open: false, type: null })} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {verifyDlg.type === 'approve' ? 'Approve Application' : 'Reject Application'}
                </DialogTitle>
                <Divider />
                <DialogContent dividers>
                    <TextField
                        label={verifyDlg.type === 'approve'
                            ? 'Remarks (optional)' : 'Reason (required) *'}
                        fullWidth multiline rows={3}
                        value={remarks}
                        onChange={e => setRemarks(e.target.value)}
                        required={verifyDlg.type === 'reject'}
                    />
                    <TextField
                        label="Your name (optional)"
                        fullWidth sx={{ mt: 2 }}
                        value={name}
                        onChange={e => setName(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setVerifyDlg({ open: false, type: null })}>Cancel</Button>
                    <Button
                        variant="contained"
                        color={verifyDlg.type === 'approve' ? 'success' : 'error'}
                        disabled={submitting || (verifyDlg.type === 'reject' && !remarks.trim())}
                        onClick={() => submitVerification(verifyDlg.type === 'approve')}
                    >
                        {submitting
                            ? 'Submitting…'
                            : verifyDlg.type === 'approve'
                                ? 'Approve'
                                : 'Reject'}
                    </Button>
                </DialogActions>
            </Dialog>


            <Modal open={itemOpen} onClose={() => setItemOpen(false)}>
                <CardShell>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" flexGrow={1}>Item Details</Typography>
                        <IconButton size="small" onClick={() => setItemOpen(false)}><CloseIcon /></IconButton>
                    </Box>
                    <Divider />
                    <Box sx={{ maxHeight: 400, overflowY: 'auto', mt: 2 }}>
                        {currentItem && Object.entries(currentItem).map(([k, v]) => (
                            <SmartLine key={k} k={k} v={v} />
                        ))}
                    </Box>
                </CardShell>
            </Modal>


            <Snackbar
                open={snack.show}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                autoHideDuration={2500}
                onClose={() => setSnack({ ...snack, show: false })}
            >
                <Alert
                    severity={snack.type}
                    variant="filled"
                    sx={{ width: '100%' }}
                    icon={snack.type === 'success' ? <ApproveIcon fontSize="inherit" /> : <RejectIcon fontSize="inherit" />}
                >
                    {snack.type === 'success'
                        ? 'Application approved and forwarded to URA.'
                        : 'Application rejected — an email has been sent to the owner.'}
                </Alert>
            </Snackbar>
        </Box>
    );
}
