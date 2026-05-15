// src/pages/HomePage.jsx
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';

import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded';
import BarChartIcon from '@mui/icons-material/BarChart';
import HelpIcon from '@mui/icons-material/HelpOutline';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import RefreshIcon from '@mui/icons-material/Refresh';
import SecurityRoundedIcon from '@mui/icons-material/SecurityRounded';
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded';

import DashboardTable from 'modules/level-1-verification/tables/DashboardTable';
import pipelineMap from 'assets/images/eacop_client_background_image.png';
import useAuth from 'hooks/useAuth';

const PAYMENT_SLIP_URL =
  'https://ura.go.ug/en/domestic-taxes/make-a-payment/generate-a-payment-slip/';

const ROLE_GROUPS = Object.freeze({
  eacopVerifier: ['EACOP_approver', 'admin'],
  contractorVerifier: ['EACOP_L1_Client', 'admin']
});

const DASHBOARD_HINTS = Object.freeze({
  initial: 'Initialising your dashboard…',
  fetching: 'Fetching your latest applications and verification queue…',
  delayed:
    'This is taking longer than usual. You can keep waiting or reload the dashboard section.'
});

function normaliseRoles(roles = []) {
  return roles.filter(Boolean).map((role) => String(role).trim().toLowerCase());
}

function hasAnyRole(normalisedRoles, acceptedRoles) {
  return acceptedRoles.some((role) =>
    normalisedRoles.includes(String(role).trim().toLowerCase())
  );
}

