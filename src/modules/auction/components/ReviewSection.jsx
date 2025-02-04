import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, TextField, Button } from '@mui/material';

const ReviewSection = ({ value, onChange, onSubmit }) => (
  <Box>
    <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2, color: 'primary.main' }}>
      Review Section
    </Typography>
    <TextField label="Enter comments" multiline rows={4} fullWidth value={value} onChange={onChange} sx={{ mb: 3 }} />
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
