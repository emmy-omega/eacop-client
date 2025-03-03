import React, { useContext } from 'react';
import { AssetsData } from '../data/AssetsData';
import ApprovalTable from '../tables/ApprovalTable';
import TaskAlt from '@mui/icons-material/TaskAlt';
import { Box, Paper, Typography, CircularProgress } from '@mui/material';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

const AssetsApprovalPage = () => {
    const { allAssets, handleStatusChange } = useContext(AssetsData);

    const pendingReviewAssets = allAssets.filter(
        (asset) => asset.status === 'SUBMITTED'
    );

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
                p: { xs: 2, md: 3 },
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
                    backgroundImage: 'linear-gradient(to right, #A2C2E1, #7EC8E2)'
                }
            }}
        >
            <Paper
                elevation={2}
                sx={{
                    p: { xs: 3, md: 2 },
                    mb: 1,
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    '&:hover': {
                        transform: 'scale(1.02)',
                        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
                    }
                }}
            >
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                        <TaskAlt sx={{ mr: 1, color: 'primary.main' }} />
                        Approvals Management
                    </Typography>
                    <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
                        Below is a list of assets currently awaiting your review and approval.
                    </Typography>
                </Box>
                <Box
                    sx={{
                        width: '5%',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}
                >
                    <img src={URALogo} alt="URA Logo" width="70" />
                </Box>
            </Paper>
            <br />
            <Box sx={{ px: { xs: 1, md: 3 } }}>
                <ApprovalTable
                    pendingAssets={pendingReviewAssets}
                    onStatusChange={handleStatusChange}
                />
            </Box>
        </Box>
    );
};

export default AssetsApprovalPage;
