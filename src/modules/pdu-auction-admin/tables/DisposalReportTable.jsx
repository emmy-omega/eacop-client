// src/modules/reports/DisposalReport.jsx

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody, Grid,
  Card,
  CardContent,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  TablePagination,
} from '@mui/material';
import { Download, PictureAsPdf } from '@mui/icons-material';
import {
  PieChart, Pie, Legend, XAxis,
  YAxis, BarChart,
  Bar,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

// For Excel export
import { utils, writeFile } from 'xlsx';
// For PDF export
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const DisposalReport = () => {
  // Mock data matching the requested columns
  // NOTE: You can fetch real data instead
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
        { name: 'Martin', offer: 2000000 },
      ],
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
      biddersList: [],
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
      biddersList: [],
    },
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
    { month: 'May', revenue: 100000 },
  ];


  // Disposal methods Pie Chart data (mock)
  // Could be derived from your actual disposal data if you like
  const disposalMethods = [
    { name: 'Auction', value: 1 },
    { name: 'Not Sold', value: 2 },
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
        const sortedBidders = [...item.biddersList].sort(
          (a, b) => b.offer - a.offer
        );
        // Convert to a single string
        const biddersString = sortedBidders
          .map((bidder) => `${bidder.name} - ${bidder.offer}`)
          .join('\n');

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
          'List of Bidders & Bidding/Offer Prices': biddersString,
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
      'Bidders List',
    ];

    // Convert rows to array for autoTable
    const body = rows.map((item) => {
      const sortedBidders = [...item.biddersList].sort(
        (a, b) => b.offer - a.offer
      );
      const biddersString = sortedBidders
        .map((bidder) => `${bidder.name} - ${bidder.offer}`)
        .join(',\n');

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
        biddersString,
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
        17: { cellWidth: 40 }, // e.g. BiddersList column might be narrower
      },
    });

    doc.save('DisposalReport.pdf');
  };

  // Sliced data for the current page
  const paginatedRows = rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box p={3}>

      <Typography variant="h4" mb={2} fontWeight="bold">
        Disposal Report
      </Typography>

      {/* Table + Pagination */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">Disposal Records</Typography>
          <Box>
            <IconButton color="primary" onClick={exportToExcel}>
              <Download />
            </IconButton>
            <IconButton color="error" onClick={exportToPdf} sx={{ ml: 1 }}>
              <PictureAsPdf />
            </IconButton>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Serial Number</TableCell>
                <TableCell>Asset Type</TableCell>
                <TableCell>Asset Code</TableCell>
                <TableCell>Asset Description</TableCell>
                <TableCell>Quantity</TableCell>
                <TableCell>Currency</TableCell>
                <TableCell>Reserve Price</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Name of Buyer</TableCell>
                <TableCell>Buyer's Address</TableCell>
                <TableCell>Buyer's Contact</TableCell>
                <TableCell>PRN</TableCell>
                <TableCell>PRN Status</TableCell>
                <TableCell>Amount Paid</TableCell>
                <TableCell>Payment Date</TableCell>
                <TableCell>Handover Approval Date</TableCell>
                <TableCell>LOT Number</TableCell>
                <TableCell>List of Bidders & Prices</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedRows.map((item) => {
                // Sort bidders from highest to lowest
                const sortedBidders = [...item.biddersList].sort(
                  (a, b) => b.offer - a.offer
                );
                const biddersString = sortedBidders
                  .map((bidder) => `${bidder.name} - ${bidder.offer}`)
                  .join('\n');

                return (
                  <TableRow key={item.serialNumber}>
                    <TableCell>{item.serialNumber}</TableCell>
                    <TableCell>{item.assetType}</TableCell>
                    <TableCell>{item.assetCode}</TableCell>
                    <TableCell>{item.assetDescription}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>{item.currency}</TableCell>
                    <TableCell>{item.reservePrice}</TableCell>
                    <TableCell>{item.location}</TableCell>
                    <TableCell>{item.buyerName}</TableCell>
                    <TableCell>{item.buyerAddress}</TableCell>
                    <TableCell>{item.buyerContact}</TableCell>
                    <TableCell>{item.prn}</TableCell>
                    <TableCell>{item.prnStatus}</TableCell>
                    <TableCell>{item.amountPaid}</TableCell>
                    <TableCell>{item.paymentDate}</TableCell>
                    <TableCell>{item.handoverDate}</TableCell>
                    <TableCell>{item.lotNumber}</TableCell>
                    <TableCell style={{ whiteSpace: 'pre-wrap' }}>
                      {biddersString}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Table Pagination */}
        <TablePagination
          component="div"
          count={rows.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[5, 10, 25]}
        />
      </Paper>

      {/* Pie Chart Section (optional) */}
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" mb={2}>
          Disposal Method Breakdown
        </Typography>
        <Box sx={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={disposalMethods} dataKey="value" nameKey="name" outerRadius={100} label>
                {disposalMethods.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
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
    </Box>
  );
};

export default DisposalReport;
