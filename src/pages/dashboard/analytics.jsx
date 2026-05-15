// src/pages/HomePage.jsx
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded';
import BarChartIcon from '@mui/icons-material/BarChart';
import CloseIcon from '@mui/icons-material/Close';
import EditDocumentIcon from '@mui/icons-material/EditNote';
import HelpIcon from '@mui/icons-material/HelpOutline';
import InsertDriveFileRoundedIcon from '@mui/icons-material/InsertDriveFileRounded';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import RefreshIcon from '@mui/icons-material/Refresh';
import SecurityRoundedIcon from '@mui/icons-material/SecurityRounded';
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded';
import VisibilityIcon from '@mui/icons-material/Visibility';

import DashboardTable from 'modules/level-1-verification/tables/DashboardTable';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';
import pipelineMap from 'assets/images/eacop_client_background_image.png';
import useAuth from 'hooks/useAuth';

const PAYMENT_SLIP_URL =
  'https://ura.go.ug/en/domestic-taxes/make-a-payment/generate-a-payment-slip/';

const DRAFT_PAGE_REQUEST = Object.freeze({
  page: 0,
  size: 20,
  sort: ['lastUpdatedOn,desc'],
});

const ROLE_GROUPS = Object.freeze({
  eacopVerifier: ['EACOP_approver', 'admin'],
  contractorVerifier: ['EACOP_L1_Client', 'admin'],
});

const DASHBOARD_HINTS = Object.freeze({
  initial: 'Initialising your dashboard…',
  fetching: 'Fetching your latest applications and verification queue…',
  delayed:
    'This is taking longer than usual. You can keep waiting or reload the dashboard section.',
});

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

function normaliseRoles(roles = []) {
  return roles.filter(Boolean).map((role) => String(role).trim().toLowerCase());
}

function hasAnyRole(normalisedRoles, acceptedRoles) {
  return acceptedRoles.some((role) =>
    normalisedRoles.includes(String(role).trim().toLowerCase())
  );
}

function extractArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.data?.content)) return payload.data.content;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
}

function formatDateTime(value) {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '—' : dateFormatter.format(parsed);
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
}

function getDraftId(draft) {
  return (
    draft?.id ||
    draft?.applicationId ||
    draft?.applicationID ||
    draft?.applicationNo ||
    draft?.applicationNumber ||
    draft?.referenceNo ||
    draft?.referenceNumber ||
    draft?.tin ||
    ''
  );
}

function getDraftReference(draft, fallbackIndex) {
  return (
    draft?.referenceNo ||
    draft?.referenceNumber ||
    draft?.applicationNo ||
    draft?.applicationNumber ||
    draft?.applicationReference ||
    draft?.tin ||
    `Draft ${fallbackIndex + 1}`
  );
}

function getDraftApplicant(draft) {
  return (
    draft?.applicantName ||
    draft?.clientName ||
    draft?.supplierName ||
    draft?.businessName ||
    draft?.taxpayerName ||
    draft?.createdBy ||
    'Applicant details pending'
  );
}

function getDraftStatus(draft) {
  return draft?.status || draft?.applicationStatus || draft?.stage || 'Draft';
}

function getDraftUpdatedDate(draft) {
  return (
    draft?.lastUpdatedOn ||
    draft?.updatedOn ||
    draft?.modifiedOn ||
    draft?.createdOn ||
    draft?.dateCreated
  );
}

