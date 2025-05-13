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
    useTheme,
    Grow
} from '@mui/material';
import {
    Download as DownloadIcon,
    ArrowBack,
    InfoOutlined as InfoIcon,
    Visibility as VisibilityIcon,
    Close as CloseIcon,
    CheckCircleOutline as SuccessIcon,
    ErrorOutline as ErrorIcon
} from '@mui/icons-material';
import BusinessIcon from '@mui/icons-material/Business';
import GroupIcon from '@mui/icons-material/Group';
import DescriptionIcon from '@mui/icons-material/Description';
import TimelineIcon from '@mui/icons-material/Timeline';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import JsonIcon from '@mui/icons-material/Code';

import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { useParams, useNavigate } from 'react-router-dom';
import { getApplicationByTask, confirmApplication } from '../VerificationApis';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

const labelise = k => k.replace(/([A-Z])/g, ' $1').toUpperCase();
const fmt = v => {
    if (v == null || v === '') return '—';
    if (typeof v === 'number') return v.toLocaleString();
    if (typeof v === 'boolean') return String(v);
    if (typeof v === 'string') return v;
    if (Array.isArray(v)) return `${v.length} item${v.length !== 1 ? 's' : ''}`;
    try { return JSON.stringify(v); } catch { return 'object'; }
};


const Pane = ({ title, icon, children }) => (
    <Paper elevation={0} sx={{
        p: 3, position: 'relative', mb: 3,
        border: '1px solid', borderColor: 'grey.200',
        borderRadius: 2, background: '#fff'
    }}>
        <Box sx={{
            position: 'absolute', top: -12, left: 20,
            display: 'flex', alignItems: 'center',
            background: '#fff', px: 1
        }}>
            {icon && <Box sx={{ mr: 0.5, color: 'primary.main' }}>{icon}</Box>}
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                {title}
            </Typography>
        </Box>
        {children}
    </Paper>
);


const SmartLine = ({ k, v }) => (
    <Grid container sx={{ mb: 1 }}>
        <Grid item xs={5} sm={4}>
            <Typography variant="body2" color="text.secondary">
                {labelise(k)}
            </Typography>
        </Grid>
        <Grid item xs={7} sm={8}>
            <Typography variant="body2" sx={{ fontWeight: 500, wordBreak: 'break-word' }}>
                {fmt(v)}
            </Typography>
        </Grid>
    </Grid>
);


