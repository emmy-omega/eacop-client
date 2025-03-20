import React, { useEffect } from 'react';
import { Dialog, DialogContent, Typography, Box } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

const SubmitApplicationModal = ({ open, onClose }) => {
    useEffect(() => {
        if (open) {
            const timer = setTimeout(() => {
                onClose();
            }, 3000); // Automatically close after 3 seconds
            return () => clearTimeout(timer);
        }
    }, [open, onClose]);

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogContent sx={{ textAlign: 'center', p: 4 }}>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        animation: 'scale 0.5s ease-in-out',
                        '@keyframes scale': {
                            '0%': { transform: 'scale(0.5)' },
                            '100%': { transform: 'scale(1)' },
                        }
                    }}
                >
                    <CheckCircleOutlineIcon sx={{ fontSize: 60, color: 'green' }} />
                </Box>
                <Typography variant="h6" sx={{ mt: 2 }}>
                    Application Submitted Successfully!
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                    Your application has been sent to Ura for vetting.
                </Typography>
            </DialogContent>
        </Dialog>
    );
};

export default SubmitApplicationModal;
