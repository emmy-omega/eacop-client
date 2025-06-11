
import React, { useEffect, useRef, useState, forwardRef } from 'react';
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
    Modal, Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Divider,
    IconButton, Chip,
    Tooltip,
    useTheme, styled,
    alpha
} from '@mui/material';
import {
    Download,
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
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import html2canvas from 'html2canvas';
import {
    Download as DownloadIcon,
    ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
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
const IconButtonCircle = styled(IconButton)(({ theme }) => ({
    background: theme.palette.background.paper,
    boxShadow: theme.shadows[2],
    '&:hover': {
        background: theme.palette.grey[100],
    },
}));

export default function Level1VerificationDetailPage() {
    const previewRef = useRef(null);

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
    const items = app.transactionDetails?.transactionItems || [];
    const allCols = items.length > 0 ? Object.keys(items[0]) : [];
    const isVehiclePurposeFn = purpose =>
        ['TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME', 'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL'].includes(purpose);

    const [snack, setSnack] = useState({ open: false, msg: '', sev: 'info' });
    const toast = (msg, sev = 'info') => setSnack({ open: true, msg, sev });
    const exportPDF = async () => {
        if (!previewRef.current) {
            console.warn('exportPDF: previewRef not available');
            return;
        }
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
            pdf.setFont('helvetica', 'normal').text(String(app.applicationPurpose ?? 'N/A'), margin + 4, y);
            y += 8;


            header('SECTION B  |  SUPPLIER DETAILS');
            const sup = app.supplierDetails;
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
            const cli = app.clientDetails;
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
            const cd = app.contractDetails;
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
            const td = app.transactionDetails;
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

            const items = td.transactionItems || [];
            const vehicleMode = isVehiclePurposeFn(app.applicationPurpose);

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
                    body: items.map((it, i) => [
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
                    body: items.map((it, i) => [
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
            pdf.text(
                `© ${new Date().getFullYear()} Uganda Revenue Authority`,
                margin,
                pageHeight - 10
            );

            pdf.save('eacop_application_preview.pdf');
        } catch (err) {
            console.error(err);
            toast('PDF generation failed', 'error');
        }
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
        <Box sx={{ position: 'relative', overflow: 'hidden', minHeight: '100vh', width: '100%' }}>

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

            {/* <Box ref={previewRef} sx={{ p: { xs: 2, md: 4 }, width: '100%', boxSizing: 'border-box' }}> */}
            <Box
                ref={previewRef}
                sx={{ p: { xs: 2, md: 4 }, maxWidth: 1700, mx: 'auto' }}
                id="summary-pane"
            >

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
                            Application Reference #{app.referenceNo}
                            <Box component="span" sx={{ ml: 6 }}>

                                <Chip
                                    label={` ${app.status ?? 'PENDING'}`}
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
                        </Typography>

                    </Box>
                    <Box sx={{ flexGrow: 1 }} />
                    <Tooltip title="Download PDF Preview">
                        <IconButtonCircle onClick={exportPDF} sx={{ ml: 1 }}>
                            <PictureAsPdfIcon color="error" />
                        </IconButtonCircle>
                    </Tooltip>
                    <Tooltip title="Return to Preview Dashboard">
                        <IconButtonCircle onClick={() => nav(-1)} sx={{ ml: 1 }}>
                            <ArrowBackIcon color="primary" />
                        </IconButtonCircle>
                    </Tooltip>

                </Paper>


                <Tabs
                    value={tab}
                    onChange={(_, v) => setTab(v)}
                    variant="scrollable"
                    allowScrollButtonsMobile
                    sx={{ mb: 3 }}
                >
                    <Tab icon={<InfoOutlinedIcon />} label="Summary" />

                    <Tab icon={<DescriptionIcon />} label="Contract Details" />
                    <Tab icon={<TimelineIcon />} label={`Transaction Items (${items.length})`} />
                    <Tab icon={<AttachFileIcon />} label={`Attachments (${(app.attachments || []).length})`} />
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
                                    {Object.entries(app.contractDetails || {})
                                        .filter(([_, v]) => v != null && v !== '')
                                        .length > 0 ? (
                                        Object.entries(app.contractDetails || {})
                                            .filter(([_, v]) => v != null && v !== '')
                                            .map(([k, v]) => (
                                                <SmartLine key={k} k={k} v={v} />
                                            ))
                                    ) : (
                                        <Typography variant="body2" color="text.secondary">
                                            — No details provided —
                                        </Typography>
                                    )}
                                </Pane>


                                <Pane title="Transaction Details" icon={<TimelineIcon />}>
                                    {Object.entries(txDetails || {})
                                        .filter(([k, v]) => k !== 'transactionItems' && v != null && v !== '')
                                        .length > 0 ? (
                                        Object.entries(txDetails)
                                            .filter(([k, v]) => k !== 'transactionItems' && v != null && v !== '')
                                            .map(([k, v]) => <SmartLine key={k} k={k} v={v} />)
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
                            <KV key={k} k={k} v={v} />
                        ))}
                    </Paper>
                )}


                {tab === 2 && (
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
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                    sx={{ mb: 1 }}
                                                >
                                                    {att.fileDescription || '— No description —'}
                                                </Typography>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() =>
                                                        downloadBase64(att.content, att.fileName, att.mimeType)
                                                    }
                                                    startIcon={<Download />}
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


                <Dialog
                    open={itemOpen}
                    onClose={() => setItemOpen(false)}
                    maxWidth="sm"
                    fullWidth
                    PaperProps={{
                        sx: {
                            borderTop: '6px solid',
                            borderColor: 'primary.main',
                            borderRadius: 2,
                            p: 0
                        }
                    }}
                >

                    <Box sx={{ display: 'flex', alignItems: 'center', px: 3, pt: 2 }}>
                        <InfoOutlinedIcon color="primary" sx={{ mr: 1 }} />
                        <DialogTitle sx={{ p: 0, flexGrow: 1, fontWeight: 'bold', fontSize: 18 }}>
                            Transaction Item Details
                        </DialogTitle>
                        <IconButton onClick={() => setItemOpen(false)} sx={{ mt: -1 }}>
                            <CloseIcon />
                        </IconButton>
                    </Box>


                    <Box sx={{ height: 2, background: 'linear-gradient(90deg,#2196F3 0%,#BBDEFB 100%)' }} />


                    <DialogContent dividers sx={{ maxHeight: 450 }}>
                        {currentItem ? (
                            <Grid container spacing={1.5}>
                                {Object.entries(currentItem)
                                    .filter(([k, v]) =>
                                        v !== null &&
                                        v !== undefined &&
                                        v !== '' &&
                                        !['instanceId', 'internalId'].includes(k)
                                    )
                                    .map(([k, v]) => {
                                        const label = k === 'entryNumber' ? 'MODE OF IMPORTATION' : labelise(k);
                                        return (
                                            <Grid key={k} item xs={12} sm={6}>
                                                <Box>
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                        sx={{ display: 'block', fontWeight: 500 }}
                                                    >
                                                        {label}
                                                    </Typography>
                                                    <Typography
                                                        variant="body2"
                                                        fontWeight={600}
                                                        sx={{ color: 'text.primary' }}
                                                    >
                                                        {fmt(v)}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                        );
                                    })}
                            </Grid>
                        ) : (
                            <Typography variant="body2" color="text.secondary">
                                — No details available —
                            </Typography>
                        )}
                    </DialogContent>


                    <DialogActions sx={{ bgcolor: 'grey.100', p: 1 }}>
                        <Button onClick={() => setItemOpen(false)} variant="contained">
                            Close
                        </Button>
                    </DialogActions>
                </Dialog>

            </Box>
        </Box>
    );
}
