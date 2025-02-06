import React, { useContext, useEffect, useState } from 'react';
import { AssetsData } from '../data/AssetsData';
import AssetsListTable from '../tables/AssetsListTable';

import AuctionUserMgtApis from 'modules/usermgt/apis/AuctionUserMgtApis';
import AuctionPlanApis from '../apis/AuctionPlanApis';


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
                elevation={1}
                sx={{
                    p: { xs: 1, md: 2 },
                    borderRadius: 1,
                    mb: 0
                }}
            >
                <Typography
                    variant="h4"
                    component="div"
                    sx={{
                        fontWeight: 'bold',
                        mb: 1,
                        textAlign: 'center',
                        color: 'primary.main'
                    }}
                >
                    Assets Management
                </Typography>
                <Typography
                    variant="body1"
                    sx={{
                        mb: 1,
                        textAlign: 'center',
                        color: 'text.primary'
                    }}
                >
                    Manage your assets below. Select items to submit for approval, or browse by
                    their statuses.
                </Typography>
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
