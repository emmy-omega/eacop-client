
import React, { useEffect, useMemo, useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    Paper,
    IconButton,
    Tooltip,
    TextField,
    CircularProgress,
    Modal,
    Button,
    Tabs,
    Tab
} from '@mui/material';
import TableChartIcon from '@mui/icons-material/TableChart';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { useNavigate } from 'react-router-dom';

import EacopApplicationsTable from 'modules/level-1-verification/tables/EacopApplicationsTable';
import { getApplicationTasks } from 'modules/level-1-verification/VerificationApis';

const statsColours = ['primary.main', 'warning.main', 'success.main', 'error.main'];
const tabLabels = ['All', 'Pending', 'Verified', 'Rejected'];

export default function EacopVerificationPage() {
    const nav = useNavigate();
    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQ, setSearchQ] = useState('');
    const [infoOpen, setInfoOpen] = useState(false);
    const [currentTab, setCurrentTab] = useState(0);


    useEffect(() => {
        (async () => {
            try {
                const list = await getApplicationTasks();

                setApps(Array.isArray(list) ? list : []);
            } catch (e) {
                console.error(e);
                setError('Failed to load applications.');
            } finally {
                setLoading(false);
            }
        })();
    }, []);


    const safeApps = useMemo(() => Array.isArray(apps) ? apps : [], [apps]);


    const stats = useMemo(() => ({
        total: safeApps.length,
        pending: safeApps.filter(a => a.status === 'Pending').length,
        verified: safeApps.filter(a => a.status === 'Verified').length,
        rejected: safeApps.filter(a => a.status === 'Rejected').length
    }), [safeApps]);


    const filtered = useMemo(() => {
        return safeApps
            .filter(a =>
                a.id.toLowerCase().includes(searchQ.toLowerCase()) ||
                a.type.toLowerCase().includes(searchQ.toLowerCase())
            )
            .filter(a => {
                if (currentTab === 0) return true;
                if (currentTab === 1) return a.status === 'Pending';
                if (currentTab === 2) return a.status === 'Verified';
                if (currentTab === 3) return a.status === 'Rejected';
                return true;
            });
    }, [safeApps, searchQ, currentTab]);

    const handleView = id => {
        nav(`/verifications/verification/${id}`);
    };

    if (loading) {
        return (
            <Box textAlign="center" mt={8}>
                <CircularProgress />
            </Box>
        );
    }
    if (error) {
        return (
            <Box textAlign="center" mt={8}>
                <Typography color="error">{error}</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ p: { xs: 2, md: 4 } }}>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <TableChartIcon sx={{ fontSize: 40, color: 'primary.main', mr: 1 }} />
                <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    EACOP Verification Dashboard
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="How to use this page">
                    <IconButton onClick={() => setInfoOpen(true)}>
                        <InfoOutlinedIcon color="primary" />
                    </IconButton>
                </Tooltip>
            </Box>

            <Modal open={infoOpen} onClose={() => setInfoOpen(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        width: { xs: '90%', sm: 400 },
                        transform: 'translate(-50%, -50%)',
                        bgcolor: 'background.paper',
                        borderRadius: 2,
                        boxShadow: 24,
                        p: 4
                    }}
                >
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                        Verification Process
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                        • Here you can view all your assigned EACOP applications.
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                        • Use the search bar or tabs to filter by status.
                    </Typography>
                    <Typography variant="body2">
                        • Click “View” on any row to open the detail/approval screen.
                    </Typography>
                    <Box textAlign="right" mt={2}>
                        <Button onClick={() => setInfoOpen(false)}>Close</Button>
                    </Box>
                </Box>
            </Modal>

            <Grid container spacing={2} sx={{ mb: 4 }}>
                {[
                    { label: 'Total', value: stats.total },
                    { label: 'Pending', value: stats.pending },
                    { label: 'Verified', value: stats.verified },
                    { label: 'Rejected', value: stats.rejected }
                ].map((s, i) => (
                    <Grid key={s.label} item xs={12} sm={6} md={3}>
                        <Paper
                            elevation={3}
                            sx={{
                                p: 2,
                                textAlign: 'center',
                                borderTop: '6px solid',
                                borderColor: statsColours[i]
                            }}
                        >
                            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                                {s.label}
                            </Typography>
                            <Typography variant="h4" sx={{ fontWeight: 700 }}>
                                {s.value}
                            </Typography>
                        </Paper>
                    </Grid>
                ))}
            </Grid>


            <TextField
                label="Search by ID or Type"
                variant="outlined"
                fullWidth
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
                sx={{ mb: 3 }}
            />


            <Tabs
                value={currentTab}
                onChange={(_, v) => setCurrentTab(v)}
                textColor="primary"
                indicatorColor="primary"
                sx={{ mb: 2 }}
                variant="fullWidth"
            >
                {tabLabels.map(label => (
                    <Tab key={label} label={label} />
                ))}
            </Tabs>


            <EacopApplicationsTable
                data={filtered}
                onView={handleView}
            />
        </Box>
    );
}
