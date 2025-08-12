// Level1VerificationPage.jsx
import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Card,
  useTheme,
  LinearProgress,
  CircularProgress,
  alpha,
  Chip,
  IconButton,
  Tooltip,
  Stack,
  Button
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import ListAltIcon from '@mui/icons-material/ListAlt';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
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

export default function Level1VerificationPage() {
  const theme = useTheme();
  const nav = useNavigate();

  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignmentCount, setAssignmentCount] = useState(0);
  const [applicationCount, setApplicationCount] = useState(0);
  const [active, setActive] = useState('assigned');
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const data = await getAllApplications();
      setApps(data || []);
      setLastUpdated(new Date());
    } catch (e) {
      console.error(e);
      setApps([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(
    () => ({
      total: apps.length,
      pending: apps.filter((a) => a.applicationStatus === 'Pending').length,
      verified: apps.filter((a) => a.applicationStatus === 'Verified').length,
      rejected: apps.filter((a) => a.applicationStatus === 'Rejected').length,
    }),
    [apps]
  );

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
        <Typography variant="caption">
          This may take a few seconds depending on network speed.
        </Typography>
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

  return (
    <Box sx={{ position: 'relative' }}>
      {/* Decorative background */}
      <Box
        component="img"
        src={heroImg}
        alt=""
        loading="lazy"
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: 180,
          objectFit: 'cover',
          opacity: 0.35,
          zIndex: -2
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          height: 180,
          background: `linear-gradient(to bottom, ${alpha('#000', 0.15)} 0%, ${alpha(
            theme.palette.background.paper,
            0.9
          )} 100%)`,
          zIndex: -1
        }}
      />

      {/* Header */}
      <Box
        sx={{
          height: { xs: 64, md: 120 },
          display: 'flex',
          alignItems: 'end',
          justifyContent: 'space-between',
          gap: 2,
          px: { xs: 2, md: 4 },
          pb: 2,
        }}
      >
        <Typography
          variant="h4"
          fontWeight={900}
          color="primary"
          sx={{ textShadow: '0 1px 3px rgba(0,0,0,0.15)', letterSpacing: 0.2 }}
        >
          Contractor Verification Dashboard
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

      {/* Subtle background image across page */}
      <Box
        component="img"
        src={pipelineMap}
        alt=""
        sx={{
          position: 'absolute',
          top: 140,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          height: 'calc(100% - 140px)',
          objectFit: 'cover',
          opacity: 0.25,
          pointerEvents: 'none',
          zIndex: -1
        }}
      />

      <Box sx={{ maxWidth: 1800, mx: 'auto', px: { xs: 2, md: 4 }, pb: 4 }}>
        {/* KPI cards */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard label="Total Applications" value={stats.total} accent="primary.main" />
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

        {/* Mode pills */}
        <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
          <Grid item xs={12} md="auto">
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
                    : alpha(theme.palette.primary.light, 0.2),
                },
                borderRadius: 2,
              }}
              onClick={() => setActive('assigned')}
            >
              <AssignmentIndIcon sx={{ fontSize: 28, mr: 1 }} />
              <Typography variant="subtitle1" fontWeight={700}>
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
                  fontWeight: 700,
                }}
              />
            </Card>
          </Grid>

          <Grid item xs={12} md="auto">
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
                    : alpha(theme.palette.primary.light, 0.2),
                },
                borderRadius: 2,
              }}
              onClick={() => setActive('applications')}
            >
              <ListAltIcon sx={{ fontSize: 28, mr: 1 }} />
              <Typography variant="subtitle1" fontWeight={700}>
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
                  fontWeight: 700,
                }}
              />
            </Card>
          </Grid>

          <Grid item xs />
          <Grid item xs="auto">
            <Stack direction="row" spacing={1} alignItems="center">
              <FilterAltIcon fontSize="small" color="action" />
              <Typography variant="caption" color="text.secondary">
                Use table toolbars to filter, search, and export.
              </Typography>
            </Stack>
          </Grid>
        </Grid>

        {/* Content card */}
        <Paper
          sx={{
            p: 2,
            borderRadius: 3,
            backgroundColor: theme.palette.grey[50],
            backgroundImage:
              'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)',
          }}
        >
          {active === 'assigned' ? (
            <AssignedApplicationsTable
              onView={(id) => nav(`/verifications/tasks/${id}`)}
              onCount={setAssignmentCount}
            />
          ) : (
            <Lvl1VerificationTable
              onView={(row) =>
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