const ServiceCard = memo(function ServiceCard({
  title,
  description,
  Icon,
  onClick,
  highlight = false,
  reducedMotion = false
}) {
  const theme = useTheme();

  return (
    <Card
      variant="outlined"
      sx={{
        width: '100%',
        height: '70%',
        minHeight: 80,
        borderRadius: 2.25,
        backgroundColor: theme.palette.background.paper,
        borderColor: highlight
          ? alpha(theme.palette.warning.main, 0.7)
          : alpha(theme.palette.primary.main, 0.14),
        boxShadow: '0 8px 20px rgba(15, 23, 42, 0.035)',
        transition: reducedMotion
          ? 'border-color 120ms ease, background-color 120ms ease'
          : 'transform 150ms ease, box-shadow 150ms ease, border-color 150ms ease',
        '&:hover': {
          transform: reducedMotion ? 'none' : 'translateY(-1px)',
          borderColor: alpha(theme.palette.primary.main, 0.38),
          boxShadow: '0 12px 26px rgba(15, 23, 42, 0.07)'
        }
      }}
    >
      <CardActionArea
        onClick={onClick}
        aria-label={`${title}. ${description}`}
        sx={{
          height: '100%',
          display: 'flex',
          alignItems: 'stretch'
        }}
      >
        <CardContent
          sx={{
            p: 1.45,
            height: '100%',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 1.15
          }}
        >
          <Box
            sx={{
              width: 38,
              height: 38,
              flex: '0 0 auto',
              display: 'grid',
              placeItems: 'center',
              borderRadius: 1.75,
              color: theme.palette.primary.main,
              bgcolor: alpha(theme.palette.primary.main, 0.075),
              border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`
            }}
          >
            <Icon sx={{ fontSize: 23 }} />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 900,
                color: 'text.primary',
                lineHeight: 1.15,
                fontSize: 14.5
              }}
            >
              {title}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                mt: 0.45,
                display: 'block',
                lineHeight: 1.4,
                fontSize: 12.2
              }}
            >
              {description}
            </Typography>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
});

const DashboardLoadingOverlay = memo(function DashboardLoadingOverlay({
  loading,
  hint,
  delayed,
  onRefresh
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
          theme.palette.mode === 'dark'
            ? alpha('#020617', 0.82)
            : alpha('#ffffff', 0.9),
        backdropFilter: 'blur(4px)'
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
          boxShadow: '0 20px 50px rgba(15, 23, 42, 0.12)'
        }}
      >
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={34} thickness={4.5} />

          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 850 }}>
              Loading dashboard
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.75, lineHeight: 1.65 }}
            >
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
                sx={{
                  alignSelf: 'center',
                  mt: 0.5,
                  borderRadius: 2,
                  fontWeight: 800,
                  textTransform: 'none'
                }}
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

  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardLoadingHint, setDashboardLoadingHint] = useState(DASHBOARD_HINTS.initial);
  const [dashboardDelayed, setDashboardDelayed] = useState(false);
  const [dashboardReloadKey, setDashboardReloadKey] = useState(0);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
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

  const services = useMemo(
    () => [
      {
        title: 'New Application',
        description: 'Start a new EACOP certificate application.',
        Icon: AddCircleOutlineIcon,
        onClick: () => navigate('/applications/new-application'),
        highlight: true
      },
      {
        title: 'Track',
        description: 'View submitted applications and certificate status.',
        Icon: BarChartIcon,
        onClick: () => navigate('/applications/all-applications')
      },
      {
        title: 'Pay PRN',
        description: 'Generate or pay a payment registration number.',
        Icon: ReceiptLongIcon,
        onClick: openPaymentSlip
      },
      {
        title: 'Help & FAQ',
        description: 'Open user guidance, templates, and support contacts.',
        Icon: HelpIcon,
        onClick: () => navigate('/applications/eacop-guide')
      }
    ],
    [navigate, openPaymentSlip]
  );

  const verificationActions = useMemo(
    () =>
      [
        canContractorVerify && {
          title: 'Contractor Verification',
          description: 'Start Level-1 contractor verification for submitted applications.',
          Icon: AssignmentTurnedInRoundedIcon,
          path: '/verifications/lvl1-verification'
        },
        canVerify && {
          title: 'EACOP Verification',
          description: 'Review EACOP transactions before approval.',
          Icon: VerifiedUserRoundedIcon,
          path: '/verifications/eacop-verification'
        }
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
            : alpha(theme.palette.primary.main, 0.025)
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
              theme.palette.mode === 'dark'
                ? alpha('#020617', 0.72)
                : alpha('#ffffff', 0.78)
          }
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
            filter: 'saturate(0.95) contrast(0.95)'
          }}
        />

      <Box
  sx={{
    position: 'relative',
    zIndex: 1,
    p: { xs: 1.25, md: 2.25 },
    maxWidth: 1320,
    mx: 'auto'
  }}
>
  <Grid container spacing={1.5} alignItems="stretch">
    <Grid item xs={12} md={3.2}>
              <Paper
                elevation={0}
               sx={{
  height: '100%',
  p: { xs: 1.5, md: 1.75 },
  borderRadius: 2.5,
  bgcolor: alpha(theme.palette.background.paper, 0.96),
  border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
  boxShadow: '0 12px 28px rgba(15, 23, 42, 0.06)'
}}
              >
                <Stack spacing={1.25} sx={{ height: '100%' }}>
                  <Stack spacing={1}>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Chip
                        size="small"
                        icon={<SecurityRoundedIcon />}
                        label="Secure URA-EACOP services"
                        sx={{
                          fontWeight: 800,
                          color: theme.palette.primary.main,
                          bgcolor: alpha(theme.palette.primary.main, 0.08)
                        }}
                      />

                     
                    </Stack>

                    <Typography
                      component="h1"
                      variant="h3"
                    sx={{
  mt: 0.15,
  fontWeight: 950,
  lineHeight: 1,
  color: theme.palette.primary.main,
  fontSize: { xs: 25, sm: 28, md: 30 },
  letterSpacing: -0.45
}}
                    >
                      URA-EACOP Tax Portal
                    </Typography>

                    <Box
                      sx={{
                        width: 150,
                        height: 4,
                        borderRadius: 999,
                        bgcolor: theme.palette.warning.main
                      }}
                    />

                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary' }}>
                      Apply, submit evidence, track progress, and complete PRN payments in one workspace.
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
                                boxShadow: '0 10px 22px rgba(15, 23, 42, 0.12)'
                              }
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
                  boxShadow: '0 18px 45px rgba(15, 23, 42, 0.06)'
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
                      Fast access to the four most used EACOP certificate actions.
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

                <Grid container spacing={1.75} alignItems="stretch">
                  {services.map((service) => (
                    <Grid
                      item
                      xs={12}
                      sm={6}
                      key={service.title}
                      sx={{
                        display: 'flex'
                      }}
                    >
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
              transition: reducedMotion ? 'none' : 'opacity 180ms ease'
            }}
          >
            <DashboardTable
              key={dashboardReloadKey}
              onLoadingChange={handleDashboardLoadingChange}
            />
          </Card>
        </Box>
      </Box>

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
          sx={{
            width: '100%',
            boxShadow: '0 12px 28px rgba(15, 23, 42, 0.18)'
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}