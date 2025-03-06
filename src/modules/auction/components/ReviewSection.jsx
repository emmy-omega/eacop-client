import React from 'react';
import PropTypes from 'prop-types';
import RateReviewIcon from '@mui/icons-material/RateReview';
import { Box, Typography, TextField, Button } from '@mui/material';

const ReviewSection = ({ value, onChange, onSubmit }) => (
  <Box>
    <Typography variant="h5" component="div" fontWeight="bold" sx={{ mb: 2, color: 'primary.main' }}>
      <RateReviewIcon sx={{ fontSize: 25, color: 'primary.main', mr: 1 }} />
      Review Section
      <Box
        sx={{
          height: '2px',
          mt: 0.5,
          background: 'linear-gradient(to right, #1976d2, #42a5f5)'
        }}
      />
    </Typography>
    <TextField label="Enter Review comments" multiline rows={4} fullWidth value={value} onChange={onChange} sx={{ mb: 3 }} />
    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
      <Button onClick={onSubmit} variant="contained" color="primary">
        Send to supervisor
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
