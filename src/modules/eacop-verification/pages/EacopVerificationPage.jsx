// src/modules/level-1-verification/pages/EacopVerificationDashboardAlt.jsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  alpha,
  Box,
  Button,
  Card,
  CardActionArea,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Fade,
  Grid,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { LoadingButton } from '@mui/lab';

import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import FolderSharedOutlinedIcon from '@mui/icons-material/FolderSharedOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import ListAltIcon from '@mui/icons-material/ListAlt';
import NoteAddOutlinedIcon from '@mui/icons-material/NoteAddOutlined';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import UpdateIcon from '@mui/icons-material/Update';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';

import { useNavigate } from 'react-router-dom';

import pipelineMap from 'assets/images/eacop_client_background_image.png';
import useAuth from 'hooks/useAuth';
import EacopVerificationTable from '../tables/EacopVerificationTable';
import MyApplicationsTable from '../tables/MyApplicationsTable';
import { getAllApplications } from 'modules/level-1-verification/VerificationApis';

const DEFAULT_WORKSPACE = 'assigned';
const REFRESH_TICK_MS = 60_000;

const normalizeStatus = (status) => {
  if (status == null) return '';

  if (typeof status === 'object') {
    const value = status.name ?? status.code ?? status.value ?? status.status ?? '';
    return String(value).trim().toUpperCase();
  }

  return String(status).trim().toUpperCase();
};

const isSubmittedStatus = (status) => {
  const value = normalizeStatus(status);
  return value === 'SUBMITTED' || value === 'PENDING';
};

const formatStatusLabel = (status) => {
  const value = normalizeStatus(status);
  if (!value) return 'Not stated';

  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
};

const getApplicationId = (application) => {
  return (
    application?.id ||
    application?.instanceId ||
    application?.referenceNo ||
    application?.applicationReferenceNo ||
    ''
  );
};

const getReferenceNo = (rowOrId) => {
  if (!rowOrId || typeof rowOrId === 'string' || typeof rowOrId === 'number') {
    return rowOrId;
  }

  return rowOrId.referenceNo || rowOrId.applicationReferenceNo || rowOrId.id || rowOrId.instanceId;
};

const formatNumber = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return '0';
  return number.toLocaleString();
};

const formatTimeAgo = (date, now = Date.now()) => {
  if (!date) return '—';

  const stamp = new Date(date).getTime();
  if (!Number.isFinite(stamp)) return '—';

  const seconds = Math.max(0, Math.floor((now - stamp) / 1000));
  if (seconds < 45) return 'just now';

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
};

