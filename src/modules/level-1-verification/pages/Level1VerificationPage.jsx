// src/modules/level-1-verification/pages/Level1VerificationPage.jsx
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { alpha } from '@mui/material/styles';

import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import FolderSharedOutlinedIcon from '@mui/icons-material/FolderSharedOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import ListAltIcon from '@mui/icons-material/ListAlt';
import NoteAddOutlinedIcon from '@mui/icons-material/NoteAddOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import SummarizeOutlinedIcon from '@mui/icons-material/SummarizeOutlined';
import TableRowsOutlinedIcon from '@mui/icons-material/TableRowsOutlined';

import { useNavigate } from 'react-router-dom';
import useAuth from 'hooks/useAuth';

import AssignedApplicationsTable from '../tables/AssignedApplicationsTable';
import Lvl1VerificationTable from '../tables/Lvl1VerificationTable';
import pipelineMap from 'assets/images/eacop_client_background_image.png';

const WORKSPACES = Object.freeze({
  ASSIGNED: 'assigned',
  APPLICATIONS: 'applications'
});

const NAVIGATION_ACTIONS = Object.freeze([
  {
    label: 'Dashboard / Home',
    sub: 'Return to the main EACOP workspace',
    icon: HomeOutlinedIcon,
    to: '/dashboard',
    tone: 'primary'
  },
  {
    label: 'New Application',
    sub: 'Start a fresh EACOP certificate request',
    icon: NoteAddOutlinedIcon,
    to: '/applications/new-application',
    tone: 'success'
  },
  {
    label: 'My Applications',
    sub: 'Track submitted and draft applications',
    icon: FolderSharedOutlinedIcon,
    to: '/applications/all-applications',
    tone: 'info'
  }
]);

const toSafeCount = (value) => {
  const count = Number(value);
  return Number.isFinite(count) && count >= 0 ? count : 0;
};

const getUserDisplayName = (user) => {
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim();
  return name || user?.name || user?.preferred_username || user?.username || 'Verifier';
};

const formatAbsoluteDateTime = (value) => {
  if (!value) return '—';

  try {
    return new Intl.DateTimeFormat(undefined, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(value));
  } catch {
    return '—';
  }
};

const formatRelativeTime = (value, now = Date.now()) => {
  if (!value) return '—';

  const date = new Date(value).getTime();
  if (!Number.isFinite(date)) return '—';

  const seconds = Math.max(0, Math.floor((now - date) / 1000));

  if (seconds < 45) return 'just now';

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
};

function getToneColor(theme, tone) {
  if (tone === 'success') return theme.palette.success.main;
  if (tone === 'info') return theme.palette.info.main;
  if (tone === 'warning') return theme.palette.warning.main;
  if (tone === 'error') return theme.palette.error.main;
  return theme.palette.primary.main;
}

const QuickActionCard = memo(function QuickActionCard({ action, onNavigate }) {
  const theme = useTheme();
  const Icon = action.icon;
  const color = getToneColor(theme, action.tone);

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        borderRadius: 3,
        border: `1px solid ${alpha(color, 0.22)}`,
        bgcolor: alpha(color, 0.045),
        transition: theme.transitions.create(['border-color', 'background-color', 'transform'], {
          duration: theme.transitions.duration.short
        }),
        '&:hover': {
          borderColor: alpha(color, 0.55),
          bgcolor: alpha(color, 0.075),
          transform: 'translateY(-1px)'
        }
      }}
    >
      <CardActionArea
        onClick={() => onNavigate(action.to)}
        sx={{
          height: '100%',
          p: 1.75,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          justifyContent: 'flex-start'
        }}
      >
        <Box
          sx={{
            width: 42,
            height: 42,
            display: 'grid',
            placeItems: 'center',
            borderRadius: 2,
            bgcolor: alpha(color, 0.13),
            color,
            flexShrink: 0
          }}
        >
          <Icon fontSize="small" />
        </Box>

        <Box sx={{ minWidth: 0, textAlign: 'left' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'text.primary' }}>
            {action.label}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.45 }}>
            {action.sub}
          </Typography>
        </Box>
      </CardActionArea>
    </Card>
  );
});

