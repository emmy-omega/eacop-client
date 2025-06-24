// src/pages/HomePage.jsx

import React, { useState, useEffect } from 'react';
import CloseIcon from '@mui/icons-material/Close';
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
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  CircularProgress,
  Backdrop,
  Snackbar,
  Alert,
  Tooltip
} from '@mui/material';
import { Slide } from '@mui/material';
import InsertDriveFileRoundedIcon from '@mui/icons-material/InsertDriveFileRounded';
import { alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import {
  Add as AddIcon,
  Refresh as RefreshIcon,
  HelpOutline as HelpIcon
} from '@mui/icons-material';
import EditDocumentIcon from '@mui/icons-material/EditNote';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import DescriptionIcon from '@mui/icons-material/Description';
import BarChartIcon from '@mui/icons-material/BarChart';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import MyApplicationsTable from 'modules/level-1-verification/tables/MyApplicationsTable';
import WelcomeBanner from 'sections/dashboard/analytics/WelcomeBanner';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';
import pipelineMap from 'assets/images/eacop_client_background_image.png';
//import Lvl1VerificationTable from 'modules/level-1-verification/tables/Lvl1VerificationTable';
import useAuth from 'hooks/useAuth';

export default function HomePage() {
  const { user } = useAuth();
  const roles = user?.roles || [];
  const canVerify = roles.includes('EACOP_approver') || roles.includes('admin');
  const canContractorVerify = roles.includes('EACOP_L1_Client') || roles.includes('admin');
  const theme = useTheme();
  const nav = useNavigate();
  const downSm = useMediaQuery(theme.breakpoints.down('sm'));

  const [undoDraftId, setUndoDraftId] = useState(null);
  const [draftsModalOpen, setDraftsModalOpen] = useState(false);
  const [loadingDrafts, setLoadingDrafts] = useState(false);
  const [draftList, setDraftList] = useState([]);
  const [refreshToggle, setRefreshToggle] = useState(false);


  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });


  const services = [
    {
      title: 'New Application',
      Icon: AddCircleOutlineIcon,
      desc: 'Initiate a New Certificate Application.',
      onClick: () => nav('/applications/new-application')
    },
    {
      title: 'Continue',
      Icon: EditDocumentIcon,
      desc: 'Resume Saved Application',
      onClick: () => setDraftsModalOpen(true)
    },
    {
      title: 'Non-Resident Application',
      Icon: DescriptionIcon,
      desc: 'Apply on behalf of a Non-Resident Supplier',
      onClick: () => nav('/applications/trial-application')
    },
    {
      title: 'Help & FAQ',
      Icon: HelpIcon,
      desc: 'User guide, templates and contact information',
      onClick: () => nav('/applications/eacop-guide')
    },
    {
      title: 'Track Progress',
      Icon: BarChartIcon,
      desc: 'Track application status',
      onClick: () => nav('/applications/all-applications')
    },
    {
      title: 'Pay PRN',
      Icon: ReceiptLongIcon,
      desc: 'Search and pay your PRNs here',
      onClick: () => {
        window.open('https://ura.go.ug/en/domestic-taxes/make-a-payment/generate-a-payment-slip/', '_blank');
      }
    }
  ];


  useEffect(() => {
    if (!draftsModalOpen) return;

    setLoadingDrafts(true);
    ApplicationsApis.getApplicationDrafts()
      .then((data) => {

        let arrayData = [];
        if (Array.isArray(data)) {
          arrayData = data;
        } else if (Array.isArray(data.data)) {
          arrayData = data.data;
        }
        setDraftList(arrayData);
      })
      .catch((err) => {
        console.error('[HomePage] Failed to fetch drafts:', err);
        openSnackbar('Failed to load drafts.', 'error');
      })
      .finally(() => {
        setLoadingDrafts(false);
      });
  }, [draftsModalOpen, refreshToggle]);


  const handleDeleteDraft = async (id) => {

    setUndoDraftId(id);
    setDraftList((prev) => prev.filter((d) => d.instanceId !== id));
    openSnackbar('Draft deleted.', 'info', true);

    setTimeout(async () => {
      if (undoDraftId === id) {
        try {
          await ApplicationsApis.deleteDraftApplication(id);
          setUndoDraftId(null);
          setRefreshToggle((prev) => !prev);
        } catch (err) {
          setUndoDraftId(null);
          openSnackbar('Failed to delete draft.', 'error');
        }
      }
    }, 4000);
  };

  const handleEditDraft = (id) => {
    setDraftsModalOpen(false);
    nav(`/applications/new-application?draftId=${id}`);
  };


  const openSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };
  const closeSnackbar = () =>
    setSnackbar((prev) => ({ ...prev, open: false }));


  const formatDate = (isoString) => {
    if (!isoString) return '—';
    const d = new Date(isoString);
    return d.toLocaleString();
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
                Your gateway to managing EACOP certificates online
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Easily apply, upload documents, track status, and pay fees—all in
                one secure portal.
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {canContractorVerify && (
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
                )}
                
                {canVerify && (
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
                  {services.map(({ title, Icon, desc, onClick }) => (
                    <Grid item xs={12} sm={6} key={title}>
                      <Card
                        sx={{
                          backgroundColor: alpha(
                            theme.palette.common.white,
                            0.13
                          ),
                          border: `2px solid #FFEB3B`,
                          borderRadius: 2,
                          boxShadow: 0,
                          transition:
                            'transform 0.2s, box-shadow 0.3s, background 0.3s',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: '0 4px 24px 0 rgba(33, 150, 243, 0.07)',
                            background: `linear-gradient(
                              500deg,
                              ${alpha(theme.palette.primary.light, 0.5)} 0%,
                              ${alpha(theme.palette.primary.light, 0.2)} 100%
                            )`
                          }
                        }}
                      >
                        <CardActionArea onClick={onClick}>
                          <CardContent
                            sx={{ display: 'flex', alignItems: 'flex-start' }}
                          >
                            <Box
                              sx={{
                                p: 1,
                                mr: 2,
                                borderRadius: 1,
                                bgcolor: alpha(
                                  theme.palette.primary.light,
                                  0.2
                                )
                              }}
                            >
                              <Icon
                                sx={{
                                  fontSize: 32,
                                  color: theme.palette.primary.main
                                }}
                              />
                            </Box>
                            <Box>
                              <Typography
                                variant="subtitle1"
                                sx={{ fontWeight: 600, mb: 0.5 }}
                              >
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






      <Card>
        <MyApplicationsTable /></Card>



      <Dialog
        open={draftsModalOpen}
        onClose={() => setDraftsModalOpen(false)}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: 4,
            overflow: 'hidden',
            boxShadow: '0 10px 36px 0 rgba(33, 44, 135, 0.16)'
          }
        }}
        TransitionComponent={Slide}
        TransitionProps={{ direction: "down" }}
      >
        <Box
          sx={{
            background: 'linear-gradient(92deg, #1976d2 0%, #42a5f5 100%)',
            px: 1,
            py: 1,
            display: 'flex',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            zIndex: 2
          }}
        >
          <InsertDriveFileRoundedIcon sx={{ fontSize: 36, color: '#fff', mr: 2 }} />
          <Typography variant="h5" color="#fff" fontWeight={700} sx={{ flex: 1 }}>
            Saved Draft Applications
          </Typography>
          <Tooltip title="Close">
            <IconButton
              aria-label="close"
              onClick={() => setDraftsModalOpen(false)}
              sx={{
                color: '#fff',
                ml: 1,
                '&:hover': { background: 'rgba(255,255,255,0.08)' }
              }}
            >
              <CloseIcon />
            </IconButton>
          </Tooltip>
        </Box>
        <DialogContent sx={{ position: 'relative', bgcolor: 'rgba(248,250,252,0.94)', minHeight: 300 }}>
          <Backdrop
            open={loadingDrafts}
            sx={{
              position: 'absolute',
              zIndex: (theme) => theme.zIndex.drawer + 1,
              color: '#fff',
              background: 'rgba(33,44,135,0.10)'
            }}
          >
            <CircularProgress color="inherit" />
          </Backdrop>


          {!loadingDrafts && draftList.length === 0 && (
            <Box sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              py: 8,
              color: 'text.secondary'
            }}>
              <InsertDriveFileRoundedIcon sx={{ fontSize: 56, mb: 1, color: '#90caf9' }} />
              <Typography variant="h6" sx={{ mb: 1 }}>No saved drafts found.</Typography>
              <Typography variant="body2" sx={{ maxWidth: 380, textAlign: 'center' }}>
                Start a new application and your progress will be saved here automatically as a draft.
              </Typography>
            </Box>
          )}

          {/* Table State */}
          {!loadingDrafts && draftList.length > 0 && (
            <TableContainer
              component={Paper}
              sx={{
                mt: 2, mb: 2, borderRadius: 3, boxShadow: '0 2px 12px 0 rgba(24,68,136,0.09)'
              }}>
              <Table size={downSm ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow sx={{ background: 'rgba(25,118,210,0.07)' }}>
                    <TableCell align="left">Reference No</TableCell>
                    <TableCell align="left">Purpose</TableCell>
                    <TableCell align="left">Last Updated</TableCell>
                    <TableCell align="left">Step Reached</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {draftList.map((draft, idx) => (
                    <TableRow
                      key={draft.instanceId}
                      hover
                      sx={{
                        background: idx % 2 === 0 ? 'rgba(66,165,245,0.03)' : 'transparent',
                        transition: 'background 0.18s'
                      }}
                    >
                      <TableCell align="left" sx={{ fontWeight: 600 }}>
                        {draft.referenceNo || '—'}
                      </TableCell>
                      <TableCell align="left">{draft.applicationPurpose || '—'}</TableCell>
                      <TableCell align="left">{formatDate(draft.lastUpdatedOn)}</TableCell>
                      <TableCell align="left">
                        {draft.draftStep != null ? steps[draft.draftStep] : '—'}
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Edit Draft">
                          <IconButton
                            color="primary"
                            onClick={() => handleEditDraft(draft.instanceId)}
                            sx={{
                              mx: 0.5,
                              '&:hover': { bgcolor: 'rgba(33,150,243,0.09)' }
                            }}
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Draft">
                          <IconButton
                            color="error"
                            onClick={() => handleDeleteDraft(draft.instanceId)}
                            sx={{
                              mx: 0.5,
                              '&:hover': { bgcolor: 'rgba(229,57,53,0.09)' }
                            }}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions sx={{
          bgcolor: 'rgba(248,250,252,0.94)',
          px: 1, pb: 1,
          borderTop: '1px solid #e3eaf3'
        }}>
          <Button
            onClick={() => setDraftsModalOpen(false)}
            color="primary"
            variant="outlined"
            sx={{
              fontWeight: 500,
              borderRadius: 2,
              borderWidth: 2
            }}
          >
            Close
          </Button>
          <Button
            onClick={() => setRefreshToggle((p) => !p)}
            startIcon={<RefreshIcon />}
            color="primary"
            variant="contained"
            sx={{
              fontWeight: 700,
              borderRadius: 2,
              boxShadow: '0 2px 8px rgba(33,150,243,0.08)'
            }}
          >
            Refresh
          </Button>
        </DialogActions>
      </Dialog>


      <Snackbar
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={closeSnackbar}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}


const steps = [
  'Application Purpose',
  'Supplier Details',
  'Applicant/Client',
  'Contract Details',
  'Transaction Details',
  'Attachments',
  'Preview & Submit'
];


function formatDate(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  return d.toLocaleString();
}
