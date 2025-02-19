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
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ImageIcon from '@mui/icons-material/Image';
import FileDownloadIcon from '@mui/icons-material/FileDownload';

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

// URA logo sample (optional)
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
        buyerAddress: 'N/A', // not in JSON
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

    // 4. Auction Lot Status Distribution
    const auctionLotStatusCounts = useMemo(() => {
        return handovers.reduce((acc, h) => {
            const st = h.auctionLot?.status || 'Unknown';
            acc[st] = (acc[st] || 0) + 1;
            return acc;
        }, {});
    }, [handovers]);

    const auctionLotStatusData = useMemo(() => {
        return Object.entries(auctionLotStatusCounts).map(([status, count]) => ({
            status,
            count
        }));
    }, [auctionLotStatusCounts]);

    // 5. Handover Status Distribution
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

    // 6. Handover Author Distribution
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

    // 7. Net Gain (sum of (amountPaid - reservePrice))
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
    // If user clicks a status bar, set statusFilter
    const handleStatusBarClick = useCallback((data) => {
        if (data?.activeLabel) {
            // data.activeLabel is typically the 'status' from handoverStatusData
            setLotFilter(null); // reset any lot filter
            setStatusFilter(data.activeLabel);
        }
    }, []);

    // If user clicks a Gains bar, filter by that instanceId
    const handleGainsBarClick = useCallback((data) => {
        if (data?.activeLabel) {
            // data.activeLabel is typically the instanceId from gainChartData
            const instanceId = data.activeLabel;
            setLotFilter(Number(instanceId));
            setStatusFilter('ALL'); // reset status filter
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

    // All (PDF)
    const handleDownloadAllPDF = () => {
        try {
            const doc = new jsPDF('l', 'pt', 'a4'); // landscape
            doc.setFontSize(14);
            doc.text('Full Handover Report', 40, 80);

            // Prepare data
            const rows = filteredHandovers.map((h, idx) => {
                const r = getAuctionReportRow(h, idx);
                return [
                    r.serialNumber,
                    r.assetType,
                    r.assetCode,
                    r.assetDescription,
                    r.quantity.toLocaleString(), // comma separated
                    r.currency,
                    r.reservePrice.toLocaleString(),
                    r.location,
                    r.lotNumber,
                    r.nameOfBuyer,
                    r.buyerAddress,
                    r.buyerContact,
                    r.prn,
                    r.prnStatus,
                    r.amountPaid.toLocaleString(),
                    r.paymentDate,
                    r.handoverApprovalDate
                ];
            });

            const headers = [
                [
                    'Serial Number',
                    'Asset Type',
                    'Asset Code',
                    'Asset Description',
                    'Quantity',
                    'Currency',
                    'Reserve Price',
                    'Location',
                    'LOT Number',
                    'Name of Buyer',
                    'Buyer Address',
                    'Buyer Contact',
                    'PRN',
                    'PRN Status',
                    'Amount Paid',
                    'Payment date',
                    'Handover Approval Date'
                ]
            ];

            doc.autoTable({
                head: headers,
                body: rows,
                startY: 100,
                styles: { fontSize: 8 },
                headStyles: { fillColor: [52, 58, 64], textColor: [255, 255, 255] },
                theme: 'grid'
            });

            doc.save('handover_report.pdf');
            showSnackbar('Filtered PDF downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading PDF:', error);
            showSnackbar('Failed to download PDF.', 'error');
        }
    };

    // All (Excel)
    const handleDownloadAllExcel = () => {
        try {
            const rows = filteredHandovers.map((h, idx) => {
                const r = getAuctionReportRow(h, idx);
                return {
                    'Serial Number': r.serialNumber,
                    'Asset Type': r.assetType,
                    'Asset Code': r.assetCode,
                    'Asset Description': r.assetDescription,
                    Quantity: r.quantity.toLocaleString(),
                    Currency: r.currency,
                    'Reserve Price': r.reservePrice.toLocaleString(),
                    Location: r.location,
                    'LOT Number': r.lotNumber,
                    'Name of Buyer': r.nameOfBuyer,
                    "Buyer's Address": r.buyerAddress,
                    "Buyer's Contact": r.buyerContact,
                    PRN: r.prn,
                    'PRN Status': r.prnStatus,
                    'Amount Paid': r.amountPaid.toLocaleString(),
                    'Payment Date': r.paymentDate,
                    'Handover Approval Date': r.handoverApprovalDate
                };
            });

            const worksheet = utils.json_to_sheet(rows);
            const workbook = utils.book_new();
            utils.book_append_sheet(workbook, worksheet, 'HandoverReport');
            writeFile(workbook, 'handover_report.xlsx');
            showSnackbar('Filtered Excel downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading Excel:', error);
            showSnackbar('Failed to download Excel.', 'error');
        }
    };

    // Single (PDF)
    const handleDownloadSinglePDF = (handover) => {
        try {
            const doc = new jsPDF('p', 'pt', 'a4');
            doc.setFontSize(14);
            doc.text('Handover Detailed Report', 40, 80);

            const rowData = getAuctionReportRow(handover, 0);
            const singleRow = [
                ['Serial Number', rowData.serialNumber, 'Asset Type', rowData.assetType],
                ['Asset Code', rowData.assetCode, 'Asset Description', rowData.assetDescription],
                ['Quantity', rowData.quantity.toLocaleString(), 'Currency', rowData.currency],
                ['Reserve Price', rowData.reservePrice.toLocaleString(), 'Location', rowData.location],
                ['LOT Number', rowData.lotNumber, 'Name of Buyer', rowData.nameOfBuyer],
                ["Buyer's Address", rowData.buyerAddress, "Buyer's Contact", rowData.buyerContact],
                ['PRN', rowData.prn, 'PRN Status', rowData.prnStatus],
                ['Amount Paid', rowData.amountPaid.toLocaleString(), 'Payment date', rowData.paymentDate],
                ['Handover Approval Date', rowData.handoverApprovalDate, '', '']
            ];

            doc.autoTable({
                startY: 100,
                body: singleRow,
                styles: { fontSize: 10 },
                theme: 'striped'
            });

            // Add signature line
            doc.text('Releasing Officer Signature: ________________________', 40, doc.lastAutoTable.finalY + 50);

            doc.save(`handover_${handover.instanceId}.pdf`);
            showSnackbar('Single PDF downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading single PDF:', error);
            showSnackbar('Failed to download single PDF.', 'error');
        }
    };

    // Single (Excel)
    const handleDownloadSingleExcel = (handover) => {
        try {
            const r = getAuctionReportRow(handover, 0);
            const row = {
                'Serial Number': r.serialNumber,
                'Asset Type': r.assetType,
                'Asset Code': r.assetCode,
                'Asset Description': r.assetDescription,
                Quantity: r.quantity.toLocaleString(),
                Currency: r.currency,
                'Reserve Price': r.reservePrice.toLocaleString(),
                Location: r.location,
                'LOT Number': r.lotNumber,
                'Name of Buyer': r.nameOfBuyer,
                "Buyer's Address": r.buyerAddress,
                "Buyer's Contact": r.buyerContact,
                PRN: r.prn,
                'PRN Status': r.prnStatus,
                'Amount Paid': r.amountPaid.toLocaleString(),
                'Payment Date': r.paymentDate,
                'Handover Approval Date': r.handoverApprovalDate
            };

            const worksheet = utils.json_to_sheet([row]);
            const workbook = utils.book_new();
            utils.book_append_sheet(workbook, worksheet, 'SingleHandover');
            writeFile(workbook, `handover_${handover.instanceId}.xlsx`);
            showSnackbar('Single Excel downloaded!', 'success');
        } catch (error) {
            console.error('Error downloading single Excel:', error);
            showSnackbar('Failed to download single Excel.', 'error');
        }
    };

    // ------------------ Chart Click Handlers ------------------
    // For Handover Status distribution bar
    const handleHandoverStatusBarClick = (chartData, index) => {
        if (chartData && chartData.activeLabel) {
            setStatusFilter(chartData.activeLabel);
            setStatusTabValue(chartData.activeLabel);
            setLotFilter(null);
        }
    };

    // For Gains bar
    const handleGainsBarClickFn = (chartData, index) => {
        if (chartData && chartData.activeLabel) {
            const instanceId = Number(chartData.activeLabel);
            setLotFilter(instanceId);
            setStatusFilter('ALL');
            setStatusTabValue('ALL');
        }
    };

    // Card View: each handover is displayed as a Card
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

    // Table View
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
                                'Serial Number',
                                'Asset Type',
                                'Asset Code',
                                'Asset Description',
                                'Quantity',
                                'Currency',
                                'Reserve Price',
                                'Location',
                                'LOT Number',
                                'Name of Buyer',
                                'Buyer Address',
                                'Buyer Contact',
                                'PRN',
                                'PRN Status',
                                'Amount Paid',
                                'Payment date',
                                'Handover Approval Date',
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
                                    <TableCell>{row.buyerAddress}</TableCell>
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
                            );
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
                                    {/* A small color chip or box to represent color */}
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

            {/* Summary Cards */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                {/* Total Handovers */}
                <Grid item xs={12} md={3}>
                    <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
                        <CardHeader
                            title={
                                <Box>
                                    <Box display="flex" alignItems="center">
                                        <AssignmentOutlinedIcon sx={{ color: '#1976d2', mr: 1 }} />
                                        <Typography variant="h6" fontWeight="bold">
                                            Total Handovers
                                        </Typography>
                                    </Box>
                                    <Box
                                        sx={{
                                            height: '2px',
                                            mt: 0.5,
                                            background: 'linear-gradient(to right, #1976d2, #42a5f5)'
                                        }}
                                    />
                                </Box>
                            }
                        />
                        <CardContent>
                            <Typography variant="h4" color="primary">
                                {totalHandovers}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Total Attachments */}
                <Grid item xs={12} md={3}>
                    <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
                        <CardHeader
                            title={
                                <Box>
                                    <Box display="flex" alignItems="center">
                                        <FileDownloadIcon sx={{ color: '#1976d2', mr: 1 }} />
                                        <Typography variant="h6" fontWeight="bold">
                                            Total Attachments
                                        </Typography>
                                    </Box>
                                    <Box
                                        sx={{
                                            height: '2px',
                                            mt: 0.5,
                                            background: 'linear-gradient(to right, #1976d2, #42a5f5)'
                                        }}
                                    />
                                </Box>
                            }
                        />
                        <CardContent>
                            <Typography variant="h4" color="primary">
                                {totalAttachments}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Average Reserve Price */}
                <Grid item xs={12} md={3}>
                    <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
                        <CardHeader
                            title={
                                <Box>
                                    <Box display="flex" alignItems="center">
                                        <AttachMoneyOutlinedIcon sx={{ color: '#1976d2', mr: 1 }} />
                                        <Typography variant="h6" fontWeight="bold">
                                            Avg. Reserve Price
                                        </Typography>
                                    </Box>
                                    <Box
                                        sx={{
                                            height: '2px',
                                            mt: 0.5,
                                            background: 'linear-gradient(to right, #1976d2, #42a5f5)'
                                        }}
                                    />
                                </Box>
                            }
                        />
                        <CardContent>
                            <Typography variant="h4" color="primary">
                                {new Intl.NumberFormat('en-UG').format(Math.round(averageReservePrice))}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Auction Lot Distribution */}
                <Grid item xs={12} md={3}>
                    <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
                        <CardHeader
                            title={
                                <Box display="flex" alignItems="center" justifyContent="space-between">
                                    <Box display="flex" alignItems="center">
                                        <BarChartOutlinedIcon sx={{ color: '#1976d2', mr: 1 }} />
                                        <Typography variant="h6" fontWeight="bold">
                                            Lot Status
                                        </Typography>
                                    </Box>
                                    {/* Legend for auction lot statuses */}
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                        {auctionLotStatusData.map((item, index) => (
                                            <Box key={item.status} sx={{ display: 'flex', alignItems: 'center' }}>
                                                <Box
                                                    sx={{
                                                        width: 12,
                                                        height: 12,
                                                        backgroundColor: pieColors[index % pieColors.length],
                                                        mr: 0.5
                                                    }}
                                                />
                                                <Typography variant="caption">{item.status}</Typography>
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>
                            }
                        />
                        <CardContent>
                            <ResponsiveContainer width="100%" height={200}>
                                <PieChart>
                                    <Pie
                                        data={auctionLotStatusData}
                                        dataKey="count"
                                        nameKey="status"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={60}
                                        label
                                        cursor="pointer"
                                    >
                                        {auctionLotStatusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                                        ))}
                                    </Pie>
                                    <ReTooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Gains & Distribution Charts */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                {/* Gains Chart (Bar) */}
                <Grid item xs={12} md={6}>
                    <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
                        <CardHeader
                            title={
                                <Box display="flex" alignItems="center">
                                    <TrendingUpIcon sx={{ color: '#1976d2', mr: 1 }} />
                                    <Typography variant="h6" fontWeight="bold">
                                        Gain (Paid - Reserve) by Handover
                                    </Typography>
                                </Box>
                            }
                        />
                        <CardContent>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart
                                    data={gainChartData}
                                    cursor="pointer"
                                    onClick={handleGainsBarClickFn} // handle click
                                >
                                    <XAxis dataKey="instanceId" stroke="#8884d8" />
                                    <YAxis />
                                    <ReTooltip />
                                    <Bar dataKey="gain" fill="#1976d2" />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Handover Status Distribution */}
                <Grid item xs={12} md={6}>
                    <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
                        <CardHeader
                            title={
                                <Box display="flex" alignItems="center">
                                    <BarChartOutlinedIcon sx={{ color: '#1976d2', mr: 1 }} />
                                    <Typography variant="h6" fontWeight="bold">
                                        Handover Status
                                    </Typography>
                                </Box>
                            }
                        />
                        <CardContent>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart
                                    data={handoverStatusData}
                                    cursor="pointer"
                                    onClick={handleHandoverStatusBarClick} // handle click
                                >
                                    <XAxis dataKey="status" stroke="#8884d8" />
                                    <YAxis />
                                    <ReTooltip />
                                    <Bar dataKey="count" fill="#82ca9d" />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Author Distribution */}
            <Card sx={{ borderRadius: 2, boxShadow: 3, mb: 3 }}>
                <CardHeader
                    title={
                        <Box display="flex" alignItems="center" justifyContent="space-between">
                            <PeopleAltOutlinedIcon sx={{ color: '#1976d2', mr: 1 }} />
                            <Typography variant="h6" fontWeight="bold">
                                Author Distribution
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {authorData.map((item, index) => (
                                    <Box key={item.author} sx={{ display: 'flex', alignItems: 'center' }}>
                                        <Box sx={{ width: 12, height: 12, backgroundColor: pieColors[index % pieColors.length], mr: 0.5 }} />
                                        <Typography variant="caption">{item.author}</Typography>
                                    </Box>
                                ))}
                            </Box>
                        </Box>
                    }
                />
                <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie
                                data={authorData}
                                dataKey="count"
                                nameKey="author"
                                cx="50%"
                                cy="50%"
                                outerRadius={60}
                                label
                            >
                                {authorData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                                ))}
                            </Pie>
                            <ReTooltip />
                        </PieChart>
                    </ResponsiveContainer>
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

                {/* Download All (Filtered) Buttons */}
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button variant="outlined" onClick={handleDownloadAllPDF} startIcon={<PictureAsPdfIcon />}>
                        Download (PDF)
                    </Button>
                    <Button variant="outlined" onClick={handleDownloadAllExcel} startIcon={<GridOnIcon />}>
                        Download (Excel)
                    </Button>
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
