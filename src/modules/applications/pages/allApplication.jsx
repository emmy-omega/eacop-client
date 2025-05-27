// src/pages/AllApplications.jsx
import React, { useEffect, useState } from 'react';
import {
    Box,
    Container,
    Grid,
    Card,
    CardContent,
    Typography, alpha,
    CircularProgress,
    useTheme,
    Paper
} from '@mui/material';
import heroImg from 'assets/images/eacop_client_background_image.png';
//import pipelineMap from 'assets/images/eacop_client_background_image.png';
import pipelineMap from 'assets/images/eacop_client_background_image.png';
import { getProcessingQueueAll } from 'modules/level-1-verification/VerificationApis';
import ApprovedApplicationsTable from 'modules/eacop-verification/tables/ApprovedApplicationsTable';

const STATUSES = [
    'DRAFTED',
    'SUBMITTED',
    'CONTRACTOR_VERIFIED',
    'CONTRACTOR_REJECTED',
    'CONFIRMED',
    'RECOMMENDED',
    'NOT_RECOMMENDED',
    'VERIFIED',
    'CLARIFICATION_REQUESTED',
    'RE_VERIFIED',
    'REJECTED',
    'APPROVED'
];

export default function AllApplications() {
    const theme = useTheme();
    const [allApps, setAllApps] = useState([]);
    const [counts, setCounts] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function fetchAll() {
            setLoading(true);
            try {
                // get all (no pagination)
                const payload = await getProcessingQueueAll({ status: 'open', page: 0, size: 10000 });
                const data = Array.isArray(payload) ? payload : payload.content || [];
                setAllApps(data);

                // compute counts
                const c = {};
                STATUSES.forEach(s => { c[s] = 0; });
                data.forEach(app => {
                    const st = app.status;
                    if (c[st] !== undefined) c[st]++;
                });
                setCounts(c);
            } catch (e) {
                console.error(e);
                setError('Failed to load application data.');
            } finally {
                setLoading(false);
            }
        }
        fetchAll();
    }, []);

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
        <Box>
            <Box
                sx={{
                    position: 'relative',
                    height: { xs: 40, md: 80 },
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 4,
                    backdropFilter: 'blur(3px)'
                }}
            >
                <Box
                    component="img"
                    src={heroImg}
                    alt=""
                    loading="lazy"
                    sx={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        opacity: 0.35,
                        zIndex: -2
                    }}
                />
                <Box
                    sx={{
                        position: 'absolute',
                        inset: 0,
                        background: `linear-gradient(to bottom, transparent 20%, ${alpha(
                            theme.palette.background.paper,
                            0.9
                        )} 100%)`,
                        zIndex: -1
                    }}
                />
                <Typography
                    variant="h4"
                    fontWeight={800}
                    color="primary"
                    sx={{ textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}
                >
                    All Applications
                </Typography>
            </Box>
            <Box
                component="img"
                src={pipelineMap}
                alt=""
                sx={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.3,
                    pointerEvents: 'none',
                    zIndex: -1
                }}
            />
            <Box sx={{ maxWidth: 1400, mx: 'auto', px: { xs: 2, md: 4 } }}>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                    {STATUSES.map((status) => (
                        <Grid item xs={6} sm={3} md={2} lg={2} key={status}>
                            <Card
                                elevation={3}
                                sx={{
                                    height: 60,
                                    display: 'flex',
                                    alignItems: 'center',
                                    boxShadow: 3,
                                    borderRadius: 2,
                                }}
                            >
                                <CardContent
                                    sx={{
                                        p: 1,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: 1.5,
                                        width: '100%',
                                        '&:last-child': { pb: 1 },
                                    }}
                                >
                                    <Typography
                                        variant="subtitle2"
                                        sx={{ textTransform: 'uppercase', fontSize: '0.75rem', flexGrow: 1 }}
                                    >
                                        {status.replace(/_/g, ' ')}
                                    </Typography>

                                    {/* vertical gradient divider */}
                                    <Box
                                        sx={{
                                            width: 2,
                                            height: 28,
                                            background: (theme) =>
                                                `linear-gradient(180deg, ${theme.palette.primary.light}, ${theme.palette.primary.main})`,
                                            borderRadius: 1,
                                        }}
                                    />

                                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                        {counts[status] ?? 0}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>



                {/* Table Section */}
                <Paper elevation={2} sx={{ p: 2, mb: 4 }}>

                    <ApprovedApplicationsTable />
                </Paper>
            </Box>
        </Box>
    );
}
