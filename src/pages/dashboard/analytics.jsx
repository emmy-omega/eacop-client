import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  useTheme,
  useMediaQuery,
  Button,
  Card,
  CardActionArea,
  CardContent, Dialog, DialogActions, DialogContent, Chip, DialogTitle, TextField, Tooltip, IconButton, InputAdornment,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import {
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  HelpOutline as HelpIcon
} from '@mui/icons-material';
import GroupIcon from '@mui/icons-material/Group';
import EditDocumentIcon from '@mui/icons-material/EditNote';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import DescriptionIcon from '@mui/icons-material/Description';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import BarChartIcon from '@mui/icons-material/BarChart';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import CardMembershipIcon from '@mui/icons-material/CardMembership';
import WelcomeBanner from 'sections/dashboard/analytics/WelcomeBanner';
import DraftApplicationsTable from 'modules/applications/tables/DraftApplicationsTable';
import pipelineMap from 'assets/images/eacop_client_background_image.png';
import Lvl1VerificationTable from 'modules/level-1-verification/tables/Lvl1VerificationTable';

import useAuth from 'hooks/useAuth';

const services = [
  {
    title: 'New Application',
    Icon: AddCircleOutlineIcon,
    desc: 'Initiate a New Certificate Application.',
    to: '/applications/new-application'
  },
  {
    title: 'Continue',
    Icon: EditDocumentIcon,
    desc: 'Resume Saved Application',
    to: '/applications/draft-applications'
  },
  {
    title: 'Non-Resident Application',
    Icon: DescriptionIcon,
    desc: ' Apply on behalf of a Non-Resident Supplier',
    to: '/applications/trial-application'
  },
  {
    title: 'Help & FAQ',
    Icon: HelpOutlineIcon,
    desc: 'User guide, templates and contact information',
    to: '/applications/eacop-guide'
  },
  {
    title: 'Track Progress',
    Icon: BarChartIcon,
    desc: 'Track application status',
    to: '/applications/all-applications'
  },
  {
    title: 'Pay PRN',
    Icon: ReceiptLongIcon,
    desc: 'Search and pay your PRNs here ',
    to: '/licences'
  },

];

export default function HomePage() {
  const { user } = useAuth();
  const roles = user?.roles || [];
  const canVerify = roles.includes('EACOP_approver') || roles.includes('admin');
  const theme = useTheme();
  const nav = useNavigate();
  const downSm = useMediaQuery(theme.breakpoints.down('sm'));

  const [detail, setDetail] = useState({
    referenceNo: '',
    purpose: '',
    date: '',
    status: ''
  });

  const sideSubtitle = 'Your gateway to managing EACOP certificates online';
  const sideDescription =
    'Easily apply, upload documents, track status, and pay fees—all in one secure portal.';

  const cardOpacity = 0.13;
  const cardSx = {
    backgroundColor: alpha(theme.palette.common.white, cardOpacity),
    border: `2px solid #FFEB3B`,
    borderRadius: 2,
    boxShadow: 0,
    transition: 'transform 0.2s, box-shadow 0.3s, background 0.3s',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: `0 4px 20px ${theme.palette.primary.main}33`,
      background: `linear-gradient(
        500deg,
        ${alpha(theme.palette.primary.light, 0.5)} 0%,
        ${alpha(theme.palette.primary.light, 0.2)} 100%
      )`
    }
  };

  return (
    <>
      <Grid item xs={12}>
        <WelcomeBanner />
      </Grid>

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
            opacity: 0.8,
            pointerEvents: 'none',
            zIndex: -1
          }}
        />

        <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: 'auto' }}>
          <Grid container spacing={2} alignItems="flex-start">

            <Grid item xs={12} md={4}>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                Welcome to
              </Typography>
              <Typography
                variant="h3"
                sx={{ fontWeight: 700, color: theme.palette.primary.main }}
              >
                URA-EACOP Tax Portal
              </Typography>
              <Box
                sx={{
                  width: 56,
                  height: 6,
                  bgcolor: theme.palette.primary.main,
                  my: 1,
                  borderRadius: 3
                }}
              />
              <Typography variant="subtitle1" gutterBottom>
                {sideSubtitle}
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                {sideDescription}
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => nav('/verifications/lvl1-verification')}
                >
                  Contractor Verification
                </Button>
                {canVerify && (
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => nav('/verifications/eacop-verification')}
                  >
                    EACOP Verification
                  </Button>
                )}
              </Box>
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
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 700 }}
                  align="center"
                  gutterBottom
                >
                  Key Services
                </Typography>
                <Grid container spacing={2}>
                  {services.map(({ title, Icon, desc, to }) => (
                    <Grid item xs={12} sm={6} key={title}>
                      <Card sx={cardSx}>
                        <CardActionArea onClick={() => nav(to)}>
                          <CardContent sx={{ display: 'flex', alignItems: 'flex-start' }}>
                            <Box
                              sx={{
                                p: 1,
                                mr: 2,
                                borderRadius: 1,
                                bgcolor: alpha(theme.palette.primary.light, 0.2)
                              }}
                            >
                              <Icon sx={{ fontSize: 32, color: theme.palette.primary.main }} />
                            </Box>
                            <Box>
                              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>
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


      <br />

      <Box >

        <Card>
          <DraftApplicationsTable />
        </Card>
        <Card>
          <Lvl1VerificationTable

            onView={app =>
              setDetail({
                referenceNo: app.referenceNo,
                purpose: app.applicationPurpose,
                date: app.submissionDate || '—',
                status: app.applicationStatus || 'Pending'
              })
            }
          /></Card>
      </Box>


    </>
  );
}
