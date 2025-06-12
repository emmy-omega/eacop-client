import React, { useEffect, useRef, useState, useMemo } from 'react';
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
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Divider,
    TextField,
    useTheme, styled,
    alpha,
    Chip
} from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import {
    ArrowBack,
    Download as DownloadIcon,
    InfoOutlined as InfoIcon,
    Visibility as VisibilityIcon,
    CheckCircle as ApproveIcon,
    Close as CloseIcon,
    Cancel as RejectIcon,
    Description as ContractIcon,
    Timeline as TimelineIcon,
    AttachFile as AttachFileIcon
} from '@mui/icons-material';
import Slide from '@mui/material/Slide';


import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import html2canvas from 'html2canvas';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import BusinessIcon from '@mui/icons-material/Business';
import GroupIcon from '@mui/icons-material/Group';
import DescriptionIcon from '@mui/icons-material/Description';

import { getApplicationByRef, verifyContractor } from '../VerificationApis';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import pipelineMap from 'assets/images/eacop_client_background_image.png';


const labelise = k => k.replace(/([A-Z])/g, ' $1').toUpperCase();
const labelises = (str = '') => {
    if (str === 'efrisCode') return 'EFRIS/HS CODE';
    if (str === 'hsCode') return 'EFRIS/HS DESCRIPTION';
    if (str === 'description') return 'USER DESCRIPTION';
    return str
        .replace(/([A-Z])/g, ' $1')
        .replace(/[_\-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toUpperCase();
};
function formatEnumReadable(str = '') {
    return str.replace(/_/g, ' ').toUpperCase();
}
const HIDDEN_FIELDS = [
    'instanceId',
    'internalId',
    'reviews',
    'customsDuty',
    'currency',
    'amount'
];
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

function SmartLines({ k, v }) {
    if (v == null || v === '') return null;
    return (
        <Box sx={{
            display: 'flex',
            gap: 2,
            alignItems: 'center',
            py: 0.2
        }}>
            <Typography
                variant="body2"
                fontWeight={700}
                sx={{ color: 'text.secondary', minWidth: 160, letterSpacing: 0.4, fontSize: 14 }}
            >
                {formatKeyLabel(k)}:
            </Typography>
            <Typography
                variant="body2"
                fontWeight={600}
                sx={{ letterSpacing: 0.3, color: 'primary.main', fontSize: 14, wordBreak: 'break-word' }}
            >
                {typeof v === 'string' ? v.toUpperCase() : v}
            </Typography>
        </Box>
    );
}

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
const formatKeyLabel = (str = '') =>
    str.replace(/([A-Z])/g, ' $1')
        .replace(/[_\-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toUpperCase();
const IconButtonCircle = styled(IconButton)(({ theme }) => ({
    background: theme.palette.background.paper,
    boxShadow: theme.shadows[2],
    '&:hover': {
        background: theme.palette.grey[100],
    },
}));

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

export default function ApplicationDetailsPage() {
    const { appId } = useParams();
    const nav = useNavigate();
    const { state } = useLocation();
    const theme = useTheme();
    const previewRef = useRef(null);
    const [task, setTask] = useState(state || null);
    const [app, setApp] = useState(state?.application || null);

    const [loading, setLoading] = useState(!state);
    const [error, setError] = useState('');
    const [tab, setTab] = useState(0);
    const [visited, setVisited] = useState([true, false, false, false]);
    const [itemOpen, setItemOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);
    const [verifyOpen, setVerifyOpen] = useState({ type: null });
    const [remarks, setRemarks] = useState('');
    const [name, setName] = useState('');
    const [verifying, setVerifying] = useState(false);
    const [proceedBusy, setProceedBusy] = useState(false);
    const entries = Object.entries(currentItem || {})
        .filter(([k, v]) =>
            v !== null && v !== undefined && v !== '' &&
            !HIDDEN_FIELDS.includes(k)
        );
    const safeItem = currentItem || {};
    const amount =
        safeItem.currency && safeItem.amount != null
            ? `${safeItem.currency} ${formatNumber(safeItem.amount)}`
            : null;

    const unitPrice =
        safeItem.currency && safeItem.unitPrice != null
            ? `${safeItem.currency} ${formatNumber(safeItem.unitPrice)}`
            : formatNumber(safeItem.unitPrice);

    const [openSuccess, setOpenSuccess] = useState(false);
    const [successType, setSuccessType] = useState('approve');


    useEffect(() => {
        if (state) {
            setLoading(false);
            return;
        }
        const abort = new AbortController();
        getApplicationByRef(appId, abort.signal)
            .then(a => {
                setApp(a);
                setTask({
                    id: a.taskId || '',
                    name: a.taskName || '',
                    description: a.taskDescription || '',
                    owner: a.taskOwner || ''
                });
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


    const dataCols = useMemo(() => {
        const withoutEntry = columns.filter(c => c !== 'entryNumber');
        return [...withoutEntry, 'entryNumber'];
    }, [columns]);

    const tableColLabel = (col) => {
        if (col === 'hsCode') return 'CODE DESCRIPTION';
        if (col === 'description') return 'USER DESCRIPTION';
        if (col === 'amount') return 'AMOUNT';
        if (col === 'entryNumber') return 'Mode of Importation';
        // add more as needed, else fallback:
        return col.replace(/([A-Z])/g, ' $1').replace(/[_\-]+/g, ' ').toUpperCase();
    };
    const tableColumns = [
        { key: 'productType', label: 'PRODUCT TYPE' },
        { key: 'description', label: 'USER DESCRIPTION' },
        { key: 'efrisCode', label: 'EFRIS CODE' },
        { key: 'hsCode', label: 'CODE DESCRIPTION' },
        { key: 'measureUnit', label: 'MEASURE UNIT' },
        { key: 'unitPrice', label: 'UNIT PRICE' },
        { key: 'quantity', label: 'QUANTITY' },
        { key: 'amount', label: 'AMOUNT' },
        { key: 'entryNumber', label: 'MODE OF IMPORTATION' }
    ];
    const columns2 = dataCols.filter(col => col !== 'currency');
    const makePdf = async () => {
        try {
            const canvas = await html2canvas(previewRef.current, { scale: 2 });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            let y = 10;
            const margin = 10;

            pdf.addImage(URALogo, 'JPEG', margin, y, 35, 18);
            pdf.setFontSize(14).setFont('helvetica', 'bold');
            pdf.text(
                'APPLICATION FOR AN EACOP TRANSACTION CERTIFICATE',
                margin + 40,
                y + 9
            );
            y += 25;
            pdf.setLineWidth(0.5).line(margin, y, pageWidth - margin, y);
            y += 6;

            const header = txt => {
                pdf.setFont('helvetica', 'bold').setFontSize(12).text(txt, margin, y);
                y += 6;
            };

            header('PURPOSE OF APPLICATION');
            pdf.setFont('helvetica', 'normal').text(app.applicationPurpose || '—', margin + 4, y);
            y += 8;

            header('SECTION B  |  SUPPLIER DETAILS');
            const sup = app.supplierDetails || {};
            pdf.autoTable({
                startY: y,
                margin: { left: margin },
                styles: { fontSize: 9 },
                head: [['FIELD', 'DETAIL']],
                body: [
                    ['TIN', sup.tin],
                    ['LEGAL NAME', sup.legalName],
                    ['TRADING NAME', sup.tradingName],
                    ['BRN', sup.brn || 'NOT PROVIDED'],
                    ['COUNTRY', sup.countryOfIncorporation || 'NOT STATED'],
                    ['EMAIL', sup.emailAddress],
                    ['MOBILE', sup.mobileNumber],
                    ['WORK LOCATION', sup.workLocation],
                    ['LEVEL', sup.applicantLevel]
                ]
            });
            y = pdf.lastAutoTable.finalY + 6;

            header('SECTION C  |  CLIENT / APPLICANT DETAILS');
            const cli = app.clientDetails || {};
            pdf.autoTable({
                startY: y,
                margin: { left: margin },
                styles: { fontSize: 9 },
                head: [['FIELD', 'DETAIL']],
                body: [
                    ['TIN', cli.clientTIN],
                    ['LEGAL NAME', cli.clientLegalName],
                    ['EMAIL', cli.clientEmailAddress],
                    ['PHONE', cli.phoneNumber]
                ]
            });
            y = pdf.lastAutoTable.finalY + 6;

            header('SECTION D  |  CONTRACT DETAILS');
            const cd = app.contractDetails || {};
            pdf.autoTable({
                startY: y,
                margin: { left: margin },
                styles: { fontSize: 9 },
                head: [['FIELD', 'DETAIL']],
                body: [
                    ['CATEGORY', cd.contractCategory],
                    ['CONTRACT NUMBER', cd.number],
                    ['DESCRIPTION', cd.description],
                    ['AMOUNT', `${cd.currency}  ${fmt(cd.value)}` || 'N/A'],
                    ['START DATE', cd.startDate || 'N/A'],
                    ['END DATE', cd.endDate || 'N/A']
                ]
            });
            y = pdf.lastAutoTable.finalY + 6;

            header('SECTION E  |  TRANSACTION DETAILS (SUMMARY)');
            const td = app.transactionDetails || {};
            pdf.autoTable({
                startY: y,
                margin: { left: margin },
                styles: { fontSize: 9 },
                head: [['FIELD', 'DETAIL']],
                body: [
                    ['WINDOW', `${td.transactionStartDate} to ${td.transactionEndDate}`],
                    ['DESCRIPTION', td.description],
                    ['COUNTRY (Usage / Perf.)', `${td.countryOfUsage} / ${td.countryOfPerformance}`],
                    ['ORIGINAL CERT. NO.', td.originalCertificateNumber || '-']
                ]
            });
            y = pdf.lastAutoTable.finalY + 6;

            header('» TRANSACTION ITEM LIST');
            const vehicleMode = /vehicle/i.test(app.applicationPurpose);
            if (vehicleMode) {
                pdf.autoTable({
                    startY: y,
                    margin: { left: margin },
                    styles: { fontSize: 8, overflow: 'linebreak' },
                    theme: 'striped',
                    head: [[
                        '#', 'Owner', 'Make', 'Engine No.', 'Chassis No.',
                        'Year', 'Cur.', 'Invoice Value', 'Mode', 'Duties'
                    ]],
                    body: (td.transactionItems || []).map((it, i) => [
                        i + 1,
                        it.registeredOwnerName,
                        it.vehicleMake,
                        it.vehicleEngineNumber,
                        it.vehicleChasisNumber,
                        it.manufactureYear,
                        it.currency,
                        fmt(it.dutiableInvoiceValue),
                        it.modeOfImportation,
                        (it.duties || []).join('|')
                    ])
                });
            } else {
                pdf.autoTable({
                    startY: y,
                    margin: { left: margin },
                    styles: { fontSize: 8, overflow: 'linebreak' },
                    theme: 'striped',
                    head: [[
                        '#', 'Desc.', 'Code', 'Type', 'Qty', 'Unit',
                        'Currency', 'Amount', 'Benefits'
                    ]],
                    body: (td.transactionItems || []).map((it, i) => [
                        i + 1,
                        it.description,
                        it.efrisCode,
                        it.productType,
                        fmt(it.quantity),
                        it.measureUnit,
                        it.currency,
                        fmt(it.amount),
                        (it.benefits || []).join('|')
                    ])
                });
            }
            y = pdf.lastAutoTable.finalY + 6;

            header('SECTION F  |  ATTACHMENTS');
            const atts = Array.isArray(app.attachments) ? app.attachments : [];
            if (!atts.length) {
                pdf.text('No attachments provided.', margin + 4, y);
            } else {
                pdf.autoTable({
                    startY: y,
                    margin: { left: margin },
                    styles: { fontSize: 8 },
                    head: [['Type', 'File Name', 'Description', 'Format']],
                    body: atts.map(a => [
                        a.attachmentType,
                        a.fileName,
                        a.fileDescription || '-',
                        a.fileType
                    ])
                });
            }

            pdf.setFontSize(8);
            pdf.text(`© ${new Date().getFullYear()} Uganda Revenue Authority`, margin, pageHeight - 10);

            pdf.save(`${app.referenceNo}_eacop_application.pdf`);
        } catch (err) {
            console.error(err);
            alert('PDF generation failed');
        }
    };


    const handleVerify = async () => {
        if (!task?.id) return;


        const verified = verifyOpen.type === 'approve';


        if (!verified && !remarks.trim()) {
            return;
        }


        const payload = {
            taskId: task.id,
            remarks: remarks.trim() + (name.trim() ? ` – ${name.trim()}` : ''),
            verified
        };

        console.log('[handleVerify] payload →', JSON.stringify(payload));

        setVerifying(true);
        setSuccessType(verifyOpen.type);

        try {
            await verifyContractor(payload);
            console.log('[handleVerify] verifyContractor resolved');
            setVerifying(false);
            setProceedBusy(true);


            setTimeout(() => {
                setProceedBusy(false);
                setOpenSuccess(true);
            }, 500);
        } catch (e) {
            console.error('[handleVerify] verifyContractor ERROR', e);
            alert('Failed to submit verification');
            setVerifying(false);
            setVerifyOpen({ type: null });
        }
    };


    const downloadBase64 = (b64, fname, mime = 'application/octet-stream') => {
        const a = document.createElement('a');
        a.href = `data:${mime};base64,${b64}`;
        a.download = fname;
        a.click();
    };


    const txDetails = app.transactionDetails || {};
    const txDetails2 = Object.entries(txDetails).filter(([k]) => k !== 'transactionItems');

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

            <Box ref={previewRef} sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, mx: 'auto' }}>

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
                            {(task.name || 'APPLICATION').toUpperCase()}&nbsp;&nbsp; — &nbsp; &nbsp;&nbsp;&nbsp;{app.referenceNo}
                        </Typography>
                        {task.owner && (
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                                <Typography variant="h6" fontWeight={700}>&nbsp;{task.owner}</Typography>
                                <Chip
                                    label={app.status}
                                    size="small"
                                    color={
                                        app.status === 'Verified'
                                            ? 'success'
                                            : app.status === 'Rejected'
                                                ? 'error'
                                                : 'warning'
                                    }
                                    sx={{
                                        backgroundColor: '#FFEB3B',
                                        color: '#000',
                                        fontWeight: 'bold',
                                        px: 1.5,
                                        py: 0.5,
                                        borderRadius: '8px',
                                        ml: 1
                                    }}
                                />
                            </Box>
                        )}


                    </Box>
                    <Box flexGrow={1} />



                    <Tooltip title="Download PDF Preview">
                        <IconButtonCircle onClick={makePdf} sx={{ ml: 1 }}>
                            <PictureAsPdfIcon color="error" />
                        </IconButtonCircle>
                    </Tooltip>


                    <Tooltip title="Return to Preview Dashboard">
                        <IconButtonCircle onClick={() => nav(-1)}
                            sx={{ ml: 1 }}>
                            <ArrowBack color="primary" />
                        </IconButtonCircle>
                    </Tooltip>
                </Paper>


                <Tabs
                    value={tab}
                    onChange={(_, v) => {
                        setTab(v);
                        setVisited(vis => vis.map((b, i) => (i === v ? true : b)));
                    }}
                    variant="scrollable"
                    allowScrollButtonsMobile
                    sx={{ mb: 3 }}
                >
                    <Tab icon={<InfoIcon />} label="Summary" />
                    <Tab icon={<ContractIcon />} label="Contract Details" />
                    <Tab icon={<TimelineIcon />} label={`Transaction Items (${items.length})`} />
                    <Tab
                        icon={<AttachFileIcon />}
                        label={`Attachments (${(app.attachments || []).length})`}
                    />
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
                        id="app-summary"
                    >
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <Pane title="Purpose" icon={<InfoIcon />}>
                                    <Box sx={{ mt: 2, display: 'grid', rowGap: 1.5 }}>
                                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                                            <Typography variant="body2" fontWeight={700} sx={{ color: 'text.secondary', minWidth: 112 }}>
                                                PURPOSE:
                                            </Typography>
                                            <Typography variant="body2" sx={{ letterSpacing: 0.4, fontWeight: 700, color: 'primary.main' }}>
                                                {formatEnumReadable(app.applicationPurpose)}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                                            <Typography variant="body2" fontWeight={700} sx={{ color: 'text.secondary', minWidth: 112 }}>
                                                TASK:
                                            </Typography>
                                            <Typography variant="body2" fontWeight={700} sx={{ letterSpacing: 0.4 }}>
                                                {(task.name || '').toUpperCase()}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                                            <Typography variant="body2" fontWeight={700} sx={{ color: 'text.secondary', minWidth: 112 }}>
                                                TASK DESCRIPTION:
                                            </Typography>
                                            <Typography variant="body2" fontWeight={700} sx={{ letterSpacing: 0.4 }}>
                                                {(task.description || '').toUpperCase()}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Pane>
                                <Box height={16} />
                                <Pane title="Supplier Details" icon={<BusinessIcon />}>
                                    <Box sx={{ mt: 2, mb: 1 }}>
                                        {Object.entries(app.supplierDetails || {})
                                            .filter(([_, v]) => v != null && v !== '')
                                            .map(([k, v]) => (
                                                <SmartLines key={k} k={k} v={v} />
                                            ))}
                                    </Box>
                                </Pane>
                                <Box height={16} />
                                <Pane title="Client Details" icon={<GroupIcon />}>
                                    <Box sx={{ mt: 2, mb: 1 }}>
                                        {Object.entries(app.clientDetails || {})
                                            .filter(([_, v]) => v != null && v !== '')
                                            .map(([k, v]) => (
                                                <SmartLines key={k} k={k} v={v} />
                                            ))}
                                    </Box>
                                </Pane>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Pane title="Contract Details" icon={<DescriptionIcon />}>

                                    {'currency' in (app.contractDetails || {}) && 'value' in (app.contractDetails || {}) && (
                                        <SmartLines
                                            k="amount"
                                            v={
                                                `${app.contractDetails.currency} ${Number(app.contractDetails.value).toLocaleString()
                                                }`
                                            }
                                        />
                                    )}

                                    {Object.entries(app.contractDetails || {})
                                        .filter(([k]) => k !== 'currency' && k !== 'value')
                                        .map(([k, v]) => (
                                            <SmartLines key={k} k={k} v={v} />
                                        ))}
                                </Pane>
                                <Pane title="Transaction Details" icon={<TimelineIcon />}>
                                    {txDetails2.length > 0 ? (
                                        txDetails2
                                            .filter(([k]) => k !== 'isFirstTimeImport')
                                            .map(([k, v]) => (
                                                <SmartLines key={k} k={k} v={v} />
                                            ))
                                    ) : (
                                        <Typography variant="body2" color="text.secondary">
                                            — No Details provided —
                                        </Typography>
                                    )}
                                </Pane>
                            </Grid>
                        </Grid>
                    </Paper>
                )}


                {tab === 1 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {Object.entries(app.contractDetails || {}).map(([k, v]) => (
                            <SmartLine key={k} k={k} v={v ?? '—'} />
                        ))}
                    </Paper>
                )}


                {tab === 2 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        <Pane title="Transaction Details" icon={<TimelineIcon />}>
                            {txDetails2.length > 0 ? (
                                txDetails2.map(([k, v]) => <SmartLine key={k} k={k} v={v} />)
                            ) : (
                                <Typography variant="body2" color="text.secondary">
                                    — No Details provided —
                                </Typography>
                            )}
                        </Pane>
                        <Box height={16} />
                        <Pane title="Transaction Items" icon={<TimelineIcon />}>
                            <Box overflow="auto">
                                <TableContainer component={Paper} elevation={1} sx={{ minWidth: 800 }}>
                                    <Table size="small" stickyHeader
                                        sx={{
                                            '& th': { bgcolor: theme.palette.background.default, fontWeight: 'bold', py: 1.5 },
                                            '& td': { py: 1 }
                                        }}
                                    >
                                        <TableHead>
                                            <TableRow>
                                                <TableCell align="center">View</TableCell>
                                                {tableColumns.map(col => (
                                                    <TableCell key={col.key}>
                                                        {col.label}
                                                    </TableCell>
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
                                                    {tableColumns.map(col => {
                                                        if (col.key === 'amount') {
                                                            const currency = it.currency || '';
                                                            const amt = it.amount != null ? Number(it.amount).toLocaleString() : '';
                                                            return (
                                                                <TableCell key={col.key} align="right" sx={{ fontWeight: 600, color: 'primary.main' }}>
                                                                    {currency && amt ? `${currency} ${amt}` : ''}
                                                                </TableCell>
                                                            );
                                                        }
                                                        if (col.key === 'unitPrice') {
                                                            // Concatenate currency for unit price if available, and format
                                                            const currency = it.currency || '';
                                                            const up = it.unitPrice != null ? Number(it.unitPrice).toLocaleString() : '';
                                                            return (
                                                                <TableCell key={col.key}>
                                                                    {currency && up ? `${currency} ${up}` : up}
                                                                </TableCell>
                                                            );
                                                        }
                                                        return (
                                                            <TableCell key={col.key}>
                                                                {it[col.key] ?? ''}
                                                            </TableCell>
                                                        );
                                                    })}
                                                </TableRow>
                                            ))}
                                            {items.length === 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={tableColumns.length + 1} align="center">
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


                {tab === 3 && (
                    <Paper sx={{ p: 3, borderRadius: 3 }}>
                        {(app.attachments || []).length > 0 ? (
                            <Grid container spacing={2}>
                                {app.attachments.map((att, i) => (
                                    <Grid key={i} item xs={12} sm={6}>
                                        <Paper
                                            variant="outlined"
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'flex-start',
                                                p: 2,
                                                borderRadius: 2,
                                                backgroundColor: theme => theme.palette.grey[50]
                                            }}
                                        >
                                            <InsertDriveFileIcon
                                                sx={{ color: 'primary.main', fontSize: 32, mr: 2, mt: 0.5 }}
                                            />
                                            <Box sx={{ flexGrow: 1 }}>
                                                <Typography
                                                    variant="subtitle2"
                                                    sx={{ fontWeight: 600, wordBreak: 'break-word' }}
                                                >
                                                    {att.fileName}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                                    {att.fileDescription || '— No description —'}
                                                </Typography>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    startIcon={<DownloadIcon />}
                                                    onClick={() => downloadBase64(att.content, att.fileName, att.mimeType)}
                                                >
                                                    Download
                                                </Button>
                                            </Box>
                                        </Paper>
                                    </Grid>
                                ))}
                            </Grid>
                        ) : (
                            <Typography variant="body2">— No files —</Typography>
                        )}
                    </Paper>
                )}


                <Dialog
                    open={itemOpen}
                    onClose={() => setItemOpen(false)}
                    maxWidth="sm"
                    fullWidth
                    TransitionComponent={Slide}
                    TransitionProps={{ direction: 'up' }}
                    aria-labelledby="transaction-item-dialog-title"
                    PaperProps={{
                        sx: {
                            borderRadius: 4,
                            boxShadow: '0 8px 32px 0 #1976d222',
                            background: 'rgba(255,255,255,0.98)',
                            p: 0,
                            minWidth: { xs: 'unset', sm: 500 }
                        }
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', px: 3, pt: 2 }}>
                        <InfoOutlinedIcon color="primary" sx={{ mr: 1, fontSize: 28 }} />
                        <DialogTitle
                            id="transaction-item-dialog-title"
                            sx={{
                                p: 0,
                                flexGrow: 1,
                                fontWeight: 800,
                                fontSize: { xs: 18, sm: 20 },
                                color: 'primary.main',
                                letterSpacing: 0.2
                            }}
                        >
                            Transaction Item Details
                        </DialogTitle>
                        <IconButton onClick={() => setItemOpen(false)} sx={{ mt: -1 }}>
                            <CloseIcon />
                        </IconButton>
                    </Box>
                    <Box
                        sx={{
                            height: 3,
                            width: '100%',
                            background: 'linear-gradient(93deg,#1976d2 40%,#BBDEFB 100%)',
                            mb: 2,
                            borderRadius: 2,
                            boxShadow: '0 1px 7px #2196f33c'
                        }}
                    />
                    <DialogContent dividers sx={{ maxHeight: 500, px: 4 }}>
                        {Object.keys(currentItem || {}).length ? (
                            <Grid container spacing={2}>

                                {amount && (
                                    <Grid item xs={12} sm={6}>
                                        <Box>
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                                sx={{ display: 'block', fontWeight: 500 }}
                                            >
                                                AMOUNT
                                            </Typography>
                                            <Typography
                                                variant="body2"
                                                fontWeight={700}
                                                sx={{ color: 'primary.main' }}
                                            >
                                                {amount}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                )}

                                {'unitPrice' in currentItem && (
                                    <Grid item xs={12} sm={6}>
                                        <Box>
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                                sx={{ display: 'block', fontWeight: 500 }}
                                            >
                                                UNIT PRICE
                                            </Typography>
                                            <Typography
                                                variant="body2"
                                                fontWeight={700}
                                                sx={{ color: 'primary.main' }}
                                            >
                                                {unitPrice}
                                            </Typography>
                                        </Box>
                                    </Grid>
                                )}

                                {entries.map(([k, v]) =>

                                    k === 'description' ? (
                                        <Grid key={k} item xs={12}>
                                            <Box>
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                    sx={{ display: 'block', fontWeight: 500 }}
                                                >
                                                    USER DESCRIPTION
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    fontWeight={600}
                                                    sx={{ color: 'text.primary', whiteSpace: 'pre-wrap' }}
                                                >
                                                    {v}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    ) : (
                                        <Grid key={k} item xs={12} sm={6}>
                                            <Box>
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                    sx={{ display: 'block', fontWeight: 500 }}
                                                >
                                                    {labelise(k)}
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    fontWeight={600}
                                                    sx={{ color: 'text.primary', wordBreak: 'break-word' }}
                                                >
                                                    {k === 'hsCode'
                                                        ? v
                                                        : fmt(v)}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    )
                                )}
                            </Grid>
                        ) : (
                            <Typography variant="body2" color="text.secondary">
                                — No details available —
                            </Typography>
                        )}
                    </DialogContent>
                    <DialogActions sx={{
                        py: 2,
                        px: 2.5,
                        bgcolor: 'grey.100',
                        borderBottomLeftRadius: 4,
                        borderBottomRightRadius: 4
                    }}>
                        <Button
                            onClick={() => setItemOpen(false)}
                            variant="contained"
                            sx={{
                                borderRadius: 2,
                                fontWeight: 700,
                                minWidth: 98
                            }}
                        >
                            Close
                        </Button>
                    </DialogActions>
                </Dialog>


                <Box
                    sx={{
                        mt: 4,
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        justifyContent: 'flex-end',
                        gap: 2
                    }}
                >
                    <Tooltip title={allTabsVisited ? '' : 'Please review all tabs before actioning.'}>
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
                    PaperProps={{
                        sx: {
                            borderTop: '6px solid',
                            borderColor:
                                verifyOpen.type === 'approve' ? 'success.main' : 'error.main',
                            borderRadius: 2,
                            p: 0
                        }
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', px: 3, pt: 2 }}>
                        {verifyOpen.type === 'approve' ? (
                            <ApproveIcon color="success" sx={{ mr: 1 }} />
                        ) : (
                            <RejectIcon color="error" sx={{ mr: 1 }} />
                        )}
                        <DialogTitle
                            sx={{
                                p: 0,
                                flexGrow: 1,
                                fontWeight: 'bold',
                                fontSize: 18
                            }}
                        >
                            {verifyOpen.type === 'approve'
                                ? 'Approve Application'
                                : 'Reject Application'}
                        </DialogTitle>
                        <IconButton onClick={() => setVerifyOpen({ type: null })} sx={{ mt: -1 }}>
                            <CloseIcon />
                        </IconButton>
                    </Box>

                    <Box
                        sx={{
                            height: 2,
                            background:
                                verifyOpen.type === 'approve'
                                    ? 'linear-gradient(90deg,#66BB6A 0%,#C8E6C9 100%)'
                                    : 'linear-gradient(90deg,#E53935 0%,#FFCDD2 100%)'
                        }}
                    />

                    <DialogContent dividers sx={{ maxHeight: 450, pt: 2 }}>
                        <TextField
                            label={
                                verifyOpen.type === 'approve' ? (
                                    'Remarks (optional)'
                                ) : (
                                    <span>
                                        Reason{' '}
                                        <Typography
                                            component="span"
                                            sx={{ color: 'error.main', fontWeight: 'bold' }}
                                        >
                                            *
                                        </Typography>
                                    </span>
                                )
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

                    <DialogActions sx={{ bgcolor: 'grey.100', p: 2 }}>
                        <Button onClick={() => setVerifyOpen({ type: null })} variant="outlined">
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            color={verifyOpen.type === 'approve' ? 'success' : 'error'}
                            startIcon={
                                verifyOpen.type === 'approve' ? <ApproveIcon /> : <RejectIcon />
                            }
                            disabled={
                                verifying || (verifyOpen.type === 'reject' && !remarks.trim())
                            }
                            onClick={handleVerify}
                        >
                            {verifyOpen.type === 'approve' ? 'Approve' : 'Reject'}
                        </Button>
                    </DialogActions>
                </Dialog>

                <Dialog
                    open={proceedBusy || openSuccess}
                    disableEscapeKeyDown
                    PaperProps={{
                        sx: {
                            width: { xs: '85vw', sm: 400 },
                            borderTop: '6px solid',
                            borderColor: proceedBusy
                                ? 'primary.main'
                                : successType === 'approve'
                                    ? 'success.main'
                                    : 'error.main',
                            p: { xs: 2, sm: 3 },
                            textAlign: 'center'
                        }
                    }}
                >
                    <DialogTitle
                        sx={{
                            p: 0,
                            mb: 2,
                            fontWeight: 'bold',
                            fontSize: { xs: 18, sm: 20 },
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 1
                        }}
                    >
                        {proceedBusy
                            ? 'Submitting to EACOP…'
                            : successType === 'approve'
                                ? 'Approval Submitted'
                                : 'Rejection Submitted'}
                    </DialogTitle>
                    <Box
                        sx={{
                            height: 2,
                            width: '100%',
                            background: proceedBusy
                                ? 'linear-gradient(90deg,#2196F3 0%,#21CBF3 100%)'
                                : successType === 'approve'
                                    ? 'linear-gradient(90deg,#4CAF50 0%,#81C784 100%)'
                                    : 'linear-gradient(90deg,#E53935 0%,#FFCDD2 100%)',
                            mb: 2
                        }}
                    />
                    <DialogContent sx={{ p: 0 }}>
                        {proceedBusy ? (
                            <CircularProgress size={50} sx={{ color: 'primary.main', mb: 2 }} />
                        ) : (
                            <>
                                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                                    {successType === 'approve' ? (
                                        <ApproveIcon sx={{ fontSize: 80, color: 'success.main', opacity: 0.9 }} />
                                    ) : (
                                        <RejectIcon sx={{ fontSize: 80, color: 'error.main', opacity: 0.9 }} />
                                    )}
                                </Box>
                                <Typography
                                    variant="h6"
                                    gutterBottom
                                    sx={{
                                        color: successType === 'approve' ? 'success.main' : 'error.main',
                                        fontWeight: 600
                                    }}
                                >
                                    {successType === 'approve'
                                        ? 'Your approval has been sent to EACOP.'
                                        : 'You have rejected this Application'}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {successType === 'approve'
                                        ? 'EACOP will review and process your approval.'
                                        : 'This has been sent back to the Supplier with reason for rejection.'}
                                </Typography>
                            </>
                        )}
                    </DialogContent>
                    {!proceedBusy && (
                        <DialogActions sx={{ justifyContent: 'center', mt: 2 }}>
                            <Button
                                variant="contained"
                                color={successType === 'approve' ? 'success' : 'error'}
                                onClick={() => {
                                    setOpenSuccess(false);
                                    nav('/verifications/lvl1-verification');
                                }}
                            >
                                Go to Dashboard
                            </Button>
                        </DialogActions>
                    )}
                </Dialog>
            </Box>
        </Box>
    );
}
