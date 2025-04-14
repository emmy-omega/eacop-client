import React, { useRef, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Divider,
    Button,
    Grid,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    CircularProgress,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    TableContainer,
    Snackbar,
    Alert
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import 'jspdf-autotable';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import DescriptionIcon from '@mui/icons-material/Description';
import BusinessIcon from '@mui/icons-material/Business';
import GroupIcon from '@mui/icons-material/Group';
import TimelineIcon from '@mui/icons-material/Timeline';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { useNavigate } from 'react-router-dom';
import ApplicationsApis from '../apis/ApplicationsApis';
import SubmitApplicationModal from '../modals/SubmitApplicationModal';

const PreviewSubmitStep = ({ formData, onSubmit, onBack }) => {
    const previewRef = useRef(null);
    const navigate = useNavigate();

    // State for submission and info dialogs
    const [openConfirm, setOpenConfirm] = useState(false);
    const [openSuccess, setOpenSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });

    // Show snackbar message
    const showSnackbar = (message, severity = "info") => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    // ------------------------------------------------------------
    // Handle Download PDF – Generates a professional, tabulated summary PDF
    // ------------------------------------------------------------
    const handleDownloadPDF = async () => {
        try {
            // First, capture the preview section as canvas.
            const canvas = await html2canvas(previewRef.current, { scale: 2 });
            const imgData = canvas.toDataURL('image/png');

            const pdf = new jsPDF('p', 'mm', 'a4');
            const marginLeft = 10;
            const pageWidth = pdf.internal.pageSize.getWidth();
            let startY = 10;

            // Header
            pdf.addImage(URALogo, 'JPEG', marginLeft, startY, 40, 20);
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(16);
            pdf.text("APPLICATION FOR AN EACOP TRANSACTION CERTIFICATE", marginLeft + 45, startY + 15);
            startY += 30;
            pdf.setLineWidth(0.5);
            pdf.line(marginLeft, startY, pageWidth - marginLeft, startY);
            startY += 10;

            // SECTION A: PURPOSE (Uppercase header)
            pdf.setFontSize(12);
            pdf.setFont('helvetica', 'bold');
            pdf.text("SECTION A: PURPOSE OF THE APPLICATION", marginLeft, startY);
            startY += 7;
            pdf.setFont('helvetica', 'normal');
            pdf.text(formData.applicationPurpose.toUpperCase(), marginLeft, startY);
            startY += 10;

            // SECTION B: SUPPLIER/IMPORTER DETAILS
            pdf.setFont('helvetica', 'bold');
            pdf.text("SECTION B: APPLICANT DETAILS", marginLeft, startY);
            startY += 7;
            const supplierData = [
                ["BRN", formData.supplierDetails.brn],
                ["TIN", formData.supplierDetails.tin],
                ["COUNTRY", formData.supplierDetails.countryOfIncorporation],
                ["LEGAL NAME", formData.supplierDetails.legalName],
                ["TRADING NAME", formData.supplierDetails.tradingName],
                ["MOBILE", formData.supplierDetails.mobileNumber],
                ["EMAIL", formData.supplierDetails.emailAddress],
                ["WORK LOCATION", formData.supplierDetails.workLocation],
                ["APPLICANT LEVEL", formData.supplierDetails.applicantLevel]
            ];
            pdf.autoTable({
                startY,
                head: [["FIELD", "DETAIL"]],
                body: supplierData,
                theme: 'striped',
                styles: { fontSize: 10 },
                margin: { left: marginLeft }
            });
            startY = pdf.lastAutoTable.finalY + 10;

            // SECTION C: CLIENT/CUSTOMER DETAILS
            pdf.setFont('helvetica', 'bold');
            pdf.text("SECTION C: CLIENT/CUSTOMER DETAILS", marginLeft, startY);
            startY += 7;
            const clientData = [
                ["BRN", formData.clientDetails.clientBRN],
                ["TIN", formData.clientDetails.clientTIN],
                ["LEGAL NAME", formData.clientDetails.clientLegalName],
                ["PHONE", formData.clientDetails.phoneNumber],
                ["EMAIL", formData.clientDetails.clientEmailAddress],
                ["APPLICANT LEVEL", formData.clientDetails.clientApplicantLevel]
            ];
            pdf.autoTable({
                startY,
                head: [["FIELD", "DETAIL"]],
                body: clientData,
                theme: 'striped',
                styles: { fontSize: 10 },
                margin: { left: marginLeft }
            });
            startY = pdf.lastAutoTable.finalY + 10;

            // SECTION D: CONTRACT DETAILS
            pdf.setFont('helvetica', 'bold');
            pdf.text("SECTION D: CONTRACT DETAILS", marginLeft, startY);
            startY += 7;
            const contractData = [
                ["CATEGORY", formData.contractDetails.contractCategory],
                ["CONTRACT NUMBER", formData.contractDetails.number],
                ["DESCRIPTION", formData.contractDetails.description],
                ["CALL OFF ORDER NO.", formData.contractDetails.callOffOrderNumber],
                ["CALL OFF ORDER DESC.", formData.contractDetails.callOffOrderDescription],
                ["PURCHASE ORDER NO.", formData.contractDetails.purchaseOrderNumber],
                ["PURCHASE ORDER DESC.", formData.contractDetails.purchaseOrderDescription],
                ["CURRENCY", formData.contractDetails.currency],
                ["VALUE", formData.contractDetails.value.toString()],
                ["START DATE", formData.contractDetails.startDate],
                ["END DATE", formData.contractDetails.endDate]
            ];
            pdf.autoTable({
                startY,
                head: [["FIELD", "DETAIL"]],
                body: contractData,
                theme: 'striped',
                styles: { fontSize: 10 },
                margin: { left: marginLeft }
            });
            startY = pdf.lastAutoTable.finalY + 10;

            // SECTION E: TRANSACTION DETAILS
            pdf.setFont('helvetica', 'bold');
            pdf.text("SECTION E: TRANSACTION DETAILS", marginLeft, startY);
            startY += 7;
            const transactionData = [
                ["TRANSACTION START DATE", formData.transactionDetails.transactionStartDate],
                ["TRANSACTION END DATE", formData.transactionDetails.transactionEndDate],
                ["DESCRIPTION", formData.transactionDetails.description],
                ["ORIGINAL CERTIFICATE NO.", formData.transactionDetails.originalCertificateNumber],
                ["COUNTRY OF USAGE", formData.transactionDetails.countryOfUsage],
                ["COUNTRY OF PERFORMANCE", formData.transactionDetails.countryOfPerformance],
                ["IS FIRST TIME IMPORT", formData.transactionDetails.isFirstTimeImport]
            ];
            pdf.autoTable({
                startY,
                head: [["FIELD", "DETAIL"]],
                body: transactionData,
                theme: 'striped',
                styles: { fontSize: 10 },
                margin: { left: marginLeft }
            });
            startY = pdf.lastAutoTable.finalY + 10;

            // SECTION F: ATTACHMENTS (Display table of attachments)
            pdf.setFont('helvetica', 'bold');
            pdf.text("SECTION F: ATTACHMENTS", marginLeft, startY);
            startY += 7;
            const attachmentsData = (Array.isArray(formData.attachments) ? formData.attachments : [])
                .map(att => [att.attachmentType, att.fileName, att.fileDescription, att.fileType]);
            pdf.autoTable({
                startY,
                head: [["ATTACHMENT TYPE", "FILE NAME", "DESCRIPTION", "FILE TYPE"]],
                body: attachmentsData,
                theme: 'striped',
                styles: { fontSize: 10 },
                margin: { left: marginLeft }
            });
            startY = pdf.lastAutoTable.finalY + 10;

            // Copyright disclaimer at bottom.
            const pageHeight = pdf.internal.pageSize.getHeight();
            pdf.setFontSize(8);
            pdf.text(`© ${new Date().getFullYear()} Uganda Revenue Authority. All rights reserved.`, marginLeft, pageHeight - 10);

            pdf.save('application_preview.pdf');
        } catch (error) {
            showSnackbar("Error generating PDF. Please try again.", "error");
            console.error("Error generating PDF", error);
        }
    };

    // ------------------------------------------------------------
    // Submission Handlers
    // ------------------------------------------------------------
    const handleSubmit = () => {
        setOpenConfirm(true);
    };

    const handleConfirmSubmit = async () => {
        setOpenConfirm(false);
        setIsLoading(true);
        try {
            const submittedData = { ...formData };
            const result = await ApplicationsApis.createApplication(submittedData);
            console.log("Application submitted:", result);
            setIsLoading(false);
            setOpenSuccess(true);
        } catch (error) {
            console.error("Error submitting application:", error);
            setIsLoading(false);
            showSnackbar("Submission failed. Please try again later.", "error");
        }
    };

    const handleCloseSuccess = () => {
        setOpenSuccess(false);
        navigate("/dashboard");
    };

    // ------------------------------------------------------------
    // Render Attachment Table in Preview (for all attachments)
    // ------------------------------------------------------------
    const renderAttachmentsTable = () => {
        const attachmentsArray = Array.isArray(formData.attachments) ? formData.attachments : [];
        if (attachmentsArray.length === 0) return <Typography variant="body2">No attachments provided.</Typography>;
        return (
            <TableContainer component={Paper} sx={{ mt: 1 }}>
                <Table size="small">
                    <TableHead sx={{ backgroundColor: '#1976d2' }}>
                        <TableRow>
                            <TableCell sx={{ color: '#fff' }}>Attachment Type</TableCell>
                            <TableCell sx={{ color: '#fff' }}>File Name</TableCell>
                            <TableCell sx={{ color: '#fff' }}>Description</TableCell>
                            <TableCell sx={{ color: '#fff' }}>File Type</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {attachmentsArray.map((att, idx) => (
                            <TableRow key={idx} hover onClick={() => {
                                // Download the attachment when clicked. Assume att.fileContent holds a URL or is convertible.
                                // For our demo, we assume att.fileName is enough to trigger download.
                                const dummyUrl = att.fileContent?.[0] || "";
                                if (dummyUrl) {
                                    window.open(dummyUrl, '_blank');
                                } else {
                                    showSnackbar("No file available for this attachment.", "warning");
                                }
                            }} sx={{ cursor: 'pointer' }}>
                                <TableCell>{att.attachmentType.toUpperCase()}</TableCell>
                                <TableCell>{att.fileName}</TableCell>
                                <TableCell>{att.fileDescription || "-"}</TableCell>
                                <TableCell>{att.fileType.toUpperCase()}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        );
    };

    // ------------------------------------------------------------
    // Render Preview Content
    // ------------------------------------------------------------
    // A simple AttachmentItem for web preview is replaced with table in PDF generation.
    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                STEP 7: PREVIEW & SUBMIT
            </Typography>

            {/* Header Paper */}
            <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <img src={URALogo} alt="URA Logo" style={{ width: '80px', marginRight: '16px' }} />
                    <Box>
                        <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                            APPLICATION FOR AN EACOP TRANSACTION CERTIFICATE
                        </Typography>
                        <Typography variant="subtitle2" sx={{ textTransform: 'uppercase' }}>
                            Contact: services@ura.go.ug | Tel: 0800117000
                        </Typography>
                        <Typography variant="subtitle2" sx={{ textTransform: 'uppercase' }}>
                            Form Number: EACOP - 001
                        </Typography>
                    </Box>
                </Box>
            </Paper>

            {/* Preview Paper */}
            <Paper variant="outlined" sx={{ p: 2, mb: 2 }} ref={previewRef}>
                {/* SECTION A: PURPOSE */}
                <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <DescriptionIcon sx={{ color: '#1976d2', mr: 1 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                            SECTION A: PURPOSE OF THE APPLICATION
                        </Typography>
                    </Box>
                    <Typography variant="body1" sx={{ pl: 4 }}>{formData.applicationPurpose.toUpperCase()}</Typography>
                </Box>
                <Divider sx={{ my: 1 }} />

                {/* SECTION B: SUPPLIER/IMPORTER DETAILS */}
                <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                        <Box sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <BusinessIcon sx={{ color: '#1976d2', mr: 1 }} />
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                                    SECTION B: APPLICANT DETAILS
                                </Typography>
                            </Box>
                            <Typography variant="body2" sx={{ pl: 4, textTransform: 'uppercase' }}>
                                BRN: {formData.supplierDetails.brn}
                            </Typography>
                            <Typography variant="body2" sx={{ pl: 4, textTransform: 'uppercase' }}>
                                TIN: {formData.supplierDetails.tin}
                            </Typography>
                            <Typography variant="body2" sx={{ pl: 4, textTransform: 'uppercase' }}>
                                COUNTRY: {formData.supplierDetails.countryOfIncorporation}
                            </Typography>
                            <Typography variant="body2" sx={{ pl: 4 }}>
                                Legal Name: {formData.supplierDetails.legalName}
                            </Typography>
                            <Typography variant="body2" sx={{ pl: 4 }}>
                                Trading Name: {formData.supplierDetails.tradingName}
                            </Typography>
                            <Typography variant="body2" sx={{ pl: 4 }}>
                                Mobile: {formData.supplierDetails.mobileNumber}
                            </Typography>
                            <Typography variant="body2" sx={{ pl: 4 }}>
                                Email: {formData.supplierDetails.emailAddress}
                            </Typography>
                            <Typography variant="body2" sx={{ pl: 4 }}>
                                Work Location: {formData.supplierDetails.workLocation}
                            </Typography>
                            <Typography variant="body2" sx={{ pl: 4, textTransform: 'uppercase' }}>
                                Level: {formData.supplierDetails.applicantLevel}
                            </Typography>
                        </Box>
                    </Grid>

                    {/* SECTION C: CLIENT/CUSTOMER DETAILS */}
                    <Grid item xs={12} md={6}>
                        <Box sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <GroupIcon sx={{ color: '#1976d2', mr: 1 }} />
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                                    SECTION C: CLIENT/CUSTOMER DETAILS
                                </Typography>
                            </Box>
                            <Typography variant="body2" sx={{ pl: 4, textTransform: 'uppercase' }}>
                                BRN: {formData.clientDetails.clientBRN}
                            </Typography>
                            <Typography variant="body2" sx={{ pl: 4, textTransform: 'uppercase' }}>
                                TIN: {formData.clientDetails.clientTIN}
                            </Typography>
                            <Typography variant="body2" sx={{ pl: 4 }}>
                                Legal Name: {formData.clientDetails.clientLegalName}
                            </Typography>
                            <Typography variant="body2" sx={{ pl: 4 }}>
                                Phone: {formData.clientDetails.phoneNumber}
                            </Typography>
                            <Typography variant="body2" sx={{ pl: 4 }}>
                                Email: {formData.clientDetails.clientEmailAddress}
                            </Typography>
                            <Typography variant="body2" sx={{ pl: 4, textTransform: 'uppercase' }}>
                                Level: {formData.clientDetails.clientApplicantLevel}
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
                <Divider sx={{ my: 1 }} />

                {/* SECTION D: CONTRACT DETAILS */}
                <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <DescriptionIcon sx={{ color: '#1976d2', mr: 1 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                            SECTION D: CONTRACT DETAILS
                        </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ pl: 4, textTransform: 'uppercase' }}>
                        CATEGORY: {formData.contractDetails.contractCategory}
                    </Typography>
                    <Typography variant="body2" sx={{ pl: 4 }}>
                        CONTRACT NUMBER: {formData.contractDetails.number}
                    </Typography>
                    <Typography variant="body2" sx={{ pl: 4 }}>
                        DESCRIPTION: {formData.contractDetails.description}
                    </Typography>
                    <Typography variant="body2" sx={{ pl: 4 }}>
                        CURRENCY: {formData.contractDetails.currency}
                    </Typography>
                    <Typography variant="body2" sx={{ pl: 4 }}>
                        AMOUNT: {formData.contractDetails.value}
                    </Typography>
                    <Typography variant="body2" sx={{ pl: 4 }}>
                        DURATION: {formData.contractDetails.startDate} TO {formData.contractDetails.endDate}
                    </Typography>
                </Box>
                <Divider sx={{ my: 1 }} />

                {/* SECTION E: TRANSACTION DETAILS */}
                <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <TimelineIcon sx={{ color: '#1976d2', mr: 1 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                            SECTION E: TRANSACTION DETAILS
                        </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ pl: 4 }}>
                        DURATION: {formData.transactionDetails.transactionStartDate} TO {formData.transactionDetails.transactionEndDate}
                    </Typography>
                    <Typography variant="body2" sx={{ pl: 4 }}>
                        DESCRIPTION: {formData.transactionDetails.description}
                    </Typography>
                    <Typography variant="body2" sx={{ pl: 4 }}>
                        ORIGINAL CERTIFICATE NO.: {formData.transactionDetails.originalCertificateNumber}
                    </Typography>
                </Box>
                <Divider sx={{ my: 1 }} />

                {/* SECTION F: ATTACHMENTS */}
                <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <AttachFileIcon sx={{ color: '#1976d2', mr: 1 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                            SECTION F: ATTACHMENTS
                        </Typography>
                    </Box>
                    {renderAttachmentsTable()}
                </Box>
            </Paper>
            <pre style={{ backgroundColor: '#f6f8fa', padding: '10px', borderRadius: '5px', width: '100%', overflowX: 'auto' }}>
                {JSON.stringify(formData, null, 2)}
            </pre>
            {/* Navigation Buttons */}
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

            {/* Confirm Submission Dialog */}
            <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
                <DialogTitle>Confirm Submission</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Once submitted, the data will be sent to URA for vetting. Do you want to proceed?
                    </DialogContentText>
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

            {/* Submission Success / Loading Dialog */}
            <Dialog open={openSuccess || isLoading} onClose={() => { }} disableEscapeKeyDown>
                <DialogTitle>
                    {isLoading ? "Submitting Application" : "Submission Successful"}
                </DialogTitle>
                <DialogContent sx={{ textAlign: 'center', p: 4 }}>
                    {isLoading ? (
                        <CircularProgress size={60} sx={{ color: '#1976d2' }} />
                    ) : (
                        <>
                            <Typography variant="h6" gutterBottom>
                                Your application has been submitted successfully!
                            </Typography>
                            <b> {formData.supplierDetails.applicantLevel}</b>
                            <Typography variant="body1">
                                An email will be sent to your registered address confirming submission.
                            </Typography>

                            <Typography variant="body1" sx={{ mt: 2 }}>
                                For follow-up or feedback, please contact URA at 0414223005 or email <strong>ura@gmail.com</strong>.
                            </Typography>
                        </>
                    )}
                </DialogContent>
                {!isLoading && (
                    <DialogActions>
                        <Button onClick={handleCloseSuccess} color="primary">
                            Close
                        </Button>
                    </DialogActions>
                )}
            </Dialog>

            {/* Snackbar for alerts */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} variant="filled">
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default PreviewSubmitStep;
