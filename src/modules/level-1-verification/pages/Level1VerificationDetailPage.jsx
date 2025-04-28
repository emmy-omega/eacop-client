/* ────────────────────────────────────────────────────────────────────
   Level1VerificationDetailPage.jsx
   Modern tabbed preview + per-item verification workflow
   ──────────────────────────────────────────────────────────────────── */
import React, { useEffect, useState, forwardRef } from 'react';
import {
    Box,
    Typography,
    Paper,
    CircularProgress,
    Button,
    Tabs,
    Tab, Grid,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    RadioGroup,
    FormControlLabel,
    Radio,
    Chip,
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
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import {
    getApplicationByRef,
    approveApplication,
    rejectApplication
} from '../VerificationApis';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

/* ───────────────── helpers ───────────────── */
const labelise = (k) => k.replace(/([A-Z])/g, ' $1').toUpperCase();
const Pane = ({ title, icon, children }) => (
    <Paper
        elevation={0}
        sx={{
            p: 3,
            position: 'relative',
            border: '1px solid',
            borderColor: 'grey.200',
            borderRadius: 2,
            background: '#fff'
        }}
    >
        <Box
            sx={{
                position: 'absolute',
                top: -12,
                left: 20,
                display: 'flex',
                alignItems: 'center',
                background: '#fff',
                px: 1
            }}
        >
            {icon && <Box sx={{ mr: 0.5, color: 'primary.main' }}>{icon}</Box>}
            <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, color: 'primary.main', letterSpacing: 0.2 }}
            >
                {title}
            </Typography>
        </Box>
        {children}
    </Paper>
);


/* simple KV renderer that never throws */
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

const fmt = (val) => {
    if (val === null || val === undefined || val === '') return '—';
    if (
        typeof val === 'string' ||
        typeof val === 'number' ||
        typeof val === 'boolean'
    )
        return val.toString();
    if (Array.isArray(val)) return `${val.length} item${val.length === 1 ? '' : 's'}`;
    try {
        return JSON.stringify(val);
    } catch {
        return 'object';
    }
};
const SmartLine = ({ k, v }) => {
    const render = (val) => {
        if (val === null || val === undefined || val === '') return '—';
        if (
            typeof val === 'string' ||
            typeof val === 'number' ||
            typeof val === 'boolean'
        )
            return val.toString();
        if (Array.isArray(val))
            return `${val.length} record${val.length === 1 ? '' : 's'}`;
        try {
            return JSON.stringify(val);
        } catch {
            return 'object';
        }
    };
    return (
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
                    {render(v)}
                </Typography>
            </Grid>
        </Grid>
    );
};

/* Downloads any base-64 encoded file */
const downloadBase64 = (b64, fname, mime = 'application/octet-stream') => {
    const a = document.createElement('a');
    a.href = `data:${mime};base64,${b64}`;
    a.download = fname;
    a.click();
};

