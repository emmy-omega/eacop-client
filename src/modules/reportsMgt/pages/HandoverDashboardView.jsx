// HandoverDashboardView.jsx

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
    Box,
    Button,
    Card,
    CardHeader,
    CardContent,
    Chip,
    IconButton,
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
    ToggleButton,
    ToggleButtonGroup,
    Tabs,
    Tab
} from '@mui/material';

// Icons
import VisibilityIcon from '@mui/icons-material/Visibility';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import GridOnIcon from '@mui/icons-material/GridOn';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import AssessmentIcon from '@mui/icons-material/Assessment';

// For PDF & Excel downloads
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { utils, writeFile } from 'xlsx';

// Charts
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip as ReTooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';

// URA logo
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

// Simulated API
import AuctionPlanApis from 'modules/auction/apis/AuctionPlanApis';

// Reusable loading/error placeholders
import LoadingScreen from 'components/LoadingScreen';
import ErrorScreen from 'components/ErrorScreen';

/** 
 * A function to gather the fields for each row in the "AUCTION REPORT" 
 * table and for PDF/Excel exports.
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
 * Calculates gain = (amountPaid - reservePrice)
 */
const getGainValue = (handover) => {
    const winningBid = handover.auctionLot?.bids?.find((b) => b.currentHighest === 'Y');
    const amountPaid = winningBid?.amountPaid || 0;
    const reservePrice = handover.auctionLot?.reservePrice || 0;
    return amountPaid - reservePrice;
};

