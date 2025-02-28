// AuctionReportTable.jsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Grid,
  Paper,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import DownloadIcon from '@mui/icons-material/Download';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import AuctionPlanApis from 'modules/auction/apis/AuctionPlanApis';
import HandoverDetailsModal from 'modules/reportsMgt/pages/HandoverDetailsModal';

// -------------------
// Handover List (Table) Component
// -------------------
const HandoverList = ({ data, onViewDetails }) => {
  return (
    <TableContainer component={Paper} elevation={3} sx={{ my: 3 }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Instance ID</TableCell>
            <TableCell>Recipient Name</TableCell>
            <TableCell>Recipient TIN</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Lot Number</TableCell>
            <TableCell>Lot Description</TableCell>
            <TableCell>Reserve Price</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((handover) => (
            <TableRow key={handover.instanceId}>
              <TableCell>{handover.instanceId}</TableCell>
              <TableCell>{handover.recipientName}</TableCell>
              <TableCell>{handover.recipientTin}</TableCell>
              <TableCell>{handover.status}</TableCell>
              <TableCell>{handover.auctionLot?.lotNumber}</TableCell>
              <TableCell>{handover.auctionLot?.description}</TableCell>
              <TableCell>
                {handover.auctionLot?.reservePrice} {handover.auctionLot?.currency}
              </TableCell>
              <TableCell>
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => onViewDetails(handover)}
                >
                  <InfoIcon sx={{ mr: 1 }} /> View Details
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

// -------------------
// Analytics Card Component
// -------------------
const AnalyticsCard = ({ title, value, icon, onClick, color }) => (
  <Card
    onClick={onClick}
    sx={{
      cursor: 'pointer',
      minWidth: 200,
      boxShadow: 3,
      '&:hover': { boxShadow: 6 },
      p: 1
    }}
  >
    <CardContent
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}
    >
      <Box>
        <Typography variant="subtitle2" color="textSecondary">
          {title}
        </Typography>
        <Typography variant="h5">{value}</Typography>
      </Box>
      <Box sx={{ color: color || 'primary.main', fontSize: 40 }}>
        {icon}
      </Box>
    </CardContent>
  </Card>
);

// -------------------
// Main Auction Report Dashboard Component
// -------------------
const AuctionReportTable = () => {
  const [handoverData, setHandoverData] = useState([]);
  const [selectedHandover, setSelectedHandover] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    AuctionPlanApis.getHandoverDetails()
      .then((data) => setHandoverData(data))
      .catch((error) => console.error('Error fetching handover details', error));
  }, []);

  // Basic analytics
  const total = handoverData.length;
  const approvedCount = handoverData.filter((h) => h.status === 'APPROVED').length;
  const rejectedCount = handoverData.filter((h) => h.status === 'REJECTED').length;
  const reviewCount = handoverData.filter((h) => h.status === 'REVIEW').length;

  // Additional analytics
  const totalReservePrice = handoverData.reduce((acc, h) => {
    return h.auctionLot && h.auctionLot.reservePrice
      ? acc + h.auctionLot.reservePrice
      : acc;
  }, 0);
  const totalBids = handoverData.reduce((acc, h) => {
    return h.auctionLot && h.auctionLot.bids ? acc + h.auctionLot.bids.length : acc;
  }, 0);
  const totalAttachments = handoverData.reduce((acc, h) => {
    return h.attachments ? acc + h.attachments.length : acc;
  }, 0);
  const totalComments = handoverData.reduce((acc, h) => {
    return h.comments ? acc + h.comments.length : acc;
  }, 0);

  // Pie chart data
  const pieData = [
    { name: 'APPROVED', value: approvedCount },
    { name: 'REJECTED', value: rejectedCount },
    { name: 'REVIEW', value: reviewCount }
  ];
  const COLORS = ['#0088FE', '#FF8042', '#00C49F'];

  const handleViewDetails = (handover) => {
    setSelectedHandover(handover);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedHandover(null);
  };

  // -------------------
  // PDF Download Handler (Basic)
  // -------------------
  const handleDownloadPdf = () => {
    try {
      const doc = new jsPDF('p', 'pt');
      const marginLeft = 30;

      // URA Logo
      const imgWidth = 100;
      const imgHeight = 40;
      doc.addImage(URALogo, 'PNG', marginLeft, 20, imgWidth, imgHeight);

      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('Auction Handover Reports', marginLeft + 120, 50);

      // Table columns
      const columns = [
        { header: 'Instance ID', dataKey: 'instanceId' },
        { header: 'Recipient Name', dataKey: 'recipientName' },
        { header: 'Status', dataKey: 'status' },
        { header: 'Lot Number', dataKey: 'lotNumber' },
        { header: 'Reserve Price', dataKey: 'reservePrice' }
      ];

      // Prepare table data
      const tableData = handoverData.map((h) => ({
        instanceId: h.instanceId,
        recipientName: h.recipientName,
        status: h.status,
        lotNumber: h.auctionLot ? h.auctionLot.lotNumber : '',
        reservePrice: h.auctionLot
          ? `${h.auctionLot.reservePrice} ${h.auctionLot.currency}`
          : ''
      }));

      doc.autoTable({
        startY: 80,
        head: [columns.map((col) => col.header)],
        body: tableData.map((row) => [
          row.instanceId,
          row.recipientName,
          row.status,
          row.lotNumber,
          row.reservePrice
        ]),
        styles: { fontSize: 10, halign: 'left', valign: 'middle' },
        headStyles: {
          fillColor: [173, 216, 230],
          textColor: [0, 0, 0],
          fontSize: 12,
          fontStyle: 'bold'
        },
        alternateRowStyles: { fillColor: [240, 248, 255] },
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

      // Signature fields
      const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 80;
      doc.setFontSize(12);
      doc.text('Reviewed by: ___________________________', marginLeft, finalY + 30);
      doc.text('Approved by: ___________________________', marginLeft, finalY + 50);
      doc.text('Date: ___________________________', marginLeft, finalY + 70);

      doc.save('Auction_Handover_Reports.pdf');
      console.log('AuctionReportTable: PDF downloaded');
    } catch (error) {
      console.error('Error downloading PDF:', error);
    }
  };

  // -------------------
  // PDF Download Handler (Detailed)
  // -------------------
  const handleDownloadDetailedPdf = () => {
    try {
      const doc = new jsPDF('p', 'pt');
      const marginLeft = 30;

      // URA Logo
      const imgWidth = 100;
      const imgHeight = 40;
      doc.addImage(URALogo, 'PNG', marginLeft, 20, imgWidth, imgHeight);

      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('Detailed Auction Handover Report', marginLeft + 120, 50);

      // Columns
      const columns = [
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
        "Buyer's Address",
        "Buyer's Contact",
        'PRN',
        'PRN Status',
        'Amount Paid',
        'Payment date',
        'Handover Approval Date'
      ];

      let serial = 1;
      const tableData = [];

      handoverData.forEach((handover) => {
        const lot = handover.auctionLot;
        if (!lot || !lot.items) return;

        const nameOfBuyer = handover.recipientName || 'N/A';
        const buyerAddress = 'N/A'; // or your real data
        const buyerContact = handover.recipientNumber || 'N/A';
        const approvalDate = handover.handoverApproveTime
          ? new Date(handover.handoverApproveTime).toLocaleDateString()
          : 'N/A';
        const currency = lot.currency || 'N/A';
        const reservePrice = lot.reservePrice ? lot.reservePrice.toString() : '0';
        const lotNumber = lot.lotNumber || '';
        let prn = 'N/A';
        let prnStatus = 'N/A';
        let amountPaid = '';
        let paymentDate = '';

        // If we have bids, pick the first (or highest) for demonstration
        if (lot.bids && lot.bids.length > 0) {
          const bid = lot.bids[0];
          amountPaid = bid.amountPaid ? bid.amountPaid.toString() : '';
          paymentDate = bid.fullyPaidDate
            ? new Date(bid.fullyPaidDate).toLocaleDateString()
            : '';
        }

        lot.items.forEach((item) => {
          tableData.push([
            serial++,
            item.assetType || '',
            item.assetCode || '',
            item.description || '',
            item.quantity || '',
            currency,
            reservePrice,
            item.location || '',
            lotNumber.toString(),
            nameOfBuyer,
            buyerAddress,
            buyerContact,
            prn,
            prnStatus,
            amountPaid,
            paymentDate,
            approvalDate
          ]);
        });
      });

      doc.autoTable({
        startY: 80,
        head: [columns],
        body: tableData,
        styles: { fontSize: 10, halign: 'left', valign: 'middle' },
        headStyles: {
          fillColor: [173, 216, 230],
          textColor: [0, 0, 0],
          fontSize: 11,
          fontStyle: 'bold'
        },
        alternateRowStyles: { fillColor: [240, 248, 255] },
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
      doc.text('Reviewed by: ___________________________', marginLeft, finalY + 30);
      doc.text('Approved by: ___________________________', marginLeft, finalY + 50);
      doc.text('Date: ___________________________', marginLeft, finalY + 70);

      doc.save('Detailed_Auction_Handover_Report.pdf');
      console.log('AuctionReportTable: Detailed PDF downloaded');
    } catch (error) {
      console.error('Error downloading Detailed PDF:', error);
    }
  };

  // -------------------
  // Excel Download Handler (Basic)
  // -------------------
  const handleDownloadExcel = () => {
    try {
      const worksheetData = handoverData.map((h) => ({
        'Instance ID': h.instanceId,
        'Recipient Name': h.recipientName,
        'Recipient TIN': h.recipientTin,
        'Status': h.status,
        'Lot Number': h.auctionLot ? h.auctionLot.lotNumber : '',
        'Lot Description': h.auctionLot ? h.auctionLot.description : '',
        'Reserve Price': h.auctionLot
          ? `${h.auctionLot.reservePrice} ${h.auctionLot.currency}`
          : ''
      }));
      const worksheet = XLSX.utils.json_to_sheet(worksheetData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Handover Reports');
      XLSX.writeFile(workbook, 'Auction_Handover_Reports.xlsx');
      console.log('AuctionReportTable: Excel downloaded');
    } catch (error) {
      console.error('Error downloading Excel:', error);
    }
  };

  // -------------------
  // Excel Download Handler (Detailed)
  // -------------------
  const handleDownloadDetailedExcel = () => {
    try {
      let serial = 1;
      const data = [];

      handoverData.forEach((handover) => {
        const lot = handover.auctionLot;
        if (!lot || !lot.items) return;

        const nameOfBuyer = handover.recipientName || 'N/A';
        const buyerAddress = 'N/A'; // or your real data
        const buyerContact = handover.recipientNumber || 'N/A';
        const approvalDate = handover.handoverApproveTime
          ? new Date(handover.handoverApproveTime).toLocaleDateString()
          : 'N/A';
        const currency = lot.currency || 'N/A';
        const reservePrice = lot.reservePrice ? lot.reservePrice.toString() : '0';
        const lotNumber = lot.lotNumber || '';
        let prn = 'N/A';
        let prnStatus = 'N/A';
        let amountPaid = '';
        let paymentDate = '';

        if (lot.bids && lot.bids.length > 0) {
          const bid = lot.bids[0];
          amountPaid = bid.amountPaid ? bid.amountPaid.toString() : '';
          paymentDate = bid.fullyPaidDate
            ? new Date(bid.fullyPaidDate).toLocaleDateString()
            : '';
        }

        lot.items.forEach((item) => {
          data.push({
            'Serial Number': serial++,
            'Asset Type': item.assetType || '',
            'Asset Code': item.assetCode || '',
            'Asset Description': item.description || '',
            Quantity: item.quantity || '',
            Currency: currency,
            'Reserve Price': reservePrice,
            Location: item.location || '',
            'LOT Number': lotNumber.toString(),
            'Name of Buyer': nameOfBuyer,
            "Buyer's Address": buyerAddress,
            "Buyer's Contact": buyerContact,
            PRN: prn,
            'PRN Status': prnStatus,
            'Amount Paid': amountPaid,
            'Payment date': paymentDate,
            'Handover Approval Date': approvalDate
          });
        });
      });

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'DetailedHandoverReport');
      XLSX.writeFile(workbook, 'Detailed_Auction_Handover_Report.xlsx');
      console.log('AuctionReportTable: Detailed Excel downloaded');
    } catch (error) {
      console.error('Error downloading Detailed Excel:', error);
    }
  };

  return (
    <Box
      sx={{
        p: 3,
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        minHeight: '100vh'
      }}
    >
      {/* Header Section */}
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
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
          }
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{ fontWeight: 600, display: 'flex', alignItems: 'center' }}
          >
            Auction Handover Reports
          </Typography>
          <Typography variant="subtitle1" sx={{ mt: 1 }}>
            Detailed analytics and statistics for auction handovers.
          </Typography>
        </Box>
        <Box
          sx={{
            width: '40%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <img src={URALogo} alt="URA Logo" width="90" />
        </Box>
      </Paper>

      {/* Download Buttons */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2, gap: 2 }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<DownloadIcon />}
          onClick={handleDownloadPdf}
        >
          Download PDF
        </Button>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<DownloadIcon />}
          onClick={handleDownloadExcel}
        >
          Download Excel
        </Button>
        {/* Detailed PDF */}
        <Button
          variant="outlined"
          color="primary"
          startIcon={<DownloadIcon />}
          onClick={handleDownloadDetailedPdf}
        >
          Download Detailed PDF
        </Button>
        {/* Detailed Excel */}
        <Button
          variant="outlined"
          color="secondary"
          startIcon={<DownloadIcon />}
          onClick={handleDownloadDetailedExcel}
        >
          Download Detailed Excel
        </Button>
      </Box>

      {/* Analytics Cards */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <AnalyticsCard
            title="Total Handovers"
            value={total}
            icon={<InfoIcon />}
            onClick={() => console.log('Total Handovers clicked')}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <AnalyticsCard
            title="Approved"
            value={approvedCount}
            icon={<InfoIcon />}
            onClick={() => console.log('Approved clicked')}
            color="#0088FE"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <AnalyticsCard
            title="Rejected"
            value={rejectedCount}
            icon={<InfoIcon />}
            onClick={() => console.log('Rejected clicked')}
            color="#FF8042"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <AnalyticsCard
            title="Under Review"
            value={reviewCount}
            icon={<InfoIcon />}
            onClick={() => console.log('Under Review clicked')}
            color="#00C49F"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <AnalyticsCard
            title="Total Bids"
            value={totalBids}
            icon={<InfoIcon />}
            onClick={() => console.log('Total Bids clicked')}
            color="#673ab7"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <AnalyticsCard
            title="Total Reserve Price"
            value={totalReservePrice.toLocaleString('en-UG')}
            icon={<InfoIcon />}
            onClick={() => console.log('Total Reserve Price clicked')}
            color="#e91e63"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <AnalyticsCard
            title="Attachments"
            value={totalAttachments}
            icon={<InfoIcon />}
            onClick={() => console.log('Attachments clicked')}
            color="#009688"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <AnalyticsCard
            title="Comments"
            value={totalComments}
            icon={<InfoIcon />}
            onClick={() => console.log('Comments clicked')}
            color="#ffc107"
          />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 2, height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper
            elevation={3}
            sx={{
              p: 2,
              height: 300,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Typography variant="body1">
              Additional charts and analytics can be integrated here.
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Handover Table */}
      <HandoverList data={handoverData} onViewDetails={handleViewDetails} />

      {/* Handover Details Modal */}
      <HandoverDetailsModal
        open={modalOpen}
        handover={selectedHandover}
        onClose={handleCloseModal}
      />
    </Box>
  );
};

export default AuctionReportTable;
