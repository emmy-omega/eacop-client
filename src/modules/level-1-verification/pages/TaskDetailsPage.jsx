// src/modules/level-1-verification/pages/TaskDetailsPage.jsx
import React, { useEffect, useState, forwardRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
    Modal,
    TextField,
    Tooltip,
    IconButton
} from '@mui/material';
import {
    Download,
    ArrowBack,
    CheckCircle,
    Cancel
} from '@mui/icons-material';
import BusinessIcon from '@mui/icons-material/Business';
import GroupIcon from '@mui/icons-material/Group';
import DescriptionIcon from '@mui/icons-material/Description';
import TimelineIcon from '@mui/icons-material/Timeline';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';

import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import useAuth from 'hooks/useAuth';
import { getApplicationByTask, verifyContractor } from '../VerificationApis';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

// ─────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────
const labelise = k => k.replace(/([A-Z])/g, ' $1').toUpperCase();
const fmt = v => {
    if (v == null || v === '') return '—';
    if (['string', 'number', 'boolean'].includes(typeof v)) return v.toString();
    if (Array.isArray(v)) return `${v.length} item${v.length !== 1 ? 's' : ''}`;
    try { return JSON.stringify(v); } catch { return 'object'; }
};
const KV = ({ k, v }) => (
    <Box sx={{ display: 'flex', mb: .5 }}>
        <Typography sx={{ minWidth: 140 }} variant="body2" color="text.secondary">
            {labelise(k)}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 500, wordBreak: 'break-word' }}>
            {fmt(v)}
        </Typography>
    </Box>
);
const Pane = ({ title, icon, children }) => (
    <Paper elevation={0} sx={{
        p: 3, position: 'relative',
        border: '1px solid', borderColor: 'grey.200',
        borderRadius: 2, background: '#fff'
    }}>
        <Box sx={{
            position: 'absolute', top: -12, left: 20,
            display: 'flex', alignItems: 'center',
            background: '#fff', px: 1
        }}>
            {icon && <Box sx={{ mr: .5, color: 'primary.main' }}>{icon}</Box>}
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                {title}
            </Typography>
        </Box>
        {children}
    </Paper>
);
const downloadBase64 = (b64, fname, mime = 'application/octet-stream') => {
    const a = document.createElement('a');
    a.href = `data:${mime};base64,${b64}`;
    a.download = fname;
    a.click();
};
const SmartLine = ({ k, v }) => (
    <Grid container>
        <Grid item xs={5} sm={4}>
            <Typography variant="body2" color="text.secondary">
                {k}
            </Typography>
        </Grid>
        <Grid item xs={7} sm={8}>
            <Typography
                variant="body2"
                sx={{ fontWeight: 500, wordBreak: 'break-word' }}
            >
                {fmt(v)}
            </Typography>
        </Grid>
    </Grid>
);
const CardShell = forwardRef(({ children, ...props }, ref) => (
    <Box ref={ref} {...props} sx={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)',
        width: { xs: '90%', sm: 420 },
        bgcolor: '#fff', borderRadius: 2, boxShadow: 24, p: 3
    }}>
        {children}
    </Box>
));
// ─────────────────────────────────────────────────────────────────

