import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Grid, Paper, Chip } from '@mui/material';

const BidderDetailsCard = ({ taxpayerInfo, auctionLot }) => {
  const winningBid = auctionLot?.bids?.find((bid) => bid.currentHighest === 'Y');
  const paidPRN = auctionLot?.prns?.find((prn) => prn.status === 'PAID');

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, color: 'primary.main' }}>
        Bidder Details
      </Typography>
      <Paper sx={{ padding: '20px', mb: 3 }}>
        <Grid container spacing={2}>
          <DetailRow label="Name" value={taxpayerInfo?.taxpayerName} />
          <DetailRow label="TIN Number" value={winningBid?.tin} />
          <DetailRow label="Bid Amount(UGX)" value={winningBid?.amountPaid.toLocaleString('en-UG')} />
          <DetailRow label="PRN" value={paidPRN?.prn} />
          <DetailRow
            label="PRN Status"
            value={paidPRN?.status}
            component={<Chip label={paidPRN?.status || 'N/A'} color={paidPRN ? 'success' : 'error'} sx={{ fontWeight: 'bold' }} />}
          />
          <DetailRow label="Contact Number" value={taxpayerInfo?.mobileNumber} />
          <DetailRow label="Email Address" value={taxpayerInfo?.taxpayerEmail} />
        </Grid>
      </Paper>
    </Box>
  );
};

const DetailRow = ({ label, value, component }) => (
  <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
    <Typography variant="body1" sx={{ fontWeight: 'bold', mr: 1 }}>
      {label}:
    </Typography>
    {component || <Typography>{value || 'N/A'}</Typography>}
  </Grid>
);

BidderDetailsCard.propTypes = {
  taxpayerInfo: PropTypes.object,
  auctionLot: PropTypes.object.isRequired
};

DetailRow.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.any,
  component: PropTypes.node
};

export default BidderDetailsCard;
