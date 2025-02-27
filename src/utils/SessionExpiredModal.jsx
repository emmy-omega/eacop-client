// SessionExpiredModal.jsx
import React from 'react';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';

const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    p: 4,
};

function SessionExpiredModal({ open, onReLogin }) {
    return (
        <Modal
            open={open}
            aria-labelledby="session-expired-title"
            aria-describedby="session-expired-description"
        >
            <Box sx={style}>
                <h2 id="session-expired-title">Session Expired</h2>
                <p id="session-expired-description">
                    You have been logged out due to inactivity. Please re-login to continue working.
                </p>
                <button onClick={onReLogin}>Re-login</button>
            </Box>
        </Modal>
    );
}

export default SessionExpiredModal;
