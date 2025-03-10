import React, { useEffect, useState, useMemo } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography,
    Modal,
    Grid,
    Snackbar,
    Alert,
    Tabs,
    Tab
} from '@mui/material';

// Icons
import VisibilityIcon from '@mui/icons-material/Visibility';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import GridOnIcon from '@mui/icons-material/GridOn';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';
import FileDownloadIcon from '@mui/icons-material/FileDownload';

// For PDF & Excel downloads
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { utils, writeFile } from 'xlsx';

// URA logo
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

// Simulated API
import AuctionPlanApis from 'modules/auction/apis/AuctionPlanApis';

// Reusable loading/error placeholders
import LoadingScreen from 'components/LoadingScreen';
import ErrorScreen from 'components/ErrorScreen';

/**
 * Helper function to gather fields for the main Auction Report table.
 */
const getAuctionReportRow = (handover, index) => {
    const items = handover.auctionLot?.items || [];
    const firstItem = items[0] || {};
    const winningBid = handover.auctionLot?.bids?.find((b) => b.currentHighest === 'Y');
    const paidPRN = handover.auctionLot?.prns?.find((p) => p.status === 'PAID');

    return {
        serialNumber: index + 1,
        assetType: firstItem.assetType || 'N/A',
        assetCode: firstItem.assetCode || 'N/A',
        assetDescription: firstItem.description || 'N/A',
        quantity: firstItem.quantity || 0,
        currency: handover.auctionLot?.currency || 'N/A',
        reservePrice: handover.auctionLot?.reservePrice || 0,
        location: firstItem.location || 'N/A',
        lotNumber: handover.auctionLot?.lotNumber || 'N/A',
        nameOfBuyer: handover.recipientName || 'N/A',
        buyerAddress: handover.recipientEmail || 'N/A',
        buyerContact: handover.recipientNumber || 'N/A',
        prn: paidPRN?.prn || 'N/A',
        prnStatus: paidPRN?.status || 'N/A',
        amountPaid: winningBid?.amountPaid || 0,
        paymentDate: winningBid?.fullyPaidDate || 'N/A',
        handoverApprovalDate: handover.handoverApproveTime || 'N/A'
    };
};

/**
 * Helper function to build a bid details row.
 * For bids with fullyPaid === "Y", extra buyer/PRN details are added.
 */
const getBidReportRow = (handover, bid, index) => {
    const buyerDetails = bid.fullyPaid === "Y" ? {
        nameOfBuyer: handover.recipientName || 'N/A',
        buyerAddress: handover.recipientEmail || 'N/A',
        buyerContact: handover.recipientNumber || 'N/A',
        // Find matching PRN record based on bid.tin
        prn: handover.auctionLot?.prns?.find((p) => p.TIN === bid.tin)?.prn || 'N/A',
        prnStatus: handover.auctionLot?.prns?.find((p) => p.TIN === bid.tin)?.status || 'N/A'
    } : {
        nameOfBuyer: 'N/A',
        buyerAddress: 'N/A',
        buyerContact: 'N/A',
        prn: 'N/A',
        prnStatus: 'N/A'
    };

    return {
        serialNumber: index + 1,
        bidAmount: bid.bidAmount || 'N/A',
        currentHighest: bid.currentHighest || 'N/A',
        tin: bid.tin || 'N/A',
        lotPrice: bid.lotPrice || 'N/A',
        year: bid.year || 'N/A',
        nameOfBuyer: buyerDetails.nameOfBuyer,
        buyerAddress: buyerDetails.buyerAddress,
        buyerContact: buyerDetails.buyerContact,
        prn: buyerDetails.prn,
        prnStatus: buyerDetails.prnStatus
    };
};

/**
 * Component: BidDetailsModal
 * Displays the details of a selected bid along with the associated lot details.
 */
