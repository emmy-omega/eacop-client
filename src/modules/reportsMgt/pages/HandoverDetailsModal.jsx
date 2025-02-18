// HandoverDetailsModal.jsx
import React, { useState } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Divider,
    Grid,
    IconButton,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Modal,
    Typography
} from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { jsPDF } from 'jspdf';

// -------------------
// Image Slider Component
// -------------------
const ImageSlider = ({ images }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    if (!images || images.length === 0) return <Typography>No Images Available</Typography>;

    const handlePrev = () => {
        setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    };

    const handleNext = () => {
        setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    };

    const currentImage = images[currentIndex];
    const imageUrl = `data:${currentImage.contentType};base64,${currentImage.fileContent}`;

    return (
        <Box sx={{ position: 'relative', textAlign: 'center', my: 2 }}>
            <img src={imageUrl} alt={currentImage.fileName} style={{ maxWidth: '100%', maxHeight: 300 }} />
            <IconButton onClick={handlePrev} sx={{ position: 'absolute', top: '50%', left: 0 }}>
                <ArrowBackIosIcon />
            </IconButton>
            <IconButton onClick={handleNext} sx={{ position: 'absolute', top: '50%', right: 0 }}>
                <ArrowForwardIosIcon />
            </IconButton>
            <Typography variant="caption">
                {currentIndex + 1} / {images.length}
            </Typography>
        </Box>
    );
};

// -------------------
// Helper: Attachment Download URL Generator
// -------------------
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

// -------------------
// Helper: PDF Report Generator
// -------------------
const generatePDFReport = (handover) => {
    const doc = new jsPDF();
    let yPos = 10;
    doc.setFontSize(16);
    doc.text('Handover Details Report', 10, yPos);
    yPos += 10;
    doc.setFontSize(12);
    doc.text(`Instance ID: ${handover.instanceId}`, 10, yPos);
    yPos += 7;
    doc.text(`Recipient Name: ${handover.recipientName}`, 10, yPos);
    yPos += 7;
    doc.text(`Recipient TIN: ${handover.recipientTin}`, 10, yPos);
    yPos += 7;
    doc.text(`Recipient Number: ${handover.recipientNumber}`, 10, yPos);
    yPos += 7;
    doc.text(`Status: ${handover.status}`, 10, yPos);
    yPos += 7;
    doc.text(`Approval Time: ${new Date(handover.handoverApproveTime).toLocaleString()}`, 10, yPos);
    yPos += 10;

    doc.setFontSize(14);
    doc.text('Auction Lot Details', 10, yPos);
    yPos += 7;
    doc.setFontSize(12);
    const lot = handover.auctionLot;
    if (lot) {
        doc.text(`Lot Number: ${lot.lotNumber}`, 10, yPos);
        yPos += 7;
        doc.text(`Description: ${lot.description}`, 10, yPos);
        yPos += 7;
        doc.text(`Reserve Price: ${lot.reservePrice} ${lot.currency}`, 10, yPos);
        yPos += 7;
        doc.text(`Lot Status: ${lot.status}`, 10, yPos);
        yPos += 10;
        doc.setFontSize(14);
        doc.text('Items', 10, yPos);
        yPos += 7;
        doc.setFontSize(12);
        lot.items &&
            lot.items.forEach((item) => {
                doc.text(`Item ID: ${item.instanceId} - ${item.description} (Qty: ${item.quantity})`, 10, yPos);
                yPos += 7;
            });
        yPos += 5;
    }

    doc.setFontSize(14);
    doc.text('Comments', 10, yPos);
    yPos += 7;
    doc.setFontSize(12);
    handover.comments &&
        handover.comments.forEach((comment) => {
            doc.text(`${comment.author}: ${comment.remarks} (${comment.status})`, 10, yPos);
            yPos += 7;
        });

    doc.save(`handover_report_${handover.instanceId}.pdf`);
};

