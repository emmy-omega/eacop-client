// utils/SessionTimeoutModal.jsx
import React from 'react';
import {
  Modal,
  Box,
  Button,
  Typography,
  Stack,
  LinearProgress
} from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { keyframes } from '@emotion/react';

const pulse = keyframes`
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
`;

function SessionTimeoutModal({ open, secondsLeft, onStayLoggedIn, onLogout }) {
  const total = 20; // for progress bar; match warningDuration seconds

  return (
    <Modal open={open} aria-labelledby="session-timeout-title">
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 420,
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: 4,
          borderRadius: 3,
          textAlign: 'center',
          outline: 'none'
        }}
      >
        <AccessTimeIcon
          sx={{
            fontSize: 64,
            color: 'warning.main',
            animation: `${pulse} 1.5s ease-in-out infinite`,
            mb: 2
          }}
        />

        <Typography id="session-timeout-title" variant="h6" gutterBottom>
          You&#39;re about to be signed out
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          For your security, your session will end in{' '}
          <strong>{secondsLeft}</strong> second
          {secondsLeft === 1 ? '' : 's'} due to inactivity.
        </Typography>

        <LinearProgress
          variant="determinate"
          value={Math.max(0, Math.min(100, (secondsLeft / total) * 100))}
          sx={{ mt: 1, mb: 3, height: 6, borderRadius: 999 }}
        />

        <Stack direction="row" spacing={2} justifyContent="center">
          <Button variant="text" color="inherit" onClick={onLogout}>
            Logout now
          </Button>
          <Button variant="contained" color="primary" onClick={onStayLoggedIn}>
            Stay logged in
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
}

export default SessionTimeoutModal;
