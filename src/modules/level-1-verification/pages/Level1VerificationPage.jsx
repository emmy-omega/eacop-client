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

import AssignedApplicationsTable from '../tables/AssignedApplicationsTable';
import Lvl1VerificationTable from '../tables/Lvl1VerificationTable';
import { getAllApplications } from '../VerificationApis';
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

const colourForIndex = i =>
    i === 1 ? 'warning.main' : i === 2 ? 'success.main' : i === 3 ? 'error.main' : 'primary.main';

export default function Level1VerificationPage() {
    const theme = useTheme();
    const cardSx = buildCardSx(theme);
    const nav = useNavigate();


    const [apps, setApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [q, setQ] = useState('');
    const [infoOpen, setInfoOpen] = useState(false);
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

    const stats = useMemo(
        () => ({
            total: apps.length,
            pending: apps.filter(a => a.applicationStatus === 'Pending').length,
            verified: apps.filter(a => a.applicationStatus === 'Verified').length,
            rejected: apps.filter(a => a.applicationStatus === 'Rejected').length
        }),
        [apps]
    );

    const filtered = useMemo(
        () =>
            apps.filter(
                a =>
                    a.referenceNo?.toLowerCase().includes(q.toLowerCase()) ||
                    a.applicationPurpose?.toLowerCase().includes(q.toLowerCase())
            ),
        [apps, q]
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
                        Level‑1 Contractor – Verification Dashboard
                    </Typography>
                    <Box sx={{ flexGrow: 1 }} />
                    <Tooltip title="Click here for guidance">
                        <IconButton onClick={() => setInfoOpen(true)}>
                            <InfoOutlinedIcon color="primary" />
                        </IconButton>
                    </Tooltip>
                </Box>


                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {[
                        { label: 'Total Applications', value: stats.total },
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
                                    borderColor: colourForIndex(i),
                                    backgroundColor: alpha(theme.palette.common.white, 0.85)
                                }}
                            >
                                <Typography variant="subtitle2" color="text.secondary">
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
                                                Level‑1&nbsp;Applications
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
                        <AssignedApplicationsTable onView={id => nav(`/verifications/tasks/${id}`)} />
                    ) : (
                        <Lvl1VerificationTable data={filtered} onView={handleVerifyView} />
                    )}
                </Paper>
            </Box>


            <Modal open={infoOpen} onClose={() => setInfoOpen(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%,-50%)',
                        width: { xs: '90%', sm: 440 },
                        bgcolor: 'background.paper',
                        borderTop: '8px solid',
                        borderColor: 'primary.main',
                        p: 3,
                        borderRadius: 2,
                        boxShadow: 24
                    }}
                >
                    <Typography variant="h6" fontWeight={700} mb={2}>
                        What happens on this page?
                    </Typography>
                    <Typography variant="body2" lineHeight={1.7}>
                        • All electronic EACOP Transaction‑Certificate applications lodged by
                        <b> Level‑2 contractors</b> land here. <br />
                        <br />• As a Level‑1 verifier you may <em>review</em>, <em>approve
                            (forward)</em> or <em>reject</em> each submission. <br />
                        <br />• Use the search box to quickly filter by reference‑number or purpose.
                    </Typography>
                    <Button variant="contained" fullWidth sx={{ mt: 3 }} onClick={() => setInfoOpen(false)}>
                        Close
                    </Button>
                </Box>
            </Modal>
        </Box>
    );
}
