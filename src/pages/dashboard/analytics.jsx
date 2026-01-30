// src/pages/HomePage.jsx
import React, { useState, useEffect, useMemo } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import HourglassBottomRoundedIcon from '@mui/icons-material/HourglassBottomRounded';
import {
  Box, Grid, Paper, Typography, useTheme, useMediaQuery, Button, Card, CardActionArea, CardContent,
  Dialog, DialogActions, DialogContent, DialogTitle, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, IconButton, CircularProgress, Backdrop, Snackbar, Alert, Tooltip,
  Chip, Badge, Divider, TextField, InputAdornment, Stack, Skeleton
} from '@mui/material';
import { Slide } from '@mui/material';
import InsertDriveFileRoundedIcon from '@mui/icons-material/InsertDriveFileRounded';
import { alpha, keyframes } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { Add as AddIcon, Refresh as RefreshIcon, HelpOutline as HelpIcon } from '@mui/icons-material';
import EditDocumentIcon from '@mui/icons-material/EditNote';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import DescriptionIcon from '@mui/icons-material/Description';
import BarChartIcon from '@mui/icons-material/BarChart';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';

import DashboardTable from 'modules/level-1-verification/tables/DashboardTable'
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';
import pipelineMap from 'assets/images/eacop_client_background_image.png';
import useAuth from 'hooks/useAuth';

const EXPIRY_HOURS = 12;
const steps = [
  'Application Purpose',
  'Supplier Details',
  'Applicant/Client',
  'Contract Details',
  'Transaction Details',
  'Attachments',
  'Preview & Submit'
];



const shimmer = keyframes`
  0% { background-position: 0% 50% }
  50% { background-position: 100% 50% }
  100% { background-position: 0% 50% }
`;

export default function HomePage() {
  const { user } = useAuth();
  const roles = user?.roles || [];
  const canVerify = roles.includes('EACOP_approver') || roles.includes('admin');
  const canContractorVerify = roles.includes('EACOP_L1_Client') || roles.includes('admin');
  const theme = useTheme();
  const nav = useNavigate();
  const downSm = useMediaQuery(theme.breakpoints.down('sm'));

  const [draftsModalOpen, setDraftsModalOpen] = useState(false);

  const [refreshToggle, setRefreshToggle] = useState(false);
 
  // Dashboard loading state
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardLoadingHint, setDashboardLoadingHint] = useState(
    'Initialising your dashboard…'
  );

  // Progressively update the hint if loading takes longer
  useEffect(() => {
    if (!dashboardLoading) return;

    setDashboardLoadingHint('Initialising your dashboard…');

    const t1 = setTimeout(() => {
      setDashboardLoadingHint(
        'Fetching your latest applications and verification queue…'
      );
    }, 5000);

    const t2 = setTimeout(() => {
      setDashboardLoadingHint(
        'This is taking longer than usual. Please check your internet connection or try refreshing the page.'
      );
    }, 7000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [dashboardLoading]);

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const openSnackbar = (message, severity = 'success') => setSnackbar({ open: true, message, severity });
  const closeSnackbar = () => setSnackbar((prev) => ({ ...prev, open: false }));

  const formatDate = (isoString) => {
    if (!isoString) return '—';
    const d = new Date(isoString);
    return d.toLocaleString();
  };

  


  
  useEffect(() => {
    if (!draftsModalOpen) return;
    setLoadingDrafts(true);
    ApplicationsApis.getApplicationDrafts({ page: 0, size: 20, sort: ['lastUpdatedOn,desc'] })
      .then((data) => {
        const arrayData = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);
        setDraftList(arrayData);
      })
      .catch((err) => {
        console.error('[HomePage] Failed to fetch drafts:', err);
        openSnackbar('Failed to load drafts.', 'error');
      })
      .finally(() => setLoadingDrafts(false));
  }, [draftsModalOpen, refreshToggle]);





  const services = [
    {
      title: 'New Application',
      Icon: AddCircleOutlineIcon,
      desc: 'Initiate a New Certificate Application.',
      onClick: () => nav('/applications/new-application'),
      highlight: true
    },
   
    {
      title: 'Help & FAQ',
      Icon: HelpIcon,
      desc: 'User guide, templates and contacts.',
      onClick: () => nav('/applications/eacop-guide')
    },
    {
      title: 'Track Progress',
      Icon: BarChartIcon,
      desc: 'Track application status.',
      onClick: () => nav('/applications/all-applications')
    },
    {
      title: 'Pay PRN',
      Icon: ReceiptLongIcon,
      desc: 'Generate and pay a PRN.',
      onClick: () => window.open('https://ura.go.ug/en/domestic-taxes/make-a-payment/generate-a-payment-slip/', '_blank')
    }
  ];


  return (
    <>
     
      <Box sx={{ position: 'relative', overflow: 'hidden' }}>
        <Box
          component="img"
          src={pipelineMap}
          alt="EACOP pipeline map"
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.85,
            pointerEvents: 'none',
            zIndex: -1,
            filter: 'saturate(1.1) contrast(0.95)'
          }}
        />
        <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: 'auto' }}>
          <Grid container spacing={2} alignItems="flex-start">
            <Grid item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  backdropFilter: 'blur(10px)',
                  backgroundColor: alpha(theme.palette.background.paper, 0.6),
                  border: `1px solid ${alpha('#fff', 0.25)}`
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 700 }}>Welcome to</Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, color: theme.palette.primary.main }}>
                URA-EACOP Tax Portal
              </Typography>
              <Box sx={{ width: 100, height: 6, bgcolor: theme.palette.primary.main, my: 1, borderRadius: 3 }} />
              <Typography variant="subtitle1" gutterBottom>
                Your gateway to managing EACOP certificates online
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Easily apply, upload documents, track status, and pay fees—all in one secure portal.
              </Typography>
               

             

                <Divider sx={{ my: 2 }} />

              



