import React, { useEffect, useMemo, useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    Paper,
    TextField,
    IconButton,
    Tooltip,
    CircularProgress,
    Button,
    Modal,
    ToggleButton,
    ToggleButtonGroup,
    Fab,
    Fade,
    alpha,
    useTheme
} from '@mui/material';
import {
    HelpOutline as HelpIcon,
    Search as SearchIcon,
    Clear as ClearIcon,
    AssignmentInd as AssignmentIndIcon,
    ListAlt as ListAltIcon,
    CheckCircleOutline as CheckIcon,
    Cancel as CancelIcon
} from '@mui/icons-material';
import pipelineMap from 'assets/images/eacop_client_background_image.png';
import { useNavigate } from 'react-router-dom';

import EacopVerificationTable from '../tables/EacopVerificationTable';
import MyApplicationsTable from '../tables/MyApplicationsTable';
import ApprovedApplicationsTable from '../tables/ApprovedApplicationsTable';
import RejectedApplicationsTable from '../tables/RejectedApplicationsTable';

import { getAllApplications } from 'modules/level-1-verification/VerificationApis';
import heroImg from 'assets/images/eacop_client_background_image.png';

const filterMeta = {
    assigned: { label: 'My Assignments', icon: <AssignmentIndIcon fontSize="small" />, Comp: EacopVerificationTable },
    applications: { label: 'My Applications', icon: <ListAltIcon fontSize="small" />, Comp: MyApplicationsTable },
    approved: { label: 'Approved', icon: <CheckIcon fontSize="small" />, Comp: ApprovedApplicationsTable },
    rejected: { label: 'Rejected', icon: <CancelIcon fontSize="small" />, Comp: RejectedApplicationsTable }
};

