// components/HandoverDetailsModal.jsx
import React from 'react';
import {
    Box,
    Button,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Divider,
    Modal,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import InfoIcon from '@mui/icons-material/Info';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DownloadIcon from '@mui/icons-material/Download';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { useNavigate } from 'react-router-dom';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

// Helper: Generate download URL for attachments
const getAttachmentDownloadUrl = (attachment) => {
    try {
        const byteCharacters = atob(attachment.fileContent);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: attachment.contentType });
        return URL.createObjectURL(blob);
    } catch (error) {
        console.error('Error generating download URL', error);
        return '';
    }
};

const modalStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: { xs: '90%', md: 600 },
    bgcolor: 'background.paper',
    borderRadius: 2,
    boxShadow: 24,
    p: 3,
    maxHeight: '90vh',
    overflowY: 'auto'
};

const HandoverDetailsModal = ({ open, handover, onClose }) => {
    const navigate = useNavigate();
    if (!handover) return null;

    // Generate PDF receipt matching the on-screen receipt style
    const handleDownloadReceipt = () => {
        try {
            const doc = new jsPDF('p', 'pt');
            const marginLeft = 30;
            const imgWidth = 100;
            const imgHeight = 40;
            // Add URA Logo at top left
            doc.addImage(URALogo, 'PNG', marginLeft, 20, imgWidth, imgHeight);

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            doc.text('URA Auction Handover Receipt', marginLeft + 120, 50);

            let startY = 80;
            doc.setFontSize(12);
            const details = [
                ['Instance ID', handover.instanceId],
                ['Recipient Name', handover.recipientName],
                ['Recipient TIN', handover.recipientTin],
                ['Recipient Number', handover.recipientNumber],
                ['Status', handover.status],
                [
                    'Approval Time',
                    handover.handoverApproveTime
                        ? new Date(handover.handoverApproveTime).toLocaleString()
                        : 'N/A'
                ]
            ];
            details.forEach(([label, value]) => {
                doc.text(`${label}: ${value}`, marginLeft, startY);
                startY += 20;
            });

            // Auction Lot Section
            if (handover.auctionLot) {
                doc.setFontSize(14);
                doc.text('Auction Lot Details', marginLeft, startY + 10);
                startY += 30;
                const lotDetails = [
                    ['Lot Number', handover.auctionLot.lotNumber],
                    ['Description', handover.auctionLot.description],
                    [
                        'Reserve Price',
                        `${handover.auctionLot.reservePrice} ${handover.auctionLot.currency}`
                    ],
                    ['Lot Status', handover.auctionLot.status]
                ];
                lotDetails.forEach(([label, value]) => {
                    doc.setFontSize(12);
                    doc.text(`${label}: ${value}`, marginLeft, startY);
                    startY += 20;
                });
            }

            // Items Table (if available)
            if (
                handover.auctionLot &&
                handover.auctionLot.items &&
                handover.auctionLot.items.length > 0
            ) {
                startY += 10;
                doc.text('Auction Items:', marginLeft, startY);
                startY += 10;
                const columns = ['Asset Code', 'Description', 'Quantity', 'Location'];
                const tableData = handover.auctionLot.items.map((item) => [
                    item.assetCode || '',
                    item.description || '',
                    item.quantity || '',
                    item.location || ''
                ]);
                doc.autoTable({
                    startY,
                    head: [columns],
                    body: tableData,
                    styles: { fontSize: 10 },
                    headStyles: { fillColor: [200, 200, 200] }
                });
                startY = doc.lastAutoTable.finalY + 10;
            }

            // Comments Section
            if (handover.comments && handover.comments.length > 0) {
                doc.setFontSize(14);
                doc.text('Comments', marginLeft, startY);
                startY += 20;
                doc.setFontSize(12);
                handover.comments.forEach((comment) => {
                    doc.text(
                        `${comment.author}: ${comment.remarks} (${comment.status})`,
                        marginLeft,
                        startY
                    );
                    startY += 20;
                });
            }

            // Attachments Section (listing only)
            if (handover.attachments && handover.attachments.length > 0) {
                doc.setFontSize(14);
                doc.text('Attachments', marginLeft, startY);
                startY += 20;
                doc.setFontSize(12);
                handover.attachments.forEach((att) => {
                    doc.text(`${att.fileName}`, marginLeft, startY);
                    startY += 20;
                });
            }

            doc.save(`Handover_Receipt_${handover.instanceId}.pdf`);
        } catch (error) {
            console.error('Error downloading receipt PDF:', error);
        }
    };

    return (
        <Modal open={open} onClose={onClose} aria-labelledby="handover-details-modal">
            <Paper sx={modalStyle}>
                {/* Header with URA Logo */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box component="img" src={URALogo} alt="URA Logo" sx={{ width: 80, mr: 2 }} />
                    <Typography variant="h5">URA Auction Handover Receipt</Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />

                {/* Accordions for organized receipt sections */}
                <Accordion defaultExpanded>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                            <InfoIcon color="primary" sx={{ mr: 1 }} /> Recipient Information
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Box sx={{ ml: 2 }}>
                            <Typography variant="body1">
                                <strong>Name:</strong> {handover.recipientName}
                            </Typography>
                            <Typography variant="body1">
                                <strong>TIN:</strong> {handover.recipientTin}
                            </Typography>
                            <Typography variant="body1">
                                <strong>Number:</strong> {handover.recipientNumber}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                                <AccessTimeIcon color="action" sx={{ mr: 1 }} />
                                <Typography variant="body1">
                                    <strong>Approval Time:</strong>{' '}
                                    {handover.handoverApproveTime
                                        ? new Date(handover.handoverApproveTime).toLocaleString()
                                        : 'N/A'}
                                </Typography>
                            </Box>
                            <Typography variant="body1" sx={{ mt: 1 }}>
                                <strong>Status:</strong> {handover.status}
                            </Typography>
                        </Box>
                    </AccordionDetails>
                </Accordion>

                <Accordion defaultExpanded sx={{ mt: 1 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                            <AttachMoneyIcon color="secondary" sx={{ mr: 1 }} /> Auction Lot Details
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        {handover.auctionLot ? (
                            <Box sx={{ ml: 2 }}>
                                <Typography variant="body1">
                                    <strong>Lot Number:</strong> {handover.auctionLot.lotNumber}
                                </Typography>
                                <Typography variant="body1">
                                    <strong>Description:</strong> {handover.auctionLot.description}
                                </Typography>
                                <Typography variant="body1">
                                    <strong>Reserve Price:</strong> {handover.auctionLot.reservePrice}{' '}
                                    {handover.auctionLot.currency}
                                </Typography>
                                <Typography variant="body1">
                                    <strong>Lot Status:</strong> {handover.auctionLot.status}
                                </Typography>
                            </Box>
                        ) : (
                            <Typography variant="body1" sx={{ ml: 2 }}>
                                No Auction Lot details available.
                            </Typography>
                        )}
                    </AccordionDetails>
                </Accordion>

                {handover.auctionLot && handover.auctionLot.items && handover.auctionLot.items.length > 0 && (
                    <Accordion defaultExpanded sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                                <InfoIcon color="success" sx={{ mr: 1 }} /> Auction Items
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <TableContainer component={Paper} variant="outlined">
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Asset Code</TableCell>
                                            <TableCell>Description</TableCell>
                                            <TableCell>Quantity</TableCell>
                                            <TableCell>Location</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {handover.auctionLot.items.map((item) => (
                                            <TableRow key={item.instanceId}>
                                                <TableCell>{item.assetCode}</TableCell>
                                                <TableCell>{item.description}</TableCell>
                                                <TableCell>{item.quantity}</TableCell>
                                                <TableCell>{item.location}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </AccordionDetails>
                    </Accordion>
                )}

                {handover.comments && handover.comments.length > 0 && (
                    <Accordion defaultExpanded sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                                <InfoIcon color="error" sx={{ mr: 1 }} /> Comments
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Box sx={{ ml: 2 }}>
                                {handover.comments.map((comment) => (
                                    <Box key={comment.instanceId} sx={{ mb: 1 }}>
                                        <Typography variant="body2">
                                            <strong>{comment.author}:</strong> {comment.remarks} ({comment.status})
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </AccordionDetails>
                    </Accordion>
                )}

                {handover.attachments && handover.attachments.length > 0 && (
                    <Accordion defaultExpanded sx={{ mt: 1 }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                                <AttachFileIcon color="info" sx={{ mr: 1 }} /> Attachments
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Box sx={{ ml: 2 }}>
                                {handover.attachments.map((att) => (
                                    <Box
                                        key={att.instanceId}
                                        sx={{ display: 'flex', alignItems: 'center', mb: 1 }}
                                    >
                                        <DownloadIcon sx={{ mr: 1, color: 'info.main' }} />
                                        <Button
                                            variant="text"
                                            component="a"
                                            href={getAttachmentDownloadUrl(att)}
                                            download={att.fileName}
                                        >
                                            {att.fileName}
                                        </Button>
                                    </Box>
                                ))}
                            </Box>
                        </AccordionDetails>
                    </Accordion>
                )}

                {/* Action Buttons */}
                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                    <Button
                        variant="contained"
                        onClick={handleDownloadReceipt}
                        startIcon={<DownloadIcon />}
                    >
                        Download Receipt
                    </Button>
                    <Button variant="outlined" onClick={onClose}>
                        Close
                    </Button>
                </Box>
            </Paper>
        </Modal>
    );
};

export default HandoverDetailsModal;
