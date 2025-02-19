import React from 'react';
import PropTypes from 'prop-types';
import { Grid, Typography, Chip } from '@mui/material';

const BidderDetails = ({ bidderDetails, handover }) => (
  <Grid container spacing={2}>
    <Grid item xs={12} sm={6}>
      <Typography>
        <strong>Name:</strong> {bidderDetails.name}
      </Typography>
    </Grid>
    <Grid item xs={12} sm={6}>
      <Typography>
        <strong>TIN:</strong> {bidderDetails.tin}
      </Typography>
    </Grid>
    <Grid item xs={12} sm={6}>
      <Typography>
        <strong>Bid Amount:</strong> {bidderDetails.bidAmount}
      </Typography>
    </Grid>
    <Grid item xs={12} sm={6}>
      <Typography>
        <strong>PRN:</strong> {bidderDetails.prn}
      </Typography>
    </Grid>
    <Grid item xs={12} sm={6}>
      <Typography>
        <strong>PRN Status:</strong>
      </Typography>
      {handover.auctionLot.prns && (
        <Chip
          label={handover.auctionLot.prns.find((prn) => prn.status === 'PAID')?.status || 'N/A'}
          color={handover.auctionLot.prns.some((prn) => prn.status === 'PAID') ? 'success' : 'error'}
        />
      )}
    </Grid>
  </Grid>
);

BidderDetails.propTypes = {
  bidderDetails: PropTypes.shape({
    name: PropTypes.string.isRequired,
    tin: PropTypes.string.isRequired,
    bidAmount: PropTypes.string.isRequired,
    prn: PropTypes.string.isRequired
  }).isRequired,
  handover: PropTypes.shape({
    auctionLot: PropTypes.shape({
      prns: PropTypes.arrayOf(
        PropTypes.shape({
          status: PropTypes.string.isRequired
        })
      )
    }).isRequired
  }).isRequired
};

export default BidderDetails;
