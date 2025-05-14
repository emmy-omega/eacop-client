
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
    Card,
    CardActionArea,
    CardContent,
    useTheme,
    alpha
} from '@mui/material';
import TableChartIcon from '@mui/icons-material/TableChart';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import SearchIcon from '@mui/icons-material/Search';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import ListAltIcon from '@mui/icons-material/ListAlt';
import { useNavigate } from 'react-router-dom';

import AssignedApplicationsTable from 'modules/level-1-verification/tables/AssignedApplicationsTable';
import Lvl1VerificationTable from 'modules/level-1-verification/tables/Lvl1VerificationTable';
import { getAllApplications } from '../apis/ApplicationsApis';
import pipelineMap from 'assets/images/eacop_client_background_image.png';


const cardOpacity = 0.13;
const buildCardSx = theme => ({
    backgroundColor: alpha(theme.palette.common.white, cardOpacity),
    border: '2px solid #FFEB3B',
    borderRadius: 2,
    transition: 'transform 0.2s, box-shadow 0.3s, background 0.3s',
    cursor: 'pointer',
    '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: `0 4px 20px ${theme.palette.primary.main}33`,
        background: `linear-gradient(
      500deg,
      ${alpha(theme.palette.primary.light, 0.5)} 0%,
      ${alpha(theme.palette.primary.light, 0.2)} 100%
    )`
    }
});

export default function AllApplicationPage() {
    const theme = useTheme();
    const cardSx = buildCardSx(theme);
    const nav = useNavigate();
    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [q, setQ] = useState('');
    const [active, setActive] = useState('assigned');
    useEffect(() => {
        (async () => {
            try {
                const result = await getAllApplications();
                setApps(
                    Array.isArray(result)
                        ? result
                        : Array.isArray(result?.data)
                            ? result.data
                            : []
                );
            } catch (e) {
                console.error(e);
                setApps([]);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const appList = Array.isArray(apps) ? apps : [];


    const filtered = useMemo(
        () =>
            appList.filter(
                a =>
                    a.referenceNo?.toLowerCase().includes(q.toLowerCase()) ||
                    a.applicationPurpose?.toLowerCase().includes(q.toLowerCase())
            ),
        [appList, q]
    );


    const stats = useMemo(
        () => ({
            total: appList.length,
            pending: appList.filter(a => a.applicationStatus === 'Pending').length,
            verified: appList.filter(a => a.applicationStatus === 'Verified').length,
            rejected: appList.filter(a => a.applicationStatus === 'Rejected').length
        }),
        [appList]
    );

    const handleVerifyView = row =>
        nav(`/verifications/verification/${row.referenceNo}`, { state: row });


    if (loading) {
        return (
            <Box textAlign="center" mt={6}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ position: 'relative', overflow: 'hidden', minHeight: '100vh' }}>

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

            <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, mx: 'auto' }}>

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <TableChartIcon sx={{ fontSize: 40, color: 'primary.main', mr: 1 }} />
                    <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>
                        Applications Dashboard
                    </Typography>
                    <Box sx={{ flexGrow: 1 }} />
                    <Tooltip title="What am I looking at?">
                        <IconButton /* onClick={() => setInfo(true)} */>
                            <InfoOutlinedIcon color="primary" />
                        </IconButton>
                    </Tooltip>
                </Box>


                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {[
                        { label: 'Total', value: stats.total, color: 'primary.main' },
                        { label: 'Pending', value: stats.pending, color: 'warning.main' },
                        { label: 'Verified', value: stats.verified, color: 'success.main' },
                        { label: 'Rejected', value: stats.rejected, color: 'error.main' }
                    ].map(({ label, value, color }) => (
                        <Grid key={label} item xs={6} sm={3}>
                            <Paper
                                sx={{
                                    p: 2,
                                    textAlign: 'center',
                                    borderLeft: `6px solid ${theme.palette[color]}`,
                                    borderRadius: 2,
                                    backgroundColor: alpha(theme.palette.common.white, 0.8)
                                }}
                            >
                                <Typography variant="subtitle2">{label}</Typography>
                                <Typography variant="h5" sx={{ fontWeight: 700, color }}>
                                    {value}
                                </Typography>
                            </Paper>
                        </Grid>
                    ))}
                </Grid>


                <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            size="small"
                            placeholder="Search by reference or purpose…"
                            value={q}
                            onChange={e => setQ(e.target.value)}
                            InputProps={{
                                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                            }}
                        />
                    </Grid>

                    <Grid item xs={12} md={8}>
                        <Grid container spacing={2}>

                            <Grid item xs={6} md={3}>
                                <Card
                                    sx={{
                                        ...cardSx,
                                        borderColor:
                                            active === 'assigned' ? theme.palette.primary.main : '#FFEB3B'
                                    }}
                                    onClick={() => setActive('assigned')}
                                >
                                    <CardActionArea>
                                        <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                                            <AssignmentIndIcon
                                                sx={{ fontSize: 32, mr: 1, color: 'primary.main' }}
                                            />
                                            <Typography variant="subtitle1" fontWeight={600}>
                                                My&nbsp;Assignments
                                            </Typography>
                                        </CardContent>
                                    </CardActionArea>
                                </Card>
                            </Grid>


                            <Grid item xs={6} md={3}>
                                <Card
                                    sx={{
                                        ...cardSx,
                                        borderColor:
                                            active === 'applications' ? theme.palette.primary.main : '#FFEB3B'
                                    }}
                                    onClick={() => setActive('applications')}
                                >
                                    <CardActionArea>
                                        <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                                            <ListAltIcon sx={{ fontSize: 32, mr: 1, color: 'primary.main' }} />
                                            <Typography variant="subtitle1" fontWeight={600}>
                                                My&nbsp;Applications
                                            </Typography>
                                        </CardContent>
                                    </CardActionArea>
                                </Card>
                            </Grid>
                        </Grid>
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
                            data={filtered}
                            onView={row =>
                                nav(`/verifications/verification/${row.referenceNo}`, { state: row })
                            }
                        />
                    ) : (
                        <Lvl1VerificationTable data={filtered} onView={handleVerifyView} />
                    )}
                </Paper>
            </Box>
        </Box>
    );
}