function WorkspaceSelector({ active, onChange, assignmentCount, applicationCount, showApplications }) {
  const theme = useTheme();

  const tabs = useMemo(() => {
    const base = [
      {
        id: WORKSPACES.ASSIGNED,
        label: 'My Assignments',
        helper: 'Tasks assigned to you for contractor verification',
        icon: AssignmentIndIcon,
        count: assignmentCount
      }
    ];

    if (showApplications) {
      base.push({
        id: WORKSPACES.APPLICATIONS,
        label: 'Applications',
        helper: 'Submitted applications available for Level 1 verification',
        icon: ListAltIcon,
        count: applicationCount
      });
    }

    return base;
  }, [applicationCount, assignmentCount, showApplications]);

  return (
    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" role="tablist" aria-label="Verification workspace sections">
      {tabs.map((tab) => {
        const selected = active === tab.id;
        const Icon = tab.icon;

        return (
          <Paper
            key={tab.id}
            component="button"
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            elevation={0}
            sx={{
              border: '1px solid',
              borderColor: selected ? theme.palette.primary.main : alpha(theme.palette.divider, 0.9),
              bgcolor: selected ? alpha(theme.palette.primary.main, 0.08) : theme.palette.background.paper,
              color: 'text.primary',
              cursor: 'pointer',
              textAlign: 'left',
              borderRadius: 2.5,
              px: 1.5,
              py: 1.2,
              minWidth: { xs: '100%', sm: 270 },
              transition: theme.transitions.create(['border-color', 'background-color', 'box-shadow'], {
                duration: theme.transitions.duration.short
              }),
              '&:hover': {
                borderColor: theme.palette.primary.main,
                bgcolor: alpha(theme.palette.primary.main, 0.055)
              },
              '&:focus-visible': {
                outline: `3px solid ${alpha(theme.palette.primary.main, 0.28)}`,
                outlineOffset: 2
              }
            }}
          >
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 2,
                  color: selected ? theme.palette.primary.main : theme.palette.text.secondary,
                  bgcolor: selected ? alpha(theme.palette.primary.main, 0.12) : alpha(theme.palette.text.primary, 0.045),
                  flexShrink: 0
                }}
              >
                <Icon fontSize="small" />
              </Box>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
                    {tab.label}
                  </Typography>
                  <Chip size="small" label={toSafeCount(tab.count)} color={selected ? 'primary' : 'default'} variant={selected ? 'filled' : 'outlined'} />
                </Stack>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.35 }}>
                  {tab.helper}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        );
      })}
    </Stack>
  );
}

function MetricCard({ icon, label, value, helper, tone = 'primary' }) {
  const theme = useTheme();
  const Icon = icon;
  const color = getToneColor(theme, tone);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 1.5,
        borderRadius: 2.5,
        border: `1px solid ${alpha(color, 0.18)}`,
        bgcolor: alpha(color, 0.045),
        height: '100%'
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="center">
        <Box
          sx={{
            width: 36,
            height: 36,
            display: 'grid',
            placeItems: 'center',
            borderRadius: 2,
            color,
            bgcolor: alpha(color, 0.12),
            flexShrink: 0
          }}
        >
          <Icon fontSize="small" />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.4 }}>
            {label}
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 950, lineHeight: 1.15 }}>
            {value}
          </Typography>
          {helper ? (
            <Typography variant="caption" color="text.secondary" noWrap>
              {helper}
            </Typography>
          ) : null}
        </Box>
      </Stack>
    </Paper>
  );
}

function WorkspaceGuidance({ active }) {
  const text =
    active === WORKSPACES.ASSIGNED
      ? 'Use the table toolbar to search, filter, open assigned tasks, and continue verification from the correct queue.'
      : 'Use the table toolbar to inspect submitted applications, filter by status, and open a record for verification.';

  return (
    <Alert
      severity="info"
      icon={<FilterAltIcon />}
      sx={{
        mb: 1.5,
        borderRadius: 2,
        border: (theme) => `1px solid ${alpha(theme.palette.info.main, 0.22)}`,
        bgcolor: (theme) => alpha(theme.palette.info.main, 0.055),
        '& .MuiAlert-message': { width: '100%' }
      }}
    >
      <Typography variant="body2" sx={{ fontWeight: 650 }}>
        {text}
      </Typography>
    </Alert>
  );
}