export default function TaskDetailsPage() {
    const { taskId } = useParams();
    const nav = useNavigate();
    const { state } = useAuth();
    const username = state.user?.username ?? '';

    const [app, setApp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [tab, setTab] = useState(0);

    // modals & form state
    const [approveOpen, setApproveOpen] = useState(false);
    const [rejectOpen, setRejectOpen] = useState(false);
    const [authorName, setAuthorName] = useState('');
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const ac = new AbortController();
        (async () => {
            try {
                setError('');
                const res = await getApplicationByTask(taskId, ac.signal);
                console.log('[useEffect] Application data fetched:', res);
                setApp(res.data ?? res);
            } catch (e) {
                console.error('[useEffect] Error fetching application:', e);
                setError('Failed to load application');
            } finally {
                setLoading(false);
            }
        })();
        return () => ac.abort();
    }, [taskId]);

    if (loading) return <Box textAlign="center" mt={6}><CircularProgress /></Box>;
    if (error) {
        return (
            <Box textAlign="center" mt={4}>
                <Typography color="error">{error}</Typography>
                <Button sx={{ mt: 2 }} onClick={() => nav(-1)}>Back</Button>
            </Box>
        );
    }

    const exportPDF = async () => {
        const doc = new jsPDF({ unit: 'pt', format: 'a4' });
        doc.setFontSize(14).text('Contractor Verification', 40, 50);
        doc.setFontSize(11)
            .text(`Task ID : ${taskId}`, 40, 80)
            .text(`Ref No : ${app.referenceNo}`, 40, 95)
            .text(`Purpose: ${app.applicationPurpose}`, 40, 110);
        const tbl = document.getElementById('tx-table');
        if (tbl) {
            const canv = await html2canvas(tbl, { scale: 1, backgroundColor: '#fff' });
            const img = canv.toDataURL('image/png');
            const w = 500, h = (canv.height / canv.width) * w;
            doc.addImage(img, 'PNG', 40, 140, w, h);
        }
        doc.save(`task-${taskId}.pdf`);
    };

    const submit = async (verified) => {
        console.warn('Submission blocked: Missing author or message');
        if (!authorName.trim() || !message.trim()) return;
        setSubmitting(true);
        const payload = {
            taskId,
            remarks: {
                message,
                applicationStatus: 0,
                review: 0,
                author: `${username} ${authorName.trim()}`
            },
            verified
        };
        console.log('[submit] Final payload:', payload);
        console.log('[submit] JSON.stringify(payload):', JSON.stringify(payload, null, 2));
        try {
            const response = await verifyContractor(payload);
            console.log('[submit] Server response:', response);
            nav(-1);
        } catch (e) {
            console.error('[submit] Submission error:', e);
            alert('Failed to submit verification. Please try again.');
        } finally {
            setSubmitting(false);
            setApproveOpen(false);
            setRejectOpen(false);
        }
    };

    return (
        <Box sx={{ p: { xs: 2, md: 4 } }}>
            {/* Banner */}
            <Paper elevation={3} sx={{
                p: 2, mb: 3, display: 'flex', alignItems: 'center',
                background: 'linear-gradient(135deg,#2196F3 0%,#FFF59D 100%)',
                color: '#fff'
            }}>
                <img src={URALogo} alt="URA" style={{ width: 60, marginRight: 16 }} />
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        Task &nbsp;#{taskId}
                    </Typography>
                    <Typography variant="body2">
                        Status: {app.status ?? '—'}
                    </Typography>
                </Box>
                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="Download PDF preview">
                    <IconButton sx={{ color: '#fff' }} onClick={exportPDF}>
                        <Download />
                    </IconButton>
                </Tooltip>
                <Button startIcon={<ArrowBack />} sx={{ ml: 2, color: '#fff' }} onClick={() => nav(-1)}>
                    Back
                </Button>
            </Paper>

            {/* Tabs */}
            <Tabs
                value={tab} onChange={(_, v) => setTab(v)}
                variant="scrollable" allowScrollButtonsMobile
                sx={{ mb: 3 }}
            >
                <Tab icon={<InfoOutlinedIcon />} iconPosition="start" label="Summary" />
                <Tab icon={<BusinessIcon />} iconPosition="start" label="Supplier" />
                <Tab icon={<GroupIcon />} iconPosition="start" label="Client" />
                <Tab icon={<DescriptionIcon />} iconPosition="start" label="Contract" />
                <Tab icon={<TimelineIcon />} iconPosition="start"
                    label={`Items (${app.transactionDetails?.transactionItems?.length || 0})`} />
                <Tab icon={<AttachFileIcon />} iconPosition="start" label="Attachments" />
            </Tabs>

            {/* Tab panels */}
            {tab === 0 && (
                <Paper sx={{ p: 3 }}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                            <Pane title="Purpose" icon={<InfoOutlinedIcon />}>
                                <Typography variant="body2">{app.applicationPurpose}</Typography>
                            </Pane>
                            <Box height={16} />
                            <Pane title="Supplier Details" icon={<BusinessIcon />}>
                                {Object.entries(app.supplierDetails || {}).map(([k, v]) => (
                                    <KV key={k} k={k} v={v} />
                                ))}
                            </Pane>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Pane title="Client Details" icon={<GroupIcon />}>
                                {Object.entries(app.clientDetails || {}).map(([k, v]) => (
                                    <KV key={k} k={k} v={v} />
                                ))}
                            </Pane>
                            <Box sx={{ height: 16 }} />
                            <Pane title="Contract" icon={<DescriptionIcon />}>
                                {Object.entries(app.contractDetails || {}).map(([k, v]) => (
                                    <SmartLine
                                        key={k}
                                        k={labelise(k)}
                                        v={v}
                                    />
                                ))}
                            </Pane>
                        </Grid>
                    </Grid>
                </Paper>
            )}
            {tab === 1 && (
                <Paper sx={{ p: 3 }}>
                    {Object.entries(app.supplierDetails || {}).map(([k, v]) => <KV key={k} k={k} v={v} />)}
                </Paper>
            )}
            {tab === 2 && (
                <Paper sx={{ p: 3 }}>
                    {Object.entries(app.clientDetails || {}).map(([k, v]) => <KV key={k} k={k} v={v} />)}
                </Paper>
            )}
            {tab === 3 && (
                <Paper sx={{ p: 3 }}>
                    {Object.entries(app.contractDetails || {}).map(([k, v]) => <KV key={k} k={k} v={v} />)}
                </Paper>
            )}
            {tab === 4 && (
                <Paper sx={{ p: 0 }}>
                    <TableContainer id="tx-table">
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>#</TableCell>
                                    <TableCell>Description</TableCell>
                                    <TableCell align="right">Qty</TableCell>
                                    <TableCell align="right">Amount</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {(app.transactionDetails?.transactionItems || []).map((it, i) => (
                                    <TableRow key={i}>
                                        <TableCell>{i + 1}</TableCell>
                                        <TableCell>{it.description}</TableCell>
                                        <TableCell align="right">{it.quantity}</TableCell>
                                        <TableCell align="right">{it.amount}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            )}
            {tab === 5 && (
                <Paper sx={{ p: 3 }}>
                    {(app.attachments || []).length
                        ? app.attachments.map((att, i) => (
                            <Box key={i} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <InsertDriveFileIcon sx={{ mr: 1, color: 'primary.main' }} />
                                <Button size="small"
                                    onClick={() => downloadBase64(att.fileContent, att.fileName, att.mimeType)}>
                                    {att.fileName}
                                </Button>
                            </Box>
                        ))
                        : <Typography variant="body2">— No attachments —</Typography>
                    }
                </Paper>
            )}

            {/* Actions */}
            <Box sx={{
                mt: 4, display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'flex-end', gap: 2
            }}>
                <Button variant="contained" color="error" startIcon={<Cancel />}
                    onClick={() => { setRejectOpen(true); setAuthorName(''); setMessage(''); }}
                >
                    Reject
                </Button>
                <Button variant="contained" color="success" startIcon={<CheckCircle />}
                    onClick={() => { setApproveOpen(true); setAuthorName(''); setMessage(''); }}
                >
                    Approve
                </Button>
            </Box>

            {/* Approve Modal */}
            <Modal open={approveOpen} onClose={() => setApproveOpen(false)}>
                <CardShell>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                        Confirm Approval
                    </Typography>
                    <TextField
                        label="Your full name" fullWidth
                        value={authorName}
                        onChange={e => setAuthorName(e.target.value)}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        label="Message" fullWidth multiline rows={3}
                        value={message}
                        onChange={e => setMessage(e.target.value)}
                    />
                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                        <Button onClick={() => setApproveOpen(false)}>Cancel</Button>
                        <Button
                            variant="contained"
                            onClick={() => submit(true)}
                            disabled={submitting || !authorName.trim() || !message.trim()}
                        >
                            {submitting ? 'Working…' : 'Confirm Approve'}
                        </Button>
                    </Box>
                </CardShell>
            </Modal>

            {/* Reject Modal */}
            <Modal open={rejectOpen} onClose={() => setRejectOpen(false)}>
                <CardShell>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                        Confirm Rejection
                    </Typography>
                    <TextField
                        label="Your full name" fullWidth
                        value={authorName}
                        onChange={e => setAuthorName(e.target.value)}
                        sx={{ mb: 2 }}
                    />
                    <TextField
                        label="Reason for rejection" fullWidth multiline rows={3}
                        value={message}
                        onChange={e => setMessage(e.target.value)}
                    />
                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                        <Button onClick={() => setRejectOpen(false)}>Cancel</Button>
                        <Button
                            variant="contained" color="error"
                            onClick={() => submit(false)}
                            disabled={submitting || !authorName.trim() || !message.trim()}
                        >
                            {submitting ? 'Working…' : 'Confirm Reject'}
                        </Button>
                    </Box>
                </CardShell>
            </Modal>
        </Box>
    );
}