const ServiceCard = memo(function ServiceCard({
  title,
  description,
  Icon,
  onClick,
  badge,
  highlight = false,
  reducedMotion = false,
}) {
  const theme = useTheme();

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        borderRadius: 3,
        backgroundColor: theme.palette.background.paper,
        borderColor: highlight
          ? alpha(theme.palette.warning.main, 0.75)
          : alpha(theme.palette.primary.main, 0.16),
        boxShadow: '0 10px 26px rgba(15, 23, 42, 0.04)',
        transition: reducedMotion
          ? 'border-color 120ms ease, background-color 120ms ease'
          : 'transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease',
        '&:hover': {
          transform: reducedMotion ? 'none' : 'translateY(-2px)',
          borderColor: alpha(theme.palette.primary.main, 0.42),
          boxShadow: '0 16px 36px rgba(15, 23, 42, 0.08)',
        },
      }}
    >
      <CardActionArea
        onClick={onClick}
        aria-label={`${title}. ${description}`}
        sx={{ height: '100%', alignItems: 'stretch' }}
      >
        <CardContent
          sx={{
            p: 2.25,
            height: '100%',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1.5,
          }}
        >
          <Box
            sx={{
              width: 44,
              height: 44,
              flex: '0 0 auto',
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2,
              color: theme.palette.primary.main,
              bgcolor: alpha(theme.palette.primary.main, 0.08),
              border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
            }}
          >
            <Badge
              invisible={!badge}
              color="warning"
              badgeContent={badge}
              max={99}
              anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              <Icon sx={{ fontSize: 26 }} />
            </Badge>
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1.2 }}
            >
              {title}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.65, lineHeight: 1.55 }}
            >
              {description}
            </Typography>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
});

const DraftsDialog = memo(function DraftsDialog({
  open,
  onClose,
  drafts,
  loading,
  error,
  onRefresh,
  onOpenDraft,
  fullScreen,
}) {
  const theme = useTheme();
  const hasDrafts = drafts.length > 0;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      fullScreen={fullScreen}
      aria-labelledby="drafts-dialog-title"
      PaperProps={{
        sx: {
          borderRadius: fullScreen ? 0 : 3,
          overflow: 'hidden',
        },
      }}
    >
      <DialogTitle
        id="drafts-dialog-title"
        sx={{
          py: 2,
          pr: 8,
          borderBottom: `1px solid ${theme.palette.divider}`,
          bgcolor: alpha(theme.palette.primary.main, 0.035),
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 40,
              height: 40,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2,
              color: theme.palette.primary.main,
              bgcolor: alpha(theme.palette.primary.main, 0.09),
            }}
          >
            <EditDocumentIcon fontSize="small" />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 850, lineHeight: 1.2 }}>
              Continue saved application
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Resume applications saved before submission.
            </Typography>
          </Box>
        </Stack>

        <IconButton
          aria-label="Close draft applications dialog"
          onClick={onClose}
          sx={{ position: 'absolute', right: 12, top: 12 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        {error && (
          <Alert severity="error" sx={{ borderRadius: 0 }}>
            {error}
          </Alert>
        )}

        {!error && loading && (
          <Box sx={{ p: 2.5 }}>
            <Stack spacing={1.25}>
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} variant="rounded" height={46} />
              ))}
            </Stack>
          </Box>
        )}

        {!error && !loading && hasDrafts && (
          <TableContainer>
            <Table size="small" aria-label="Saved application drafts">
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: alpha(theme.palette.primary.main, 0.04),
                    '& th': {
                      fontWeight: 850,
                      color: 'text.secondary',
                      borderBottomColor: theme.palette.divider,
                    },
                  }}
                >
                  <TableCell>Reference</TableCell>
                  <TableCell>Applicant</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Last updated</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {drafts.map((draft, index) => {
                  const draftId = getDraftId(draft);
                  const reference = getDraftReference(draft, index);

                  return (
                    <TableRow
                      hover
                      key={`${draftId || reference}-${index}`}
                      sx={{ '& td': { py: 1.35 } }}
                    >
                      <TableCell>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <InsertDriveFileRoundedIcon
                            fontSize="small"
                            sx={{ color: theme.palette.primary.main }}
                          />
                          <Typography variant="body2" sx={{ fontWeight: 800 }}>
                            {reference}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 260 }}>
                          {getDraftApplicant(draft)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={getDraftStatus(draft)}
                          sx={{
                            fontWeight: 800,
                            bgcolor: alpha(theme.palette.warning.main, 0.12),
                            color: theme.palette.warning.dark,
                          }}
                        />
                      </TableCell>
                      <TableCell>{formatDateTime(getDraftUpdatedDate(draft))}</TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<VisibilityIcon />}
                          onClick={() => onOpenDraft(draft)}
                        >
                          Open
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {!error && !loading && !hasDrafts && (
          <Box sx={{ py: 8, px: 3, textAlign: 'center' }}>
            <Box
              sx={{
                width: 58,
                height: 58,
                mx: 'auto',
                mb: 1.5,
                borderRadius: 3,
                display: 'grid',
                placeItems: 'center',
                color: theme.palette.primary.main,
                bgcolor: alpha(theme.palette.primary.main, 0.08),
              }}
            >
              <EditDocumentIcon />
            </Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 850 }}>
              No saved drafts found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
              Drafts will appear here after an application is saved before submission.
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: `1px solid ${theme.palette.divider}` }}>
        <Button onClick={onRefresh} startIcon={<RefreshIcon />} disabled={loading}>
          Refresh
        </Button>
        <Box sx={{ flex: 1 }} />
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
});