// -------------------
// Main HandoverDetailsModal Component
// -------------------
const HandoverDetailsModal = ({ open, handover, onClose }) => {
    if (!handover) return null;

    return (
        <Modal open={open} onClose={onClose}>
            <Box
                sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: { xs: '90%', md: '70%' },
                    bgcolor: 'background.paper',
                    boxShadow: 24,
                    p: 3,
                    maxHeight: '90vh',
                    overflowY: 'auto'
                }}
            >
                {/* Modal Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h5" sx={{ textDecoration: 'underline' }}>
                        Handover Details (ID: {handover.instanceId})
                    </Typography>
                    <Box>
                        <IconButton color="primary" onClick={() => generatePDFReport(handover)} sx={{ mr: 1 }}>
                            <PictureAsPdfIcon fontSize="large" />
                        </IconButton>
                        <Button variant="contained" onClick={onClose}>
                            Close
                        </Button>
                    </Box>
                </Box>

                <Grid container spacing={2}>
                    {/* Recipient Information Card */}
                    <Grid item xs={12} md={6}>
                        <Card sx={{ borderLeft: '5px solid #0088FE' }}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Recipient Information
                                </Typography>
                                <Divider sx={{ mb: 1 }} />
                                <List dense>
                                    <ListItem>
                                        <ListItemIcon>
                                            <InfoIcon sx={{ color: '#0088FE' }} />
                                        </ListItemIcon>
                                        <ListItemText primary="Name" secondary={handover.recipientName} />
                                    </ListItem>
                                    <ListItem>
                                        <ListItemIcon>
                                            <InfoIcon sx={{ color: '#0088FE' }} />
                                        </ListItemIcon>
                                        <ListItemText primary="TIN" secondary={handover.recipientTin} />
                                    </ListItem>
                                    <ListItem>
                                        <ListItemIcon>
                                            <InfoIcon sx={{ color: '#0088FE' }} />
                                        </ListItemIcon>
                                        <ListItemText primary="Number" secondary={handover.recipientNumber} />
                                    </ListItem>
                                    <ListItem>
                                        <ListItemIcon>
                                            <InfoIcon sx={{ color: '#0088FE' }} />
                                        </ListItemIcon>
                                        <ListItemText primary="Status" secondary={handover.status} />
                                    </ListItem>
                                    <ListItem>
                                        <ListItemIcon>
                                            <InfoIcon sx={{ color: '#0088FE' }} />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary="Approval Time"
                                            secondary={new Date(handover.handoverApproveTime).toLocaleString()}
                                        />
                                    </ListItem>
                                </List>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Auction Lot Details Card */}
                    <Grid item xs={12} md={6}>
                        <Card sx={{ borderLeft: '5px solid #FF8042' }}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Auction Lot Details
                                </Typography>
                                <Divider sx={{ mb: 1 }} />
                                <List dense>
                                    <ListItem>
                                        <ListItemIcon>
                                            <InfoIcon sx={{ color: '#FF8042' }} />
                                        </ListItemIcon>
                                        <ListItemText primary="Lot Number" secondary={handover.auctionLot?.lotNumber} />
                                    </ListItem>
                                    <ListItem>
                                        <ListItemIcon>
                                            <InfoIcon sx={{ color: '#FF8042' }} />
                                        </ListItemIcon>
                                        <ListItemText primary="Description" secondary={handover.auctionLot?.description} />
                                    </ListItem>
                                    <ListItem>
                                        <ListItemIcon>
                                            <InfoIcon sx={{ color: '#FF8042' }} />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary="Reserve Price"
                                            secondary={`${handover.auctionLot?.reservePrice} ${handover.auctionLot?.currency}`}
                                        />
                                    </ListItem>
                                    <ListItem>
                                        <ListItemIcon>
                                            <InfoIcon sx={{ color: '#FF8042' }} />
                                        </ListItemIcon>
                                        <ListItemText primary="Lot Status" secondary={handover.auctionLot?.status} />
                                    </ListItem>
                                </List>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Auction Lot Images */}
                    {handover.auctionLot?.images && handover.auctionLot.images.length > 0 && (
                        <Grid item xs={12}>
                            <Card sx={{ borderLeft: '5px solid #00C49F' }}>
                                <CardContent>
                                    <Typography variant="h6" gutterBottom>
                                        Auction Lot Images
                                    </Typography>
                                    <Divider sx={{ mb: 1 }} />
                                    <ImageSlider images={handover.auctionLot.images} />
                                </CardContent>
                            </Card>
                        </Grid>
                    )}

                    {/* Items Section */}
                    <Grid item xs={12}>
                        <Card sx={{ borderLeft: '5px solid #0088FE' }}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Items
                                </Typography>
                                <Divider sx={{ mb: 1 }} />
                                {handover.auctionLot?.items &&
                                    handover.auctionLot.items.map((item) => (
                                        <Box key={item.instanceId} sx={{ mb: 1 }}>
                                            <Typography variant="body2">
                                                <strong>Item ID:</strong> {item.instanceId}
                                            </Typography>
                                            <Typography variant="body2">
                                                <strong>Description:</strong> {item.description}
                                            </Typography>
                                            <Typography variant="body2">
                                                <strong>Quantity:</strong> {item.quantity}
                                            </Typography>
                                            <Typography variant="body2">
                                                <strong>Location:</strong> {item.location}
                                            </Typography>
                                            <Typography variant="body2">
                                                <strong>Asset Code:</strong> {item.assetCode}
                                            </Typography>
                                            <Typography variant="body2">
                                                <strong>Asset Type:</strong> {item.assetType}
                                            </Typography>
                                            {item.costValue && (
                                                <Typography variant="body2">
                                                    <strong>Cost Value:</strong> {item.costValue}
                                                </Typography>
                                            )}
                                            <Divider sx={{ my: 1 }} />
                                        </Box>
                                    ))}
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Comments Section */}
                    <Grid item xs={12}>
                        <Card sx={{ borderLeft: '5px solid #FF8042' }}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Comments
                                </Typography>
                                <Divider sx={{ mb: 1 }} />
                                {handover.comments &&
                                    handover.comments.map((comment) => (
                                        <Box key={comment.instanceId} sx={{ mb: 1 }}>
                                            <Typography variant="body2">
                                                <strong>{comment.author}:</strong> {comment.remarks} (<em>{comment.status}</em>)
                                            </Typography>
                                            <Divider sx={{ my: 1 }} />
                                        </Box>
                                    ))}
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Attachments Section */}
                    <Grid item xs={12}>
                        <Card sx={{ borderLeft: '5px solid #00C49F' }}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Attachments
                                </Typography>
                                <Divider sx={{ mb: 1 }} />
                                {handover.attachments && handover.attachments.length > 0 ? (
                                    handover.attachments.map((att) => (
                                        <Box key={att.instanceId} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <DownloadIcon sx={{ color: '#00C49F', mr: 1 }} />
                                            <Button
                                                variant="text"
                                                component="a"
                                                href={getAttachmentDownloadUrl(att)}
                                                download={att.fileName}
                                            >
                                                {att.fileName}
                                            </Button>
                                        </Box>
                                    ))
                                ) : (
                                    <Typography variant="body2">No attachments available.</Typography>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </Box>
        </Modal>
    );
};

export default HandoverDetailsModal;