const HandoverDashboardView = () => {
    // ------------------- State -------------------
    const [handovers, setHandovers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Modal for single-handover details
    const [previewModalOpen, setPreviewModalOpen] = useState(false);
    const [currentHandover, setCurrentHandover] = useState(null);

    // Snackbar
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');

    // Toggle between Table view and Card view
    const [viewMode, setViewMode] = useState('table'); // 'table' or 'card'

    // Filter by top-level Handover status or by single lot
    const [statusFilter, setStatusFilter] = useState('ALL'); // e.g., 'ALL', 'APPROVED', 'REJECTED', ...
    const [lotFilter, setLotFilter] = useState(null);        // instanceId or null

    // For Tabs (status filter)
    const statusTabOptions = [
        { label: 'ALL', value: 'ALL', color: '#1E88E5' },
        { label: 'APPROVED', value: 'APPROVED', color: '#42A5F5' },
        { label: 'REJECTED', value: 'REJECTED', color: '#E53935' },
        { label: 'REVIEW', value: 'REVIEW', color: '#FB8C00' }
    ];

    // ------------------- Data Fetch -------------------
    useEffect(() => {
        const fetchHandovers = async () => {
            try {
                setIsLoading(true);
                setError(null);
                // Request a large page size or modify your API to return all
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

    // ------------------- Utility Functions -------------------
    // Show a Snackbar
    const showSnackbar = (message, severity = 'success') => {
        setSnackbarMessage(message);
        setSnackbarSeverity(severity);
        setSnackbarOpen(true);
    };

    // Modal
    const handleCloseModal = () => {
        setPreviewModalOpen(false);
        setCurrentHandover(null);
    };

    const handleViewDetails = (handover) => {
        setCurrentHandover(handover);
        setPreviewModalOpen(true);
    };

    // -------------- Dashboard Calculations --------------
    // 1. Total Handovers
    const totalHandovers = handovers.length;

    // 2. Total Attachments
    const totalAttachments = useMemo(() => {
        return handovers.reduce((sum, h) => sum + (h.attachments?.length || 0), 0);
    }, [handovers]);

    // 3. Average Reserve Price
    const averageReservePrice = useMemo(() => {
        const prices = handovers
            .filter((h) => h.auctionLot?.reservePrice)
            .map((h) => h.auctionLot.reservePrice);
        if (!prices.length) return 0;
        const total = prices.reduce((acc, p) => acc + p, 0);
        return total / prices.length;
    }, [handovers]);

    // 4. Handover Status Distribution
    const handoverStatusCounts = useMemo(() => {
        return handovers.reduce((acc, h) => {
            const st = h.status || 'Unknown';
            acc[st] = (acc[st] || 0) + 1;
            return acc;
        }, {});
    }, [handovers]);

    const handoverStatusData = useMemo(() => {
        return Object.entries(handoverStatusCounts).map(([status, count]) => ({
            status,
            count
        }));
    }, [handoverStatusCounts]);

    // 5. Handover Author Distribution (smaller chart)
    const authorCounts = useMemo(() => {
        return handovers.reduce((acc, h) => {
            const author = h.comments?.[0]?.author || 'Unknown';
            acc[author] = (acc[author] || 0) + 1;
            return acc;
        }, {});
    }, [handovers]);

    const authorData = useMemo(() => {
        return Object.entries(authorCounts).map(([author, count]) => ({
            author,
            count
        }));
    }, [authorCounts]);

    // 6. Net Gain (sum of (amountPaid - reservePrice))
    const totalGain = useMemo(() => {
        return handovers.reduce((acc, h) => acc + getGainValue(h), 0);
    }, [handovers]);

    // Gains Chart Data
    const gainChartData = useMemo(() => {
        return handovers.map((h) => ({
            instanceId: h.instanceId,
            gain: getGainValue(h)
        }));
    }, [handovers]);

    // -------------- Filtering Logic --------------
    // If user clicks a Gains bar, filter by that instanceId
    const handleGainsBarClickFn = useCallback((data) => {
        if (data?.activeLabel) {
            const instanceId = Number(data.activeLabel);
            setLotFilter(instanceId);
            setStatusFilter('ALL');
            setStatusTabValue('ALL');
        }
    }, []);

    // If user clicks a Handover Status bar
    const handleHandoverStatusBarClick = useCallback((data) => {
        if (data?.activeLabel) {
            setStatusFilter(data.activeLabel);
            setStatusTabValue(data.activeLabel);
            setLotFilter(null);
        }
    }, []);

    // Filter the handovers based on statusFilter and lotFilter
    const filteredHandovers = useMemo(() => {
        let result = [...handovers];

        if (lotFilter !== null) {
            // If we have a lotFilter, we only show that single record
            result = result.filter((h) => h.instanceId === lotFilter);
        } else if (statusFilter !== 'ALL') {
            // Otherwise, filter by top-level handover status
            result = result.filter((h) => (h.status || 'Unknown') === statusFilter);
        }

        return result;
    }, [handovers, lotFilter, statusFilter]);

    // -------------- Status Tabs --------------
    const [statusTabValue, setStatusTabValue] = useState('ALL');
    const handleStatusTabChange = (event, newValue) => {
        if (newValue) {
            setStatusTabValue(newValue);
            setStatusFilter(newValue);
            setLotFilter(null);
        }
    };

    // Colors for charts
    const pieColors = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#8dd1e1', '#a4de6c'];

    // ------------------ Exports: PDF/Excel (All / Single) ------------------

    // ============= All (PDF) =============
    const handleDownloadAllPDF = () => {
        try {
            const doc = new jsPDF('p', 'pt'); // portrait
            const marginLeft = 30;
            const imgWidth = 100;
            const imgHeight = 40;

            // Add URA Logo
            doc.addImage(URALogo, 'JPEG', marginLeft, 20, imgWidth, imgHeight);

            // Title
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            doc.text('URA Auction Summary Report ', marginLeft + 120, 50);

            // Prepare data
            const rows = filteredHandovers.map((h, idx) => {
                const r = getAuctionReportRow(h, idx);
                return [

                    r.lotNumber,
                    r.assetType,
                    r.assetCode,
                    r.assetDescription,

                    r.reservePrice.toLocaleString(),
                    r.prn,
                    r.prnStatus,
                    r.amountPaid.toLocaleString(),
                    r.paymentDate,



                    r.nameOfBuyer,
                    r.buyerContact,
                    r.buyerAddress,


                ];
            });

            const headers = [
                [

                    'Lot',
                    'Asset Type',
                    ' Code',
                    'Description',
                    'Reserve (UGX)',
                    'PRN',
                    'PRN Status',
                    'Amount Paid',
                    'Payment Date',

                    'Buyer Name',
                    'Buyer Contact',

                ]
            ];

            doc.autoTable({
                head: headers,
                body: rows,
                startY: 80,
                tableWidth: 'wrap',
                styles: {
                    fontSize: 8, // Reduced font size
                    halign: 'left',
                    valign: 'middle',
                    overflow: 'linebreak',
                    cellPadding: 4,
                    lineColor: [220, 220, 220],
                    lineWidth: 0.5
                },
                headStyles: {
                    fillColor: [173, 216, 230],
                    textColor: [0, 0, 0],
                    fontSize: 9,
                    fontStyle: 'bold'
                },
                alternateRowStyles: { fillColor: [240, 248, 255] },
                columnStyles: {
                    0: { cellWidth: 30 },
                    1: { cellWidth: 60 },
                    2: { cellWidth: 60 },
                    3: { cellWidth: 80 },
                    4: { cellWidth: 30 },
                    5: { cellWidth: 40 },
                    6: { cellWidth: 50 },
                    7: { cellWidth: 60 },
                    8: { cellWidth: 40 },
                    9: { cellWidth: 60 },
                    10: { cellWidth: 60 },
                    11: { cellWidth: 40 },
                    12: { cellWidth: 50 },
                    13: { cellWidth: 50 },
                    14: { cellWidth: 60 },
                    15: { cellWidth: 70 }
                },
                theme: 'grid',
                margin: { left: marginLeft, right: marginLeft },
                didDrawPage: (data) => {
                    const pageSize = doc.internal.pageSize;
                    const pageHeight = pageSize.height || pageSize.getHeight();
                    doc.setFontSize(10);
                    doc.text(
                        `Generated on: ${new Date().toLocaleDateString()} | Page ${doc.internal.getNumberOfPages()}`,
                        data.settings.margin.left,
                        pageHeight - 10
                    );
                }
            });

            const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 80;
            doc.setFontSize(12);
            doc.text('Releasing Officer Signature: ___________________________', marginLeft, finalY + 30);
            doc.text('Approved by: ___________________________', marginLeft, finalY + 50);
            doc.text('Date: ___________________________', marginLeft, finalY + 70);

            doc.save('URA_Auction_Summary_Report.pdf');
            showSnackbar('Filtered PDF downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading PDF:', error);
            showSnackbar('Failed to download PDF.', 'error');
        }
    };


    const handleDownloadAllExcel = () => {
        try {
            // Main handover report rows with a unique handover instance ID added
            const rows = filteredHandovers.map((h, idx) => {
                const r = getAuctionReportRow(h, idx);
                return {
                    'Handover Instance ID': h.instanceId, // New column for unique identification
                    'S/N': r.serialNumber,
                    'Lot#': r.lotNumber,
                    'Asset Type': r.assetType,
                    'Asset Code': r.assetCode,
                    'Description': r.assetDescription,
                    'Qty': r.quantity.toLocaleString(),
                    'Reserve Price(UGX)': r.reservePrice.toLocaleString(),
                    PRN: r.prn,
                    'PRN Status': r.prnStatus,
                    'Amount Paid': r.amountPaid.toLocaleString(),
                    'Payment Date': r.paymentDate,
                    'Handover Approval': r.handoverApprovalDate,
                    'Location': r.location,
                    'Buyer Name': r.nameOfBuyer,
                    'Buyer Contact': r.buyerContact,
                    'Buyer Address': r.buyerAddress
                };
            });

            // Create worksheet for main handover details
            const worksheet = utils.json_to_sheet(rows);

            // Aggregate comments for each handover into a single array
            const commentsRows = [];
            filteredHandovers.forEach(h => {
                if (h.comments && h.comments.length > 0) {
                    h.comments.forEach(comment => {
                        commentsRows.push({
                            'Handover Instance ID': h.instanceId, // Matches with the main report
                            'Comment Instance ID': comment.instanceId,
                            'Author': comment.author,
                            'Status': comment.status,
                            'Remarks': comment.remarks
                        });
                    });
                }
            });

            // Create worksheet for comments
            const worksheetComments = utils.json_to_sheet(commentsRows);

            // Create a new workbook and append both worksheets
            const workbook = utils.book_new();
            utils.book_append_sheet(workbook, worksheet, 'HandoverReport');
            utils.book_append_sheet(workbook, worksheetComments, 'Comments');

            writeFile(workbook, 'URA_Auction_Report.xlsx');
            showSnackbar('Filtered Excel downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading Excel:', error);
            showSnackbar('Failed to download Excel.', 'error');
        }
    };



    // ============= Single (PDF) =============
    const handleDownloadSinglePDF = (handover) => {
        try {
            const doc = new jsPDF('p', 'pt');
            const marginLeft = 30;
            const imgWidth = 100;
            const imgHeight = 40;

            // Add URA Logo
            doc.addImage(URALogo, 'JPEG', marginLeft, 20, imgWidth, imgHeight);

            // Title
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(18);
            doc.text('Handover Detailed Report', marginLeft + 120, 50);

            const rowData = getAuctionReportRow(handover, 0);
            const singleRow = [
                ['S/N', rowData.serialNumber, 'Asset Type', rowData.assetType],
                ['Asset Code', rowData.assetCode, 'Description', rowData.assetDescription],
                ['Qty', rowData.quantity.toLocaleString(), 'Currency', rowData.currency],
                ['Reserve Price', rowData.reservePrice.toLocaleString(), 'Location', rowData.location],
                ['Lot#', rowData.lotNumber, 'Buyer Name', rowData.nameOfBuyer],
                ["Buyer's Contact", rowData.buyerContact, 'PRN', rowData.prn],
                ['PRN Status', rowData.prnStatus, 'Amount Paid', rowData.amountPaid.toLocaleString()],
                ['Payment Date', rowData.paymentDate, 'Handover Approval', rowData.handoverApprovalDate]
            ];

            // Main handover details table
            doc.autoTable({
                startY: 80,
                body: singleRow,
                styles: { fontSize: 10 },
                theme: 'striped'
            });

            let finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 80;

            // If comments exist, add a comments table below the main table
            if (handover.comments && handover.comments.length > 0) {
                finalY += 20;
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(14);
                doc.text('Comments', marginLeft, finalY);

                // Prepare rows for the comments table
                const commentRows = handover.comments.map(comment => [
                    comment.instanceId,
                    comment.author,
                    comment.status,
                    comment.remarks
                ]);

                doc.autoTable({
                    startY: finalY + 10,
                    head: [['Instance ID', 'Author', 'Status', 'Remarks']],
                    body: commentRows,
                    styles: { fontSize: 10 },
                    theme: 'striped'
                });
                finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : finalY;
            }

            // Add signature section below the tables
            doc.setFontSize(12);
            doc.text('Releasing Officer Signature: ___________________________', marginLeft, finalY + 30);
            doc.text('Approved by: ___________________________', marginLeft, finalY + 50);
            doc.text('Date: ___________________________', marginLeft, finalY + 70);

            doc.save(`handover_${handover.instanceId}.pdf`);
            showSnackbar('Single PDF downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading single PDF:', error);
            showSnackbar('Failed to download single PDF.', 'error');
        }
    };


    const handleDownloadSingleExcel = (handover) => {
        try {
            const r = getAuctionReportRow(handover, 0);
            const mainData = [{
                'S/N': r.serialNumber,
                'Asset Type': r.assetType,
                'Asset Code': r.assetCode,
                'Description': r.assetDescription,
                'Qty': r.quantity.toLocaleString(),
                'Currency': r.currency,
                'Reserve Price(UGX)': r.reservePrice.toLocaleString(),
                'Location': r.location,
                'Lot#': r.lotNumber,
                'Buyer Name': r.nameOfBuyer,
                "Buyer's Contact": r.buyerContact,
                PRN: r.prn,
                'PRN Status': r.prnStatus,
                'Amount Paid': r.amountPaid.toLocaleString(),
                'Payment Date': r.paymentDate,
                'Handover Approval': r.handoverApprovalDate
            }];

            const workbook = utils.book_new();
            const mainSheet = utils.json_to_sheet(mainData);
            utils.book_append_sheet(workbook, mainSheet, 'SingleHandover');

            // If comments exist, add a new worksheet with the comments details
            if (handover.comments && handover.comments.length > 0) {
                const commentData = handover.comments.map(comment => ({
                    'Instance ID': comment.instanceId,
                    'Author': comment.author,
                    'Status': comment.status,
                    'Remarks': comment.remarks
                }));
                const commentsSheet = utils.json_to_sheet(commentData);
                utils.book_append_sheet(workbook, commentsSheet, 'Comments');
            }

            writeFile(workbook, `handover_${handover.instanceId}.xlsx`);
            showSnackbar('Single Excel downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading single Excel:', error);
            showSnackbar('Failed to download single Excel.', 'error');
        }
    };



    // ------------------ Rendering the Card/Table Views ------------------
    const renderCardView = () => (
        <Grid container spacing={2}>
            {filteredHandovers.map((handover, idx) => {
                const row = getAuctionReportRow(handover, idx);
                return (
                    <Grid item xs={12} sm={6} md={4} key={handover.instanceId}>
                        <Card
                            sx={{
                                borderRadius: 2,
                                boxShadow: 3,
                                overflow: 'hidden',
                                position: 'relative'
                            }}
                        >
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
                                <Typography variant="body2" sx={{ mb: 1 }}>
                                    <strong>Status:</strong> {handover.comments?.[0]?.status || '-'}
                                </Typography>

                                {/* If images exist, show a simple horizontal scroll container */}
                                {handover.auctionLot?.images?.length > 0 && (
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            overflowX: 'auto',
                                            gap: 1,
                                            mb: 2
                                        }}
                                    >
                                        {handover.auctionLot.images.map((img) => (
                                            <Box
                                                key={img.instanceId}
                                                sx={{
                                                    minWidth: 100,
                                                    height: 60,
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

                                <Box sx={{ textAlign: 'right' }}>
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
        <Card sx={{ p: 2, mb: 2 }}>
            <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, textDecoration: 'underline' }}>
                AUCTION REPORT
            </Typography>
            <TableContainer>

                <Table>
                    <TableHead
                        sx={{
                            background: 'linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)'
                        }}
                    >
                        <TableRow>
                            {[
                                'S/N',
                                'Asset Type',
                                'Asset Code',
                                'Description',
                                'Qty',
                                'Currency',
                                'Reserve Price',
                                'Location',
                                'Lot#',
                                'Buyer Name',
                                'Buyer Contact',
                                'PRN',
                                'PRN Status',
                                'Amount Paid',
                                'Payment Date',
                                'Handover Approval',
                                'Details'
                            ].map((header) => (
                                <TableCell
                                    key={header}
                                    sx={{
                                        fontWeight: 'bold',
                                        borderBottom: '2px solid #1976d2',
                                        textDecoration: 'underline',
                                        textUnderlineOffset: '3px',
                                        textDecorationThickness: '2px',
                                        textDecorationColor: '#1976d2'
                                    }}
                                >
                                    {header}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredHandovers.map((handover, index) => {
                            const row = getAuctionReportRow(handover, index);
                            return (
                                <>
                                    {/* <pre style={{ backgroundColor: '#f6f8fa', padding: '10px', borderRadius: '5px', width: '100%', overflowX: 'auto' }}>
                                        {JSON.stringify(filteredHandovers, null, 2)}
                                    </pre> */}
                                    <TableRow key={handover.instanceId} sx={{ '&:hover': { backgroundColor: '#fafafa' } }}>
                                        <TableCell>{row.serialNumber}</TableCell>
                                        <TableCell>{row.assetType}</TableCell>
                                        <TableCell>{row.assetCode}</TableCell>
                                        <TableCell>{row.assetDescription}</TableCell>
                                        <TableCell>{row.quantity.toLocaleString()}</TableCell>
                                        <TableCell>{row.currency}</TableCell>
                                        <TableCell>{row.reservePrice.toLocaleString()}</TableCell>
                                        <TableCell>{row.location}</TableCell>
                                        <TableCell>{row.lotNumber}</TableCell>
                                        <TableCell>{row.nameOfBuyer}</TableCell>
                                        <TableCell>{row.buyerContact}</TableCell>
                                        <TableCell>{row.prn}</TableCell>
                                        <TableCell>{row.prnStatus}</TableCell>
                                        <TableCell>{row.amountPaid.toLocaleString()}</TableCell>
                                        <TableCell>{row.paymentDate}</TableCell>
                                        <TableCell>{row.handoverApprovalDate}</TableCell>
                                        <TableCell>
                                            <Tooltip title="View Full Details">
                                                <IconButton color="primary" onClick={() => handleViewDetails(handover)}>
                                                    <VisibilityIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                </>);
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        </Card>
    );

    // -------------- Render --------------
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
                    background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    '&:hover': {
                        transform: 'scale(1.02)',
                        boxShadow: '0 8px 30px rgba(0,0,0,0.2)'
                    }
                }}
            >
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                        Handover Dashboard
                    </Typography>
                    <Typography variant="subtitle1" sx={{ mt: 1 }}>
                        A comprehensive overview of asset handover reports.
                    </Typography>
                </Box>
            </Paper>

            {/* Status Tabs Filter */}
            <Paper
                elevation={1}
                sx={{
                    mb: 2,
                    p: 1,
                    borderRadius: 2,
                    display: 'inline-block'
                }}
            >
                <Tabs
                    value={statusFilter}
                    onChange={handleStatusTabChange}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{ minHeight: 40 }}
                >
                    {statusTabOptions.map((tab) => (
                        <Tab
                            key={tab.value}
                            label={
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Typography sx={{ mr: 1, fontWeight: 'bold' }}>{tab.label}</Typography>
                                    <Box sx={{ width: 12, height: 12, backgroundColor: tab.color, borderRadius: '50%' }} />
                                </Box>
                            }
                            value={tab.value}
                            sx={{
                                textTransform: 'none',
                                minHeight: 40,
                                '&.Mui-selected': {
                                    color: tab.color,
                                    fontWeight: 'bold'
                                }
                            }}
                        />
                    ))}
                </Tabs>
            </Paper>

            {/* Single Informative Card with: 
                Total Handovers, Total Attachments, Avg. Reserve Price 
            */}
            <Card sx={{ borderRadius: 2, boxShadow: 3, mb: 3 }}>

                <CardContent>
                    <Grid container spacing={2}>
                        <Grid item xs={12} md={4}>
                            <Box>
                                <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                                    <AssignmentOutlinedIcon sx={{ color: '#1976d2', mr: 1 }} />
                                    <strong>Total Handovers</strong>
                                </Typography>
                                <Typography variant="h5" color="primary">
                                    {totalHandovers}
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Box>
                                <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                                    <FileDownloadIcon sx={{ color: '#1976d2', mr: 1 }} />
                                    <strong>Total Attachments</strong>
                                </Typography>
                                <Typography variant="h5" color="primary">
                                    {totalAttachments}
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Box>
                                <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                                    <AttachMoneyOutlinedIcon sx={{ color: '#1976d2', mr: 1 }} />
                                    <strong>Avg. Reserve Price</strong>
                                </Typography>
                                <Typography variant="h5" color="primary">
                                    {new Intl.NumberFormat('en-UG').format(Math.round(averageReservePrice))}
                                </Typography>
                            </Box>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>





            {/* View Mode Toggle & Download Buttons */}
            <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <ToggleButtonGroup
                    value={viewMode}
                    exclusive
                    onChange={(event, newMode) => newMode && setViewMode(newMode)}
                    aria-label="view mode"
                    size="small"
                >
                    <ToggleButton value="table" aria-label="table view">
                        Table View
                    </ToggleButton>
                    <ToggleButton value="card" aria-label="card view">
                        Card View
                    </ToggleButton>
                </ToggleButtonGroup>


                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <Tooltip title="Download Detailed Auction Report in Excel Format" arrow>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleDownloadAllExcel}
                            startIcon={<GridOnIcon />}
                            sx={{
                                borderRadius: '50px',
                                textTransform: 'none',
                                '&:hover': {
                                    backgroundColor: '#1e88e5',
                                },
                            }}
                        >
                            Auction Report(Detail)
                        </Button>
                    </Tooltip>
                    <Tooltip title="Download Auction Report in Summarized Form (PDF)" arrow>
                        <Button
                            variant="contained"
                            color="error"
                            onClick={handleDownloadAllPDF}
                            startIcon={<PictureAsPdfIcon />}
                            sx={{
                                borderRadius: '50px',
                                textTransform: 'none',
                                '&:hover': {
                                    backgroundColor: '#d32f2f',
                                },
                            }}
                        >
                            Summary Report
                        </Button>
                    </Tooltip>
                </Box>
            </Box>

            {/* Conditional Rendering: Table or Card View */}
            {viewMode === 'table' ? renderTableView() : renderCardView()}

            {/* Single Handover Modal */}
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
                    <Typography
                        variant="h5"
                        sx={{
                            mb: 2,
                            fontWeight: 'bold',
                            textAlign: 'center',
                            textDecoration: 'underline',
                            textDecorationColor: 'blue',
                            textDecorationThickness: '4px'
                        }}
                    >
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
                            {/* If the lot has images, show them in a horizontal scroll */}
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
                                    {new Intl.NumberFormat('en-UG').format(getGainValue(currentHandover))}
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
                                    onClick={() => handleDownloadSinglePDF(currentHandover)}
                                    sx={{ mr: 2 }}
                                >
                                    Download PDF
                                </Button>
                                <Button
                                    variant="contained"
                                    color="success"
                                    startIcon={<GridOnIcon />}
                                    onClick={() => handleDownloadSingleExcel(currentHandover)}
                                    sx={{ mr: 2 }}
                                >
                                    Download Excel
                                </Button>
                            </>
                        )}
                        <Button variant="outlined" onClick={handleCloseModal} sx={{ fontWeight: 'bold' }}>
                            Close
                        </Button>
                    </Box>
                </Box>
            </Modal>

            {/* Snackbar */}
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={4000}
                onClose={() => setSnackbarOpen(false)}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Alert
                    onClose={() => setSnackbarOpen(false)}
                    severity={snackbarSeverity}
                    sx={{ width: '100%' }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default HandoverDashboardView;
