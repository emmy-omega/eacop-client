import React, { useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Divider,
    Grid,
    Button,
    Modal,
    TextField,
    CircularProgress
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DescriptionIcon from '@mui/icons-material/Description';
import BusinessIcon from '@mui/icons-material/Business';
import GroupIcon from '@mui/icons-material/Group';
import TimelineIcon from '@mui/icons-material/Timeline';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { useParams, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

const dummyData = {
    id: "EACOPDT231218001",
    purpose: "This is a sample purpose of the application for an EACOP Transaction Certificate.",
    supplier: {
        businessReg: "BR-12345",
        tin: "TIN-67890",
        country: "Uganda",
        otherCountry: "",
        legalName: "Supplier Legal Name",
        tradingName: "Supplier Trading Name",
        mobile: "+256700000001",
        email: "supplier@example.com",
        workLocation: "Kampala",
        level: "Level 2 Contractor"
    },
    client: {
        businessReg: "BR-54321",
        tin: "TIN-09876",
        legalName: "Client Legal Name",
        phone: "+256700000002",
        email: "client@example.com",
        level: "Client Level"
    },
    contract: {
        category: "Contract",
        contractNumber: "CN-001",
        description: "This is a sample contract description.",
        currency: "USD",
        amount: "1,000",
        transactionCertificateRef: "TC-001",
        contractDurationStart: "2025-01-01",
        contractDurationEnd: "2025-12-31"
    },
    transaction: {
        durationStart: "2025-01-15",
        durationEnd: "2025-02-15",
        description: "Sample transaction description."
    },
    attachments: {
        localSupplies: { name: "LocalSupplies.pdf", url: "https://example.com/LocalSupplies.pdf" },
        temporaryImport: { name: "TemporaryImport.pdf", url: "https://example.com/TemporaryImport.pdf" },
        importGoods: { name: "ImportGoods.pdf", url: "https://example.com/ImportGoods.pdf" }
    }
};

const AttachmentItem = ({ file, label }) => (
    <Box sx={{ mb: 1 }}>
        <Typography variant="body2">
            {label}:{' '}
            <Button variant="outlined" size="small" href={file.url} target="_blank" download>
                {file.name}
            </Button>
        </Typography>
    </Box>
);

const Level1VerificationDetailPage = () => {
    const { id } = useParams(); // In a real app, use this id to fetch details
    const formData = dummyData; // Using dummy data for demonstration
    const [applicationStatus, setApplicationStatus] = useState("Under Review");
    const [approveModalOpen, setApproveModalOpen] = useState(false);
    const [rejectModalOpen, setRejectModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [successModalOpen, setSuccessModalOpen] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [rejectReason, setRejectReason] = useState("");
    const navigate = useNavigate();
    const currentUser = { name: "John Doe" }; // Simulated logged-in user

    // Approve handlers
    const handleApproveClick = () => {
        setApproveModalOpen(true);
    };

    const handleApproveCancel = () => {
        setApproveModalOpen(false);
    };

    const handleApproveConfirm = () => {
        setApproveModalOpen(false);
        setLoading(true);
        // Simulate async process (e.g., API call)
        setTimeout(() => {
            setLoading(false);
            setApplicationStatus("Pending EACOP Verification");
            setSuccessMessage(`Your application ${formData.contract.contractNumber} has been submitted for approval.`);
            setSuccessModalOpen(true);
        }, 2000);
    };

    // Reject handlers
    const handleRejectClick = () => {
        setRejectModalOpen(true);
    };

    const handleRejectCancel = () => {
        setRejectModalOpen(false);
        setRejectReason("");
    };

    const handleRejectConfirm = () => {
        if (rejectReason.trim() === "") return; // Optionally, add error handling here
        setRejectModalOpen(false);
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setApplicationStatus("Rejected");
            setSuccessMessage(`Application form ${formData.contract.contractNumber} has been rejected.`);
            setSuccessModalOpen(true);
        }, 2000);
    };

    const handleSuccessClose = () => {
        setSuccessModalOpen(false);
        navigate("/verifications/lvl1-verification");
    };

    // Download handler using jsPDF
    const handleDownload = () => {
        const doc = new jsPDF();
        // Header
        doc.setFontSize(16);
        doc.text("APPLICATION FOR AN EACOP TRANSACTION CERTIFICATE", 20, 20);
        doc.setFontSize(12);
        doc.text(`Status: ${applicationStatus}`, 20, 30);
        doc.text(`Form Number: ${formData.contract.contractNumber}`, 20, 40);
        // Add details (for demonstration, only a few fields are added)
        doc.text(`Purpose: ${formData.purpose}`, 20, 50);
        doc.text(`Supplier: ${formData.supplier.legalName}`, 20, 60);
        doc.text(`Contract: ${formData.contract.contractNumber}`, 20, 70);
        // Footer
        const currentDate = new Date().toLocaleDateString();
        doc.text(`Date: ${currentDate}`, 20, 280);
        doc.text(`Processed by: ${currentUser.name}`, 20, 290);
        doc.text("Signature: __________________", 20, 300);
        doc.save("application.pdf");
    };

    return (
        <Box sx={{ p: { xs: 2, md: 4 } }}>
            {/* Header with Download Button */}
            <Paper variant="outlined" sx={{ p: 2, mb: 2, position: 'relative' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
                                Form Number: {formData.contract.contractNumber}
                            </Typography>
                        </Box>
                    </Box>
                    <Button variant="outlined" onClick={handleDownload}>
                        Download
                    </Button>
                </Box>
            </Paper>

            {/* Preview Content */}
            <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
                {/* Section A: Application Purpose */}
                <Accordion defaultExpanded>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <DescriptionIcon sx={{ color: '#1976d2', mr: 1 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                            Section A: Purpose of the Application
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Typography variant="body1">{formData.purpose}</Typography>
                    </AccordionDetails>
                </Accordion>
                <Divider sx={{ my: 1 }} />

                {/* Section B & C: Supplier and Client Details */}
                <Grid container spacing={2}>
                    {/* Supplier/Importer Details */}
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
                                        <Typography variant="body2">Business Reg: {formData.supplier.businessReg}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">TIN: {formData.supplier.tin}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">
                                            Country: {formData.supplier.country}{" "}
                                            {formData.supplier.otherCountry ? `- ${formData.supplier.otherCountry}` : ""}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">Legal Name: {formData.supplier.legalName}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">Trading Name: {formData.supplier.tradingName}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">Mobile: {formData.supplier.mobile}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">Email: {formData.supplier.email}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">Work Location: {formData.supplier.workLocation}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">Level: {formData.supplier.level}</Typography>
                                    </Grid>
                                </Grid>
                            </AccordionDetails>
                        </Accordion>
                    </Grid>
                    {/* Client/Customer Details */}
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
                                        <Typography variant="body2">Business Reg: {formData.client.businessReg}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">TIN: {formData.client.tin}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">Legal Name: {formData.client.legalName}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">Phone: {formData.client.phone}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">Email: {formData.client.email}</Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="body2">Level: {formData.client.level}</Typography>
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
                                <Typography variant="body2">Category: {formData.contract.category}</Typography>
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
                                <Typography variant="body2">Currency: {formData.contract.currency}</Typography>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="body2">Amount: {formData.contract.amount}</Typography>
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

            {/* Approve and Reject Buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                <Button variant="contained" color="success" onClick={handleApproveClick}>
                    Approve
                </Button>
                <Button variant="contained" color="error" onClick={handleRejectClick}>
                    Reject
                </Button>
            </Box>

            {/* Loader / Spinner */}
            {loading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                    <CircularProgress />
                </Box>
            )}

            {/* Approve Confirmation Modal */}
            <Modal open={approveModalOpen} onClose={handleApproveCancel}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: '90%', md: 400 },
                        bgcolor: 'background.paper',
                        borderRadius: 2,
                        boxShadow: 24,
                        p: 4
                    }}
                >
                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                        Confirm Approval
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                        Are you sure you want to submit for EACOP verification?
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button onClick={handleApproveCancel} sx={{ mr: 2 }}>
                            Cancel
                        </Button>
                        <Button variant="contained" onClick={handleApproveConfirm}>
                            Confirm
                        </Button>
                    </Box>
                </Box>
            </Modal>

            {/* Reject Confirmation Modal */}
            <Modal open={rejectModalOpen} onClose={handleRejectCancel}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: '90%', md: 400 },
                        bgcolor: 'background.paper',
                        borderRadius: 2,
                        boxShadow: 24,
                        p: 4
                    }}
                >
                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                        Confirm Rejection
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                        Please provide reasons for rejection:
                    </Typography>
                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        variant="outlined"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                        <Button onClick={handleRejectCancel} sx={{ mr: 2 }}>
                            Cancel
                        </Button>
                        <Button variant="contained" color="error" onClick={handleRejectConfirm}>
                            Confirm Reject
                        </Button>
                    </Box>
                </Box>
            </Modal>

            {/* Success Modal */}
            <Modal open={successModalOpen} onClose={handleSuccessClose}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: '90%', md: 400 },
                        bgcolor: 'background.paper',
                        borderRadius: 2,
                        boxShadow: 24,
                        p: 4,
                        textAlign: 'center'
                    }}
                >
                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                        Success
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                        {successMessage}
                    </Typography>
                    <Button variant="contained" onClick={handleSuccessClose}>
                        Okay
                    </Button>
                </Box>
            </Modal>
        </Box>
    );
};

export default Level1VerificationDetailPage;
