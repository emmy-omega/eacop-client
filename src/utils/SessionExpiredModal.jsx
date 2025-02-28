// SessionExpiredModal.jsx
import React from 'react';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    borderRadius: 2,
    boxShadow: 24,
    p: 4,
    textAlign: 'center',
};

function SessionExpiredModal({ open, onReLogin }) {
    return (
        <Modal
            open={open}
            aria-labelledby="session-expired-title"
            aria-describedby="session-expired-description"
        >
            <Box sx={style}>
                <WarningAmberIcon color="warning" sx={{ fontSize: 50, mb: 1 }} />
                <Typography id="session-expired-title" variant="h5" component="h2" gutterBottom>
                    Session Expired
                </Typography>
                <Typography id="session-expired-description" variant="body1" sx={{ mb: 3 }}>
                    You have been logged out due to inactivity. Please re-login to continue your session.
                </Typography>
                <Button variant="contained" color="primary" onClick={onReLogin}>
                    Re-Login
                </Button>
            </Box>
        </Modal>
    );
}

export default SessionExpiredModal;
