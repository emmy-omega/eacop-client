import React, { useEffect, useMemo, useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    Paper,
    Card,
    useTheme,
    alpha,
    Chip
} from '@mui/material';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import ListAltIcon from '@mui/icons-material/ListAlt';
import { useNavigate } from 'react-router-dom';

import AssignedApplicationsTable from '../tables/AssignedApplicationsTable';
import Lvl1VerificationTable from '../tables/Lvl1VerificationTable';
import { getAllApplications } from '../VerificationApis';
import heroImg from 'assets/images/eacop_client_background_image.png';
import pipelineMap from 'assets/images/eacop_client_background_image.png';

const pillBase = {
    border: 0,
    m: 0.5,
    px: 1.5,
    py: 1,
    textTransform: 'none',
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
    transition: 'background-color .2s ease-in-out'
};
const isSelected = (key, active) => active === key;

export default function Level1VerificationPage() {
    const theme = useTheme();
    const nav = useNavigate();
    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [assignmentCount, setAssignmentCount] = useState(0);
    const [applicationCount, setApplicationCount] = useState(0);
    const [active, setActive] = useState('assigned');


    useEffect(() => {
        (async () => {
            try {
                setApps(await getAllApplications());
            } catch (e) {
                console.error(e);
                setApps([]);
            } finally {
                setLoading(false);
            }
        })();
    }, []);


    const stats = useMemo(() => ({
        total: apps.length,
        pending: apps.filter(a => a.applicationStatus === 'Pending').length,
        verified: apps.filter(a => a.applicationStatus === 'Verified').length,
        rejected: apps.filter(a => a.applicationStatus === 'Rejected').length
    }), [apps]);

    if (loading) {
        return (
            <Box textAlign="center" mt={6}>
                <Typography>Loading…</Typography>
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
                    Contractor Verification Dashboard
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

                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {[
                        { label: 'Total Applications', value: stats.total },
                        { label: 'Pending', value: stats.pending },
                        { label: 'Verified', value: stats.verified },
                        { label: 'Rejected', value: stats.rejected }
                    ].map((s, i) => (
                        <Grid key={s.label} item xs={12} sm={6} md={3}>
                            <Paper
                                elevation={2}
                                sx={{
                                    p: 2,
                                    textAlign: 'center',
                                    borderTop: '4px solid',
                                    borderColor:
                                        i === 1
                                            ? 'warning.main'
                                            : i === 2
                                                ? 'success.main'
                                                : i === 3
                                                    ? 'error.main'
                                                    : 'primary.main',
                                    transition: 'transform .2s',
                                    '&:hover': { transform: 'translateY(-4px)' },
                                    backgroundColor: alpha(theme.palette.common.white, 0.85)
                                }}
                            >
                                <Typography variant="h6" color="text.secondary">
                                    {s.label}
                                </Typography>
                                <Typography variant="h5" fontWeight={700}>
                                    {s.value}
                                </Typography>
                            </Paper>
                        </Grid>
                    ))}
                </Grid>


                <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
                    <Grid item xs={6} md={4}>
                        <Card
                            elevation={0}
                            sx={{
                                ...pillBase,
                                bgcolor: isSelected('assigned', active)
                                    ? theme.palette.primary.main
                                    : alpha(theme.palette.primary.light, 0.1),
                                color: isSelected('assigned', active) ? '#fff' : 'inherit',
                                '&:hover': {
                                    bgcolor: isSelected('assigned', active)
                                        ? theme.palette.primary.dark
                                        : alpha(theme.palette.primary.light, 0.2)
                                }
                            }}
                            onClick={() => setActive('assigned')}
                        >
                            <AssignmentIndIcon sx={{ fontSize: 28, mr: 1 }} />
                            <Typography variant="subtitle1" fontWeight={600}>
                                My Assignments
                            </Typography>
                            <Chip
                                label={assignmentCount}
                                size="small"
                                sx={{
                                    ml: 1,
                                    bgcolor: theme.palette.common.white,
                                    color: isSelected('assigned', active)
                                        ? theme.palette.primary.main
                                        : theme.palette.primary.dark,
                                    fontWeight: 600
                                }}
                            />
                        </Card>
                    </Grid>
                    <Grid item xs={6} md={4}>
                        <Card
                            elevation={0}
                            sx={{
                                ...pillBase,
                                bgcolor: isSelected('applications', active)
                                    ? theme.palette.primary.main
                                    : alpha(theme.palette.primary.light, 0.1),
                                color: isSelected('applications', active) ? '#fff' : 'inherit',
                                '&:hover': {
                                    bgcolor: isSelected('applications', active)
                                        ? theme.palette.primary.dark
                                        : alpha(theme.palette.primary.light, 0.2)
                                }
                            }}
                            onClick={() => setActive('applications')}
                        >
                            <ListAltIcon sx={{ fontSize: 28, mr: 1 }} />
                            <Typography variant="subtitle1" fontWeight={600}>
                                My Applications
                            </Typography>
                            <Chip
                                label={applicationCount}
                                size="small"
                                sx={{
                                    ml: 1,
                                    bgcolor: theme.palette.common.white,
                                    color: isSelected('applications', active)
                                        ? theme.palette.primary.main
                                        : theme.palette.primary.dark,
                                    fontWeight: 600
                                }}
                            />
                        </Card>
                    </Grid>
                </Grid>

                <Paper
                    sx={{
                        p: 2,
                        borderRadius: 3,
                        backgroundColor: theme.palette.grey[50],
                        backgroundImage:
                            'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
                    }}
                >
                    {active === 'assigned' ? (
                        <AssignedApplicationsTable
                            onView={id => nav(`/verifications/tasks/${id}`)}
                            onCount={setAssignmentCount}
                        />
                    ) : (
                        <Lvl1VerificationTable
                            onView={row =>
                                nav(`/verifications/verification/${row.referenceNo}`, { state: row })
                            }
                            onCount={setApplicationCount}
                        />
                    )}
                </Paper>
            </Box>
        </Box>
    );
}
