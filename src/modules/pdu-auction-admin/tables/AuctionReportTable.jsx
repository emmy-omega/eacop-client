// HandoverTable.jsx
import React, { useState, useEffect } from 'react';
import AuctionPlanApis from 'modules/auction/apis/AuctionPlanApis';
import {
  Box,
  Button,
  Grid,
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
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const AuctionReportTable = () => {
  const [handoverData, setHandoverData] = useState([]);
  const [selectedHandover, setSelectedHandover] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    // Fetch the handover details from the API endpoint
    AuctionPlanApis.getHandoverDetails()
      .then((data) => setHandoverData(data))
      .catch((error) => console.error(error));
  }, []);

  // Dashboard counts
  const total = handoverData.length;
  const approvedCount = handoverData.filter((h) => h.status === 'APPROVED').length;
  const rejectedCount = handoverData.filter((h) => h.status === 'REJECTED').length;
  const reviewCount = handoverData.filter((h) => h.status === 'REVIEW').length;

  // Prepare data for the pie chart
  const pieData = [
    { name: 'APPROVED', value: approvedCount },
    { name: 'REJECTED', value: rejectedCount },
    { name: 'REVIEW', value: reviewCount }
  ];
  const COLORS = ['#0088FE', '#FF8042', '#00C49F'];

  const handleOpenModal = (handover) => {
    setSelectedHandover(handover);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedHandover(null);
  };

  return (
    <Box
      sx={{
        p: 3,
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        minHeight: '100vh'
      }}
    >
      <Typography variant="h4" gutterBottom align="center">
        Handover Dashboard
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
            sx={{
              p: 2,
              height: 300,
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Typography variant="body1">Additional graphs and information can be added here.</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Handover Details Table */}
      <Paper elevation={3} sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Handover Details
        </Typography>
        <TableContainer>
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
              {handoverData.map((handover) => (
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
                    <Button variant="contained" size="small" onClick={() => handleOpenModal(handover)}>
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Modal for Detailed View */}
      <Modal open={modalOpen} onClose={handleCloseModal}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '80%',
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            maxHeight: '90vh',
            overflowY: 'auto'
          }}
        >
          {selectedHandover && (
            <Box>
              <Typography variant="h5" gutterBottom>
                Handover Details (ID: {selectedHandover.instanceId})
              </Typography>
              <Typography variant="subtitle1">
                Recipient: {selectedHandover.recipientName} ({selectedHandover.recipientTin})
              </Typography>
              <Typography variant="body1" gutterBottom>
                Status: {selectedHandover.status}
              </Typography>
              <Typography variant="body2" gutterBottom>
                Handover Approval Time:{' '}
                {new Date(selectedHandover.handoverApproveTime).toLocaleString()}
              </Typography>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Auction Lot Details
              </Typography>
              <Typography variant="body1">
                Lot Number: {selectedHandover.auctionLot?.lotNumber}
              </Typography>
              <Typography variant="body1">
                Description: {selectedHandover.auctionLot?.description}
              </Typography>
              <Typography variant="body1">
                Reserve Price: {selectedHandover.auctionLot?.reservePrice}{' '}
                {selectedHandover.auctionLot?.currency}
              </Typography>
              <Typography variant="body1">
                Lot Status: {selectedHandover.auctionLot?.status}
              </Typography>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Items
              </Typography>
              {selectedHandover.auctionLot?.items &&
                selectedHandover.auctionLot.items.map((item) => (
                  <Box key={item.instanceId} sx={{ mb: 1, pl: 2, borderLeft: '2px solid #ccc' }}>
                    <Typography variant="body2">Item ID: {item.instanceId}</Typography>
                    <Typography variant="body2">Description: {item.description}</Typography>
                    <Typography variant="body2">Quantity: {item.quantity}</Typography>
                    <Typography variant="body2">Location: {item.location}</Typography>
                    <Typography variant="body2">Asset Code: {item.assetCode}</Typography>
                    <Typography variant="body2">Asset Type: {item.assetType}</Typography>
                    {item.costValue && (
                      <Typography variant="body2">Cost Value: {item.costValue}</Typography>
                    )}
                  </Box>
                ))}
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Comments
              </Typography>
              {selectedHandover.comments &&
                selectedHandover.comments.map((comment) => (
                  <Box key={comment.instanceId} sx={{ mb: 1, pl: 2, borderLeft: '2px solid #ccc' }}>
                    <Typography variant="body2">
                      <strong>{comment.author}:</strong> {comment.remarks} (<em>{comment.status}</em>)
                    </Typography>
                  </Box>
                ))}
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Attachments
              </Typography>
              {selectedHandover.attachments && selectedHandover.attachments.length > 0 ? (
                selectedHandover.attachments.map((att) => (
                  <Box key={att.instanceId} sx={{ mb: 1, pl: 2, borderLeft: '2px solid #ccc' }}>
                    <Typography variant="body2">{att.fileName}</Typography>
                  </Box>
                ))
              ) : (
                <Typography variant="body2" sx={{ pl: 2 }}>
                  No attachments available.
                </Typography>
              )}
              <Box sx={{ mt: 2, textAlign: 'right' }}>
                <Button variant="contained" onClick={handleCloseModal}>
                  Close
                </Button>
              </Box>
            </Box>
          )}
        </Box>
      </Modal>
    </Box>
  );
};

export default AuctionReportTable;
