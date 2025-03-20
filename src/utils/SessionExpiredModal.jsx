import React from 'react';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import { Button, Typography } from '@mui/material';
import AccessTimeIcon from "@mui/icons-material/AccessTime";

import { keyframes } from '@emotion/react';

const rotateAnimation = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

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
          textAlign: 'center',
          outline: 'none'
        }}
      >
        <AccessTimeIcon
          sx={{
            fontSize: 64,
            color: 'primary.main',
            animation: `${rotateAnimation} 2s linear infinite`,
            mb: 2
          }}
        />
        <Typography id="session-expired-title" variant="h6" gutterBottom>
          Session Expired
        </Typography>
        <Typography id="session-expired-description" variant="body1" color="textSecondary" gutterBottom>
          You have been logged out due to inactivity. To keep your account secure, please re-login. If the issue persists, contact IT support.
        </Typography>
        <Button variant="contained" color="primary" onClick={onReLogin} sx={{ mt: 2 }}>
          Re-login
        </Button>
      </Box>
    </Modal>
  );
}

export default SessionExpiredModal;
