// SessionExpiredModal.jsx
import React from 'react';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import { Button, Typography } from '@mui/material';

function SessionExpiredModal({ open, onReLogin }) {
  return (
    <Modal open={open} aria-labelledby="session-expired-title" aria-describedby="session-expired-description">
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 400,
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: 4,
          borderRadius: 2,
          textAlign: 'center'
        }}
      >
        <Typography id="session-expired-title" variant="h6" gutterBottom>
          Session Expired
        </Typography>
        <Typography id="session-expired-description" variant="body1" color="textSecondary" gutterBottom>
          You have been logged out due to inactivity. Please re-login to continue working.
        </Typography>
        <Button variant="contained" color="primary" onClick={onReLogin} sx={{ mt: 2 }}>
          Re-login
        </Button>
      </Box>
    </Modal>
  );
}

export default SessionExpiredModal;