<Stack spacing={1}>
  {canContractorVerify && (
    <Tooltip
      title="Start Level-1 contractor verification for submitted applications."
      placement="top"
      arrow
    >
      <Button
        variant="contained"
        fullWidth
        sx={{
          background: 'linear-gradient(93deg,#2463eb 20%,#1976d2 100%)',
          fontWeight: 600,
          fontSize: 14,
          borderRadius: 2
        }}
        onClick={() => nav('/verifications/lvl1-verification')}
      >
        Contractor Verification
      </Button>
    </Tooltip>
  )}

  {canVerify && (
    <Tooltip
      title="Perform EACOP verification and review transactions before approval."
      placement="top"
      arrow
    >
      <Button
        variant="contained"
        fullWidth
        sx={{
          background: 'linear-gradient(93deg,#2463eb 20%,#1976d2 100%)',
          fontWeight: 600,
          fontSize: 14,
          borderRadius: 2
        }}
        onClick={() => nav('/verifications/eacop-verification')}
      >
        EACOP Verification
      </Button>
    </Tooltip>
  )}
</Stack>

              </Paper>
            </Grid>

         
            <Grid item xs={12} md={8}>
              <Paper
                sx={{
                  p: 3,
                  borderRadius: 3,
                  background: theme.palette.grey[50],
                  backgroundImage:
                    'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.05) 0, rgba(0,0,0,0.05) 1px, transparent 1px, transparent 16px)'
                }}
              >
                <Typography variant="h5" sx={{ fontWeight: 700 }} align="center" gutterBottom>
                  Key Services
                </Typography>

                <Grid container spacing={2}>
                  {services.map(({ title, Icon, desc, onClick, badge, highlight }) => (
                    <Grid item xs={12} sm={6} key={title}>
                      <Card
                        sx={{
                          position: 'relative',
                          borderRadius: 2,
                          backgroundColor: alpha(theme.palette.common.white, 0.13),
                          border: highlight ? `2px solid #FFEB3B` : `1px solid ${alpha(theme.palette.primary.light, 0.25)}`,
                          boxShadow: 0,
                          transition: 'transform 0.2s, box-shadow 0.3s, background 0.3s, border-color .3s',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: '0 4px 24px 0 rgba(33, 150, 243, 0.10)',
                            background: `linear-gradient(500deg,
                              ${alpha(theme.palette.primary.light, 0.45)} 0%,
                              ${alpha(theme.palette.primary.light, 0.18)} 100%
                            )`,
                            borderColor: theme.palette.primary.light
                          }
                        }}
                      >
                        <CardActionArea onClick={onClick}>
                          <CardContent sx={{ display: 'flex', alignItems: 'flex-start' }}>
                            <Box
                              sx={{
                                p: 1,
                                mr: 2,
                                borderRadius: 1,
                                bgcolor: alpha(theme.palette.primary.light, 0.22)
                              }}
                            >
                              <Badge
                                invisible={!badge}
                                color="warning"
                                badgeContent={badge}
                                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                              >
                                <Icon sx={{ fontSize: 32, color: theme.palette.primary.main }} />
                              </Badge>
                            </Box>
                            <Box>
                              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.25 }}>
                                {title}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {desc}
                              </Typography>
                            </Box>
                          </CardContent>
                        </CardActionArea>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </Box>

    
           <Box sx={{ height: 32 }} />

      {/* Dashboard section with informative loader */}
      <Box sx={{ position: 'relative' }}>
        {dashboardLoading && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              px: 2,
              background:
                theme.palette.mode === 'dark'
                  ? alpha('#000', 0.75)
                  : 'rgba(255,255,255,0.85)',
              backdropFilter: 'blur(4px)',
            }}
          >
            <Paper
              elevation={3}
              sx={{
                p: 3,
                borderRadius: 3,
                maxWidth: 480,
                width: '100%',
                textAlign: 'center',
                background:
                  theme.palette.mode === 'dark'
                    ? alpha('#111827', 0.98)
                    : alpha('#ffffff', 0.98),
                border: (t) => `1px solid ${alpha(t.palette.primary.light, 0.35)}`,
              }}
            >
              <Stack spacing={2} alignItems="center">
                <CircularProgress size={32} thickness={5} />

                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Loading dashboard…
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ lineHeight: 1.6 }}
                >
                  {dashboardLoadingHint}
                </Typography>

                <Divider flexItem sx={{ my: 1 }} />

                <Stack spacing={0.5}>
                  <Typography variant="caption" color="text.secondary">
                    • Pulling your recent applications and verification tasks
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    • If this persists, you can refresh the page or try again later
                  </Typography>
                </Stack>
              </Stack>
            </Paper>
          </Box>
        )}

        <Card
          sx={{
            borderRadius: 3,
            boxShadow: '0 2px 12px rgba(24,68,136,0.06)',
            opacity: dashboardLoading ? 0.6 : 1,
            transition: 'opacity 0.25s ease',
          }}
        >
          {/* 🔹 Pass a callback so DashboardTable can toggle the loader */}
          <DashboardTable onLoadingChange={setDashboardLoading} />
        </Card>
      </Box>


     
     

      <Snackbar
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={closeSnackbar}
      >
        <Alert onClose={closeSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}
