import React, { useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    Grid,
    Card,
    CardContent,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    TablePagination
} from '@mui/material';
import { Download, PictureAsPdf } from '@mui/icons-material';
import { PieChart, Pie, Legend, XAxis, YAxis, BarChart, Bar, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// For Excel export
import { utils, writeFile } from 'xlsx';
// For PDF export
import jsPDF from 'jspdf';
import 'jspdf-autotable';






const reportsDashboard = () => {
    const [searchQuery, setSearchQuery] = useState("");

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
    };

    const styles = {
        dashboardContainer: {
            display: "flex",
            flexDirection: "column",
            height: "100vh",
            backgroundColor: "#f4f5f7",
            fontFamily: "Arial, sans-serif",
        },
        navbar: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#2c3e50",
            padding: "10px 20px",
            color: "white",
        },
        logo: {
            fontSize: "24px",
            fontWeight: "bold",
        },
        navLinks: {
            listStyle: "none",
            display: "flex",
            gap: "20px",
        },
        navLink: {
            textDecoration: "none",
            color: "white",
            fontWeight: "bold",
            "&:hover": {
                textDecoration: "underline",
            },
        },
        dashboardMain: {
            flex: 1,
            padding: "20px",
        },
        searchBar: {
            display: "flex",
            gap: "10px",
            marginBottom: "20px",
        },
        searchInput: {
            width: "100%",
            padding: "10px",
            fontSize: "16px",
        },
        searchButton: {
            padding: "10px 20px",
            backgroundColor: "#3498db",
            color: "white",
            border: "none",
            cursor: "pointer",
            fontSize: "16px",
            "&:hover": {
                backgroundColor: "#2980b9",
            },
        },
        overviewCards: {
            display: "flex",
            gap: "20px",
            marginBottom: "20px",
        },
        card: {
            flex: 1,
            backgroundColor: "white",
            padding: "20px",
            borderRadius: "10px",
            boxShadow: "0 2px 5px rgba(0, 0, 0, 0.1)",
            textAlign: "center",
        },
        cardHeader: {
            marginBottom: "10px",
            color: "#2c3e50",
        },
        cardContent: {
            fontSize: "24px",
            fontWeight: "bold",
            color: "#27ae60",
        },
        shortcuts: {
            backgroundColor: "white",
            padding: "20px",
            borderRadius: "10px",
            boxShadow: "0 2px 5px rgba(0, 0, 0, 0.1)",
        },
        shortcutHeader: {
            marginBottom: "15px",
        },
        shortcutButtons: {
            display: "flex",
            gap: "15px",
        },
        shortcut: {
            display: "inline-block",
            padding: "10px 20px",
            backgroundColor: "#e74c3c",
            color: "white",
            textDecoration: "none",
            borderRadius: "5px",
            fontWeight: "bold",
            textAlign: "center",
            "&:hover": {
                backgroundColor: "#c0392b",
            },
        },
        footer: {
            textAlign: "center",
            padding: "10px 0",
            backgroundColor: "#2c3e50",
            color: "white",
        },
    };
    const [rows] = useState([
        {
            serialNumber: 1,
            assetType: 'Motor Vehicle',
            assetCode: 'CAR202501',
            assetDescription: 'Toyota Corolla, 2015 Model',
            quantity: 1,
            currency: 'UGX',
            reservePrice: 4000000,
            location: 'Headquarters',
            buyerName: 'Mikka',
            buyerAddress: '123 Main St, City',
            buyerContact: '555-1234',
            prn: 'PRN123456',
            prnStatus: 'Paid',
            amountPaid: 5000000,
            paymentDate: '2025-01-15',
            handoverDate: '2025-01-20',
            lotNumber: 1,
            biddersList: [
                { name: 'Mikka', offer: 5000000 },
                { name: 'Senka', offer: 3000000 },
                { name: 'Martin', offer: 2000000 }
            ]
        },
        {
            serialNumber: 2,
            assetType: 'Office Equipment',
            assetCode: 'OFFEQ202502',
            assetDescription: 'Computer Monitor',
            quantity: 2,
            currency: 'UGX',
            reservePrice: 200000,
            location: 'Branch A',
            buyerName: '',
            buyerAddress: '',
            buyerContact: '',
            prn: '',
            prnStatus: '',
            amountPaid: 0,
            paymentDate: '',
            handoverDate: '',
            lotNumber: 2,
            biddersList: []
        },
        {
            serialNumber: 3,
            assetType: 'Office Furniture',
            assetCode: 'OFFFB202503',
            assetDescription: 'Office Table & Chair Set',
            quantity: 1,
            currency: 'UGX',
            reservePrice: 300000,
            location: 'Branch B',
            buyerName: '',
            buyerAddress: '',
            buyerContact: '',
            prn: '',
            prnStatus: '',
            amountPaid: 0,
            paymentDate: '',
            handoverDate: '',
            lotNumber: 3,
            biddersList: []
        }
    ]);
    // Mock KPIs
    const totalAuctions = 15;
    const totalLots = 54;
    const totalDisposed = 27;
    const totalRevenue = 345000;

    // Example bar chart data
    const performanceData = [
        { month: 'Jan', revenue: 50000 },
        { month: 'Feb', revenue: 30000 },
        { month: 'Mar', revenue: 75000 },
        { month: 'Apr', revenue: 90000 },
        { month: 'May', revenue: 100000 }
    ];

    // Disposal methods Pie Chart data (mock)
    // Could be derived from your actual disposal data if you like
    const disposalMethods = [
        { name: 'Auction', value: 1 },
        { name: 'Not Sold', value: 2 }
        // You could add more if needed
    ];

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

    // Pagination State
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    // For Excel export
    const exportToExcel = () => {
        try {
            // Convert row data to a JSON structure that xlsx can handle
            const worksheetData = rows.map((item) => {
                // Format the bidders list from highest to lowest
                const sortedBidders = [...item.biddersList].sort((a, b) => b.offer - a.offer);
                // Convert to a single string
                const biddersString = sortedBidders.map((bidder) => `${bidder.name} - ${bidder.offer}`).join('\n');

                return {
                    'Serial Number': item.serialNumber,
                    'Asset Type': item.assetType,
                    'Asset Code': item.assetCode,
                    'Asset Description': item.assetDescription,
                    Quantity: item.quantity,
                    Currency: item.currency,
                    'Reserve Price': item.reservePrice,
                    Location: item.location,
                    'Name of Buyer': item.buyerName,
                    "Buyer's Address": item.buyerAddress,
                    "Buyer's Contact": item.buyerContact,
                    PRN: item.prn,
                    'PRN Status': item.prnStatus,
                    'Amount Paid': item.amountPaid,
                    'Payment Date': item.paymentDate,
                    'Handover Approval Date': item.handoverDate,
                    'LOT Number': item.lotNumber,
                    'List of Bidders & Bidding/Offer Prices': biddersString
                };
            });

            const ws = utils.json_to_sheet(worksheetData);
            const wb = utils.book_new();
            utils.book_append_sheet(wb, ws, 'Disposal Report');
            writeFile(wb, 'DisposalReport.xlsx');
        } catch (error) {
            console.error('Excel export error:', error);
        }
    };

    // For PDF export
    const exportToPdf = () => {
        const doc = new jsPDF();
        doc.setFontSize(14);
        doc.text('Disposal Report', 14, 20);

        // Table columns
        const columns = [
            'SN',
            'Asset Type',
            'Asset Code',
            'Description',
            'Qty',
            'Currency',
            'Reserve',
            'Location',
            'Buyer',
            'Address',
            'Contact',
            'PRN',
            'PRN Status',
            'Paid',
            'Pay Date',
            'Handover',
            'LOT',
            'Bidders List'
        ];

        // Convert rows to array for autoTable
        const body = rows.map((item) => {
            const sortedBidders = [...item.biddersList].sort((a, b) => b.offer - a.offer);
            const biddersString = sortedBidders.map((bidder) => `${bidder.name} - ${bidder.offer}`).join(',\n');

            return [
                item.serialNumber,
                item.assetType,
                item.assetCode,
                item.assetDescription,
                item.quantity,
                item.currency,
                item.reservePrice,
                item.location,
                item.buyerName,
                item.buyerAddress,
                item.buyerContact,
                item.prn,
                item.prnStatus,
                item.amountPaid,
                item.paymentDate,
                item.handoverDate,
                item.lotNumber,
                biddersString
            ];
        });

        doc.autoTable({
            head: [columns],
            body,
            startY: 30,
            styles: { fontSize: 8, cellWidth: 'wrap' },
            headStyles: { fillColor: [52, 58, 64], textColor: 255 },
            // May need to set column widths or use 'auto' to handle the wide content
            columnStyles: {
                17: { cellWidth: 40 } // e.g. BiddersList column might be narrower
            }
        });

        doc.save('DisposalReport.pdf');
    };

    // Sliced data for the current page
    const paginatedRows = rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

    return (
        <>
            <Paper
                elevation={4}
                sx={{
                    p: { xs: 2, md: 3 },
                    borderRadius: 2,
                    mb: 3,
                    // Light blue gradient background
                    background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    // Slight hover effect for a dynamic feel
                    '&:hover': {
                        transform: 'scale(1.02)',
                        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
                    }
                }}
            >
                <Typography
                    variant="h4"
                    component="div"
                    sx={{
                        fontWeight: 'bold',
                        mb: 2,
                        textAlign: 'center',
                        // Using a contrast color for better readability on the gradient
                        color: 'text.primary',
                        textShadow: '0 2px 4px rgba(0, 0, 0, 0.4)',
                        letterSpacing: '1.2px'
                    }}
                >
                    Reports Dashboard
                </Typography>
                <Typography
                    variant="body1"
                    sx={{
                        mb: 2,
                        textAlign: 'center',
                        color: '#f0f0f0',
                        fontSize: '1.1rem',
                        lineHeight: 1.6,
                        color: 'text.primary'
                    }}
                >
                    View your reports here, filter and download specific reports for analysis.
                </Typography>
            </Paper>
            <br />
            <Paper sx={{ p: 2 }}>
                <Typography variant="h6" mb={2}>
                    Disposal Method Breakdown
                </Typography>
                <Box sx={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <PieChart>
                            <Pie data={disposalMethods} dataKey="value" nameKey="name" outerRadius={100} label>
                                {disposalMethods.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </Box>
            </Paper>

            <Typography variant="h4" mb={3} fontWeight="bold">
                Dashboard Summary
            </Typography>
            {/* KPI Cards */}
            <Grid container spacing={3} mb={3}>
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
                        <CardContent>
                            <Typography variant="body1" color="text.secondary" gutterBottom>
                                Total Auctions
                            </Typography>
                            <Typography variant="h5" fontWeight="bold">
                                {totalAuctions}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
                        <CardContent>
                            <Typography variant="body1" color="text.secondary" gutterBottom>
                                Total Lots
                            </Typography>
                            <Typography variant="h5" fontWeight="bold">
                                {totalLots}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
                        <CardContent>
                            <Typography variant="body1" color="text.secondary" gutterBottom>
                                Total Disposed
                            </Typography>
                            <Typography variant="h5" fontWeight="bold">
                                {totalDisposed}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
                        <CardContent>
                            <Typography variant="body1" color="text.secondary" gutterBottom>
                                Total Revenue
                            </Typography>
                            <Typography variant="h5" fontWeight="bold">
                                ${totalRevenue.toLocaleString()}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Performance Chart */}
            <Paper sx={{ p: 2 }}>
                <Typography variant="h6" mb={2}>
                    Monthly Revenue Performance
                </Typography>
                <Box sx={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <BarChart data={performanceData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="revenue" fill="#1976d2" />
                        </BarChart>
                    </ResponsiveContainer>
                </Box>
            </Paper>
            <div style={styles.dashboardContainer}>
                {/* Navigation Bar */}
                <nav style={styles.navbar}>
                    <h1 style={styles.logo}>Assets Manager</h1>
                    <ul style={styles.navLinks}>
                        <li>
                            <a href="/home" style={styles.navLink}>Home</a>
                        </li>
                        <li>
                            <a href="/assets" style={styles.navLink}>Assets</a>
                        </li>
                        <li>
                            <a href="/handover" style={styles.navLink}>Handover</a>
                        </li>
                        <li>
                            <a href="/reports" style={styles.navLink}>Reports</a>
                        </li>
                        <li>
                            <a href="/settings" style={styles.navLink}>Settings</a>
                        </li>
                    </ul>
                </nav>

                {/* Main Dashboard Section */}
                <div style={styles.dashboardMain}>
                    {/* Search Bar */}
                    <div style={styles.searchBar}>
                        <input
                            type="text"
                            placeholder="Search assets, users, or handovers..."
                            value={searchQuery}
                            onChange={handleSearchChange}
                            style={styles.searchInput}
                        />
                        <button style={styles.searchButton}>Search</button>
                    </div>

                    {/* Overview Cards */}
                    <div style={styles.overviewCards}>
                        <div style={styles.card}>
                            <h2 style={styles.cardHeader}>Total Assets</h2>
                            <p style={styles.cardContent}>1,245</p>
                        </div>
                        <div style={styles.card}>
                            <h2 style={styles.cardHeader}>Pending Handovers</h2>
                            <p style={styles.cardContent}>32</p>
                        </div>
                        <div style={styles.card}>
                            <h2 style={styles.cardHeader}>Completed Handovers</h2>
                            <p style={styles.cardContent}>985</p>
                        </div>
                    </div>

                    {/* Shortcuts Section */}
                    <div style={styles.shortcuts}>
                        <h2 style={styles.shortcutHeader}>Quick Actions</h2>
                        <div style={styles.shortcutButtons}>
                            <a href="/create-asset" style={styles.shortcut}>+ Add New Asset</a>
                            <a href="/handover-asset" style={styles.shortcut}>Handover Asset</a>
                            <a href="/generate-report" style={styles.shortcut}>Generate Report</a>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <footer style={styles.footer}>
                    <p>&copy; {new Date().getFullYear()} Assets Manager. All rights reserved.</p>
                </footer>
            </div>
        </>
    );
};

export default reportsDashboard;
