import React, { useRef, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Divider,
    Button,
    Grid,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import DescriptionIcon from '@mui/icons-material/Description';
import BusinessIcon from '@mui/icons-material/Business';
import GroupIcon from '@mui/icons-material/Group';
import TimelineIcon from '@mui/icons-material/Timeline';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import SubmitApplicationModal from '../modals/SubmitApplicationModal';
import { useNavigate } from 'react-router-dom';

const PreviewSubmitStep = ({ formData, onSubmit, onBack }) => {
    const previewRef = useRef(null);
    const navigate = useNavigate();

    // States for confirmation and success modals
    const [openConfirm, setOpenConfirm] = useState(false);
    const [openSuccess, setOpenSuccess] = useState(false);

    const handleDownloadPDF = () => {
        const marginLeft = 30;
        const imgWidth = 40;
        const imgHeight = 20;
        const pdf = new jsPDF('p', 'mm', 'a4');

        // Add URA Logo on the left side
        pdf.addImage(URALogo, 'JPEG', marginLeft, 10, imgWidth, imgHeight);
        // Add title text on the right side of the header
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(16);
        pdf.text(
            'APPLICATION FOR AN EACOP TRANSACTION CERTIFICATE',
            marginLeft + imgWidth + 10,
            20
        );
        // Draw a line below header
        pdf.setLineWidth(0.5);
        pdf.line(marginLeft, 30, pdf.internal.pageSize.getWidth() - marginLeft, 30);

        // Capture the preview content using html2canvas
        html2canvas(previewRef.current, { scale: 2 }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdfWidth = pdf.internal.pageSize.getWidth() - 2 * marginLeft;
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            pdf.addImage(imgData, 'PNG', marginLeft, 35, pdfWidth, pdfHeight);
            // Add footer with generation date
            const pageHeight = pdf.internal.pageSize.getHeight();
            pdf.setFontSize(10);
            pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, marginLeft, pageHeight - 10);
            pdf.save('application_preview.pdf');
        });
    };

    const downloadFile = (file) => {
        if (!file) return;
        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name || 'attachment';
        a.click();
        URL.revokeObjectURL(url);
    };

    // When user clicks "Submit Application", open a confirmation dialog
    const handleSubmit = () => {
        setOpenConfirm(true);
    };

    const handleConfirmSubmit = () => {
        setOpenConfirm(false);
        // Call the onSubmit prop if provided
        onSubmit();
        // Show the success modal
        setOpenSuccess(true);
    };

    const handleCloseSuccess = () => {
        setOpenSuccess(false);
        navigate('/applications/new-application');
    };

    // A small component to render an attachment item
    const AttachmentItem = ({ file, label }) => {
        if (!file) return null;
        return (
            <Box
                onClick={() => downloadFile(file)}
                sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', mb: 1 }}
            >
                <AttachFileIcon sx={{ mr: 1 }} />
                <Typography variant="body2">{file.name || label}</Typography>
            </Box>
        );
    };

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Step 7: Preview & Submit
            </Typography>
            {/* Header with logo on left and header details on right */}
            <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <img src={URALogo} alt="URA Logo" style={{ width: '80px', marginRight: '16px' }} />
                    <Box>
                        <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                            APPLICATION FOR AN EACOP TRANSACTION CERTIFICATE
                        </Typography>
                        <Typography variant="subtitle2">
                            Contact: services@ura.go.ug | Tel: 0800117000
                        </Typography>
                        <Typography variant="subtitle2">
                            Form Number: EACOP - 001
                        </Typography>
                    </Box>
                </Box>
            </Paper>

            {/* Preview content to be captured in PDF */}
            <Paper variant="outlined" sx={{ p: 2, mb: 2 }} ref={previewRef}>
                {/* Section A: Application Purpose */}
                <Accordion defaultExpanded>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <DescriptionIcon sx={{ color: '#1976d2', mr: 1 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                            Section A: Purpose of the Application
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Typography variant="body1">
                            {formData.purpose}
                        </Typography>
                    </AccordionDetails>
                </Accordion>
                <Divider sx={{ my: 1 }} />

                {/* Sections B and C: Supplier and Client Details side by side */}
                <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                        <Accordion defaultExpanded>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                <BusinessIcon sx={{ color: '#1976d2', mr: 1 }} />
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                                    Section B: Supplier/Importer Details
                                </Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Grid container spacing={0.5}>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Business Reg: {formData.supplier.businessReg}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">TIN: {formData.supplier.tin}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Country: {formData.supplier.country}{' '}
                                            {formData.supplier.otherCountry ? `- ${formData.supplier.otherCountry}` : ''}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Legal Name: {formData.supplier.legalName}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Trading Name: {formData.supplier.tradingName}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Mobile: {formData.supplier.mobile}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Email: {formData.supplier.email}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Work Location: {formData.supplier.workLocation}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Level: {formData.supplier.level}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </AccordionDetails>
                        </Accordion>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Accordion defaultExpanded>
                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                <GroupIcon sx={{ color: '#1976d2', mr: 1 }} />
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                                    Section C: Client/Customer Details
                                </Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Grid container spacing={0.5}>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Business Reg: {formData.client.businessReg}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">TIN: {formData.client.tin}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Legal Name: {formData.client.legalName}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Phone: {formData.client.phone}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Email: {formData.client.email}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Level: {formData.client.level}
                                        </Typography>
                                    </Grid>
                                </Grid>
                            </AccordionDetails>
                        </Accordion>
                    </Grid>
                </Grid>
                <Divider sx={{ my: 1 }} />

                {/* Section D: Contract Details */}
                <Accordion defaultExpanded>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <DescriptionIcon sx={{ color: '#1976d2', mr: 1 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                            Section D: Contract Details
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Grid container spacing={0.5}>
                            <Grid item xs={12}>
                                <Typography variant="body2">
                                    Category: {formData.contract.category}
                                </Typography>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="body2">
                                    Contract Number: {formData.contract.contractNumber}
                                </Typography>
                            </Grid>
                            {formData.contract.description && (
                                <Grid item xs={12}>
                                    <Typography variant="body2">
                                        Description: {formData.contract.description}
                                    </Typography>
                                </Grid>
                            )}
                            <Grid item xs={12}>
                                <Typography variant="body2">
                                    Currency: {formData.contract.currency}
                                </Typography>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="body2">
                                    Amount: {formData.contract.amount}
                                </Typography>
                            </Grid>
                            {formData.contract.transactionCertificateRef && (
                                <Grid item xs={12}>
                                    <Typography variant="body2">
                                        Transaction Certificate Ref: {formData.contract.transactionCertificateRef}
                                    </Typography>
                                </Grid>
                            )}
                            <Grid item xs={12}>
                                <Typography variant="body2">
                                    Duration: {formData.contract.contractDurationStart} to {formData.contract.contractDurationEnd}
                                </Typography>
                            </Grid>
                        </Grid>
                    </AccordionDetails>
                </Accordion>
                <Divider sx={{ my: 1 }} />

                {/* Section E: Transaction Details */}
                <Accordion defaultExpanded>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <TimelineIcon sx={{ color: '#1976d2', mr: 1 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                            Section E: Transaction Details
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Grid container spacing={0.5}>
                            <Grid item xs={12}>
                                <Typography variant="body2">
                                    Duration: {formData.transaction.durationStart} to {formData.transaction.durationEnd}
                                </Typography>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="body2">
                                    Description: {formData.transaction.description}
                                </Typography>
                            </Grid>
                        </Grid>
                    </AccordionDetails>
                </Accordion>
                <Divider sx={{ my: 1 }} />

                {/* Section F: Attachments */}
                <Accordion defaultExpanded>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <AttachFileIcon sx={{ color: '#1976d2', mr: 1 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                            Section F: Attachments
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Box sx={{ ml: 1 }}>
                            <AttachmentItem file={formData.attachments.localSupplies} label="Local Supplies Attachment" />
                            <AttachmentItem file={formData.attachments.temporaryImport} label="Temporary Import Attachment" />
                            <AttachmentItem file={formData.attachments.importGoods} label="Import Goods Attachment" />
                        </Box>
                    </AccordionDetails>
                </Accordion>
            </Paper>

            {/* Action Buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                <Button variant="outlined" onClick={onBack}>
                    Back
                </Button>
                <Box>
                    <Button variant="outlined" onClick={handleDownloadPDF} sx={{ mr: 2 }}>
                        Download PDF
                    </Button>
                    <Button variant="contained" color="primary" onClick={handleSubmit}>
                        Submit Application
                    </Button>
                </Box>
            </Box>

            {/* Confirmation Dialog */}
            <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
                <DialogTitle>Confirm Submission</DialogTitle>
                <DialogContent>
                    <Typography>
                        Once submitted, the data will be sent to Ura for vetting. Do you want to proceed?
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenConfirm(false)} color="secondary">
                        Cancel
                    </Button>
                    <Button onClick={handleConfirmSubmit} color="primary">
                        Confirm
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Success Submission Modal */}
            <SubmitApplicationModal open={openSuccess} onClose={handleCloseSuccess} />
        </Box>
    );
};

export default PreviewSubmitStep;