const buildStatusSummary = (applications) => {
  const map = new Map();

  applications.forEach((application) => {
    const status = normalizeStatus(application?.status || application?.applicationStatus);
    if (!status) return;
    map.set(status, (map.get(status) || 0) + 1);
  });

  return Array.from(map.entries())
    .map(([status, count]) => ({ status, count, label: formatStatusLabel(status) }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
};

function LoadingState() {
  return (
    <Box
      role="status"
      aria-live="polite"
      aria-label="Loading EACOP verification dashboard"
      sx={{
        minHeight: 360,
        display: 'grid',
        placeItems: 'center',
        px: 2
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 460,
          p: 3,
          textAlign: 'center',
          borderRadius: 3,
          border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.18)}`,
          bgcolor: 'background.paper'
        }}
      >
        <CircularProgress size={42} thickness={4.5} sx={{ mb: 2 }} />
        <Typography variant="subtitle1" fontWeight={900}>
          Loading EACOP verification workspace
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, lineHeight: 1.6 }}>
          Fetching assignments, submitted applications, and status classifications.
        </Typography>
        <LinearProgress sx={{ mt: 2.5, borderRadius: 99 }} />
      </Paper>
    </Box>
  );
}

function ErrorState({ message, onRetry, retrying }) {
  return (
    <Box sx={{ minHeight: 360, display: 'grid', placeItems: 'center', px: 2 }}>
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 520,
          p: 3,
          textAlign: 'center',
          borderRadius: 3,
          border: (theme) => `1px solid ${alpha(theme.palette.error.main, 0.24)}`,
          bgcolor: (theme) => alpha(theme.palette.error.main, 0.035)
        }}
      >
        <Typography variant="subtitle1" fontWeight={900} color="error.main">
          Could not load verification data
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, lineHeight: 1.65 }}>
          {message || 'The dashboard could not retrieve the latest application records.'}
        </Typography>
        <LoadingButton
          loading={retrying}
          loadingPosition="start"
          startIcon={<RefreshRoundedIcon />}
          variant="contained"
          onClick={onRetry}
          sx={{ mt: 2, borderRadius: 2, fontWeight: 800 }}
        >
          Retry
        </LoadingButton>
      </Paper>
    </Box>
  );
}

function FrontDoorCard({ icon, label, description, to, color, onNavigate }) {
  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        borderRadius: 3,
        border: (theme) => `1px solid ${alpha(color || theme.palette.primary.main, 0.24)}`,
        bgcolor: (theme) => alpha(color || theme.palette.primary.main, 0.055),
        transition: (theme) => theme.transitions.create(['background-color', 'border-color', 'transform'], {
          duration: theme.transitions.duration.short
        }),
        '&:hover': {
          transform: 'translateY(-1px)',
          borderColor: color
        }
      }}
    >
      <CardActionArea
        onClick={() => onNavigate(to)}
        sx={{
          height: '100%',
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: 1.5
        }}
      >
        <Box
          sx={{
            width: 44,
            height: 44,
            display: 'grid',
            placeItems: 'center',
            borderRadius: 2,
            bgcolor: alpha(color, 0.16),
            color,
            flexShrink: 0
          }}
          aria-hidden="true"
        >
          {icon}
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" fontWeight={900} sx={{ lineHeight: 1.25 }}>
            {label}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.45 }}>
            {description}
          </Typography>
        </Box>
      </CardActionArea>
    </Card>
  );
}

function WorkspaceButton({ active, icon, label, description, count, onClick }) {
  const theme = useTheme();

  return (
    <Paper
      component="button"
      type="button"
      onClick={onClick}
      elevation={0}
      aria-pressed={active}
      sx={{
        cursor: 'pointer',
        width: { xs: '100%', sm: 'auto' },
        minWidth: { sm: 260 },
        p: 1.5,
        borderRadius: 3,
        textAlign: 'left',
        border: `1px solid ${active ? theme.palette.primary.main : alpha(theme.palette.divider, 0.9)}`,
        bgcolor: active ? alpha(theme.palette.primary.main, 0.08) : theme.palette.background.paper,
        color: 'text.primary',
        boxShadow: active ? `0 0 0 3px ${alpha(theme.palette.primary.main, 0.08)}` : 'none',
        transition: theme.transitions.create(['background-color', 'border-color', 'box-shadow'], {
          duration: theme.transitions.duration.short
        }),
        '&:hover': {
          borderColor: theme.palette.primary.main,
          bgcolor: alpha(theme.palette.primary.main, 0.05)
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
            width: 38,
            height: 38,
            display: 'grid',
            placeItems: 'center',
            borderRadius: 2,
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: 'primary.main',
            flexShrink: 0
          }}
        >
          {icon}
        </Box>

        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="subtitle2" fontWeight={900} noWrap>
              {label}
            </Typography>
            {typeof count === 'number' && (
              <Chip size="small" label={formatNumber(count)} color={active ? 'primary' : 'default'} />
            )}
          </Stack>
          <Typography variant="caption" color="text.secondary" noWrap>
            {description}
          </Typography>
        </Box>
      </Stack>
    </Paper>
  );
}

function HelpDialog({ open, onClose, enableApplicationsTab }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth aria-labelledby="eacop-help-title">
      <DialogTitle
        id="eacop-help-title"
        sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 900 }}
      >
        <HelpOutlineIcon color="primary" />
        How to use this workspace
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={1.5}>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
            Start from the active work area, then use the table toolbar to search, filter, export,
            and open applications that require EACOP verification action.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
            The cards at the top are front doors into the wider portal: dashboard, new
            application, and all applications.
          </Typography>
          {enableApplicationsTab && (
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              Switch between EACOP assignments and applications only when you need a different
              classification of the same work queue.
            </Typography>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button variant="contained" onClick={onClose} sx={{ fontWeight: 800, borderRadius: 2 }}>
          Got it
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function EacopVerificationDashboardAlt({ enableApplicationsTab = false }) {
  const theme = useTheme();
  const isSmDown = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const { user } = useAuth?.() ?? {};

  const abortRef = useRef(null);
  const [applications, setApplications] = useState([]);
  const [workspace, setWorkspace] = useState(DEFAULT_WORKSPACE);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [tableRefreshKey, setTableRefreshKey] = useState(0);
  const [nowTick, setNowTick] = useState(Date.now());

  const statusSummary = useMemo(() => buildStatusSummary(applications), [applications]);

  const submittedCount = useMemo(
    () => applications.filter((application) => isSubmittedStatus(application?.status || application?.applicationStatus)).length,
    [applications]
  );

  const totalCount = applications.length;

  const workspaces = useMemo(() => {
    const list = [
      {
        key: 'assigned',
        label: 'EACOP Assignments',
        description: 'Review and act on assigned verification work',
        icon: <AssignmentIndIcon fontSize="small" />,
        count: totalCount,
        Table: EacopVerificationTable
      }
    ];

    if (enableApplicationsTab) {
      list.push({
        key: 'applications',
        label: 'Applications',
        description: 'Browse submitted records by lifecycle status',
        icon: <ListAltIcon fontSize="small" />,
        count: submittedCount,
        Table: MyApplicationsTable
      });
    }

    return list;
  }, [enableApplicationsTab, submittedCount, totalCount]);

  const activeWorkspace = workspaces.find((item) => item.key === workspace) || workspaces[0];
  const ActiveTable = activeWorkspace.Table;

  const loadApplications = useCallback(async ({ silent = false } = {}) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError('');

    try {
      const data = await getAllApplications(controller.signal);
      if (controller.signal.aborted) return;

      const safeApplications = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.content)
            ? data.content
            : Array.isArray(data?.records)
              ? data.records
              : [];

      setApplications(safeApplications);
      setLastUpdated(new Date());
      setTableRefreshKey((key) => key + 1);
    } catch (err) {
      if (controller.signal.aborted || err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
        return;
      }

      console.error('[EacopVerificationDashboardAlt] loadApplications error:', err);
      setApplications([]);
      setError(err?.message || 'Could not load EACOP verification applications.');
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    loadApplications();

    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [loadApplications]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), REFRESH_TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!workspaces.some((item) => item.key === workspace)) {
      setWorkspace(DEFAULT_WORKSPACE);
    }
  }, [workspace, workspaces]);

  const handleRefresh = useCallback(() => {
    return loadApplications({ silent: Boolean(applications.length) });
  }, [applications.length, loadApplications]);

  const handleNavigate = useCallback(
    (path) => {
      navigate(path);
    },
    [navigate]
  );

  const handleView = useCallback(
    (rowOrId) => {
      const referenceOrId = getReferenceNo(rowOrId);
      if (!referenceOrId) return;
      navigate(`/verifications/verification/${referenceOrId}`, typeof rowOrId === 'object' ? { state: rowOrId } : undefined);
    },
    [navigate]
  );

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => loadApplications()} retrying={refreshing} />;
  }

  return (
    <Box sx={{ position: 'relative', minHeight: '100vh', overflow: 'hidden', bgcolor: 'background.default' }}>
      <Box
        component="img"
        src={pipelineMap}
        alt=""
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: theme.palette.mode === 'dark' ? 0.08 : 0.12,
          pointerEvents: 'none',
          zIndex: 0
        }}
      />

      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Box
          component="header"
          sx={{
            px: { xs: 2, md: 4 },
            py: { xs: 2, md: 2.5 },
            borderBottom: (currentTheme) => `1px solid ${alpha(currentTheme.palette.divider, 0.9)}`,
            bgcolor: (currentTheme) => alpha(currentTheme.palette.background.paper, 0.94),
            backdropFilter: 'blur(8px)'
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems={{ xs: 'flex-start', md: 'center' }}
            justifyContent="space-between"
          >
            <Box sx={{ minWidth: 0 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main',
                    flexShrink: 0
                  }}
                >
                  <VerifiedUserOutlinedIcon />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant={isSmDown ? 'h5' : 'h4'}
                    fontWeight={950}
                    color="text.primary"
                    sx={{ lineHeight: 1.1, letterSpacing: -0.2 }}
                  >
                    EACOP Verification Dashboard
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {user?.name || user?.fullName || user?.username || 'Verification officer'} · EACOP review workspace
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Chip
                  size="small"
                  icon={<AccessTimeIcon sx={{ fontSize: 16 }} />}
                  label={lastUpdated ? `Last updated ${formatTimeAgo(lastUpdated, nowTick)}` : 'Last updated —'}
                  variant="outlined"
                  sx={{ borderRadius: 1.5, bgcolor: 'background.paper' }}
                />
                {lastUpdated && (
                  <Typography variant="caption" color="text.secondary">
                    {new Date(lastUpdated).toLocaleString()}
                  </Typography>
                )}
              </Stack>
            </Box>

            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Tooltip title="Refresh dashboard data">
                <span>
                  <LoadingButton
                    onClick={handleRefresh}
                    loading={refreshing}
                    loadingPosition="start"
                    startIcon={<UpdateIcon />}
                    variant="outlined"
                    sx={{ borderRadius: 2, fontWeight: 800 }}
                  >
                    Refresh
                  </LoadingButton>
                </span>
              </Tooltip>
              <Tooltip title="How to use this workspace">
                <IconButton
                  color="primary"
                  onClick={() => setHelpOpen(true)}
                  aria-label="Open EACOP verification workspace help"
                  sx={{ border: `1px solid ${alpha(theme.palette.primary.main, 0.25)}` }}
                >
                  <HelpOutlineIcon />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>
        </Box>

        <Box sx={{ maxWidth: 1800, mx: 'auto', px: { xs: 2, md: 4 }, py: 3 }}>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            {[
              {
                label: 'Dashboard / Home',
                description: 'Return to the main portal workspace',
                icon: <HomeOutlinedIcon />,
                to: '/dashboard',
                color: theme.palette.primary.main
              },
              {
                label: 'New Application',
                description: 'Start a fresh EACOP certificate submission',
                icon: <NoteAddOutlinedIcon />,
                to: '/applications/new-application',
                color: theme.palette.success.main
              },
              {
                label: 'My Applications',
                description: 'Track submitted and draft applications',
                icon: <FolderSharedOutlinedIcon />,
                to: '/applications/all-applications',
                color: theme.palette.info.main
              }
            ].map((action) => (
              <Grid item xs={12} sm={6} md={4} key={action.to}>
                <FrontDoorCard {...action} onNavigate={handleNavigate} />
              </Grid>
            ))}
          </Grid>

          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={{
                  height: '100%',
                  p: 2,
                  borderRadius: 3,
                  border: (currentTheme) => `1px solid ${alpha(currentTheme.palette.primary.main, 0.18)}`,
                  bgcolor: alpha(theme.palette.primary.main, 0.045)
                }}
              >
                <Typography variant="caption" color="text.secondary" fontWeight={800} textTransform="uppercase">
                  Work queue
                </Typography>
                <Typography variant="h4" fontWeight={950} color="primary.main" sx={{ mt: 0.5 }}>
                  {formatNumber(totalCount)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Applications loaded into this EACOP verification workspace.
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={{
                  height: '100%',
                  p: 2,
                  borderRadius: 3,
                  border: (currentTheme) => `1px solid ${alpha(currentTheme.palette.info.main, 0.22)}`,
                  bgcolor: alpha(theme.palette.info.main, 0.045)
                }}
              >
                <Typography variant="caption" color="text.secondary" fontWeight={800} textTransform="uppercase">
                  Open / submitted
                </Typography>
                <Typography variant="h4" fontWeight={950} color="info.main" sx={{ mt: 0.5 }}>
                  {formatNumber(submittedCount)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Records classified as submitted or pending review.
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={{
                  height: '100%',
                  p: 2,
                  borderRadius: 3,
                  border: (currentTheme) => `1px solid ${alpha(currentTheme.palette.divider, 0.9)}`,
                  bgcolor: 'background.paper'
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                  <FilterAltIcon color="action" fontSize="small" />
                  <Typography variant="caption" color="text.secondary" fontWeight={800} textTransform="uppercase">
                    Status classifications
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  {statusSummary.length ? (
                    statusSummary.slice(0, 4).map((item) => (
                      <Chip key={item.status} size="small" label={`${item.label}: ${item.count}`} variant="outlined" />
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No statuses available.
                    </Typography>
                  )}
                  {statusSummary.length > 4 && <Chip size="small" label={`+${statusSummary.length - 4} more`} />}
                </Stack>
              </Paper>
            </Grid>
          </Grid>

          <Paper
            elevation={0}
            sx={{
              mb: 2,
              p: 2,
              borderRadius: 3,
              border: (currentTheme) => `1px solid ${alpha(currentTheme.palette.divider, 0.9)}`,
              bgcolor: (currentTheme) => alpha(currentTheme.palette.background.paper, 0.94)
            }}
          >
            <Stack
              direction={{ xs: 'column', lg: 'row' }}
              spacing={1.5}
              alignItems={{ xs: 'stretch', lg: 'center' }}
              justifyContent="space-between"
            >
              <Box>
                <Typography variant="subtitle1" fontWeight={950}>
                  Verification work area
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Select the work queue, then use the table tools for search, filters, pagination, export, and drill-down review.
                </Typography>
              </Box>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="stretch" role="tablist">
                {workspaces.map((item) => (
                  <WorkspaceButton
                    key={item.key}
                    active={workspace === item.key}
                    icon={item.icon}
                    label={item.label}
                    description={item.description}
                    count={item.count}
                    onClick={() => setWorkspace(item.key)}
                  />
                ))}
              </Stack>
            </Stack>
          </Paper>

          {refreshing && (
            <Box sx={{ mb: 1.5 }}>
              <LinearProgress sx={{ borderRadius: 99 }} />
            </Box>
          )}

          <Fade in key={`${workspace}-${tableRefreshKey}`} timeout={220}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 1, md: 2 },
                borderRadius: 3,
                border: (currentTheme) => `1px solid ${alpha(currentTheme.palette.divider, 0.9)}`,
                bgcolor: (currentTheme) => alpha(currentTheme.palette.background.paper, 0.96),
                overflow: 'hidden'
              }}
            >
              <ActiveTable
                key={`${workspace}-${tableRefreshKey}`}
                allApplications={applications}
                onView={handleView}
              />
            </Paper>
          </Fade>

          <Divider sx={{ mt: 3, opacity: 0.6 }} />
        </Box>
      </Box>

      <HelpDialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        enableApplicationsTab={enableApplicationsTab}
      />
    </Box>
  );
}
