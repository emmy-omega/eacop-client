// src/modules/applications/pages/AllApplications.jsx
import React, { useEffect, useState, useMemo } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Paper
} from '@mui/material';
import Tooltip from '@mui/material/Tooltip';
import Fab from '@mui/material/Fab';
import { useNavigate } from 'react-router-dom';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import { useTheme, alpha } from '@mui/material/styles';
import useAuth from 'hooks/useAuth';
import heroImg from 'assets/images/eacop_client_background_image.png';
import pipelineMap from 'assets/images/eacop_client_background_image.png';
import LoadingErrorSnackbar from '../modals/LoadingErrorSnackbar';
import ApplicationsApis from '../apis/ApplicationsApis';
import ApprovedApplicationsTable from 'modules/eacop-verification/tables/ApprovedApplicationsTable';

const STATUSES = [
  'DRAFTED',
  'SUBMITTED',
  'CONTRACTOR_VERIFIED',
  'CONTRACTOR_REJECTED',
  'CONFIRMED',
  'RECOMMENDED',
  'NOT_RECOMMENDED',
  'VERIFIED',
  'CLARIFICATION_REQUESTED',
  'RE_VERIFIED',
  'REJECTED',
  'APPROVED'
];
function BackToDashboardFab({ onClick }) {
  return (
    <Tooltip title="Back to Dashboard" arrow placement="right">
      <Fab
        onClick={onClick}
        size="medium"
        aria-label="Back to Dashboard"
        sx={{
          position: 'fixed',
          top: { xs: 76, md: 88 },          // sits below your fixed header
          left: { xs: 12, md: 20 },
          zIndex: (t) => t.zIndex.drawer,   // stays UNDER Backdrop during submit
          bgcolor: 'background.paper',
          color: 'text.primary',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: 6,
          transition: 'transform .2s ease, background .2s ease',
          '&:hover': {
            transform: 'translateY(-1px)',
            bgcolor: 'primary.main',
            color: 'primary.contrastText'
          }
        }}
      >
        <DashboardRoundedIcon />
      </Fab>
    </Tooltip>
  );
}
function AllApplications() {
  const navigate = useNavigate();
  const theme = useTheme();
   const { user, isLoggedIn, logout } = useAuth();

  const [allApps, setAllApps] = useState([]);
  const [counts, setCounts]   = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [showErr, setShowErr] = useState(false);

  // ---- Hooks MUST be before any early return ----
  const supplierNames = useMemo(
    () => [...new Set(allApps.map(a => a?.supplierDetails?.legalName).filter(Boolean))],
    [allApps]
  );
  const fullName = [user.firstName]
  .filter(Boolean)
  .join(' ') || user.username;
  const title = supplierNames.length === 1
    ? `ALL APPLICATIONS BY ${supplierNames[0]}`
    : 'ALL APPLICATIONS';

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const payload = await ApplicationsApis.getMyApplications2({ status: 'open', page: 0, size: 10000 });
        const data = Array.isArray(payload) ? payload : payload?.content || [];
        if (!active) return;

        setAllApps(data);

        const init = Object.fromEntries(STATUSES.map(s => [s, 0]));
        const tally = data.reduce((acc, app) => {
          if (acc[app.status] !== undefined) acc[app.status] += 1;
          return acc;
        }, init);
        setCounts(tally);
      } catch (e) {
        console.error(e);
        if (active) setError(
          'We could not retrieve your application records right now. ' +
          'Please check your connection and try again. ' +
          'If the problem persists, contact the URA IT Help Desk and quote “APP‑FETCH‑ERR”.'
        );
        setShowErr(true);

      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <Box textAlign="center" mt={8}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box textAlign="center" mt={8}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
    <>
    <BackToDashboardFab onClick={() => navigate('/dashboard')} />
    <Box>
      {/* Banner */}
      <Box
        sx={{
          position: 'relative',
          height: { xs: 40, md: 80 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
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
            background: `linear-gradient(to bottom, transparent 20%, ${alpha(
              theme.palette.background.paper,
              0.9
            )} 100%)`,
            zIndex: -1
          }}
        />
       <Typography variant="h4" fontWeight={800} color="primary" sx={{ textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}>
  {fullName} {' '} Applications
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

      {/* Content */}
      <Box sx={{ maxWidth: 1800, mx: 'auto', px: { xs: 2, md: 4 } }}>
        <Grid container spacing={2} sx={{ mb: 2 }}>
          {STATUSES.map((status) => (
            <Grid item xs={6} sm={3} md={2} lg={2} key={status}>
              <Card
                elevation={3}
                sx={{
                  height: 60,
                  display: 'flex',
                  alignItems: 'center',
                  boxShadow: 3,
                  borderRadius: 2
                }}
              >
                <CardContent
                  sx={{
                    p: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1.5,
                    width: '100%',
                    '&:last-child': { pb: 1 }
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{ textTransform: 'uppercase', fontSize: '0.75rem', flexGrow: 1 }}
                  >
                    {status.replace(/_/g, ' ')}
                  </Typography>

                  <Box
                    sx={{
                      width: 2,
                      height: 28,
                      background: (t) =>
                        `linear-gradient(180deg, ${t.palette.primary.light}, ${t.palette.primary.main})`,
                      borderRadius: 1
                    }}
                  />

                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {counts[status] ?? 0}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Paper elevation={2} sx={{ p: 2, mb: 4 }}>
          <ApprovedApplicationsTable />
        </Paper>
      </Box>
    </Box>
    
    <LoadingErrorSnackbar
    open={showErr}
    message={error}
    onClose={() => setShowErr(false)}
  />
  </>
  );
}

export default React.memo(AllApplications);