const CardShell = forwardRef(({ children, ...rest }, ref) => (
    <Box ref={ref} {...rest} sx={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)',
        width: { xs: '90%', sm: 480 },
        bgcolor: '#fff', borderRadius: 2, boxShadow: 24, p: 3
    }}>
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
    const [confirmType, setConfirmType] = useState(null);
    const [remarks, setRemarks] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [feedbackOpen, setFeedbackOpen] = useState(false);


    useEffect(() => {
        const ac = new AbortController();
        getApplicationByTask(taskId, ac.signal)
            .then(res => setApp(res.data ?? res))
            .catch(() => setError('Failed to load application details'))
            .finally(() => setLoading(false));
        return () => ac.abort();
    }, [taskId]);

    const exportPDF = async () => {
        const doc = new jsPDF({ unit: 'pt', format: 'a4' });
        doc.setFontSize(14).text('CONTRACTOR VERIFICATION', 40, 50)
            .setFontSize(11)
            .text(`Task ID   : ${taskId}`, 40, 80)
            .text(`Reference : ${app.referenceNo}`, 40, 95)
            .text(`Status    : ${app.status}`, 40, 110);
        const node = document.getElementById('summary-pane');
        if (node) {
            const canvas = await html2canvas(node, { scale: 1, backgroundColor: '#fff' });
            const img = canvas.toDataURL('image/png');
            const w = 500, h = (canvas.height / canvas.width) * w;
            doc.addImage(img, 'PNG', 40, 140, w, h);
        }
        doc.save(`task-${taskId}.pdf`);
    };

    const handleConfirm = async () => {
        if (!remarks.trim()) return;
        setSubmitting(true);
        try {
            await confirmApplication({
                taskId,
                remarks: remarks.trim(),
                confirmed: confirmType === 'approve'
            });
            setFeedbackOpen(true);
        } catch (e) {
            console.error(e);
            alert('Failed to submit – please try again.');
        } finally {
            setSubmitting(false);
            setConfirmType(null);
        }
    };

    const handleFeedbackClose = () => {
        setFeedbackOpen(false);
        nav('/verifications/eacop-verification');
    };

    if (loading) return <Box textAlign="center" mt={8}><CircularProgress /></Box>;
    if (error) return (
        <Box textAlign="center" mt={4}>
            <Typography color="error">{error}</Typography>
            <Button variant="outlined" onClick={() => nav(-1)}>Back</Button>
        </Box>
    );

    const tx = app.transactionDetails || {};
    const items = Array.isArray(tx.transactionItems) ? tx.transactionItems : [];
    const cols = items.length > 0 ? Object.keys(items[0]) : [];

    return (
        <Box sx={{ p: { xs: 2, md: 4 } }} id="summary-pane">

            <Paper elevation={3} sx={{
                p: 2, mb: 3, display: 'flex', alignItems: 'center',
                background: 'linear-gradient(135deg,#2196F3 0%,#FFF59D 100%)',
                color: '#fff'
            }}>
                <img src={URALogo} alt="URA" style={{ width: 60, marginRight: 16 }} />
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        Task #{taskId}
                    </Typography>
                    <Typography variant="body2">Status: {app.status}</Typography>
                </Box>
                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="Download JSON">
                    <IconButton sx={{ color: '#fff' }} onClick={() => {
                        const blob = new Blob([JSON.stringify(app, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${app.referenceNo}.json`;
                        a.click();
                    }}>
                        <JsonIcon />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Download PDF">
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
                <Paper sx={{ p: 3 }}>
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
                <Paper sx={{ p: 3 }}>
                    {Object.entries(app.supplierDetails || {}).map(([k, v]) => (
                        <SmartLine key={k} k={k} v={v} />
                    ))}
                </Paper>
            )}

            {tab === 2 && (
                <Paper sx={{ p: 3 }}>
                    {Object.entries(app.clientDetails || {}).map(([k, v]) => (
                        <SmartLine key={k} k={k} v={v} />
                    ))}
                </Paper>
            )}

            {tab === 3 && (
                <Paper sx={{ p: 3 }}>
                    {Object.entries(app.contractDetails || {}).map(([k, v]) => (
                        <SmartLine key={k} k={k} v={v} />
                    ))}
                </Paper>
            )}

            {tab === 4 && (
                <Box>
                    <Pane title="Transaction Details" icon={<TimelineIcon />}>
                        {Object.entries(tx).filter(([k]) => k !== 'transactionItems').map(([k, v]) => (
                            <SmartLine key={k} k={k} v={v} />
                        ))}
                    </Pane>
                    <Pane title="Transaction Items" icon={<TimelineIcon />}>
                        <Box sx={{ overflowX: 'auto' }}>
                            <TableContainer component={Paper}>
                                <Table size="small" stickyHeader>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>View</TableCell>
                                            {cols.map(c => <TableCell key={c}>{labelise(c)}</TableCell>)}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {items.map((it, i) => (
                                            <TableRow key={i} hover>
                                                <TableCell>
                                                    <IconButton size="small"
                                                        onClick={() => { setCurrentItem(it); setItemOpen(true); }}
                                                    >
                                                        <VisibilityIcon fontSize="small" />
                                                    </IconButton>
                                                </TableCell>
                                                {cols.map(c => (
                                                    <TableCell key={c} align={typeof it[c] === 'number' ? 'right' : 'left'}>
                                                        {fmt(it[c])}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))}
                                        {!items.length && (
                                            <TableRow>
                                                <TableCell colSpan={cols.length + 1} align="center">
                                                    — No items —
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    </Pane>
                </Box>
            )}

            {tab === 5 && (
                <Paper sx={{ p: 3 }}>
                    {(app.attachments || []).length
                        ? app.attachments.map((att, i) => (
                            <Box key={i} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <InsertDriveFileIcon sx={{ mr: 1, color: 'primary.main' }} />
                                <Button
                                    size="small"
                                    onClick={() => downloadBase64(att.fileContent, att.fileName, att.mimeType)}
                                >
                                    {att.fileName}
                                </Button>
                            </Box>
                        ))
                        : <Typography variant="body2">— No attachments —</Typography>
                    }
                </Paper>
            )}

            {tab === 6 && (
                <Paper sx={{ p: 3 }}>
                    {(Array.isArray(app.remarks) ? app.remarks : []).length
                        ? app.remarks.map((r, i) => (
                            <Box key={i} sx={{ mb: 2 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                    {r.author} — <Typography component="span" color="text.secondary">
                                        {new Date(r.timestamp).toLocaleString()}
                                    </Typography>
                                </Typography>
                                <Typography variant="body2" sx={{ ml: 2 }}>{r.message}</Typography>
                                {i < app.remarks.length - 1 && <Divider sx={{ my: 2 }} />}
                            </Box>
                        ))
                        : <Typography variant="body2">— No remarks —</Typography>
                    }
                </Paper>
            )}


            <Box sx={{
                mt: 4, display: 'flex',
                justifyContent: 'flex-end', gap: 2
            }}>
                <Button
                    variant="contained" color="error"
                    onClick={() => { setConfirmType('reject'); setRemarks(''); }}
                >
                    Reject Application
                </Button>
                <Button
                    variant="contained" color="success"
                    onClick={() => { setConfirmType('approve'); setRemarks(''); }}
                >
                    Approve Application
                </Button>
            </Box>


            <Modal open={!!confirmType} onClose={() => setConfirmType(null)}>
                <CardShell>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                        {confirmType === 'approve' ? 'Approve' : 'Reject'} Application
                    </Typography>
                    <TextField
                        label="Remarks"
                        fullWidth multiline rows={4}
                        value={remarks}
                        onChange={e => setRemarks(e.target.value)}
                        sx={{ mb: 2 }}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                        <Button onClick={() => setConfirmType(null)}>Cancel</Button>
                        <Button
                            variant="contained"
                            color={confirmType === 'approve' ? 'success' : 'error'}
                            disabled={submitting || !remarks.trim()}
                            onClick={handleConfirm}
                        >
                            {submitting
                                ? 'Submitting…'
                                : confirmType === 'approve'
                                    ? 'Confirm Approve'
                                    : 'Confirm Reject'
                            }
                        </Button>
                    </Box>
                </CardShell>
            </Modal>

            <Dialog
                open={feedbackOpen}
                TransitionComponent={Grow}
                transitionDuration={400}
                onClose={handleFeedbackClose}
            >
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {confirmType === 'approve'
                        ? <SuccessIcon color="success" fontSize="large" />
                        : <ErrorIcon color="error" fontSize="large" />
                    }
                    <Typography variant="h6" sx={{ ml: 1 }}>
                        {confirmType === 'approve'
                            ? 'Application Accepted'
                            : 'Application Rejected'
                        }
                    </Typography>
                </DialogTitle>
                <DialogContent dividers>
                    {confirmType === 'approve' ? (
                        <Typography>
                            Application was approved by EACOP and sent to URA for further processing.
                        </Typography>
                    ) : (
                        <>
                            <Typography>
                                Application was rejected for the following reasons by EACOP:
                            </Typography>
                            <Paper variant="outlined" sx={{ p: 2, mt: 2, bgcolor: 'grey.100' }}>
                                <Typography>{remarks}</Typography>
                            </Paper>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
                                An email has been sent to the owner.
                            </Typography>
                        </>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleFeedbackClose}>Close</Button>
                </DialogActions>
            </Dialog>


            <Modal open={itemOpen} onClose={() => setItemOpen(false)}>
                <CardShell>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" sx={{ flexGrow: 1 }}>Item Details</Typography>
                        <IconButton onClick={() => setItemOpen(false)}><CloseIcon /></IconButton>
                    </Box>
                    <Divider />
                    <Box sx={{ maxHeight: 400, overflowY: 'auto', mt: 2 }}>
                        {currentItem && Object.entries(currentItem).map(([k, v]) => (
                            <SmartLine key={k} k={k} v={v} />
                        ))}
                    </Box>
                </CardShell>
            </Modal>
        </Box>
    );
}
