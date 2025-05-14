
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
    Modal,
    IconButton,
    Tooltip,
    useTheme,
    alpha
} from '@mui/material';
import {
    Download,
    ArrowBack,
    Close as CloseIcon,
    Visibility as VisibilityIcon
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

import { getApplicationByRef } from '../VerificationApis';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import pipelineMap from 'assets/images/eacop_client_background_image.png';


const labelise = k => k.replace(/([A-Z])/g, ' $1').toUpperCase();
const fmt = val => {
    if (val == null || val === '') return '—';
    if (typeof val === 'boolean') return String(val);
    if (typeof val === 'number') return val.toLocaleString();
    if (typeof val === 'string') return val;
    if (Array.isArray(val)) return `${val.length} item${val.length === 1 ? '' : 's'}`;
    try {
        return JSON.stringify(val);
    } catch {
        return 'object';
    }
};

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
            <Typography variant="subtitle2" fontWeight={700} color="primary.main">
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
            <Typography variant="body2" fontWeight={500} sx={{ wordBreak: 'break-word' }}>
                {fmt(v)}
            </Typography>
        </Grid>
    </Grid>
);

const KV = ({ k, v }) => (
    <Box sx={{ display: 'flex', mb: 1 }}>
        <Typography sx={{ minWidth: 140 }} variant="body2" color="text.secondary">
            {labelise(k)}
        </Typography>
        <Typography variant="body2" fontWeight={500}>
            {fmt(v)}
        </Typography>
    </Box>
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

export default function Level1VerificationDetailPage() {
    const { state } = useLocation();
    const { id } = useParams();
    const nav = useNavigate();
    const theme = useTheme();

    const [app, setApp] = useState(state || null);
    const [loading, setLoading] = useState(!state);
    const [tab, setTab] = useState(0);

    const [itemOpen, setItemOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);


    useEffect(() => {
        if (state) {
            setApp(state);
            return;
        }
        const abort = new AbortController();
        getApplicationByRef(id, abort.signal)
            .then(data => setApp(data))
            .catch(() => nav('/verifications/lvl1-verification'))
            .finally(() => setLoading(false));
        return () => abort.abort();
    }, [id, state]);


    const downloadBase64 = (b64, fname, mime = 'application/octet-stream') => {
        const a = document.createElement('a');
        a.href = `data:${mime};base64,${b64}`;
        a.download = fname;
        a.click();
    };

    const exportPDF = async () => {
        const doc = new jsPDF({ unit: 'pt', format: 'a4' });
        doc.setFontSize(14).text('APPLICATION SUMMARY', 40, 50);
        doc
            .setFontSize(11)
            .text(`Reference : ${app.referenceNo}`, 40, 80)
            .text(`Status    : ${app.applicationStatus}`, 40, 95)
            .text(`Generated : ${new Date().toLocaleString()}`, 40, 110);

        const node = document.getElementById('summary-pane');
        if (node) {
            const canvas = await html2canvas(node, { scale: 1, backgroundColor: '#fff' });
            const img = canvas.toDataURL('image/png');
            const w = 500;
            const h = (canvas.height / canvas.width) * w;
            doc.addImage(img, 'PNG', 40, 140, w, h);
        }
        doc.save(`${app.referenceNo}.pdf`);
    };

    if (loading) {
        return (
            <Box textAlign="center" mt={8}>
                <CircularProgress />
            </Box>
        );
    }

    const txDetails = app.transactionDetails || {};
    const rawItems = txDetails.transactionItems || [];
    const itemCols = rawItems.length > 0 ? Object.keys(rawItems[0]) : [];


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

            <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, mx: 'auto' }} id="summary-pane">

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
                            Application #{app.referenceNo}
                        </Typography>
                        <Typography variant="body2">
                            Status : {app.applicationStatus ?? 'PENDING'}
                        </Typography>
                    </Box>
                    <Box flexGrow={1} />
                    <Tooltip title="Download PDF">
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


                <Tabs
                    value={tab}
                    onChange={(_, v) => setTab(v)}
                    variant="scrollable"
                    allowScrollButtonsMobile
                    sx={{ mb: 3 }}
                >
                    <Tab icon={<InfoOutlinedIcon />} label="Summary" />
                    <Tab icon={<BusinessIcon />} label="Supplier" />
                    <Tab icon={<GroupIcon />} label="Client" />
                    <Tab icon={<DescriptionIcon />} label="Contract" />
                    <Tab icon={<TimelineIcon />} label="Transaction" />
                    <Tab icon={<AttachFileIcon />} label="Attachments" />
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
                        <Grid container spacing={2}>

                            <Grid item xs={12} md={6}>
                                <Pane title="Purpose" icon={<InfoOutlinedIcon />}>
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

                                <Pane title="Transaction Details" icon={<TimelineIcon />}>
                                    {Object.entries(txDetails)
                                        .filter(([k]) => k !== 'transactionItems')
                                        .map(([k, v]) => (
                                            <SmartLine key={k} k={k} v={v} />
                                        ))}
                                </Pane>

                                <Pane title="Transaction Items" icon={<TimelineIcon />}>
                                    <Box sx={{ overflowX: 'auto' }}>
                                        <TableContainer
                                            component={Paper}
                                            elevation={1}
                                            sx={{ minWidth: 600, borderRadius: 1 }}
                                        >
                                            <Table size="small" stickyHeader>
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell>View</TableCell>
                                                        {itemCols.map(col => (
                                                            <TableCell key={col}>{labelise(col)}</TableCell>
                                                        ))}
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {rawItems.map((it, idx) => (
                                                        <TableRow key={idx} hover>
                                                            <TableCell>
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
                                                            {itemCols.map(col => (
                                                                <TableCell
                                                                    key={col}
                                                                    align={typeof it[col] === 'number' ? 'right' : 'left'}
                                                                >
                                                                    {fmt(it[col])}
                                                                </TableCell>
                                                            ))}
                                                        </TableRow>
                                                    ))}
                                                    {rawItems.length === 0 && (
                                                        <TableRow>
                                                            <TableCell colSpan={itemCols.length + 1} align="center">
                                                                — No items —
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    </Box>
                                </Pane>

                                <Pane title="Attachments" icon={<AttachFileIcon />}>
                                    {(app.attachments || []).length > 0 ? (
                                        app.attachments.map((att, i) => (
                                            <Box key={i} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                                <InsertDriveFileIcon sx={{ mr: 1, color: 'primary.main' }} />
                                                <Button
                                                    size="small"
                                                    onClick={() => downloadBase64(att.content, att.fileName, att.mimeType)}
                                                >
                                                    {att.fileName}
                                                </Button>
                                            </Box>
                                        ))
                                    ) : (
                                        <Typography variant="body2">— No files —</Typography>
                                    )}
                                </Pane>
                            </Grid>
                        </Grid>
                    </Paper>
                )}


                {tab === 1 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {Object.entries(app.supplierDetails || {}).map(([k, v]) => (
                            <KV key={k} k={k} v={v} />
                        ))}
                    </Paper>
                )}


                {tab === 2 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {Object.entries(app.clientDetails || {}).map(([k, v]) => (
                            <KV key={k} k={k} v={v} />
                        ))}
                    </Paper>
                )}


                {tab === 3 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {Object.entries(app.contractDetails || {}).map(([k, v]) => (
                            <KV key={k} k={k} v={v} />
                        ))}
                    </Paper>
                )}


                {tab === 4 && (
                    <Box>
                        <Pane title="Transaction Details" icon={<TimelineIcon />}>
                            {Object.entries(txDetails).map(([k, v]) => (
                                <KV key={k} k={k} v={v} />
                            ))}
                        </Pane>
                        <Pane title="Transaction Items" icon={<TimelineIcon />}>
                            <Box sx={{ overflowX: 'auto' }}>
                                <TableContainer
                                    component={Paper}
                                    elevation={1}
                                    sx={{ minWidth: 600, borderRadius: 1 }}
                                >
                                    <Table size="small" stickyHeader>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>View</TableCell>
                                                {itemCols.map(col => (
                                                    <TableCell key={col}>{labelise(col)}</TableCell>
                                                ))}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {rawItems.map((it, idx) => (
                                                <TableRow key={idx} hover>
                                                    <TableCell>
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
                                                    {itemCols.map(col => (
                                                        <TableCell
                                                            key={col}
                                                            align={typeof it[col] === 'number' ? 'right' : 'left'}
                                                        >
                                                            {fmt(it[col])}
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                            ))}
                                            {rawItems.length === 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={itemCols.length + 1} align="center">
                                                        — No items —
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
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {(app.attachments || []).length > 0 ? (
                            app.attachments.map((att, i) => (
                                <Box key={i} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                    <InsertDriveFileIcon sx={{ mr: 1, color: 'primary.main' }} />
                                    <Button
                                        size="small"
                                        onClick={() => downloadBase64(att.content, att.fileName, att.mimeType)}
                                    >
                                        {att.fileName}
                                    </Button>
                                </Box>
                            ))
                        ) : (
                            <Typography variant="body2">— No files —</Typography>
                        )}
                    </Paper>
                )}


                <Modal open={itemOpen} onClose={() => setItemOpen(false)}>
                    <CardShell>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h6" flexGrow={1}>
                                Item Details
                            </Typography>
                            <IconButton onClick={() => setItemOpen(false)}>
                                <CloseIcon />
                            </IconButton>
                        </Box>
                        <Box sx={{ maxHeight: 400, overflowY: 'auto' }}>
                            {currentItem &&
                                Object.entries(currentItem).map(([k, v]) => <KV key={k} k={k} v={v} />)}
                        </Box>
                    </CardShell>
                </Modal>
            </Box>
        </Box>
    );
}
