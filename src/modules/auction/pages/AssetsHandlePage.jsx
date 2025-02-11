import React, { useContext, useEffect, useState } from 'react';
import { AssetsData } from '../data/AssetsData';
import AssetsListTable from '../tables/AssetsListTable';

import AuctionUserMgtApis from 'modules/usermgt/apis/AuctionUserMgtApis';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import { Inventory } from "@mui/icons-material";

import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import {
    Box,
    Typography,
    CircularProgress,
    Paper
} from '@mui/material';

const AssetsHandlePage = () => {
    const {
        allAssets,
        setAllAssets,
        handleSubmitForApproval
    } = useContext(AssetsData);

    const [approvers, setApprovers] = useState([]);
    const [selectedApprover, setSelectedApprover] = useState('');

    useEffect(() => {
        AuctionUserMgtApis.fetchAllUsers({})
            .then((data) => {
                setApprovers(data);
                console.log('Fetched users:', data);
            })
            .catch((err) => {
                console.error('Error fetching users:', err);
                setApprovers([]);
            });
    }, []);


    if (!allAssets || allAssets.length === 0) {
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
                        <Inventory sx={{ mr: 1, color: 'primary.main' }} />
                        Asset Management
                    </Typography>
                    <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
                        Manage your assets below. Select items to submit for approval, or browse by
                        their statuses.
                    </Typography>

                </Box>

                {/* Right Side Image or Icon */}
                <Box
                    sx={{
                        width: '40%',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}
                >
                    <img src={URALogo} alt="URA Logo" width="90" />
                </Box>
            </Paper>

            <AssetsListTable
                allAssets={allAssets}
                setAllAssets={setAllAssets}
                onSubmitForApproval={handleSubmitForApproval}
                AuctionUserMgtApis={AuctionUserMgtApis}
                AuctionPlanApis={AuctionPlanApis}
                approvers={approvers}
            />
        </Box>
    );
};

export default AssetsHandlePage;
