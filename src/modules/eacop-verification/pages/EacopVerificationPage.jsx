
import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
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
  Card,
  CardActionArea,
} from '@mui/material';
import {
  HelpOutline as HelpIcon,
  AssignmentInd as AssignmentIndIcon,
  ListAlt as ListAltIcon,
} from '@mui/icons-material';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import NoteAddOutlinedIcon from '@mui/icons-material/NoteAddOutlined';
import FolderSharedOutlinedIcon from '@mui/icons-material/FolderSharedOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import UpdateIcon from '@mui/icons-material/Update';
import { LoadingButton } from '@mui/lab';

import pipelineMap from 'assets/images/eacop_client_background_image.png';
import heroImg from 'assets/images/eacop_client_background_image.png';
import { useNavigate } from 'react-router-dom';

import EacopVerificationTable from '../tables/EacopVerificationTable';
import MyApplicationsTable from '../tables/MyApplicationsTable';
import { getAllApplications } from 'modules/level-1-verification/VerificationApis';

const filterMeta = {
  assigned: {
    label: 'EACOP ASSIGNMENTS',
    icon: <AssignmentIndIcon fontSize="small" />,
    Comp: EacopVerificationTable,
  },
  // applications: {
  //   label: 'MY APPLICATIONS',
  //   icon: <ListAltIcon fontSize="small" />,
  //   Comp: MyApplicationsTable,
  // },
};


const normalizeStatus = (status) => {
  if (status == null) return '';
  if (typeof status === 'string') return status.trim().toUpperCase();
  if (typeof status === 'object') {
    const v = status.name ?? status.code ?? status.value ?? status.status ?? '';
    return String(v).trim().toUpperCase();
  }
  return String(status).trim().toUpperCase();
};
const isSubmittedStatus = (s) => {
  const up = normalizeStatus(s);
  return up === 'SUBMITTED' || up === 'PENDING';
};

export default function EacopVerificationDashboardAlt() {
  const theme = useTheme();
  const nav = useNavigate();

  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('assigned');
  const [helpOpen, setHelpOpen] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [nowTick, setNowTick] = useState(Date.now()); 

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
      setApps([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  const timeAgo = (d) => {
    if (!d) return '—';
    const diff = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
    if (diff < 45) return 'just now';
    const m = Math.floor(diff / 60);
    if (m < 60) return `${m} min ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} hr ago`;
    const days = Math.floor(h / 24);
    return `${days}d ago`;
  };

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await load();
    } finally {
      setRefreshing(false);
    }
  };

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
    
      <Box
        sx={{
          position: 'relative',
          height: { xs: 64, md: 112 },
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 2,
          px: { xs: 2, md: 4 },
          pb: 1.5,
          borderBottom: (t) => `1px solid ${t.palette.divider}`,
          background:
            'linear-gradient(180deg, rgba(30,79,145,0.06) 0%, rgba(126,200,241,0.04) 100%)',
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="h3"
            fontWeight={900}
            color="primary"
            sx={{
              letterSpacing: 0.2,
              textShadow: '0 1px 2px rgba(0,0,0,0.08)',
              lineHeight: 1.1,
            }}
          >
            EACOP Verification Dashboard
          </Typography>

          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
            <Chip
              size="small"
              icon={<AccessTimeIcon sx={{ fontSize: 16 }} />}
              label={lastUpdated ? `Last updated ${timeAgo(lastUpdated)}` : 'Last updated —'}
              sx={{
                bgcolor: (t) => t.palette.grey[100],
                borderRadius: 1.5,
              }}
            />
            {lastUpdated && (
              <Typography variant="caption" color="text.secondary" noWrap>
                {new Date(lastUpdated).toLocaleString()}
              </Typography>
            )}
          </Stack>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          <Tooltip title="Refresh data">
            <span>
              <LoadingButton
                onClick={onRefresh}
                loading={refreshing}
                loadingPosition="start"
                startIcon={<UpdateIcon />}
                variant="outlined"
                sx={{ borderRadius: 2 }}
              >
                Refresh
              </LoadingButton>
            </span>
          </Tooltip>
        </Stack>
      </Box>

 
      <Box
        component="img"
        src={pipelineMap}
        alt=""
        sx={{
          position: 'absolute',
          inset: 0,
          top: 112,
          width: '100%',
          height: 'calc(100% - 112px)',
          objectFit: 'cover',
          opacity: 0.25,
          pointerEvents: 'none',
          zIndex: -1,
        }}
      />

      <Box sx={{ maxWidth: 1800, mx: 'auto', px: { xs: 2, md: 4 }, pb: 6, pt: 2 }}>
       
        <Grid container spacing={2} mb={2}>
          {[
            {
              label: 'Dashboard / Home',
              sub: 'Overview & widgets',
              icon: <HomeOutlinedIcon />,
              to: '/dashboard',
              color: theme.palette.primary.main,
            },
            {
              label: 'New Application',
              sub: 'Start a fresh submission',
              icon: <NoteAddOutlinedIcon />,
              to: '/applications/new-application',
              color: theme.palette.success.main,
            },
            {
              label: 'My Applications',
              sub: 'View or track your apps',
              icon: <FolderSharedOutlinedIcon />,
              to: '/applications/all-applications',
              color: theme.palette.info.main,
            },
          ].map((a) => (
            <Grid item key={a.to} xs={12} sm={6} md={4}>
              <Card
                elevation={2}
                sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
                  background: alpha(a.color, 0.07),
                  border: `1px solid ${alpha(a.color, 0.22)}`,
                }}
              >
                <CardActionArea
                  onClick={() => nav(a.to)}
                  sx={{
                    p: 2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      display: 'grid',
                      placeItems: 'center',
                      borderRadius: 2,
                      bgcolor: alpha(a.color, 0.18),
                      color: a.color,
                      flexShrink: 0,
                    }}
                  >
                    {a.icon}
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle1" fontWeight={800} sx={{ letterSpacing: 0.2 }}>
                      {a.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {a.sub}
                    </Typography>
                  </Box>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>

     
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

     
      <Tooltip title="How to use this page">
        <Fab
          color="primary"
          size="medium"
          sx={{ position: 'fixed', bottom: 24, right: 24 }}
          onClick={() => setHelpOpen(true)}
        >
          <HelpIcon />
        </Fab>
      </Tooltip>

     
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
            Quick tips
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
            • Use the Quick Actions to jump to Dashboard, start a new application, or see all your applications.<br />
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