/* Re-usable modal card (forwardRef so MUI’s FocusTrap is happy) */
const CardShell = forwardRef(({ children, ...rest }, ref) => (
    <Box
        ref={ref}
        {...rest}
        sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%,-50%)',
            width: { xs: '90%', sm: 420 },
            bgcolor: '#fff',
            borderRadius: 2,
            boxShadow: 24,
            p: 3
        }}
    >
        {children}
    </Box>
));
/* ------------------------------------------------------------------ */
const Level1VerificationDetailPage = () => {
    const { state } = useLocation();
    const { id } = useParams(); // referenceNo
    const nav = useNavigate();

    const [app, setApp] = useState(state || null);
    const [loading, setLoading] = useState(!state);
    const [tab, setTab] = useState(0);

    /* item-level decisions */
    const [rows, setRows] = useState([]);
    const [items, setItems] = useState([]);
    /* dialogs */
    const [bulkApproveOpen, setBulkApproveOpen] = useState(false);
    const [bulkRejectOpen, setBulkRejectOpen] = useState(false);
    const [bulkReason, setBulkReason] = useState('');
    const [rowReject, setRowReject] = useState({ idx: null, reason: '' });

    /* fetch on mount (if needed) */
    useEffect(() => {
        if (state) {
            normalise(state);
            return;
        }
        const abort = new AbortController();
        getApplicationByRef(id, abort.signal)
            .then(normalise)
            .catch(() => nav('/verifications/lvl1-verification'))
            .finally(() => setLoading(false));
        return () => abort.abort();
    }, [id, state]);

    /* console-log raw data once for dev */
    const normalise = (data) => {
        console.log('Loaded application ⇢', data);          // 👀
        setApp(data);
        setRows(
            (data.transactionItems || []).map((r) => ({
                ...r,
                decision: 'PENDING',
                reason: ''
            }))
        );
    };

    /* overall approve disabled until every row resolved */
    const allDone = rows.every((r) => r.decision !== 'PENDING');

    /* PDF export (summary + table snapshot) */
    const exportPDF = async () => {
        const doc = new jsPDF({ unit: 'pt', format: 'a4' });
        doc.setFontSize(14).text('EACOP TRANSACTION CERTIFICATE PREVIEW', 40, 50);
        doc.setFontSize(11)
            .text(`Reference : ${app.referenceNo}`, 40, 80)
            .text(`Status    : ${app.applicationStatus}`, 40, 95)
            .text(`Purpose   : ${app.applicationPurpose}`, 40, 110);

        const tbl = document.getElementById('tx-table');
        if (tbl) {
            const canv = await html2canvas(tbl, { scale: 1, backgroundColor: '#fff' });
            const img = canv.toDataURL('image/png');
            const w = 500;
            const h = (canv.height / canv.width) * w;
            doc.addImage(img, 'PNG', 40, 140, w, h);
        }
        doc.text(`Generated : ${new Date().toLocaleString()}`, 40, 770);
        doc.save(`${app.referenceNo}.pdf`);
    };

    /* per-row change */
    const setDecision = (i, decision, reason = '') =>
        setRows((prev) => {
            const cp = [...prev];
            cp[i] = { ...cp[i], decision, reason };
            return cp;
        });

    /* API stubs */
    const doApprove = async () => {
        setBulkApproveOpen(false);
        setLoading(true);
        await approveApplication(app.referenceNo, rows);
        nav('/verifications/lvl1-verification');
    };

    const doReject = async () => {
        if (!bulkReason.trim()) return;
        setBulkRejectOpen(false);
        setLoading(true);
        await rejectApplication(app.referenceNo, bulkReason, rows);
        nav('/verifications/lvl1-verification');
    };

    if (loading)
        return (
            <Box sx={{ textAlign: 'center', mt: 8 }}>
                <CircularProgress />
            </Box>
        );

    /* —————————————————— UI —————————————————— */
    return (
        <Box sx={{ p: { xs: 2, md: 4 } }}>
            {/* banner */}
            <Paper
                elevation={3}
                sx={{
                    p: 2,
                    mb: 3,
                    display: 'flex',
                    alignItems: 'center',
                    background: 'linear-gradient(135deg,#2196F3 0%,#FFF59D 100%)',
                    color: '#fff'
                }}
            >
                <img src={URALogo} alt="URA" style={{ width: 60, marginRight: 16 }} />
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        Application #{app.referenceNo}
                    </Typography>
                    <Typography variant="body2">
                        Status : {app.applicationStatus ?? 'PENDING'}
                    </Typography>
                </Box>
                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="Download PDF preview">
                    <IconButton sx={{ color: '#fff' }} onClick={exportPDF}>
                        <Download />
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

            {/* Tabs */}
            <Tabs
                value={tab}
                onChange={(_, v) => setTab(v)}
                variant="scrollable"
                allowScrollButtonsMobile
                sx={{ mb: 3 }}
            >
                <Tab icon={<InfoOutlinedIcon />} iconPosition="start" label="Summary" />
                <Tab icon={<BusinessIcon />} iconPosition="start" label="Supplier" />
                <Tab icon={<GroupIcon />} iconPosition="start" label="Client" />
                <Tab icon={<DescriptionIcon />} iconPosition="start" label="Contract" />
                <Tab
                    icon={<TimelineIcon />}
                    iconPosition="start"
                    label={`Transaction Items (${rows.length})`}
                />
                <Tab
                    icon={<AttachFileIcon />}
                    iconPosition="start"
                    label="Attachments"
                />
            </Tabs>

            {/* TAB PANELS */}
            {/* Purpose */}
            {tab === 0 && (
                <Paper sx={{ p: 3 }}>

                    <Grid container spacing={2}>
                        {/* LEFT */}
                        <Grid item xs={12} md={6}>
                            <Pane title="Purpose" icon={<InfoOutlinedIcon />}>
                                <Typography variant="body2">{app.applicationPurpose}</Typography>
                            </Pane>

                            <Box sx={{ height: 16 }} />

                            <Pane title="Supplier Details" icon={<BusinessIcon />}>
                                {Object.entries(app.supplierDetails || {}).map(([k, v]) => (
                                    <SmartLine
                                        key={k}
                                        k={k.replace(/([A-Z])/g, ' $1').toUpperCase()}
                                        v={v}
                                    />
                                ))}
                            </Pane>

                            <Box sx={{ height: 16 }} />

                            <Pane title="Client Details" icon={<GroupIcon />}>
                                {Object.entries(app.clientDetails || {}).map(([k, v]) => (
                                    <SmartLine
                                        key={k}
                                        k={k.replace(/([A-Z])/g, ' $1').toUpperCase()}
                                        v={v}
                                    />
                                ))}
                            </Pane>
                        </Grid>

                        {/* RIGHT */}
                        <Grid item xs={12} md={6}>
                            <Pane title="Contract Details" icon={<DescriptionIcon />}>
                                {Object.entries(app.contractDetails || {}).map(([k, v]) => (
                                    <SmartLine
                                        key={k}
                                        k={k.replace(/([A-Z])/g, ' $1').toUpperCase()}
                                        v={v}
                                    />
                                ))}
                            </Pane>

                            <Box sx={{ height: 16 }} />

                            {/* Transaction-items with per-row decisions */}
                            <Pane title="Transaction Items" icon={<TimelineIcon />}>
                                <TableContainer
                                    id="txn-table"
                                    component={Paper}
                                    variant="outlined"
                                    sx={{ mt: 1 }}
                                >
                                    <Table size="small">
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>#</TableCell>
                                                <TableCell>Description</TableCell>
                                                <TableCell align="right">Qty</TableCell>
                                                <TableCell align="right">Amount</TableCell>
                                                <TableCell>Status</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {items.map((it, idx) => (
                                                <TableRow
                                                    key={idx}
                                                    sx={{
                                                        bgcolor:
                                                            it.decision === 'REJECTED'
                                                                ? 'rgba(244,67,54,0.1)'
                                                                : 'transparent'
                                                    }}
                                                >
                                                    <TableCell>{idx + 1}</TableCell>
                                                    <TableCell>{it.description}</TableCell>
                                                    <TableCell align="right">{it.quantity}</TableCell>
                                                    <TableCell align="right">{it.amount}</TableCell>
                                                    <TableCell>
                                                        <RadioGroup
                                                            row
                                                            value={it.decision}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                if (val === 'REJECTED') {
                                                                    setRowRejectIdx(idx);
                                                                    setRowRejText(it.reason || '');
                                                                }
                                                                setDecision(idx, val);
                                                            }}
                                                        >
                                                            <FormControlLabel
                                                                value="APPROVED"
                                                                control={<Radio size="small" color="success" />}
                                                                label="Approve"
                                                            />
                                                            <FormControlLabel
                                                                value="REJECTED"
                                                                control={<Radio size="small" color="error" />}
                                                                label="Reject"
                                                            />
                                                        </RadioGroup>
                                                        {it.reason && it.decision === 'REJECTED' && (
                                                            <Typography variant="caption" color="error">
                                                                {it.reason}
                                                            </Typography>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Pane>

                            <Box sx={{ height: 16 }} />

                            <Pane title="Attachments" icon={<AttachFileIcon />}>
                                {Object.entries(app.attachments || {}).length ? (
                                    Object.entries(app.attachments).map(([k, v]) => (
                                        <Box
                                            key={k}
                                            sx={{ display: 'flex', alignItems: 'center', mb: 1 }}
                                        >
                                            <InsertDriveFileIcon
                                                sx={{ mr: 1, color: 'primary.main' }}
                                            />
                                            <Button
                                                size="small"
                                                onClick={() =>
                                                    downloadBase64(v.content, v.fileName, v.mimeType)
                                                }
                                            >
                                                {v.fileName}
                                            </Button>
                                        </Box>
                                    ))
                                ) : (
                                    <Typography variant="body2">— No files —</Typography>
                                )}
                            </Pane>
                        </Grid>
                    </Grid>
                </Paper>
            )}

            {/* Supplier */}
            {tab === 1 && (
                <Paper sx={{ p: 3 }}>
                    {Object.entries(app.supplierDetails || {}).map(([k, v]) => (
                        <KV key={k} k={k} v={v} />
                    ))}
                </Paper>
            )}

            {/* Client */}
            {tab === 2 && (
                <Paper sx={{ p: 3 }}>
                    {Object.entries(app.clientDetails || {}).map(([k, v]) => (
                        <KV key={k} k={k} v={v} />
                    ))}
                </Paper>
            )}

            {/* Contract */}
            {tab === 3 && (
                <Paper sx={{ p: 3 }}>
                    {Object.entries(app.contractDetails || {}).map(([k, v]) => (
                        <KV key={k} k={k} v={v} />
                    ))}
                </Paper>
            )}

            {/* Transaction items */}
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
                                    <TableCell>Decision</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {rows.map((r, i) => (
                                    <TableRow
                                        key={i}
                                        sx={{
                                            bgcolor:
                                                r.decision === 'REJECTED'
                                                    ? 'rgba(244,67,54,0.12)'
                                                    : r.decision === 'APPROVED'
                                                        ? 'rgba(56,142,60,0.08)'
                                                        : 'transparent'
                                        }}
                                    >
                                        <TableCell>{i + 1}</TableCell>
                                        <TableCell>{r.description}</TableCell>
                                        <TableCell align="right">{r.quantity}</TableCell>
                                        <TableCell align="right">{r.amount}</TableCell>
                                        <TableCell>
                                            <RadioGroup
                                                row
                                                value={r.decision}
                                                onChange={(e) => {
                                                    const v = e.target.value;
                                                    if (v === 'REJECTED') {
                                                        setRowReject({ idx: i, reason: r.reason });
                                                    }
                                                    setDecision(i, v);
                                                }}
                                            >
                                                <FormControlLabel
                                                    value="APPROVED"
                                                    control={<Radio size="small" color="success" />}
                                                    label="Approve"
                                                />
                                                <FormControlLabel
                                                    value="REJECTED"
                                                    control={<Radio size="small" color="error" />}
                                                    label="Reject"
                                                />
                                            </RadioGroup>
                                            {r.reason && r.decision === 'REJECTED' && (
                                                <Chip
                                                    size="small"
                                                    color="error"
                                                    label={r.reason}
                                                    sx={{ mt: 0.5 }}
                                                />
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            )}

            {/* Attachments */}
            {tab === 5 && (
                <Paper sx={{ p: 3 }}>
                    {Object.entries(app.attachments || {}).length ? (
                        Object.entries(app.attachments).map(([k, v]) => (
                            <Box
                                key={k}
                                sx={{ display: 'flex', alignItems: 'center', mb: 1 }}
                            >
                                <InsertDriveFileIcon sx={{ mr: 1, color: 'primary.main' }} />
                                <Button
                                    size="small"
                                    onClick={() =>
                                        downloadBase64(v.content, v.fileName, v.mimeType)
                                    }
                                >
                                    {v.fileName}
                                </Button>
                            </Box>
                        ))
                    ) : (
                        <Typography variant="body2">— No files —</Typography>
                    )}
                </Paper>
            )}

            {/* footer buttons */}
            <Box
                sx={{
                    mt: 4,
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    justifyContent: 'flex-end',
                    gap: 2
                }}
            >
                <Button
                    variant="contained"
                    color="error"
                    startIcon={<Cancel />}
                    onClick={() => setBulkRejectOpen(true)}
                >
                    Reject Application
                </Button>
                <Button
                    variant="contained"
                    color="success"
                    startIcon={<CheckCircle />}
                    disabled={!allDone}
                    onClick={() => setBulkApproveOpen(true)}
                >
                    Approve Application
                </Button>
            </Box>

            {/* dialogs */}
            <Modal open={bulkApproveOpen} onClose={() => setBulkApproveOpen(false)}>
                <CardShell>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                        Approve Application
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 3 }}>
                        All line-items have a decision.<br />
                        Forward this application to EACOP Ltd?
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                        <Button onClick={() => setBulkApproveOpen(false)}>Cancel</Button>
                        <Button variant="contained" onClick={doApprove}>
                            Confirm
                        </Button>
                    </Box>
                </CardShell>
            </Modal>

            <Modal open={bulkRejectOpen} onClose={() => setBulkRejectOpen(false)}>
                <CardShell>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                        Reject Application
                    </Typography>
                    <TextField
                        label="Overall rejection reason"
                        fullWidth
                        multiline
                        rows={3}
                        value={bulkReason}
                        onChange={(e) => setBulkReason(e.target.value)}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
                        <Button onClick={() => setBulkRejectOpen(false)}>Cancel</Button>
                        <Button variant="contained" color="error" onClick={doReject}>
                            Reject
                        </Button>
                    </Box>
                </CardShell>
            </Modal>

            {/* per-row rejection modal */}
            <Modal
                open={rowReject.idx !== null}
                onClose={() => setRowReject({ idx: null, reason: '' })}
            >
                <CardShell>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                        Reject Line #
                        {rowReject.idx !== null ? rowReject.idx + 1 : ''}
                    </Typography>
                    <TextField
                        label="Reason"
                        fullWidth
                        multiline
                        rows={3}
                        value={rowReject.reason}
                        onChange={(e) =>
                            setRowReject({ ...rowReject, reason: e.target.value })
                        }
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
                        <Button
                            onClick={() => setRowReject({ idx: null, reason: '' })}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            color="error"
                            onClick={() => {
                                setDecision(rowReject.idx, 'REJECTED', rowReject.reason.trim());
                                setRowReject({ idx: null, reason: '' });
                            }}
                        >
                            Reject Line
                        </Button>
                    </Box>
                </CardShell>
            </Modal>
        </Box>
    );
};

export default Level1VerificationDetailPage;