export default function Level1VerificationPage({ enableApplicationsTab = false }) {
  const theme = useTheme();
  const isSmDown = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const { user } = useAuth();

  const [assignmentCount, setAssignmentCount] = useState(0);
  const [applicationCount, setApplicationCount] = useState(0);
  const [activeWorkspace, setActiveWorkspace] = useState(WORKSPACES.ASSIGNED);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [nowTick, setNowTick] = useState(Date.now());
  const refreshTimerRef = useRef(null);

  useEffect(() => {
    setLastUpdated(new Date());
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (enableApplicationsTab || activeWorkspace !== WORKSPACES.APPLICATIONS) return;
    setActiveWorkspace(WORKSPACES.ASSIGNED);
  }, [activeWorkspace, enableApplicationsTab]);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const displayName = useMemo(() => getUserDisplayName(user), [user]);

  const lastUpdatedRelative = useMemo(
    () => formatRelativeTime(lastUpdated, nowTick),
    [lastUpdated, nowTick]
  );

  const lastUpdatedAbsolute = useMemo(
    () => formatAbsoluteDateTime(lastUpdated),
    [lastUpdated]
  );

  const handleNavigate = useCallback(
    (to) => {
      navigate(to);
    },
    [navigate]
  );

  const handleRefresh = useCallback(() => {
    if (refreshTimerRef.current) {
      window.clearTimeout(refreshTimerRef.current);
    }

    setRefreshing(true);
    setLastUpdated(new Date());
    setRefreshVersion((version) => version + 1);

    refreshTimerRef.current = window.setTimeout(() => {
      setRefreshing(false);
      refreshTimerRef.current = null;
    }, 450);
  }, []);

  const handleAssignmentCount = useCallback((count) => {
    setAssignmentCount(toSafeCount(count));
  }, []);

  const handleApplicationCount = useCallback((count) => {
    setApplicationCount(toSafeCount(count));
  }, []);

  const activeTitle = activeWorkspace === WORKSPACES.ASSIGNED ? 'My Assignments' : 'Applications';

  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: '100%',
        bgcolor: theme.palette.background.default,
        overflow: 'hidden'
      }}
    >
      <Box
        component="img"
        src={pipelineMap}
        alt=""
        aria-hidden="true"
        loading="lazy"
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: 260,
          objectFit: 'cover',
          opacity: theme.palette.mode === 'dark' ? 0.08 : 0.12,
          pointerEvents: 'none',
          zIndex: 0
        }}
      />

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.9)}`,
          bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.88 : 0.94),
          backdropFilter: 'blur(8px)'
        }}
      >
        <Box sx={{ maxWidth: 1800, mx: 'auto', px: { xs: 2, md: 4 }, py: { xs: 2, md: 3 } }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems={{ xs: 'stretch', md: 'flex-start' }}
            justifyContent="space-between"
          >
            <Box sx={{ minWidth: 0 }}>
              <Stack direction="row" spacing={1} alignItems="center" useFlexGap flexWrap="wrap" sx={{ mb: 0.75 }}>
                <Chip
                  size="small"
                  icon={<SummarizeOutlinedIcon sx={{ fontSize: 16 }} />}
                  label="Level 1 Contractor Verification"
                  color="primary"
                  variant="outlined"
                  sx={{ fontWeight: 800, borderRadius: 1.5 }}
                />
                <Chip
                  size="small"
                  icon={<AccessTimeIcon sx={{ fontSize: 16 }} />}
                  label={`Updated ${lastUpdatedRelative}`}
                  variant="outlined"
                  sx={{ borderRadius: 1.5 }}
                />
              </Stack>

              <Typography
                variant={isSmDown ? 'h5' : 'h4'}
                component="h1"
                sx={{
                  fontWeight: 950,
                  color: 'text.primary',
                  letterSpacing: -0.35,
                  lineHeight: 1.15
                }}
              >
                Contractor Verification Dashboard
              </Typography>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.6, maxWidth: 840, lineHeight: 1.65 }}>
                Welcome {displayName}. Review assigned EACOP applications, open verification tasks, and use focused table tools to search, filter, and continue work.
              </Typography>
            </Box>

            <Stack direction="row" spacing={1} alignItems="center" justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
              <Tooltip title={lastUpdated ? `Last updated ${lastUpdatedAbsolute}` : 'Refresh workspace'} arrow>
                <span>
                  <Button
                    type="button"
                    onClick={handleRefresh}
                    variant="outlined"
                    startIcon={refreshing ? <CircularProgress size={16} /> : <RefreshIcon />}
                    disabled={refreshing}
                    sx={{ borderRadius: 2, fontWeight: 800 }}
                  >
                    {refreshing ? 'Refreshing' : 'Refresh'}
                  </Button>
                </span>
              </Tooltip>
            </Stack>
          </Stack>
        </Box>
      </Box>

      <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 1800, mx: 'auto', px: { xs: 2, md: 4 }, py: 2.5 }}>
        <Grid container spacing={1.5} sx={{ mb: 2 }}>
          {NAVIGATION_ACTIONS.map((action) => (
            <Grid item key={action.to} xs={12} sm={6} md={4}>
              <QuickActionCard action={action} onNavigate={handleNavigate} />
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={1.5} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6} md={4}>
            <MetricCard
              icon={AssignmentIndIcon}
              label="Assigned tasks"
              value={toSafeCount(assignmentCount).toLocaleString()}
              helper="Current visible queue count"
              tone="primary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <MetricCard
              icon={TableRowsOutlinedIcon}
              label="Active workspace"
              value={activeTitle}
              helper="Switch sections below"
              tone="info"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <MetricCard
              icon={AccessTimeIcon}
              label="Last refreshed"
              value={lastUpdatedRelative}
              helper={lastUpdatedAbsolute}
              tone="success"
            />
          </Grid>
        </Grid>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 1.5, md: 2 },
            mb: 2,
            borderRadius: 3,
            border: `1px solid ${alpha(theme.palette.divider, 0.9)}`,
            bgcolor: theme.palette.background.paper
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'stretch', md: 'center' }}
            justifyContent="space-between"
          >
            <WorkspaceSelector
              active={activeWorkspace}
              onChange={setActiveWorkspace}
              assignmentCount={assignmentCount}
              applicationCount={applicationCount}
              showApplications={enableApplicationsTab}
            />

            <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'text.secondary' }}>
              <FilterAltIcon fontSize="small" />
              <Typography variant="caption">
                Search, filter, export, and open records from the active table.
              </Typography>
            </Stack>
          </Stack>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 1, md: 1.5 },
            borderRadius: 3,
            border: `1px solid ${alpha(theme.palette.divider, 0.9)}`,
            bgcolor: theme.palette.background.paper,
            minHeight: 360
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center" sx={{ px: { xs: 0.5, md: 1 }, py: 1 }}>
            {activeWorkspace === WORKSPACES.ASSIGNED ? <AssignmentIndIcon color="primary" /> : <ListAltIcon color="primary" />}
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 950, lineHeight: 1.2 }}>
                {activeTitle}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {activeWorkspace === WORKSPACES.ASSIGNED
                  ? 'Assigned verification tasks ready for action.'
                  : 'Applications available for Level 1 verification.'}
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ mb: 1.5 }} />

          <WorkspaceGuidance active={activeWorkspace} />

          {activeWorkspace === WORKSPACES.ASSIGNED ? (
            <AssignedApplicationsTable
              key={`assigned-${refreshVersion}`}
              onView={(id) => navigate(`/verifications/tasks/${id}`)}
              onCount={handleAssignmentCount}
            />
          ) : (
            <Lvl1VerificationTable
              key={`applications-${refreshVersion}`}
              onView={(row) => navigate(`/verifications/verification/${row.referenceNo}`, { state: row })}
              onCount={handleApplicationCount}
            />
          )}
        </Paper>
      </Box>
    </Box>
  );
}
