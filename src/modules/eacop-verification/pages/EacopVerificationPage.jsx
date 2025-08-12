// EacopVerificationDashboardAlt.jsx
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
  LinearProgress,
  Fab,
  Fade,
  alpha,
  useTheme,
  Stack,
  Chip,
} from '@mui/material';
import {
  HelpOutline as HelpIcon,
  Refresh as RefreshIcon,
  AssignmentInd as AssignmentIndIcon,
  ListAlt as ListAltIcon,
} from '@mui/icons-material';
import pipelineMap from 'assets/images/eacop_client_background_image.png';
import { useNavigate } from 'react-router-dom';

import EacopVerificationTable from '../tables/EacopVerificationTable';
import MyApplicationsTable from '../tables/MyApplicationsTable';
import { getAllApplications } from 'modules/level-1-verification/VerificationApis';
import heroImg from 'assets/images/eacop_client_background_image.png';

const filterMeta = {
  assigned: {
    label: 'EACOP ASSIGNMENTS',
    icon: <AssignmentIndIcon fontSize="small" />,
    Comp: EacopVerificationTable,
  },
  applications: {
    label: 'MY APPLICATIONS',
    icon: <ListAltIcon fontSize="small" />,
    Comp: MyApplicationsTable,
  },
};

function StatCard({ label, value, accent }) {
  return (
    <Paper
      elevation={2}
      sx={{
        p: 2,
        textAlign: 'center',
        borderTop: '4px solid',
        borderColor: accent,
        transition: 'transform .2s',
        '&:hover': { transform: 'translateY(-4px)' },
        backgroundColor: (t) => alpha(t.palette.common.white, 0.92),
        backdropFilter: 'blur(6px)',
        borderRadius: 2.5,
      }}
    >
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: 0.3 }}>
        {value}
      </Typography>
    </Paper>
  );
}

export default function EacopVerificationDashboardAlt() {
  const theme = useTheme();
  const nav = useNavigate();

  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('assigned');
  const [helpOpen, setHelpOpen] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const list = await getAllApplications();
      setApps(Array.isArray(list) ? list : []);
      setError('');
      setLastUpdated(new Date());
    } catch (e) {
      console.error(e);
      setError('Could not load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(
    () => ({
      total: apps.length,
      pending: apps.filter((a) => a.status === 'Pending').length,
      verified: apps.filter((a) => a.status === 'Verified').length,
      rejected: apps.filter((a) => a.status === 'Rejected').length,
    }),
    [apps]
  );

  const ActiveTable = filterMeta[filter].Comp;

  if (loading) {
    return (
      <Box
        sx={{
          mt: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          color: 'text.secondary',
        }}
        role="status"
        aria-label="Loading"
      >
        <CircularProgress size={48} thickness={4} sx={{ mb: 2, color: 'primary.main' }} />
        <Typography variant="subtitle1" fontWeight={500}>
          Fetching data… please hold on
        </Typography>
        <Typography variant="caption">This may take a few seconds depending on network speed.</Typography>
        <LinearProgress
          sx={{
            mt: 3,
            width: '60%',
            maxWidth: 280,
            height: 4,
            borderRadius: 2,
            backgroundColor: 'grey.200',
            '& .MuiLinearProgress-bar': { backgroundColor: 'primary.light' },
          }}
        />
      </Box>
    );
  }

  if (error)
    return (
      <Box textAlign="center" pt={10}>
        <Typography color="error">{error}</Typography>
      </Box>
    );

  return (
    <Box sx={{ position: 'relative' }}>
      {/* Hero header */}
      <Box
        sx={{
          position: 'relative',
          height: { xs: 56, md: 120 },
          display: 'flex',
          alignItems: 'end',
          justifyContent: 'space-between',
          gap: 2,
          px: { xs: 2, md: 4 },
          pb: 2,
          mb: 2,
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
            zIndex: -2,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(to bottom, ${alpha('#000', 0.15)} 0%, ${alpha(
              theme.palette.background.paper,
              0.9
            )} 100%)`,
            zIndex: -1,
          }}
        />

        <Typography
          variant="h4"
          fontWeight={900}
          color="primary"
          sx={{ textShadow: '0 1px 3px rgba(0,0,0,0.18)', letterSpacing: 0.2 }}
        >
          EACOP Verification Dashboard
        </Typography>

        <Stack direction="row" spacing={1} alignItems="center">
          {lastUpdated && (
            <Typography variant="caption" color="text.secondary">
              Last updated: {lastUpdated.toLocaleString()}
            </Typography>
          )}
          <Tooltip title="Refresh">
            <IconButton onClick={load}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      {/* Soft background image */}
      <Box
        component="img"
        src={pipelineMap}
        alt=""
        sx={{
          position: 'absolute',
          inset: 0,
          top: 120,
          width: '100%',
          height: 'calc(100% - 120px)',
          objectFit: 'cover',
          opacity: 0.25,
          pointerEvents: 'none',
          zIndex: -1,
        }}
      />

      <Box sx={{ maxWidth: 1800, mx: 'auto', px: { xs: 2, md: 4 }, pb: 6 }}>
        {/* KPI cards */}
        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard label="Total" value={stats.total} accent="primary.main" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard label="Pending" value={stats.pending} accent="warning.main" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard label="Verified" value={stats.verified} accent="success.main" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard label="Rejected" value={stats.rejected} accent="error.main" />
          </Grid>
        </Grid>

        {/* View switcher */}
        <Grid container spacing={2} alignItems="center" mb={2}>
          <Grid item xs={12}>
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
                  borderRadius: 2,
                  fontWeight: 700,
                  '&.Mui-selected': {
                    color: '#fff',
                    bgcolor: theme.palette.primary.main,
                    '&:hover': { bgcolor: theme.palette.primary.dark },
                  },
                },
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

        {/* Content */}
        <Fade in key={filter}>
          <Paper
            sx={{
              p: 2,
              borderRadius: 3,
              backgroundColor: theme.palette.grey[50],
              backgroundImage:
                'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)',
            }}
          >
            <ActiveTable
              allApplications={apps}
              onView={(id) => nav(`/verifications/verification/${id}`)}
            />
          </Paper>
        </Fade>
      </Box>

      {/* Help FAB */}
      <Tooltip title="How to use this page">
        <Fab color="primary" size="medium" sx={{ position: 'fixed', bottom: 24, right: 24 }} onClick={() => setHelpOpen(true)}>
          <HelpIcon />
        </Fab>
      </Tooltip>

      {/* Help modal */}
      <Modal open={helpOpen} onClose={() => setHelpOpen(false)}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%,-50%)',
            width: { xs: '90%', sm: 420 },
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 3,
            borderRadius: 2,
            borderTop: `6px solid ${theme.palette.primary.main}`,
          }}
        >
          <Typography variant="h6" fontWeight={700} mb={1}>
            Need a quick tour?
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
            • Tiles show totals by status.<br />
            • Toggle the views to switch between assignments and your submissions.<br />
            • Each table supports filtering, paging, and export.<br />
            • Click any row to drill down and act.
          </Typography>
          <Button fullWidth variant="contained" sx={{ mt: 3 }} onClick={() => setHelpOpen(false)}>
            Got it!
          </Button>
        </Box>
      </Modal>
    </Box>
  );
}