const BidDetailsModal = ({ open, handleClose, handover, bid, showSnackbar }) => {
    if (!handover || !bid) return null;

    const handleDownloadBidPDF = () => {
        try {
            const doc = new jsPDF('p', 'pt');
            const marginLeft = 30;
            const imgWidth = 100;
            const imgHeight = 40;
            doc.addImage(URALogo, 'JPEG', marginLeft, 20, imgWidth, imgHeight);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            doc.text(`Bid Details for Bid ${bid.instanceId}`, marginLeft + 120, 50);

            const bidSummary = [
                ['Bid Amount', bid.bidAmount ? bid.bidAmount.toLocaleString() : 'N/A'],
                ['Current Highest', bid.currentHighest || 'N/A'],
                ['TIN', bid.tin || 'N/A'],
                ['Lot Price', bid.lotPrice ? bid.lotPrice.toLocaleString() : 'N/A'],
                ['Year', bid.year || 'N/A'],
                ['Buyer Name', handover.recipientName || 'N/A'],
                ['Buyer Address', handover.recipientEmail || 'N/A'],
                ['Buyer Contact', handover.recipientNumber || 'N/A']
            ];

            doc.autoTable({
                startY: 80,
                body: bidSummary,
                styles: { fontSize: 10 },
                theme: 'striped'
            });

            const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 80;
            doc.setFontSize(12);
            doc.text('Signature: ___________________________', marginLeft, finalY + 30);
            doc.save(`bid_${bid.instanceId}_details.pdf`);
            showSnackbar('Bid PDF downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading bid PDF:', error);
            showSnackbar('Failed to download bid PDF.', 'error');
        }
    };

    const handleDownloadBidExcel = () => {
        try {
            const row = {
                'Bid Amount': bid.bidAmount || 'N/A',
                'Current Highest': bid.currentHighest || 'N/A',
                'TIN': bid.tin || 'N/A',
                'Lot Price': bid.lotPrice || 'N/A',
                'Year': bid.year || 'N/A',
                'Buyer Name': handover.recipientName || 'N/A',
                'Buyer Address': handover.recipientEmail || 'N/A',
                'Buyer Contact': handover.recipientNumber || 'N/A'
            };

            const worksheet = utils.json_to_sheet([row]);
            const workbook = utils.book_new();
            utils.book_append_sheet(workbook, worksheet, 'BidDetails');
            writeFile(workbook, `bid_${bid.instanceId}_details.xlsx`);
            showSnackbar('Bid Excel downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading bid Excel:', error);
            showSnackbar('Failed to download bid Excel.', 'error');
        }
    };

    return (
        <Modal open={open} onClose={handleClose}>
            <Box
                sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: { xs: 320, md: 600 },
                    bgcolor: 'background.paper',
                    borderRadius: '12px',
                    boxShadow: 24,
                    p: 4,
                    maxHeight: '80vh',
                    overflowY: 'auto'
                }}
            >
                <Typography variant="h5" sx={{ mb: 2, textAlign: 'center', textDecoration: 'underline' }}>
                    Bid Details for Bid {bid.instanceId} (Lot {handover.auctionLot?.lotNumber || 'N/A'})
                </Typography>
                {/* Lot details */}
                <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1">
                        <strong>Lot Description:</strong> {handover.auctionLot?.description || 'N/A'}
                    </Typography>
                    <Typography variant="subtitle1">
                        <strong>Asset Type:</strong> {handover.auctionLot?.items?.[0]?.assetType || 'N/A'}
                    </Typography>
                    <Typography variant="subtitle1">
                        <strong>Location:</strong> {handover.auctionLot?.items?.[0]?.location || 'N/A'}
                    </Typography>
                </Box>
                {/* Bid summary table */}
                <Typography variant="h6" sx={{ mb: 1 }}>
                    Bid Summary
                </Typography>
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                {[
                                    'Bid Amount',
                                    'Current Highest',
                                    'TIN',
                                    'Lot Price',
                                    'Year',
                                    'Buyer Name',
                                    'Buyer Address',
                                    'Buyer Contact'
                                ].map((header) => (
                                    <TableCell key={header} sx={{ fontWeight: 'bold' }}>
                                        {header}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            <TableRow>
                                <TableCell>{bid.bidAmount ? bid.bidAmount.toLocaleString() : 'N/A'}</TableCell>
                                <TableCell>{bid.currentHighest || 'N/A'}</TableCell>
                                <TableCell>{bid.tin || 'N/A'}</TableCell>
                                <TableCell>{bid.lotPrice ? bid.lotPrice.toLocaleString() : 'N/A'}</TableCell>
                                <TableCell>{bid.year || 'N/A'}</TableCell>
                                <TableCell>{handover.recipientName || 'N/A'}</TableCell>
                                <TableCell>{handover.recipientEmail || 'N/A'}</TableCell>
                                <TableCell>{handover.recipientNumber || 'N/A'}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </TableContainer>
                <Box sx={{ textAlign: 'right', mt: 2 }}>
                    <Button
                        variant="contained"
                        color="error"
                        startIcon={<PictureAsPdfIcon />}
                        sx={{ mr: 2 }}
                        onClick={handleDownloadBidPDF}
                    >
                        Download PDF
                    </Button>
                    <Button
                        variant="contained"
                        color="success"
                        startIcon={<GridOnIcon />}
                        sx={{ mr: 2 }}
                        onClick={handleDownloadBidExcel}
                    >
                        Download Excel
                    </Button>
                    <Button variant="outlined" onClick={handleClose}>
                        Close
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

/**
 * New Component: LotBidDetailsModal
 * Displays the collective bid details for an entire lot.
 * Provides options to download the entire bid details for that lot.
 */
const LotBidDetailsModal = ({ open, handleClose, handover, showSnackbar }) => {
    if (!handover) return null;
    const bids = handover.auctionLot?.bids || [];

    const handleDownloadLotBidsPDF = () => {
        try {
            const doc = new jsPDF('p', 'pt');
            const marginLeft = 30;
            const imgWidth = 100;
            const imgHeight = 40;
            doc.addImage(URALogo, 'JPEG', marginLeft, 20, imgWidth, imgHeight);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            doc.text(`Bid Details for Lot ${handover.auctionLot?.lotNumber || 'N/A'}`, marginLeft + 120, 50);
            let currentY = 80;
            // Lot basic details
            const lotDetails = [
                ['Asset Type', handover.auctionLot?.items?.[0]?.assetType || 'N/A'],
                ['Asset Code', handover.auctionLot?.items?.[0]?.assetCode || 'N/A'],
                ['Description', handover.auctionLot?.items?.[0]?.description || 'N/A'],
                ['Location', handover.auctionLot?.items?.[0]?.location || 'N/A'],
                ['Reserve Price (UGX)', handover.auctionLot?.reservePrice ? handover.auctionLot.reservePrice.toLocaleString() : 'N/A']
            ];
            doc.autoTable({
                startY: currentY,
                body: lotDetails,
                theme: 'grid',
                styles: { fontSize: 8 },
                margin: { left: marginLeft, right: marginLeft }
            });
            currentY = doc.lastAutoTable.finalY + 10;
            // Bids table
            if (bids.length > 0) {
                const bidHeaders = [
                    'S/N',
                    'Bid Amount',
                    'Current Highest',
                    'TIN',
                    'Lot Price',
                    'Year',
                    'Buyer Name',
                    'Buyer Address',
                    'Buyer Contact',
                    'PRN',
                    'PRN Status'
                ];
                const bidRows = bids.map((bid, idx) => {
                    const bidRow = getBidReportRow(handover, bid, idx);
                    return [
                        bidRow.serialNumber,
                        bid.bidAmount ? bid.bidAmount.toLocaleString() : 'N/A',
                        bidRow.currentHighest,
                        bidRow.tin,
                        bid.lotPrice ? bid.lotPrice.toLocaleString() : 'N/A',
                        bidRow.year,
                        bidRow.nameOfBuyer,
                        bidRow.buyerAddress,
                        bidRow.buyerContact,
                        bidRow.prn,
                        bidRow.prnStatus
                    ];
                });
                doc.autoTable({
                    startY: currentY,
                    head: [bidHeaders],
                    body: bidRows,
                    theme: 'striped',
                    styles: { fontSize: 8 },
                    margin: { left: marginLeft, right: marginLeft }
                });
            } else {
                doc.text('No bids available for this lot', marginLeft, currentY);
            }
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                const pageHeight = doc.internal.pageSize.getHeight();
                doc.setFontSize(8);
                doc.text(`Generated on: ${new Date().toLocaleDateString()} | Page ${i} of ${pageCount}`, marginLeft, pageHeight - 10);
            }
            doc.save(`Lot_${handover.auctionLot?.lotNumber || 'N_A'}_Bid_Details.pdf`);
            showSnackbar('Lot bid summary PDF downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading lot bids PDF:', error);
            showSnackbar('Failed to download lot bids PDF.', 'error');
        }
    };

    const handleDownloadLotBidsExcel = () => {
        try {
            const lotDetails = {
                'Lot Number': handover.auctionLot?.lotNumber || 'N/A',
                'Asset Type': handover.auctionLot?.items?.[0]?.assetType || 'N/A',
                'Asset Code': handover.auctionLot?.items?.[0]?.assetCode || 'N/A',
                'Description': handover.auctionLot?.items?.[0]?.description || 'N/A',
                'Location': handover.auctionLot?.items?.[0]?.location || 'N/A',
                'Reserve Price (UGX)': handover.auctionLot?.reservePrice ? handover.auctionLot.reservePrice.toLocaleString() : 'N/A'
            };
            let rows = [];
            if (bids.length > 0) {
                bids.forEach((bid, idx) => {
                    const bidRow = getBidReportRow(handover, bid, idx);
                    rows.push({
                        ...lotDetails,
                        'S/N': bidRow.serialNumber,
                        'Bid Amount': bid.bidAmount ? bid.bidAmount.toLocaleString() : 'N/A',
                        'Current Highest': bidRow.currentHighest,
                        'TIN': bidRow.tin,
                        'Lot Price (Bid)': bid.lotPrice ? bid.lotPrice.toLocaleString() : 'N/A',
                        'Year': bidRow.year,
                        'Bid Buyer Name': bidRow.nameOfBuyer,
                        'Bid Buyer Address': bidRow.buyerAddress,
                        'Bid Buyer Contact': bidRow.buyerContact,
                        'PRN': bidRow.prn,
                        'PRN Status': bidRow.prnStatus
                    });
                });
            } else {
                rows.push({
                    ...lotDetails,
                    'S/N': 'N/A',
                    'Bid Amount': 'N/A',
                    'Current Highest': 'N/A',
                    'TIN': 'N/A',
                    'Lot Price (Bid)': 'N/A',
                    'Year': 'N/A',
                    'Bid Buyer Name': 'N/A',
                    'Bid Buyer Address': 'N/A',
                    'Bid Buyer Contact': 'N/A',
                    'PRN': 'N/A',
                    'PRN Status': 'N/A'
                });
            }
            const worksheet = utils.json_to_sheet(rows);
            const workbook = utils.book_new();
            utils.book_append_sheet(workbook, worksheet, 'LotBidDetails');
            writeFile(workbook, `Lot_${handover.auctionLot?.lotNumber || 'N_A'}_Bid_Details.xlsx`);
            showSnackbar('Lot bid detailed Excel downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading lot bids Excel:', error);
            showSnackbar('Failed to download lot bids Excel.', 'error');
        }
    };

    return (
        <Modal open={open} onClose={handleClose}>
            <Box
                sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: { xs: 320, md: 600 },
                    bgcolor: 'background.paper',
                    borderRadius: '12px',
                    boxShadow: 24,
                    p: 4,
                    maxHeight: '80vh',
                    overflowY: 'auto'
                }}
            >
                <Typography variant="h5" sx={{ mb: 2, textAlign: 'center', textDecoration: 'underline' }}>
                    Bid Details for Lot {handover.auctionLot?.lotNumber || 'N/A'}
                </Typography>
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                            <TableRow>
                                {[
                                    'S/N',
                                    'Bid Amount',
                                    'Current Highest',
                                    'TIN',
                                    'Lot Price',
                                    'Year',
                                    'Buyer Name',
                                    'Buyer Address',
                                    'Buyer Contact',
                                    'PRN',
                                    'PRN Status'
                                ].map((header) => (
                                    <TableCell key={header} sx={{ fontWeight: 'bold' }}>
                                        {header}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {bids.map((bid, idx) => {
                                const bidRow = getBidReportRow(handover, bid, idx);
                                return (
                                    <TableRow key={bid.instanceId}>
                                        <TableCell>{bidRow.serialNumber}</TableCell>
                                        <TableCell>{bid.bidAmount ? bid.bidAmount.toLocaleString() : 'N/A'}</TableCell>
                                        <TableCell>{bidRow.currentHighest}</TableCell>
                                        <TableCell>{bidRow.tin}</TableCell>
                                        <TableCell>{bid.lotPrice ? bid.lotPrice.toLocaleString() : 'N/A'}</TableCell>
                                        <TableCell>{bidRow.year}</TableCell>
                                        <TableCell>{bidRow.nameOfBuyer}</TableCell>
                                        <TableCell>{bidRow.buyerAddress}</TableCell>
                                        <TableCell>{bidRow.buyerContact}</TableCell>
                                        <TableCell>{bidRow.prn}</TableCell>
                                        <TableCell>{bidRow.prnStatus}</TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Box sx={{ textAlign: 'right', mt: 2 }}>
                    <Button
                        variant="contained"
                        color="error"
                        startIcon={<PictureAsPdfIcon />}
                        sx={{ mr: 2 }}
                        onClick={handleDownloadLotBidsPDF}
                    >
                        Download PDF
                    </Button>
                    <Button
                        variant="contained"
                        color="success"
                        startIcon={<GridOnIcon />}
                        sx={{ mr: 2 }}
                        onClick={handleDownloadLotBidsExcel}
                    >
                        Download Excel
                    </Button>
                    <Button variant="outlined" onClick={handleClose}>
                        Close
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

/**
 * Component: BidDetailsTable
 * (Existing) Displays bid details for each handover.
 * This remains for viewing individual bid details.
 */
const BidDetailsTable = ({ handovers, onViewBidDetails, onViewLotBidDetails }) => {
    return (
        <Box sx={{ mt: 4 }}>
            <Typography variant="h5" sx={{ mb: 2, textDecoration: 'underline' }}>
                Bid Details (Individual & Collective per Lot)
            </Typography>
            {handovers.map((handover) => (
                <Box key={`bid-details-${handover.instanceId}`} sx={{ mb: 3 }}>
                    <Typography variant="h6" sx={{ mb: 1 }}>
                        <b>Lot {handover.auctionLot?.lotNumber || 'N/A'} Bid Activity{' '}</b>
                        <Button variant="text" color="primary" onClick={() => onViewLotBidDetails(handover)}>
                            (Click here to view details)
                        </Button>
                    </Typography>
                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                                <TableRow>
                                    {[
                                        'S/N',
                                        'Bid Amount',
                                        'Current Highest',
                                        'TIN',
                                        'Lot Price',
                                        'Year',
                                        'Buyer Name',
                                        'Buyer Address',
                                        'Buyer Contact',
                                        'Actions'
                                    ].map((header) => (
                                        <TableCell key={header} sx={{ fontWeight: 'bold' }}>
                                            {header}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {handover.auctionLot?.bids?.map((bid, idx) => {
                                    const bidRow = getBidReportRow(handover, bid, idx);
                                    return (
                                        <TableRow key={bid.instanceId}>
                                            <TableCell>{bidRow.serialNumber || 'N/A'}</TableCell>
                                            <TableCell>{bid.bidAmount ? bid.bidAmount.toLocaleString() : 'N/A'}</TableCell>
                                            <TableCell>{bidRow.currentHighest || 'N/A'}</TableCell>
                                            <TableCell>{bidRow.tin || 'N/A'}</TableCell>
                                            <TableCell>{bid.lotPrice ? bid.lotPrice.toLocaleString() : 'N/A'}</TableCell>
                                            <TableCell>{bidRow.year || 'N/A'}</TableCell>
                                            <TableCell>{bidRow.nameOfBuyer || 'N/A'}</TableCell>
                                            <TableCell>{bidRow.buyerAddress || 'N/A'}</TableCell>
                                            <TableCell>{bidRow.buyerContact || 'N/A'}</TableCell>
                                            <TableCell>
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    onClick={() => onViewBidDetails(handover, bid)}
                                                >
                                                    View Details
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            ))}
        </Box>
    );
};

const AuctionFinancialReport = () => {
    const [handovers, setHandovers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const [previewModalOpen, setPreviewModalOpen] = useState(false);
    const [currentHandover, setCurrentHandover] = useState(null);

    // For individual bid details (existing)
    const [bidModalOpen, setBidModalOpen] = useState(false);
    const [selectedHandoverForBid, setSelectedHandoverForBid] = useState(null);
    const [selectedBid, setSelectedBid] = useState(null);

    // New state for collective bid details per lot
    const [lotBidModalOpen, setLotBidModalOpen] = useState(false);
    const [selectedHandoverForLotBids, setSelectedHandoverForLotBids] = useState(null);

    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');

    const [viewMode, setViewMode] = useState('table');

    const [statusFilter, setStatusFilter] = useState('ALL');
    const [lotFilter, setLotFilter] = useState(null);

    const statusTabOptions = [
        { label: 'ALL', value: 'ALL', color: '#1E88E5' },
        { label: 'APPROVED', value: 'APPROVED', color: '#42A5F5' },
        { label: 'REJECTED', value: 'REJECTED', color: '#E53935' },
        { label: 'REVIEW', value: 'REVIEW', color: '#FB8C00' }
    ];

    useEffect(() => {
        const fetchHandovers = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const result = await AuctionPlanApis.retrieveHandovers({
                    'page-size': 1000,
                    'order-by': 'instanceId',
                    'page-number': 0
                });
                setHandovers(result.data);
            } catch (err) {
                setError(err.message || 'Failed to fetch data');
            } finally {
                setIsLoading(false);
            }
        };
        fetchHandovers();
    }, []);

    // -------------- Utility Functions --------------
    const showSnackbar = (message, severity = 'success') => {
        setSnackbarMessage(message);
        setSnackbarSeverity(severity);
        setSnackbarOpen(true);
    };

    const handleCloseModal = () => {
        setPreviewModalOpen(false);
        setCurrentHandover(null);
    };

    const handleViewDetails = (handover) => {
        setCurrentHandover(handover);
        setPreviewModalOpen(true);
    };

    // Function to open individual bid details modal
    const handleViewBidDetails = (handover, bid) => {
        setSelectedHandoverForBid(handover);
        setSelectedBid(bid);
        setBidModalOpen(true);
    };

    const handleCloseBidModal = () => {
        setBidModalOpen(false);
        setSelectedHandoverForBid(null);
        setSelectedBid(null);
    };

    // Function to open collective lot bid details modal
    const handleViewLotBidDetails = (handover) => {
        setSelectedHandoverForLotBids(handover);
        setLotBidModalOpen(true);
    };

    const handleCloseLotBidModal = () => {
        setLotBidModalOpen(false);
        setSelectedHandoverForLotBids(null);
    };

    // Dashboard Calculations
    const totalHandovers = handovers.length;
    const totalAttachments = useMemo(() => handovers.reduce((sum, h) => sum + (h.attachments?.length || 0), 0), [handovers]);
    const averageReservePrice = useMemo(() => {
        const prices = handovers.filter((h) => h.auctionLot?.reservePrice).map((h) => h.auctionLot.reservePrice);
        return prices.length ? prices.reduce((acc, p) => acc + p, 0) / prices.length : 0;
    }, [handovers]);

    const handoverStatusCounts = useMemo(() => {
        return handovers.reduce((acc, h) => {
            const st = h.status || 'Unknown';
            acc[st] = (acc[st] || 0) + 1;
            return acc;
        }, {});
    }, [handovers]);

    const [statusTabValue, setStatusTabValue] = useState('ALL');
    const handleStatusTabChange = (event, newValue) => {
        if (newValue) {
            setStatusTabValue(newValue);
            setStatusFilter(newValue);
            setLotFilter(null);
        }
    };

    // Filtered handovers based on status or lot filter
    const filteredHandovers = useMemo(() => {
        let result = [...handovers];
        if (lotFilter !== null) {
            result = result.filter((h) => h.instanceId === lotFilter);
        } else if (statusFilter !== 'ALL') {
            result = result.filter((h) => (h.status || 'Unknown') === statusFilter);
        }
        return result;
    }, [handovers, lotFilter, statusFilter]);

    // ------------------ Consolidated Report Exports ------------------
    const handleDownloadAllPDF = () => {
        try {
            const doc = new jsPDF('p', 'pt');
            const marginLeft = 30;
            const imgWidth = 100;
            const imgHeight = 40;
            doc.addImage(URALogo, 'JPEG', marginLeft, 20, imgWidth, imgHeight);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            doc.text('URA Auction Full Detailed Report', marginLeft + 120, 50);
            let currentY = 80;
            filteredHandovers.forEach((handover, lotIndex) => {
                // Lot header and details
                doc.setFontSize(14);
                doc.text(
                    `Lot ${handover.auctionLot?.lotNumber || 'N/A'} - ${handover.auctionLot?.items?.[0]?.description || 'N/A'}`,
                    marginLeft,
                    currentY
                );
                currentY += 20;
                doc.setFontSize(10);
                const lotDetails = [
                    ['Asset Type', handover.auctionLot?.items?.[0]?.assetType || 'N/A'],
                    ['Asset Code', handover.auctionLot?.items?.[0]?.assetCode || 'N/A'],
                    ['Location', handover.auctionLot?.items?.[0]?.location || 'N/A'],
                    ['Reserve Price (UGX)', handover.auctionLot?.reservePrice ? handover.auctionLot.reservePrice.toLocaleString() : 'N/A'],
                    ['Currency', handover.auctionLot?.currency || 'N/A'],
                    ['Buyer Name', handover.recipientName || 'N/A']
                ];
                doc.autoTable({
                    startY: currentY,
                    body: lotDetails,
                    theme: 'grid',
                    styles: { fontSize: 8 },
                    margin: { left: marginLeft, right: marginLeft }
                });
                currentY = doc.lastAutoTable.finalY + 10;
                // Bids table for the lot
                const bids = handover.auctionLot?.bids || [];
                if (bids.length > 0) {
                    const bidHeaders = [
                        'S/N',
                        'Bid Amount',
                        'Current Highest',
                        'TIN',
                        'Lot Price',
                        'Year',
                        'Buyer Name',
                        'Buyer Address',
                        'Buyer Contact',
                        'PRN',
                        'PRN Status'
                    ];
                    const bidRows = bids.map((bid, idx) => {
                        const bidRow = getBidReportRow(handover, bid, idx);
                        return [
                            bidRow.serialNumber,
                            bid.bidAmount ? bid.bidAmount.toLocaleString() : 'N/A',
                            bidRow.currentHighest,
                            bidRow.tin,
                            bid.lotPrice ? bid.lotPrice.toLocaleString() : 'N/A',
                            bidRow.year,
                            bidRow.nameOfBuyer,
                            bidRow.buyerAddress,
                            bidRow.buyerContact,
                            bidRow.prn,
                            bidRow.prnStatus
                        ];
                    });
                    doc.autoTable({
                        startY: currentY,
                        head: [bidHeaders],
                        body: bidRows,
                        theme: 'striped',
                        styles: { fontSize: 8 },
                        margin: { left: marginLeft, right: marginLeft }
                    });
                    currentY = doc.lastAutoTable.finalY + 20;
                } else {
                    doc.text('No bids available for this lot', marginLeft, currentY);
                    currentY += 20;
                }
                // Add a page break if needed
                if (currentY > doc.internal.pageSize.getHeight() - 50) {
                    doc.addPage();
                    currentY = marginLeft;
                }
            });
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                const pageHeight = doc.internal.pageSize.getHeight();
                doc.setFontSize(8);
                doc.text(`Generated on: ${new Date().toLocaleDateString()} | Page ${i} of ${pageCount}`, marginLeft, pageHeight - 10);
            }
            doc.save('URA_Auction_Full_Detailed_Report.pdf');
            showSnackbar('Full detailed PDF downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading PDF:', error);
            showSnackbar('Failed to download PDF.', 'error');
        }
    };

    const handleDownloadAllExcel = () => {
        try {
            let allRows = [];
            filteredHandovers.forEach((handover) => {
                const lotDetails = {
                    'Lot Number': handover.auctionLot?.lotNumber || 'N/A',
                    'Asset Type': handover.auctionLot?.items?.[0]?.assetType || 'N/A',
                    'Asset Code': handover.auctionLot?.items?.[0]?.assetCode || 'N/A',
                    'Description': handover.auctionLot?.items?.[0]?.description || 'N/A',
                    'Reserve Price (UGX)': handover.auctionLot?.reservePrice ? handover.auctionLot.reservePrice.toLocaleString() : 'N/A',
                    'Currency': handover.auctionLot?.currency || 'N/A',
                    'Buyer Name': handover.recipientName || 'N/A',
                    'Buyer Email': handover.recipientEmail || 'N/A',
                    'Buyer Contact': handover.recipientNumber || 'N/A'
                };
                const bids = handover.auctionLot?.bids || [];
                if (bids.length > 0) {
                    bids.forEach((bid, idx) => {
                        const bidRow = getBidReportRow(handover, bid, idx);
                        allRows.push({
                            ...lotDetails,
                            'S/N': bidRow.serialNumber,
                            'Bid Amount': bid.bidAmount ? bid.bidAmount.toLocaleString() : 'N/A',
                            'Current Highest': bidRow.currentHighest,
                            'TIN': bidRow.tin,
                            'Lot Price (Bid)': bid.lotPrice ? bid.lotPrice.toLocaleString() : 'N/A',
                            'Year': bidRow.year,
                            'Bid Buyer Name': bidRow.nameOfBuyer,
                            'Bid Buyer Address': bidRow.buyerAddress,
                            'Bid Buyer Contact': bidRow.buyerContact,
                            'PRN': bidRow.prn,
                            'PRN Status': bidRow.prnStatus
                        });
                    });
                } else {
                    allRows.push({
                        ...lotDetails,
                        'S/N': 'N/A',
                        'Bid Amount': 'N/A',
                        'Current Highest': 'N/A',
                        'TIN': 'N/A',
                        'Lot Price (Bid)': 'N/A',
                        'Year': 'N/A',
                        'Bid Buyer Name': 'N/A',
                        'Bid Buyer Address': 'N/A',
                        'Bid Buyer Contact': 'N/A',
                        'PRN': 'N/A',
                        'PRN Status': 'N/A'
                    });
                }
            });
            const worksheet = utils.json_to_sheet(allRows);
            const workbook = utils.book_new();
            utils.book_append_sheet(workbook, worksheet, 'FullDetailedReport');
            writeFile(workbook, 'URA_Auction_Full_Detailed_Report.xlsx');
            showSnackbar('Full detailed Excel downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading Excel:', error);
            showSnackbar('Failed to download Excel.', 'error');
        }
    };

    // ------------------ Rendering Views ------------------
    const renderCardView = () => (
        <Grid container spacing={2}>
            {filteredHandovers.map((handover, idx) => {
                const row = getAuctionReportRow(handover, idx);
                return (
                    <Grid item xs={12} sm={6} md={4} key={handover.instanceId}>
                        <Card sx={{ borderRadius: 2, boxShadow: 3, overflow: 'hidden', position: 'relative' }}>
                            <CardContent>
                                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, textDecoration: 'underline' }}>
                                    Handover #{row.serialNumber}
                                </Typography>
                                <Typography variant="body2">
                                    <strong>Asset Code:</strong> {row.assetCode}
                                </Typography>
                                <Typography variant="body2">
                                    <strong>Lot:</strong> {row.lotNumber}
                                </Typography>
                                <Typography variant="body2">
                                    <strong>Buyer:</strong> {row.nameOfBuyer}
                                </Typography>
                                <Box sx={{ textAlign: 'right', mt: 1 }}>
                                    <Button variant="outlined" onClick={() => handleViewDetails(handover)} size="small">
                                        View Details
                                    </Button>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                );
            })}
        </Grid>
    );

    const renderTableView = () => (
        <>
            {/* Render the Bid Details Table with a "click here to view details" link for each lot */}
            <BidDetailsTable
                handovers={filteredHandovers}
                onViewBidDetails={handleViewBidDetails}
                onViewLotBidDetails={handleViewLotBidDetails}
            />
        </>
    );

    if (isLoading) return <LoadingScreen />;
    if (error) return <ErrorScreen error={error} />;

    return (
        <Box sx={{ p: 3 }}>
            {/* Header */}
            <Paper
                elevation={2}
                sx={{
                    p: { xs: 3, md: 2 },
                    mb: 3,
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)'
                }}
            >
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                        Detailed Disposal Report
                    </Typography>
                    <Typography variant="subtitle1" sx={{ mt: 1 }}>
                        A comprehensive detail of each handover.
                    </Typography>
                </Box>
            </Paper>

            {/* View Mode Toggle & Download Buttons */}
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h4" fontWeight="bold" sx={{ color: 'primary.main' }}>
                    Detailed Disposal Report
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <Tooltip title="Download Detailed Auction Report in Excel Format" arrow>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleDownloadAllExcel}
                            startIcon={<GridOnIcon />}
                            sx={{ borderRadius: '50px', textTransform: 'none' }}
                        >
                            Detailed Disposal Report
                        </Button>
                    </Tooltip>
                    <Tooltip title="Download Auction Report in Summarized Form (PDF)" arrow>
                        <Button
                            variant="contained"
                            color="error"
                            onClick={handleDownloadAllPDF}
                            startIcon={<PictureAsPdfIcon />}
                            sx={{ borderRadius: '50px', textTransform: 'none' }}
                        >
                            Summary Disposal Report
                        </Button>
                    </Tooltip>
                </Box>
            </Box>
            <Box
                sx={{
                    height: '2px',
                    mt: 1,
                    background: 'linear-gradient(to right, #1976d2, #42a5f5)',
                    width: '100%'
                }}
            />

            {/* Render main table or card view */}
            {viewMode === 'table' ? renderTableView() : renderCardView()}

            {/* Handover Details Modal */}
            <Modal open={previewModalOpen} onClose={handleCloseModal}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: 320, md: 600 },
                        bgcolor: 'background.paper',
                        borderRadius: '12px',
                        boxShadow: 24,
                        p: 4,
                        maxHeight: '80vh',
                        overflowY: 'auto'
                    }}
                >
                    <Typography variant="h5" sx={{ mb: 2, textAlign: 'center', textDecoration: 'underline' }}>
                        Handover Details
                    </Typography>
                    {currentHandover && (
                        <>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <AssignmentOutlinedIcon sx={{ color: '#1976d2', mr: 1 }} />
                                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                    ID: {currentHandover.instanceId}
                                </Typography>
                            </Box>
                            {currentHandover.auctionLot?.images?.length > 0 && (
                                <Box sx={{ display: 'flex', overflowX: 'auto', gap: 1, mb: 2 }}>
                                    {currentHandover.auctionLot.images.map((img) => (
                                        <Box
                                            key={img.instanceId}
                                            sx={{
                                                minWidth: 100,
                                                height: 80,
                                                border: '1px solid #ccc',
                                                borderRadius: 1,
                                                backgroundSize: 'cover',
                                                backgroundPosition: 'center',
                                                backgroundImage: `url(data:${img.contentType};base64,${img.fileContent})`
                                            }}
                                        />
                                    ))}
                                </Box>
                            )}
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <AttachMoneyOutlinedIcon sx={{ color: '#42a5f5', mr: 1 }} />
                                <Typography variant="body1">
                                    <strong>Gain (Paid - Reserve):</strong>{' '}
                                    {new Intl.NumberFormat('en-UG').format(
                                        (currentHandover.auctionLot?.bids?.find(b => b.currentHighest === 'Y')?.amountPaid || 0) -
                                        (currentHandover.auctionLot?.reservePrice || 0)
                                    )}
                                </Typography>
                            </Box>
                        </>
                    )}
                    <Box sx={{ textAlign: 'right', mt: 4 }}>
                        {currentHandover && (
                            <>
                                <Button
                                    variant="contained"
                                    color="error"
                                    startIcon={<PictureAsPdfIcon />}
                                    onClick={() => {
                                        // You could add functionality for a lot-level PDF here if needed.
                                    }}
                                    sx={{ mr: 2 }}
                                >
                                    Download PDF
                                </Button>
                                <Button
                                    variant="contained"
                                    color="success"
                                    startIcon={<GridOnIcon />}
                                    onClick={() => {
                                        // You could add functionality for a lot-level Excel here if needed.
                                    }}
                                    sx={{ mr: 2 }}
                                >
                                    Download Excel
                                </Button>
                            </>
                        )}
                        <Button variant="outlined" onClick={handleCloseModal}>
                            Close
                        </Button>
                    </Box>
                </Box>
            </Modal>

            {/* Bid Details Modal (for individual bids) */}
            <BidDetailsModal
                open={bidModalOpen}
                handleClose={handleCloseBidModal}
                handover={selectedHandoverForBid}
                bid={selectedBid}
                showSnackbar={showSnackbar}
            />

            {/* Lot Bid Details Modal (for collective bid details for each lot) */}
            <LotBidDetailsModal
                open={lotBidModalOpen}
                handleClose={handleCloseLotBidModal}
                handover={selectedHandoverForLotBids}
                showSnackbar={showSnackbar}
            />

            {/* Snackbar */}
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={4000}
                onClose={() => setSnackbarOpen(false)}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert onClose={() => setSnackbarOpen(false)} severity={snackbarSeverity} sx={{ width: '100%' }}>
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default AuctionFinancialReport;
