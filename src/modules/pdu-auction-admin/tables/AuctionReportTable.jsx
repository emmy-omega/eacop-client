// AuctionReportTable.jsx
import React, { useState, useEffect } from 'react';
import AuctionPlanApis from 'modules/auction/apis/AuctionPlanApis';
import {
  Box,
  Button,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import InfoIcon from '@mui/icons-material/Info';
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
                <Button variant="contained" size="small" onClick={() => onViewDetails(handover)}>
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
// Main Auction Report Dashboard Component
// -------------------
const AuctionReportTable = () => {
  const [handoverData, setHandoverData] = useState([]);
  const [selectedHandover, setSelectedHandover] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    // Fetch handover details from the API endpoint
    AuctionPlanApis.getHandoverDetails()
      .then((data) => setHandoverData(data))
      .catch((error) => console.error('Error fetching handover details', error));
  }, []);

  // Dashboard counts
  const total = handoverData.length;
  const approvedCount = handoverData.filter((h) => h.status === 'APPROVED').length;
  const rejectedCount = handoverData.filter((h) => h.status === 'REJECTED').length;
  const reviewCount = handoverData.filter((h) => h.status === 'REVIEW').length;

  // Prepare pie chart data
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

  return (
    <Box sx={{ p: 3, background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', minHeight: '100vh' }}>
      <Typography variant="h4" align="center" gutterBottom>
        Auction Handover Reports
      </Typography>

      {/* Dashboard Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6">Total Handovers</Typography>
            <Typography variant="h4">{total}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6">Approved</Typography>
            <Typography variant="h4">{approvedCount}</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6">Rejected</Typography>
            <Typography variant="h4">{rejectedCount}</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 2, height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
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
            sx={{ p: 2, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <Typography variant="body1">
              Additional charts and reports can be integrated here.
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Handover Table */}
      <HandoverList data={handoverData} onViewDetails={handleViewDetails} />

      {/* Handover Details Modal */}
      <HandoverDetailsModal open={modalOpen} handover={selectedHandover} onClose={handleCloseModal} />
    </Box>
  );
};

export default AuctionReportTable;