export default function EacopVerificationDashboardAlt() {
    const theme = useTheme();
    const nav = useNavigate();

    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQ, setSearchQ] = useState('');
    const [filter, setFilter] = useState('assigned');
    const [helpOpen, setHelpOpen] = useState(false);


    useEffect(() => {
        (async () => {
            try {
                const list = await getAllApplications();
                setApps(Array.isArray(list) ? list : []);
            } catch (e) {
                console.error(e);
                setError('Could not load applications.');
            } finally {
                setLoading(false);
            }
        })();
    }, []);


    const stats = useMemo(() => ({
        total: apps.length,
        pending: apps.filter(a => a.status === 'Pending').length,
        verified: apps.filter(a => a.status === 'Verified').length,
        rejected: apps.filter(a => a.status === 'Rejected').length
    }), [apps]);


    const ActiveTable = filterMeta[filter].Comp;


    if (loading) return <Box textAlign="center" pt={10}><CircularProgress /></Box>;
    if (error) return <Box textAlign="center" pt={10}><Typography color="error">{error}</Typography></Box>;


    return (
        <Box>


            <Box
                sx={{
                    position: 'relative',
                    height: { xs: 40, md: 80 },
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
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
                        background: `linear-gradient( to bottom, transparent 20%, ${alpha(theme.palette.background.paper, 0.9)} 100%)`,
                        zIndex: -1
                    }}
                />
                <Typography
                    variant="h4"
                    fontWeight={800}
                    color="primary"
                    sx={{ textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}
                >
                    EACOP Verification&nbsp;Dashboard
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

                {/* ---------- METRICS ---------- */}
                <Grid container spacing={2} mb={3}>
                    {[
                        { label: 'Total', value: stats.total, color: 'primary.main' },
                        { label: 'Pending', value: stats.pending, color: 'warning.main' },
                        { label: 'Verified', value: stats.verified, color: 'success.main' },
                        { label: 'Rejected', value: stats.rejected, color: 'error.main' }
                    ].map(stat => (
                        <Grid key={stat.label} item xs={6} md={3}>
                            <Paper
                                elevation={2}
                                sx={{
                                    p: 2,
                                    textAlign: 'center',
                                    borderTop: `4px solid ${theme.palette[stat.color.split('.')[0]].main}`,
                                    transition: 'transform .2s',
                                    '&:hover': { transform: 'translateY(-4px)' }
                                }}
                            >
                                <Typography variant="h5" color="text.secondary">{stat.label}</Typography>
                                <Typography variant="h6" color="text.secondary" fontWeight={700}>{stat.value}</Typography>

                            </Paper>
                        </Grid>
                    ))}
                </Grid>


                <Grid container spacing={2} alignItems="center" mb={2}>

                    <Grid item xs={12} md={5}>
                        <TextField
                            label="Search"
                            variant="outlined"
                            fullWidth
                            size="small"
                            placeholder="Search by reference or purpose…"
                            value={searchQ}
                            onChange={e => setSearchQ(e.target.value)}
                            InputProps={{
                                startAdornment: <SearchIcon color="action" sx={{ color: 'blue' }} />,
                                endAdornment: searchQ ? (
                                    <IconButton size="small" onClick={() => setSearchQ('')}>
                                        <ClearIcon fontSize="small" />
                                    </IconButton>
                                ) : null
                            }}
                        />
                    </Grid>


                    <Grid item xs={12} md={7}>
                        <ToggleButtonGroup
                            value={filter}
                            exclusive
                            size="small"
                            onChange={(_, v) => v && setFilter(v)}
                            sx={{
                                flexWrap: 'wrap',
                                '& .MuiToggleButton-root': {
                                    textTransform: 'none',
                                    border: 0,
                                    m: 0.5,
                                    px: 1.5,
                                    bgcolor: alpha(theme.palette.primary.light, 0.1),
                                    '&.Mui-selected': {
                                        color: '#fff',
                                        bgcolor: theme.palette.primary.main,
                                        '&:hover': { bgcolor: theme.palette.primary.dark }
                                    }
                                }
                            }}
                        >
                            {Object.entries(filterMeta).map(([key, { label, icon }]) => (
                                <ToggleButton key={key} value={key}>
                                    {icon}&nbsp;{label}
                                </ToggleButton>
                            ))}
                        </ToggleButtonGroup>
                    </Grid>
                </Grid>


                <Fade in key={filter}>
                    <Paper
                        sx={{
                            p: 2,
                            borderRadius: 3,
                            backgroundColor: theme.palette.background.paper,
                            boxShadow: theme.shadows[1]
                        }}
                    >
                        <ActiveTable
                            allApplications={apps}
                            searchQ={searchQ}
                            onView={id => nav(`/verifications/verification/${id}`)}
                        />
                    </Paper>
                </Fade>
            </Box>


            <Tooltip title="How to use this page">
                <Fab
                    color="primary"
                    size="medium"
                    sx={{ position: 'fixed', bottom: 24, right: 24 }}
                    onClick={() => setHelpOpen(true)}
                >
                    <HelpIcon />
                </Fab>
            </Tooltip>


            <Modal open={helpOpen} onClose={() => setHelpOpen(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%', left: '50%',
                        transform: 'translate(-50%,-50%)',
                        width: { xs: '90%', sm: 420 },
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: 3,
                        borderRadius: 2,
                        borderTop: `6px solid ${theme.palette.primary.main}`
                    }}
                >
                    <Typography variant="h6" fontWeight={700} mb={1}>
                        Need a quick tour?
                    </Typography>
                    <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                        • Use the coloured tiles to monitor overall status.<br />
                        • The chip-buttons let you switch views (assignments, submissions, approved, rejected).<br />
                        • Search instantly filters by reference number or purpose.<br />
                        • Click any row to drill down, verify, approve, or reject.
                    </Typography>
                    <Button fullWidth variant="contained" sx={{ mt: 3 }} onClick={() => setHelpOpen(false)}>
                        Got it!
                    </Button>
                </Box>
            </Modal>
        </Box>
    );
}
