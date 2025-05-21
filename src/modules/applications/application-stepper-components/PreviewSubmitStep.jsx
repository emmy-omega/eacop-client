// PreviewSubmitStep.jsx
import React, { useRef, useState } from 'react';
import {
    Box, Typography, Paper, Divider, Button, Grid,
    Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Snackbar, Alert, Tooltip, IconButton
} from '@mui/material';
import CircularProgress from '@mui/material/CircularProgress';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import PrintIcon from '@mui/icons-material/Print';
import DownloadIcon from '@mui/icons-material/Download';
import LocalPrintshopIcon from '@mui/icons-material/LocalPrintshop';
import DescriptionIcon from '@mui/icons-material/Description';
import GroupIcon from '@mui/icons-material/Group';
import TimelineIcon from '@mui/icons-material/Timeline';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import BusinessIcon from '@mui/icons-material/Business';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import 'jspdf-autotable';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import ApplicationsApis from '../apis/ApplicationsApis';
import { useNavigate } from 'react-router-dom';

const fmt = n => (n || n === 0 ? Number(n).toLocaleString('en-US') : '');

const PreviewSubmitStep = ({ formData, onBack }) => {
    const previewRef = useRef(null);
    const navigate = useNavigate();

    const [openConfirm, setOpenConfirm] = useState(false);
    const [openSuccess, setOpenSuccess] = useState(false);
    const [proceedBusy, setProceedBusy] = useState(false);
    const [snack, setSnack] = useState({ open: false, msg: '', sev: 'info' });

    const toast = (msg, sev = 'info') => setSnack({ open: true, msg, sev });
    const closeSnack = () => setSnack(s => ({ ...s, open: false }));

    /* ---------------- PDF + print helpers (unchanged) ---------------- */
    const makePdf = async () => {
        try {
            const canvas = await html2canvas(previewRef.current, { scale: 2 });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            let y = 10;
            const margin = 10;

            /* ----- header banner ----- */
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

            /* helper to draw section headers */
            const header = txt => {
                pdf.setFont('helvetica', 'bold').setFontSize(12).text(txt, margin, y);
                y += 6;
            };

            /* ----- Section A: Purpose ----- */
            header('PURPOSE OF APPLICATION');
            pdf.setFont('helvetica', 'normal').text(formData.applicationPurpose, margin + 4, y);
            y += 8;

            /* ----- Section B: Supplier ----- */
            header('SECTION B  |  SUPPLIER DETAILS');
            const sup = formData.supplierDetails;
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

            /* ----- Section C: Client ----- */
            header('SECTION C  |  CLIENT / APPLICANT DETAILS');
            const cli = formData.clientDetails;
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

            /* ----- Section D: Contract ----- */
            header('SECTION D  |  CONTRACT DETAILS');
            const cd = formData.contractDetails;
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

            /* ----- Section E: Transaction summary ----- */
            header('SECTION E  |  TRANSACTION DETAILS (SUMMARY)');
            const td = formData.transactionDetails;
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

            /* ----- Section F: Transaction items ----- */
            header('» TRANSACTION ITEM LIST');

            const items = td.transactionItems || [];
            const vehicleMode = isVehiclePurposeFn(formData.applicationPurpose);

            if (vehicleMode) {
                /* vehicle-specific columns */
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
                /* generic supplies columns */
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

            /* ----- Section G: Attachments ----- */
            header('SECTION F  |  ATTACHMENTS');
            const atts = Array.isArray(formData.attachments) ? formData.attachments : [];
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

            /* ----- footer ----- */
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
    const openPrintWindow = () => {
        const html = previewRef.current.innerHTML;
        const w = window.open('', '_blank', 'width=900,height=1200,scrollbars=yes');

        w.document.write(`
    <html>
    <head>
      <title>Preview</title>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Roboto:400,700&display=swap">
      <style>
        body {
          font-family: Roboto, Arial, sans-serif;
          padding: 24px;
        }
        table {
          border-collapse: collapse;
          width: 100%;
        }
        th, td {
          border: 1px solid #ccc;
          padding: 4px;
          font-size: 12px;
        }
        th {
          background: #1976d2;
          color: #fff;
        }
        /* Smaller icon adjustments */
        svg, img.icon, .material-icons {
          width: 16px;
          height: 16px;
          font-size: 16px;
          vertical-align: middle;
        }
      </style>
    </head>
    <body>
      ${html}
    </body>
    </html>
    `);

        w.document.close();
        w.focus();
    };

    /* -------------- attachment download -------------- */
    const handleAttachmentClick = (att) => {
        if (!att.fileContent) {
            toast('No file content', 'warning'); return;
        }
        try {
            const blob = new Blob([Uint8Array.from(atob(att.fileContent), c => c.charCodeAt(0))],
                { type: `application/${att.fileType}` });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = att.fileName; a.click();
            URL.revokeObjectURL(url);
        } catch (e) { toast('Download failed', 'error'); }
    };

    /* -------------- submit to API -------------- */
    const submit = async () => {
        setOpenConfirm(false); setProceedBusy(true);
        try {
            await ApplicationsApis.createApplication(formData);
            setProceedBusy(false); setOpenSuccess(true);
        } catch (e) {
            console.error(e); setProceedBusy(false); toast('Submission failed', 'error');
        }
    };

    /* ------------ purpose helpers ------------ */
    const vehiclePurposes = [
        'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME',
        'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL'
    ];
    const isVehiclePurpose = vehiclePurposes.includes(formData.applicationPurpose);
    const isVehiclePurposeFn = purpose => vehiclePurposes.includes(purpose);

    /* ------------ Vehicle table builder ------------ */
    const renderVehicleTable = items => (
        <TableContainer component={Paper} variant="outlined">
            <Table size="small">
                <TableHead sx={{ backgroundColor: 'primary.main' }}>
                    <TableRow>
                        {[
                            '#', 'Owner', 'Make', 'Engine No.', 'Chassis No.',
                            'Year', 'Currency', 'Invoice Value', 'Mode', 'Duties'
                        ].map(h => (
                            <TableCell key={h} sx={{ color: '#fff', py: 0.5 }}>{h}</TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {items.map((it, i) => (
                        <TableRow key={i}>
                            <TableCell>{i + 1}</TableCell>
                            <TableCell>{it.registeredOwnerName}</TableCell>
                            <TableCell>{it.vehicleMake}</TableCell>
                            <TableCell>{it.vehicleEngineNumber}</TableCell>
                            <TableCell>{it.vehicleChasisNumber}</TableCell>
                            <TableCell>{it.manufactureYear}</TableCell>
                            <TableCell>{it.currency}</TableCell>
                            <TableCell>{fmt(it.dutiableInvoiceValue)}</TableCell>
                            <TableCell>{it.modeOfImportation}</TableCell>
                            <TableCell>{(it?.duties || []).join(', ')}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );

    /* ------------ Local-supplies table builder ------------ */
    const renderGenericTable = items => (
        <TableContainer component={Paper} variant="outlined">
            <Table size="small">
                <TableHead sx={{ backgroundColor: 'primary.main' }}>
                    <TableRow>
                        {['#', 'Desc.', 'Code', 'Type', 'Qty', 'Unit', 'Cur.', 'Amount', 'Benefits']
                            .map(h => (
                                <TableCell key={h} sx={{ color: '#fff', py: 0.5 }}>{h}</TableCell>
                            ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {items.map((it, i) => (
                        <TableRow key={i}>
                            <TableCell>{i + 1}</TableCell>
                            <TableCell>{it.description}</TableCell>
                            <TableCell>{it.efrisCode}</TableCell>
                            <TableCell>{it.productType}</TableCell>
                            <TableCell>{fmt(it.quantity)}</TableCell>
                            <TableCell>{it.measureUnit}</TableCell>
                            <TableCell>{it.currency}</TableCell>
                            <TableCell>{fmt(it.amount)}</TableCell>
                            <TableCell>{(it?.benefits || []).join(', ')}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );

    /* -------------------------------------------------- */
    return (
        <Box>

            {/* --- top bar --- */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <VisibilityOutlinedIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main', flexGrow: 1 }}>
                    STEP&nbsp;7 / Preview &amp; Submit
                </Typography>
                <Tooltip title="Open printable preview">
                    <IconButton onClick={openPrintWindow}><PrintIcon color="primary" /></IconButton>
                </Tooltip>
                <Tooltip title="Download PDF">
                    <IconButton onClick={makePdf}><PictureAsPdfIcon color="primary" /></IconButton>
                </Tooltip>
            </Box>
            <Box sx={{ height: 2, width: '100%', background: 'linear-gradient(135deg,#2196F3 0%,#FFF9C4 100%)', mb: 2 }} />

            {/* --- preview panel --- */}
            <Paper variant="outlined" ref={previewRef} sx={{ p: 3, mb: 2 }}>

                {/* header logo/title */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <img src={URALogo} alt="URA" style={{ width: 80, marginRight: 16 }} />
                    <Box>
                        <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                            APPLICATION FOR AN EACOP TRANSACTION CERTIFICATE
                        </Typography>
                        <Typography variant="subtitle2">
                            Contact: services@ura.go.ug&nbsp;&nbsp;|&nbsp;&nbsp;Tel: 0800&nbsp;117&nbsp;000
                        </Typography>

                    </Box>
                </Box>
                <Divider />

                {[
                    /* Purpose */
                    {
                        icon: <DescriptionIcon sx={{ color: '#1976d2', mr: 1 }} />,
                        title: 'Purpose of Application',
                        content: <Typography sx={{ p: 0.5 }}>{formData.applicationPurpose}</Typography>
                    },
                    /* Supplier */
                    {
                        icon: <BusinessIcon sx={{ color: '#1976d2', mr: 1 }} />,
                        title: 'Supplier Details',
                        content: (
                            <Grid container spacing={1}>
                                {Object.entries(formData.supplierDetails).map(([k, v]) => (
                                    <Grid key={k} item xs={6}>
                                        <Typography variant="body2" sx={{ fontSize: 11 }}>
                                            <b>{k.replace(/([A-Z])/g, ' $1').toUpperCase()}:&nbsp;</b>{v || '-'}
                                        </Typography>
                                    </Grid>
                                ))}
                            </Grid>
                        )
                    },
                    /* Client */
                    {
                        icon: <GroupIcon sx={{ color: '#1976d2', mr: 1 }} />,
                        title: 'Client / Applicant Details',
                        content: (
                            <Grid container spacing={1}>
                                {Object.entries(formData.clientDetails).map(([k, v]) => (
                                    <Grid key={k} item xs={6}>
                                        <Typography variant="body2" sx={{ fontSize: 11 }}>
                                            <b>{k.replace(/([A-Z])/g, ' $1').toUpperCase()}:&nbsp;</b>{v || '-'}
                                        </Typography>
                                    </Grid>
                                ))}
                            </Grid>
                        )
                    },
                    /* Contract */
                    {
                        icon: <DescriptionIcon sx={{ color: '#1976d2', mr: 1 }} />,
                        title: 'Contract Details',
                        content: (
                            <Grid container spacing={1}>
                                {Object.entries(formData.contractDetails).map(([k, v]) => (
                                    <Grid key={k} item xs={6}>
                                        <Typography variant="body2" sx={{ fontSize: 11 }}>
                                            <b>{k.replace(/([A-Z])/g, ' $1').toUpperCase()}:&nbsp;</b>{v || '-'}
                                        </Typography>
                                    </Grid>
                                ))}
                            </Grid>
                        )
                    },
                    /* Transaction summary */
                    {
                        icon: <TimelineIcon sx={{ color: '#1976d2', mr: 1 }} />,
                        title: 'Transaction Details',
                        content: (
                            <Grid container spacing={1}>
                                {[
                                    'description', 'transactionStartDate', 'transactionEndDate',
                                    'originalCertificateNumber', 'countryOfUsage', 'countryOfPerformance',
                                    'isFirstTimeImport'
                                ].map(k => (
                                    <Grid key={k} item xs={6}>
                                        <Typography variant="body2">
                                            <b>{k.replace(/([A-Z])/g, ' $1').toUpperCase()}:&nbsp;</b>
                                            {formData.transactionDetails[k] || '-'}
                                        </Typography>
                                    </Grid>
                                ))}
                            </Grid>
                        )
                    },
                    /* Items */
                    {
                        icon: <InfoOutlinedIcon sx={{ mr: 1 }} />,
                        title: `Transaction Items (${formData.transactionDetails.transactionItems.length})`,
                        content: isVehiclePurpose
                            ? renderVehicleTable(formData.transactionDetails.transactionItems)
                            : renderGenericTable(formData.transactionDetails.transactionItems)
                    },
                    /* Attachments */
                    {
                        icon: <AttachFileIcon sx={{ mr: 1 }} />,
                        title: `Attachments (${(formData.attachments || []).length})`,
                        content: (() => {
                            const atts = formData.attachments || [];
                            if (!atts.length) return <Typography>No attachments.</Typography>;
                            return (
                                <TableContainer component={Paper} variant="outlined">
                                    <Table size="small">
                                        <TableHead sx={{ backgroundColor: 'primary.main' }}>
                                            <TableRow>
                                                {['Type', 'File Name', 'Description', 'Format', 'Download'].map(h => (
                                                    <TableCell key={h} sx={{ color: '#fff', py: 0.5 }}>{h}</TableCell>
                                                ))}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {atts.map((a, i) => (
                                                <TableRow key={i}>
                                                    <TableCell>{a.attachmentType}</TableCell>
                                                    <TableCell>{a.fileName}</TableCell>
                                                    <TableCell>{a.fileDescription || '-'}</TableCell>
                                                    <TableCell>{a.fileType}</TableCell>
                                                    <TableCell>
                                                        <IconButton size="small" color="primary"
                                                            onClick={() => handleAttachmentClick(a)}>
                                                            <DownloadIcon fontSize="small" />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            );
                        })()
                    }
                ].map((sec, idx) => (
                    <Box key={idx} sx={{ mb: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            {sec.icon}
                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                                {sec.title.toUpperCase()}
                            </Typography>
                        </Box>
                        {sec.content}
                    </Box>
                ))}

            </Paper>

            {/* footer buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Button variant="outlined" onClick={onBack}>Back</Button>
                <Button variant="contained" onClick={() => setOpenConfirm(true)}>
                    Submit Application
                </Button>
            </Box>

            {/* -------- confirm dialog (styled) -------- */}
            <Dialog
                open={openConfirm}
                onClose={() => setOpenConfirm(false)}
                PaperProps={{
                    sx: {
                        width: { xs: '90vw', sm: 480 },
                        borderTop: '8px solid', borderColor: 'primary.main',
                        borderRadius: 2, p: { xs: 2, sm: 3 }, boxShadow: 6
                    }
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <InfoOutlinedIcon color="primary" sx={{ mr: 1 }} />
                    <DialogTitle sx={{ p: 0, fontWeight: 700, fontSize: { xs: 18, sm: 20 } }}>
                        Confirm Application Submission
                    </DialogTitle>
                </Box>
                <Box sx={{
                    height: 2, width: '100%',
                    background: 'linear-gradient(90deg,#2196F3 0%,#21CBF3 100%)', mb: 0
                }} />
                <DialogContent dividers>
                    <DialogContentText sx={{ fontSize: 15, lineHeight: 1.7 }}>
                        You are about to <strong>submit</strong> this application to <strong>EACOP</strong> and&nbsp;
                        the <strong>Uganda Revenue Authority (URA)</strong> for vetting and approval.<br /><br />
                        Please carefully review all entered information and uploaded documents before proceeding.<br /><br />
                        <strong>Note:</strong> After submission, editing will only be possible if URA requests
                        updates or additional details.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ bgcolor: 'grey.100', mt: 1, p: 2 }}>
                    <Button variant="outlined" onClick={() => setOpenConfirm(false)}>Cancel</Button>
                    <Button variant="contained" onClick={submit} sx={{ minWidth: 150 }}>
                        Submit Application
                    </Button>
                </DialogActions>
            </Dialog>

            {/* -------- busy / success dialog (unchanged) -------- */}
            <Dialog
                open={proceedBusy || openSuccess}
                disableEscapeKeyDown
                PaperProps={{
                    sx: {
                        width: { xs: '85vw', sm: 400 },
                        borderTop: '6px solid',
                        borderColor: proceedBusy ? 'primary.main' : 'success.main',
                        p: { xs: 2, sm: 3 }, textAlign: 'center'
                    }
                }}
            >
                <DialogTitle
                    sx={{
                        p: 0, mb: 2, fontWeight: 'bold', fontSize: { xs: 18, sm: 20 },
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1
                    }}
                >
                    {proceedBusy ? 'Submitting Application…' : 'Submission Successful'}
                </DialogTitle>
                <Box sx={{
                    height: 2, width: '100%',
                    background: proceedBusy
                        ? 'linear-gradient(90deg,#2196F3 0%,#21CBF3 100%)'
                        : 'linear-gradient(90deg,#4CAF50 0%,#81C784 100%)',
                    mb: 2
                }} />
                <DialogContent sx={{ p: 0 }}>
                    {proceedBusy ? (
                        <CircularProgress size={50} sx={{ color: 'primary.main', mb: 2 }} />
                    ) : (
                        <>
                            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                                <img
                                    src="https://cdn-icons-png.flaticon.com/512/190/190411.png"
                                    alt="Success" width={80} height={80} style={{ opacity: .9 }}
                                />
                            </Box>
                            <Typography variant="h6" gutterBottom sx={{ color: 'success.main', fontWeight: 600 }}>
                                Your application has been submitted!
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                A confirmation email will be sent to your registered address shortly.
                            </Typography>
                        </>
                    )}
                </DialogContent>
                {!proceedBusy && (
                    <DialogActions sx={{ justifyContent: 'center', mt: 2 }}>
                        <Button variant="contained" color="success"
                            onClick={() => { setOpenSuccess(false); navigate('/dashboard'); }}>
                            Go to Dashboard
                        </Button>
                    </DialogActions>
                )}
            </Dialog>

            {/* snackbar */}
            <Snackbar open={snack.open} autoHideDuration={4000} onClose={closeSnack}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity={snack.sev} onClose={closeSnack} variant="filled">
                    {snack.msg}
                </Alert>
            </Snackbar>

        </Box>
    );
};

export default PreviewSubmitStep;
