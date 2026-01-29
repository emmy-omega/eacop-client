
import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Card,
  CardActionArea,
  useTheme,
  LinearProgress,
  CircularProgress,
  alpha,
  Chip,
  IconButton,
  Tooltip,
  Stack,
  Button,
  Divider
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import ListAltIcon from '@mui/icons-material/ListAlt';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import NoteAddOutlinedIcon from '@mui/icons-material/NoteAddOutlined';
import FolderSharedOutlinedIcon from '@mui/icons-material/FolderSharedOutlined';
import SummarizeOutlinedIcon from '@mui/icons-material/SummarizeOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import UpdateIcon from '@mui/icons-material/Update';
import { LoadingButton } from '@mui/lab';

import { useNavigate } from 'react-router-dom';
import useAuth from 'hooks/useAuth';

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

export default function Level1VerificationPage() {
  const theme = useTheme();
  const nav = useNavigate();
  const { user } = useAuth();

  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignmentCount, setAssignmentCount] = useState(0);
  const [applicationCount, setApplicationCount] = useState(0);
  const [active, setActive] = useState('assigned');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
const [nowTick, setNowTick] = useState(Date.now());

  const load = async () => {
    try {
      setLoading(true);
      const data = await getAllApplications();
      setApps(Array.isArray(data) ? data : []);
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
  <Box sx={{ minWidth: 2 }}>
    <Typography
      variant="h3"
      fontWeight={1200}
      color="primary"
      sx={{
        letterSpacing: 0.2,
        textShadow: '0 1px 2px rgba(0,0,0,0.08)',
        lineHeight: 1.1,
      }}
    >
      Contractor Verification Dashboard
    </Typography>

   
    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
      <Chip
        size="small"
        icon={<AccessTimeIcon sx={{ fontSize: 16 }} />}
        label={
          lastUpdated
            ? `Last updated ${timeAgo(lastUpdated)}`
            : 'Last updated —'
        }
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
       
        <Grid container spacing={2} sx={{ mb: 2 }}>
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
                  border: `1px solid ${alpha(a.color, 0.22)}`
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

          {/* <Grid item xs={12} md="auto">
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
          </Grid> */}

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

        <Divider sx={{ my: 3, opacity: 0.5 }} />
      </Box>
    </Box>
  );
}
