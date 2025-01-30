// src/pages/ApprovalPage.jsx
import React, { useContext } from 'react';
import { AssetsData } from '../data/AssetsData';
import ApprovalTable from '../tables/ApprovalTable';

import {
    Box,
    Paper,
    Typography,
    CircularProgress
} from '@mui/material';

const AssetsApprovalPage = () => {
    const { allAssets, handleStatusChange } = useContext(AssetsData);


    const pendingReviewAssets = allAssets.filter((asset) => asset.status === 'SUBMITTED');



    if (!allAssets.length) {
        return (
            <Box
                sx={{
                    width: '100%',
                    minHeight: '60vh',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 2
                }}
            >
                <CircularProgress />
                <Typography variant="h6" color="text.secondary">
                    Loading assets... Please wait.
                </Typography>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                p: { xs: 2, md: 4 },
                backgroundColor: '#f5f5f5',
                borderRadius: 0,
                position: 'relative',
                '&::after': {
                    content: '""',
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    width: '100%',
                    height: '5px',
                    backgroundImage: 'linear-gradient(to right, #A2C2E1, #7EC8E2)',
                },
            }}
        >
            <Paper
                elevation={1}
                sx={{
                    p: { xs: 1, md: 2 },
                    borderRadius: 1,
                    mb: 1
                }}
            >
                <Typography
                    variant="h4"
                    component="div"
                    sx={{
                        fontWeight: 'bold',
                        mb: 2,
                        textAlign: 'center',
                        color: 'primary.main'
                    }}
                >
                    Approval Dashboard
                </Typography>
                <Typography
                    variant="body1"
                    sx={{
                        mb: 1,
                        textAlign: 'center',
                        color: 'text.primary'
                    }}
                >
                    Below is a list of assets currently awaiting your review and approval.
                </Typography>
            </Paper>

            <Box sx={{ px: { xs: 1, md: 3 } }}>
                <ApprovalTable pendingAssets={pendingReviewAssets} onStatusChange={handleStatusChange} />
            </Box>
        </Box>

    );
};

export default AssetsApprovalPage;