const DashboardLoadingOverlay = memo(function DashboardLoadingOverlay({
  loading,
  hint,
  delayed,
  onRefresh,
}) {
  const theme = useTheme();

  if (!loading) return null;

  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: 2,
        minHeight: 360,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        backgroundColor:
          theme.palette.mode === 'dark' ? alpha('#020617', 0.82) : alpha('#ffffff', 0.9),
        backdropFilter: 'blur(4px)',
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 3,
          maxWidth: 500,
          width: '100%',
          textAlign: 'center',
          bgcolor: theme.palette.background.paper,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.18)}`,
          boxShadow: '0 20px 50px rgba(15, 23, 42, 0.12)',
        }}
      >
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={34} thickness={4.5} />

          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 850 }}>
              Loading dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, lineHeight: 1.65 }}>
              {hint}
            </Typography>
          </Box>

          <Divider flexItem />

          <Stack spacing={0.75} sx={{ width: '100%' }}>
            <Typography variant="caption" color="text.secondary">
              Pulling recent applications, draft status, and verification tasks.
            </Typography>
            {delayed && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={onRefresh}
                sx={{ alignSelf: 'center', mt: 0.5 }}
              >
                Reload dashboard section
              </Button>
            )}
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
});

export default function HomePage() {
  const auth = useAuth();
  const user = auth?.user;
  const theme = useTheme();
  const navigate = useNavigate();
  const fullScreenDialog = useMediaQuery(theme.breakpoints.down('sm'));
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const normalisedRoles = useMemo(() => normaliseRoles(user?.roles || []), [user?.roles]);
  const canVerify = useMemo(
    () => hasAnyRole(normalisedRoles, ROLE_GROUPS.eacopVerifier),
    [normalisedRoles]
  );
  const canContractorVerify = useMemo(
    () => hasAnyRole(normalisedRoles, ROLE_GROUPS.contractorVerifier),
    [normalisedRoles]
  );

  const displayName =
    user?.fullName || user?.name || user?.preferred_username || user?.username || 'User';

  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardLoadingHint, setDashboardLoadingHint] = useState(DASHBOARD_HINTS.initial);
  const [dashboardDelayed, setDashboardDelayed] = useState(false);
  const [dashboardReloadKey, setDashboardReloadKey] = useState(0);

  const [draftsModalOpen, setDraftsModalOpen] = useState(false);
  const [draftList, setDraftList] = useState([]);
  const [loadingDrafts, setLoadingDrafts] = useState(false);
  const [draftError, setDraftError] = useState('');
  const [draftReloadKey, setDraftReloadKey] = useState(0);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info',
  });

  const openSnackbar = useCallback((message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const closeSnackbar = useCallback((event, reason) => {
    if (reason === 'clickaway') return;
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  const handleDashboardLoadingChange = useCallback((isLoading) => {
    const loading = Boolean(isLoading);
    setDashboardLoading(loading);

    if (!loading) {
      setDashboardDelayed(false);
      setDashboardLoadingHint(DASHBOARD_HINTS.initial);
    }
  }, []);

  const reloadDashboard = useCallback(() => {
    setDashboardDelayed(false);
    setDashboardLoading(true);
    setDashboardLoadingHint(DASHBOARD_HINTS.initial);
    setDashboardReloadKey((current) => current + 1);
    openSnackbar('Reloading dashboard section…', 'info');
  }, [openSnackbar]);

  const openPaymentSlip = useCallback(() => {
    const openedWindow = window.open(PAYMENT_SLIP_URL, '_blank', 'noopener,noreferrer');

    if (openedWindow) {
      openedWindow.opener = null;
      return;
    }

    openSnackbar('The payment page could not open. Please allow pop-ups and try again.', 'warning');
  }, [openSnackbar]);

  const openDraftsModal = useCallback(() => {
    setDraftsModalOpen(true);
  }, []);

  const closeDraftsModal = useCallback(() => {
    setDraftsModalOpen(false);
  }, []);

  const refreshDrafts = useCallback(() => {
    setDraftReloadKey((current) => current + 1);
  }, []);

  const openDraft = useCallback(
    (draft) => {
      const draftId = getDraftId(draft);
      setDraftsModalOpen(false);
      navigate('/applications/new-application', {
        state: {
          mode: 'resume-draft',
          draftId,
          draft,
        },
      });
    },
    [navigate]
  );

  useEffect(() => {
    if (!dashboardLoading) return undefined;

    setDashboardDelayed(false);
    setDashboardLoadingHint(DASHBOARD_HINTS.initial);

    const fetchingTimer = window.setTimeout(() => {
      setDashboardLoadingHint(DASHBOARD_HINTS.fetching);
    }, 4500);

    const delayedTimer = window.setTimeout(() => {
      setDashboardDelayed(true);
      setDashboardLoadingHint(DASHBOARD_HINTS.delayed);
    }, 12000);

    return () => {
      window.clearTimeout(fetchingTimer);
      window.clearTimeout(delayedTimer);
    };
  }, [dashboardLoading, dashboardReloadKey]);

  useEffect(() => {
    if (!draftsModalOpen) return undefined;

    let active = true;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;

    async function loadDrafts() {
      setLoadingDrafts(true);
      setDraftError('');

      try {
        const response = await ApplicationsApis.getApplicationDrafts(
          DRAFT_PAGE_REQUEST,
          controller?.signal
        );

        if (!active) return;
        setDraftList(extractArray(response));
      } catch (error) {
        if (!active) return;

        if (error?.name === 'AbortError' || error?.code === 'ERR_CANCELED') return;

        const message = getErrorMessage(error);
        setDraftError(message);
        openSnackbar('Failed to load saved drafts.', 'error');
      } finally {
        if (active) setLoadingDrafts(false);
      }
    }

    loadDrafts();

    return () => {
      active = false;
      controller?.abort();
    };
  }, [draftsModalOpen, draftReloadKey, openSnackbar]);

  const services = useMemo(
    () => [
      {
        title: 'New Application',
        description: 'Start a new EACOP certificate application.',
        Icon: AddCircleOutlineIcon,
        onClick: () => navigate('/applications/new-application'),
        highlight: true,
      },
      {
        title: 'Continue Draft',
        description: 'Resume an application saved before submission.',
        Icon: EditDocumentIcon,
        onClick: openDraftsModal,
        badge: draftList.length || undefined,
      },
      {
        title: 'Track Progress',
        description: 'View submitted applications and certificate status.',
        Icon: BarChartIcon,
        onClick: () => navigate('/applications/all-applications'),
      },
      {
        title: 'Pay PRN',
        description: 'Generate or pay a payment registration number.',
        Icon: ReceiptLongIcon,
        onClick: openPaymentSlip,
      },
      {
        title: 'Help & FAQ',
        description: 'Open user guidance, templates, and support contacts.',
        Icon: HelpIcon,
        onClick: () => navigate('/applications/eacop-guide'),
      },
    ],
    [draftList.length, navigate, openDraftsModal, openPaymentSlip]
  );

  const verificationActions = useMemo(
    () =>
      [
        canContractorVerify && {
          title: 'Contractor Verification',
          description: 'Start Level-1 contractor verification for submitted applications.',
          Icon: AssignmentTurnedInRoundedIcon,
          path: '/verifications/lvl1-verification',
        },
        canVerify && {
          title: 'EACOP Verification',
          description: 'Review EACOP transactions before approval.',
          Icon: VerifiedUserRoundedIcon,
          path: '/verifications/eacop-verification',
        },
      ].filter(Boolean),
    [canContractorVerify, canVerify]
  );

  return (
    <Box
      sx={{
        minHeight: '100%',
        pb: 4,
        bgcolor:
          theme.palette.mode === 'dark'
            ? theme.palette.background.default
            : alpha(theme.palette.primary.main, 0.025),
      }}
    >
      <Box
        component="section"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
          bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.12 : 0.045),
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            bgcolor:
              theme.palette.mode === 'dark' ? alpha('#020617', 0.72) : alpha('#ffffff', 0.78),
          },
        }}
      >
        <Box
          component="img"
          src={pipelineMap}
          alt="EACOP pipeline map"
          loading="eager"
          decoding="async"
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: theme.palette.mode === 'dark' ? 0.18 : 0.25,
            pointerEvents: 'none',
            filter: 'saturate(0.95) contrast(0.95)',
          }}
        />

        <Box sx={{ position: 'relative', zIndex: 1, p: { xs: 2, md: 4 }, maxWidth: 1280, mx: 'auto' }}>
          <Grid container spacing={2.5} alignItems="stretch">
            <Grid item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={{
                  height: '100%',
                  p: { xs: 2.25, md: 2.75 },
                  borderRadius: 3,
                  bgcolor: alpha(theme.palette.background.paper, 0.96),
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.14)}`,
                  boxShadow: '0 18px 45px rgba(15, 23, 42, 0.08)',
                }}
              >
                <Stack spacing={2.25} sx={{ height: '100%' }}>
                  <Stack spacing={1}>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Chip
                        size="small"
                        icon={<SecurityRoundedIcon />}
                        label="Secure EACOP services"
                        sx={{
                          fontWeight: 800,
                          color: theme.palette.primary.main,
                          bgcolor: alpha(theme.palette.primary.main, 0.08),
                        }}
                      />
                      <Chip
                        size="small"
                        label="Online"
                        sx={{ fontWeight: 800, bgcolor: alpha(theme.palette.success.main, 0.1) }}
                      />
                    </Stack>

                    <Box>
                   
                      <Typography
                        component="h1"
                        variant="h3"
                        sx={{
                          mt: 0.25,
                          fontWeight: 900,
                          lineHeight: 1.05,
                          color: theme.palette.primary.main,
                          fontSize: { xs: 32, sm: 38, md: 42 },
                        }}
                      >
                        URA-EACOP Tax Portal
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        width: 84,
                        height: 5,
                        borderRadius: 999,
                        bgcolor: theme.palette.warning.main,
                      }}
                    />

                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary' }}>
                      Apply, submit evidence, track progress, and complete PRN payments in one workspace.
                    </Typography>

                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                      Built for secure certificate processing with clear tasks, visible status, and role-based verification access.
                    </Typography>
                  </Stack>

                  <Divider />

                  <Stack spacing={1.25} sx={{ mt: 'auto' }}>
                    {verificationActions.length > 0 ? (
                      verificationActions.map(({ title, description, Icon, path }) => (
                        <Tooltip key={title} title={description} placement="top" arrow>
                          <Button
                            variant="contained"
                            fullWidth
                            startIcon={<Icon />}
                            onClick={() => navigate(path)}
                            sx={{
                              py: 1.1,
                              borderRadius: 2,
                              fontWeight: 850,
                              textTransform: 'none',
                              boxShadow: 'none',
                              bgcolor: theme.palette.primary.main,
                              '&:hover': {
                                bgcolor: theme.palette.primary.dark,
                                boxShadow: '0 10px 22px rgba(15, 23, 42, 0.12)',
                              },
                            }}
                          >
                            {title}
                          </Button>
                        </Tooltip>
                      ))
                    ) : (
                      <Alert severity="info" variant="outlined" sx={{ borderRadius: 2 }}>
                        Standard applicant access is active for this profile.
                      </Alert>
                    )}
                  </Stack>
                </Stack>
              </Paper>
            </Grid>

            <Grid item xs={12} md={8}>
              <Paper
                elevation={0}
                sx={{
                  height: '100%',
                  p: { xs: 2, md: 2.75 },
                  borderRadius: 3,
                  bgcolor: alpha(theme.palette.background.paper, 0.97),
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
                  boxShadow: '0 18px 45px rgba(15, 23, 42, 0.06)',
                }}
              >
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={1.5}
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  justifyContent="space-between"
                  sx={{ mb: 2 }}
                >
                  <Box>
                    <Typography component="h2" variant="h5" sx={{ fontWeight: 900 }}>
                      Key services
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                      Fast access to the most used EACOP certificate actions.
                    </Typography>
                  </Box>

                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<RefreshIcon />}
                    onClick={reloadDashboard}
                    sx={{ borderRadius: 2, fontWeight: 800, textTransform: 'none' }}
                  >
                    Refresh dashboard
                  </Button>
                </Stack>

                <Grid container spacing={1.75}>
                  {services.map((service) => (
                    <Grid item xs={12} sm={6} lg={service.title === 'Help & FAQ' ? 12 : 6} key={service.title}>
                      <ServiceCard {...service} reducedMotion={reducedMotion} />
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </Box>

      <Box component="section" sx={{ maxWidth: 1280, mx: 'auto', px: { xs: 2, md: 4 }, mt: 3 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
          sx={{ mb: 1.5 }}
        >
          <Box>
            <Typography component="h2" variant="h5" sx={{ fontWeight: 900 }}>
              Application dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
              Recent applications, action items, and verification progress.
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={reloadDashboard}
            sx={{ borderRadius: 2, fontWeight: 800, textTransform: 'none' }}
          >
            Refresh
          </Button>
        </Stack>

        <Box sx={{ position: 'relative', minHeight: 360 }}>
          <DashboardLoadingOverlay
            loading={dashboardLoading}
            hint={dashboardLoadingHint}
            delayed={dashboardDelayed}
            onRefresh={reloadDashboard}
          />

          <Card
            variant="outlined"
            sx={{
              borderRadius: 3,
              overflow: 'hidden',
              bgcolor: theme.palette.background.paper,
              borderColor: alpha(theme.palette.primary.main, 0.12),
              boxShadow: '0 18px 45px rgba(15, 23, 42, 0.06)',
              opacity: dashboardLoading ? 0.62 : 1,
              transition: reducedMotion ? 'none' : 'opacity 180ms ease',
            }}
          >
            <DashboardTable
              key={dashboardReloadKey}
              onLoadingChange={handleDashboardLoadingChange}
            />
          </Card>
        </Box>
      </Box>

      <DraftsDialog
        open={draftsModalOpen}
        onClose={closeDraftsModal}
        drafts={draftList}
        loading={loadingDrafts}
        error={draftError}
        onRefresh={refreshDrafts}
        onOpenDraft={openDraft}
        fullScreen={fullScreenDialog}
      />

      <Snackbar
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        open={snackbar.open}
        autoHideDuration={4200}
        onClose={closeSnackbar}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%', boxShadow: '0 12px 28px rgba(15, 23, 42, 0.18)' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
