import React from 'react';
import PropTypes from 'prop-types';
import RateReviewIcon from '@mui/icons-material/RateReview';
import { Box, Typography, TextField, Button } from '@mui/material';

const ReviewSection = ({ value, onChange, onSubmit, isRemarksEmpty }) => (
  <Box>
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <RateReviewIcon sx={{ fontSize: 25, color: 'primary.main', mr: 1 }} />
        <Typography variant="h5" fontWeight="bold" color="primary.main">
          Review Section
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
    <TextField
      label="Enter Review comments"
      multiline
      rows={4}
      fullWidth
      value={value}
      onChange={onChange}
      sx={{ mb: 3 }}
      error={isRemarksEmpty}
      helperText="Please enter comments to proceed"
    />
    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
      <Button onClick={onSubmit} variant="contained" color="primary">
        Send to auction manager
      </Button>
    </Box>
  </Box>
);

ReviewSection.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired
};

export default ReviewSection;
