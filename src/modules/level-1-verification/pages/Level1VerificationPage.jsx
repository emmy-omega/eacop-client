/* ────────────────────────────────────────────────────────────────────
   Level1VerificationPage.jsx   –  slick dashboard for Level-1 verifier
   ──────────────────────────────────────────────────────────────────── */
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
    Button
} from '@mui/material';
import TableChartIcon from '@mui/icons-material/TableChart';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { useNavigate } from 'react-router-dom';

import { getAllApplications } from '../VerificationApis';
import Lvl1VerificationTable from '../tables/Lvl1VerificationTable';  // <-- path as in your project

/* quick colour helper for the little stat cards */
const colourForIndex = (i) => (
    i === 1 ? 'warning.main' :     // Pending
        i === 2 ? 'success.main' :     // Verified
            i === 3 ? 'error.main' :     // Rejected
                'primary.main'                 // Total
);

const Level1VerificationPage = () => {
    const nav = useNavigate();
    const [apps, setApps] = useState([]);
    const [loading, setLd] = useState(true);
    const [q, setQ] = useState('');
    const [openInfo, setInfo] = useState(false);

    /* ───────── fetch once on mount ───────── */
    useEffect(() => {
        (async () => {
            try { setApps(await getAllApplications()); }
            catch (e) { console.error(e); }
            finally { setLd(false); }
        })();
    }, []);

    /* ───────── derive stats & filtered rows ───────── */
    const stats = useMemo(() => ({
        total: apps.length,
        pending: apps.filter(a => a.applicationStatus === 'Pending').length,
        verified: apps.filter(a => a.applicationStatus === 'Verified').length,
        rejected: apps.filter(a => a.applicationStatus === 'Rejected').length
    }), [apps]);

    const filtered = useMemo(() =>
        apps.filter(a =>
            a.referenceNo?.toLowerCase().includes(q.toLowerCase()) ||
            a.applicationPurpose?.toLowerCase().includes(q.toLowerCase())
        ), [apps, q]);

    /* ───────── click “view” row ───────── */
    const handleView = (row) =>
        nav(`/verifications/verification/${row.referenceNo}`, { state: row });

    /* ───────── loading state ───────── */
    if (loading)
        return <Box sx={{ textAlign: 'center', mt: 6 }}><CircularProgress /></Box>;

    /* ───────── page ───────── */
    return (
        <Box sx={{ p: { xs: 2, md: 4 } }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <TableChartIcon sx={{ fontSize: 40, color: 'primary.main', mr: 1 }} />
                <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    Level 1 Contractor – Verification Dashboard
                </Typography>

                <Box sx={{ flexGrow: 1 }} />
                <Tooltip title="What am I looking at?">
                    <IconButton onClick={() => setInfo(true)}>
                        <InfoOutlinedIcon color="primary" />
                    </IconButton>
                </Tooltip>
            </Box>

            {/* Stat cards */}
            <Grid container spacing={2} sx={{ mb: 4 }}>
                {[
                    { label: 'Total Applications', value: stats.total },
                    { label: 'Pending', value: stats.pending },
                    { label: 'Verified', value: stats.verified },
                    { label: 'Rejected', value: stats.rejected }
                ].map((s, i) => (
                    <Grid key={s.label} item xs={12} sm={6} md={3}>
                        <Paper elevation={3} sx={{
                            p: 2, textAlign: 'center',
                            borderTop: '6px solid', borderColor: colourForIndex(i)
                        }}>
                            <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: .5 }}>
                                {s.label}
                            </Typography>
                            <Typography variant="h5" sx={{ fontWeight: 700 }}>{s.value}</Typography>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* Search */}
            <TextField
                label="Search by ID or Purpose"
                placeholder="e.g. EACOPCD250415001"
                fullWidth
                value={q}
                onChange={e => setQ(e.target.value)}
                sx={{ mb: 3 }}
            />

            {/* Table */}
            <Lvl1VerificationTable data={filtered} onView={handleView} />
            {/* NOTE: if your Table component never had a `data` prop,
               add `const rows = externalData ?? stateRows;` as first line inside it. */}

            {/* Info-modal */}
            <Modal open={openInfo} onClose={() => setInfo(false)}>
                <Box sx={{
                    position: 'absolute', top: '50%', left: '50%',
                    transform: 'translate(-50%,-50%)',
                    width: { xs: '90%', sm: 440 },
                    bgcolor: 'background.paper',
                    borderTop: '8px solid', borderColor: 'primary.main',
                    p: 3, borderRadius: 2, boxShadow: 24
                }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                        What happens on this page?
                    </Typography>
                    <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
                        • All electronic EACOP Transaction-Certificate applications lodged by
                        <b> Level-2 contractors</b> land here.<br /><br />
                        • As a Level-1 verifier you may <em>review</em>,
                        <em>approve (forward)</em> or <em>reject</em> each submission.<br /><br />
                        • Use the search box to quickly filter by reference-number or purpose.
                    </Typography>
                    <Button variant="contained" fullWidth sx={{ mt: 3 }} onClick={() => setInfo(false)}>
                        Close
                    </Button>
                </Box>
            </Modal>
        </Box>
    );
};

export default Level1VerificationPage;
