import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const ErrorScreen = ({ error }) => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
        gap: 2
      }}
    >
      <Typography variant="h5" color="error">
        Something went wrong
      </Typography>
      <Typography color="text.secondary">{error?.message || 'An error occurred while loading the data'}</Typography>
      <Button variant="contained" onClick={() => navigate(-1)}>
        Go Back
      </Button>
    </Box>
  );
};

ErrorScreen.propTypes = {
  error: PropTypes.shape({
    message: PropTypes.string
  })
};

export default ErrorScreen;
