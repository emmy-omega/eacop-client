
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
    Divider,
    TextField,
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

import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { getApplicationByRef, verifyContractor } from '../VerificationApis';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import pipelineMap from 'assets/images/eacop_client_background_image.png';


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
            position: 'relative',
            border: '1px solid',
            borderColor: 'grey.200',
            borderRadius: 2,
            backgroundColor: alpha('#fff', 0.9),
            backgroundImage:
                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)',
            mb: 3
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
            <Typography variant="subtitle2" fontWeight={700} color="primary.main" letterSpacing={0.2}>
                {title}
            </Typography>
        </Box>
        {children}
    </Paper>
);

const CardShell = forwardRef(({ children, ...rest }, ref) => (
    <Box
        ref={ref}
        {...rest}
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

export default function ApplicationDetailsPage() {
    const { appId } = useParams();
    const nav = useNavigate();
    const { state } = useLocation();
    const theme = useTheme();

    const [task, setTask] = useState(state || null);
    const [app, setApp] = useState(state?.application || null);
    const [loading, setLoading] = useState(!state);
    const [error, setError] = useState('');
    const [tab, setTab] = useState(0);
    const [visited, setVisited] = useState([true, false, false, false, false, false, false, false]);
    const [jsonOpen, setJsonOpen] = useState(false);

    const [itemOpen, setItemOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);
    const [verifyOpen, setVerifyOpen] = useState({ type: null });
    const [remarks, setRemarks] = useState('');
    const [name, setName] = useState('');
    const [verifying, setVerifying] = useState(false);


    useEffect(() => {
        if (state) {
            setLoading(false);
            return;
        }
        const abort = new AbortController();
        getApplicationByRef(appId, abort.signal)
            .then(a => {
                setApp(a);
                setTask({ id: a.taskId || '', name: a.taskName || '', owner: a.taskOwner || '' });
            })
            .catch(() => setError('Could not load application details.'))
            .finally(() => setLoading(false));
        return () => abort.abort();
    }, [appId, state]);


    if (loading) {
        return (
            <Box textAlign="center" mt={8}>
                <CircularProgress />
            </Box>
        );
    }
    if (error) {
        return (
            <Box textAlign="center" mt={8}>
                <Typography color="error" mb={2}>
                    {error}
                </Typography>
                <Button variant="outlined" onClick={() => nav(-1)}>
                    Back
                </Button>
            </Box>
        );
    }


    const allTabsVisited = visited.every(Boolean);
    const items = app.transactionDetails?.transactionItems || [];
    const allCols = items.length > 0 ? Object.keys(items[0]) : [];
    const excluded = ['instanceId', 'customsDuty', 'itemType', 'reviews'];
    const columns = allCols.filter(c => !excluded.includes(c));


    const downloadJSON = () => {
        const blob = new Blob([JSON.stringify(task, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${app.referenceNo}.json`;
        a.click();
    };

    const exportPDF = async () => {
        const doc = new jsPDF({ unit: 'pt', format: 'a4' });
        doc
            .setFontSize(14)
            .text('APPLICATION TASK', 40, 50)
            .setFontSize(11)
            .text(`Reference  : ${app.referenceNo}`, 40, 80)
            .text(`Task       : ${task.name}`, 40, 95)
            .text(`Owner      : ${task.owner}`, 40, 110)
            .text(`Status     : ${app.status}`, 40, 125);

        const node = document.getElementById('app-summary');
        if (node) {
            const canvas = await html2canvas(node, { scale: 1, backgroundColor: '#fff' });
            const img = canvas.toDataURL('image/png');
            const w = 500;
            const h = (canvas.height / canvas.width) * w;
            doc.addImage(img, 'PNG', 40, 150, w, h);
        }
        doc.save(`${app.referenceNo}.pdf`);
    };

    const handleVerify = async () => {
        if (!task.id) return;
        const verified = verifyOpen.type === 'approve';
        if (!verified && !remarks.trim()) return;

        const payload = {
            taskId: task.id,
            remarks: remarks.trim() + (name.trim() ? ` – ${name.trim()}` : ''),
            verified
        };

        setVerifying(true);
        try {
            await verifyContractor(payload);
            nav(-1);
        } catch (e) {
            console.error(e);
            alert('Failed to submit verification');
        } finally {
            setVerifying(false);
        }
    };


    return (
        <Box sx={{ position: 'relative', overflow: 'hidden', minHeight: '100vh' }}>

            <Box
                component="img"
                src={pipelineMap}
                alt=""
                sx={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.8,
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
                            {task.name || 'APPLICATION'} — #{app.referenceNo}
                        </Typography>
                        {task.owner && <Typography variant="body2">Owner : {task.owner}</Typography>}
                    </Box>
                    <Box flexGrow={1} />
                    <Tooltip title="Download JSON">
                        <IconButton sx={{ color: '#fff' }} onClick={downloadJSON}>
                            <JsonIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Download PDF preview">
                        <IconButton sx={{ color: '#fff' }} onClick={exportPDF}>
                            <DownloadIcon />
                        </IconButton>
                    </Tooltip>
                    <Button startIcon={<ArrowBack />} sx={{ ml: 2, color: '#fff' }} onClick={() => nav(-1)}>
                        Back
                    </Button>
                </Paper>


                <Tabs
                    value={tab}
                    onChange={(_, v) => {
                        setTab(v);
                        setVisited(arr => arr.map((b, i) => (i === v ? true : b)));
                    }}
                    variant="scrollable"
                    allowScrollButtonsMobile
                    sx={{ mb: 3 }}
                >
                    <Tab icon={<InfoIcon />} label="Task Info" />
                    <Tab icon={<InfoIcon />} label="Summary" />
                    <Tab icon={<BusinessIcon />} label="Supplier" />
                    <Tab icon={<GroupIcon />} label="Client" />
                    <Tab icon={<DescriptionIcon />} label="Contract" />
                    <Tab icon={<TimelineIcon />} label={`Transaction Items (${items.length})`} />
                    <Tab
                        icon={<AttachFileIcon />}
                        label={`Attachments (${(app.attachments || []).length})`}
                    />
                    <Tab icon={<JsonIcon />} label="Raw JSON" />
                </Tabs>


                {tab === 0 && (
                    <Paper
                        sx={{
                            p: 3,
                            borderRadius: 3,
                            backgroundColor: alpha('#fff', 0.9),
                            backgroundImage:
                                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
                        }}
                    >
                        {['id', 'name', 'description', 'owner', 'assignee'].map(k => (
                            <SmartLine key={k} k={k} v={task[k]} />
                        ))}
                        <SmartLine k="status" v={app.status} />
                        <SmartLine k="remarks" v={app.remarks?.message} />
                    </Paper>
                )}


                {tab === 1 && (
                    <Paper
                        sx={{
                            p: 3,
                            borderRadius: 3,
                            backgroundColor: alpha('#fff', 0.9),
                            backgroundImage:
                                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
                        }}
                        id="app-summary"
                    >
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <Pane title="Purpose" icon={<InfoIcon />}>
                                    <Typography variant="body2">{app.applicationPurpose}</Typography>
                                </Pane>
                                <Box height={16} />
                                <Pane title="Supplier Details" icon={<BusinessIcon />}>
                                    {Object.entries(app.supplierDetails || {}).map(([k, v]) => (
                                        <SmartLine key={k} k={k} v={v} />
                                    ))}
                                </Pane>
                                <Box height={16} />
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


                {tab === 2 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {Object.entries(app.supplierDetails || {}).map(([k, v]) => (
                            <SmartLine key={k} k={k} v={v} />
                        ))}
                    </Paper>
                )}


                {tab === 3 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {Object.entries(app.clientDetails || {}).map(([k, v]) => (
                            <SmartLine key={k} k={k} v={v} />
                        ))}
                    </Paper>
                )}


                {tab === 4 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {Object.entries(app.contractDetails || {}).map(([k, v]) => (
                            <SmartLine key={k} k={k} v={v ?? '—'} />
                        ))}
                    </Paper>
                )}


                {tab === 5 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        <Pane title="Transaction Details" icon={<TimelineIcon />}>
                            {Object.entries(app.transactionDetails || {})
                                .filter(([k]) => k !== 'transactionItems')
                                .map(([k, v]) => (
                                    <SmartLine key={k} k={k} v={v} />
                                ))}
                        </Pane>
                        <Box height={16} />
                        <Pane title="Transaction Items" icon={<TimelineIcon />}>
                            <Box overflow="auto">
                                <TableContainer component={Paper} elevation={1} sx={{ minWidth: 600 }}>
                                    <Table
                                        size="small"
                                        stickyHeader
                                        sx={{
                                            '& th': {
                                                bgcolor: theme.palette.background.default,
                                                fontWeight: 'bold',
                                                py: 1.5
                                            },
                                            '& td': { py: 1 }
                                        }}
                                    >
                                        <TableHead>
                                            <TableRow>
                                                <TableCell align="center">View</TableCell>
                                                {columns.map(col => (
                                                    <TableCell key={col}>{toHeaderLabel(col)}</TableCell>
                                                ))}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {items.map(it => (
                                                <TableRow key={it.instanceId} hover>
                                                    <TableCell align="center">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => {
                                                                setCurrentItem(it);
                                                                setItemOpen(true);
                                                            }}
                                                        >
                                                            <VisibilityIcon fontSize="small" />
                                                        </IconButton>
                                                    </TableCell>
                                                    {columns.map(col => (
                                                        <TableCell
                                                            key={col}
                                                            align={col.toLowerCase() === 'amount' ? 'right' : 'left'}
                                                        >
                                                            {col.toLowerCase() === 'amount'
                                                                ? formatNumber(it[col])
                                                                : fmt(it[col])}
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                            ))}
                                            {items.length === 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={columns.length + 1} align="center">
                                                        — No transaction items —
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


                {tab === 6 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {(app.attachments || []).length === 0 ? (
                            <Typography variant="body2">— No files —</Typography>
                        ) : (
                            <>
                                <Typography variant="subtitle2" fontWeight={600} mb={1}>
                                    {app.attachments.length} attachment
                                    {app.attachments.length === 1 ? '' : 's'}
                                </Typography>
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
                                            {app.attachments.map((att, idx) => (
                                                <TableRow key={idx}>
                                                    <TableCell>{idx + 1}</TableCell>
                                                    <TableCell>{att.attachmentType}</TableCell>
                                                    <TableCell>{att.fileName}</TableCell>
                                                    <TableCell>{att.fileDescription ?? '—'}</TableCell>
                                                    <TableCell>
                                                        <Button
                                                            size="small"
                                                            onClick={() =>
                                                                downloadJSON(
                                                                    att.fileContent,
                                                                    att.fileName,
                                                                    `application/${att.fileType || 'octet-stream'}`
                                                                )
                                                            }
                                                        >
                                                            Download
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </>
                        )}
                    </Paper>
                )}


                {tab === 7 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        <Button variant="outlined" size="small" onClick={() => setJsonOpen(true)}>
                            View full JSON
                        </Button>
                        <Modal open={jsonOpen} onClose={() => setJsonOpen(false)}>
                            <CardShell>
                                <Typography variant="h6" mb={2}>
                                    {app.referenceNo}.json
                                </Typography>
                                <Box
                                    component="pre"
                                    sx={{
                                        maxHeight: 400,
                                        overflow: 'auto',
                                        bgcolor: '#fafafa',
                                        p: 2,
                                        borderRadius: 1,
                                        fontSize: 12
                                    }}
                                >
                                    {JSON.stringify(task, null, 2)}
                                </Box>
                                <Box textAlign="right" mt={2}>
                                    <Button onClick={() => setJsonOpen(false)}>Close</Button>
                                </Box>
                            </CardShell>
                        </Modal>
                    </Paper>
                )}


                <Box
                    sx={{
                        mt: 4,
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        justifyContent: 'flex-end',
                        gap: 2
                    }}
                >
                    <Tooltip
                        title={allTabsVisited ? '' : 'Please review all tabs before actioning.'}
                    >
                        <span>
                            <Button
                                variant="contained"
                                color="error"
                                startIcon={<RejectIcon />}
                                disabled={!allTabsVisited}
                                onClick={() => setVerifyOpen({ type: 'reject' })}
                            >
                                Reject
                            </Button>
                        </span>
                    </Tooltip>
                    <Tooltip title={allTabsVisited ? '' : 'Review all tabs first.'}>
                        <span>
                            <Button
                                variant="contained"
                                color="success"
                                startIcon={<ApproveIcon />}
                                disabled={!allTabsVisited}
                                onClick={() => setVerifyOpen({ type: 'approve' })}
                            >
                                Approve
                            </Button>
                        </span>
                    </Tooltip>
                </Box>


                <Dialog
                    open={verifyOpen.type !== null}
                    onClose={() => setVerifyOpen({ type: null })}
                    maxWidth="sm"
                    fullWidth
                >
                    <DialogTitle>
                        {verifyOpen.type === 'approve' ? 'Approve Application' : 'Reject Application'}
                    </DialogTitle>
                    <Divider />
                    <DialogContent dividers>
                        <TextField
                            label={
                                verifyOpen.type === 'approve' ? 'Remarks (optional)' : 'Reason (required)'
                            }
                            fullWidth
                            multiline
                            rows={3}
                            value={remarks}
                            onChange={e => setRemarks(e.target.value)}
                            required={verifyOpen.type === 'reject'}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            label="Your name (optional)"
                            fullWidth
                            value={name}
                            onChange={e => setName(e.target.value)}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setVerifyOpen({ type: null })}>Cancel</Button>
                        <Button
                            variant="contained"
                            color={verifyOpen.type === 'approve' ? 'success' : 'error'}
                            disabled={verifying || (verifyOpen.type === 'reject' && !remarks.trim())}
                            onClick={handleVerify}
                        >
                            {verifyOpen.type === 'approve' ? 'Approve' : 'Reject'}
                        </Button>
                    </DialogActions>
                </Dialog>


                <Dialog open={itemOpen} onClose={() => setItemOpen(false)} maxWidth="sm" fullWidth>
                    <DialogTitle
                        sx={{
                            m: 0,
                            p: 2,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}
                    >
                        <Typography variant="h6">Item #{currentItem?.instanceId}</Typography>
                        <IconButton onClick={() => setItemOpen(false)}>
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>
                    <Divider />
                    <DialogContent dividers>
                        {currentItem &&
                            Object.entries(currentItem).map(([k, v]) => <SmartLine key={k} k={k} v={v} />)}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setItemOpen(false)}>Close</Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </Box>
    );
}
