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
  const theme = useTheme();
  const nav = useNavigate();
  const downSm = useMediaQuery(theme.breakpoints.down('sm'));

  // State for the “Continue Drafts” modal
  const [draftsModalOpen, setDraftsModalOpen] = useState(false);
  const [loadingDrafts, setLoadingDrafts] = useState(false);
  const [draftList, setDraftList] = useState([]); // should always be an array
  const [refreshToggle, setRefreshToggle] = useState(false);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  // Services cards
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
      onClick: () => nav('/licences')
    }
  ];

  // ——————————————————————————————————————————
  // Fetch all drafts whenever the modal is opened or refresh toggles
  // ——————————————————————————————————————————
  useEffect(() => {
    if (!draftsModalOpen) return;

    setLoadingDrafts(true);
    ApplicationsApis.getApplicationDrafts()
      .then((data) => {
        // Ensure we store an array. If data is object, attempt data.data, else empty.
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

  // ——————————————————————————————————————————
  // Handle “Delete” action for one draft
  // ——————————————————————————————————————————
  const handleDeleteDraft = async (id) => {
    if (!window.confirm('Are you sure you want to delete this draft?'))
      return;

    try {
      await ApplicationsApis.deleteDraftApplication(id);
      openSnackbar('Draft deleted.', 'info');
      setRefreshToggle((prev) => !prev);
    } catch (err) {
      console.error('[HomePage] deleteDraft Error:', err);
      openSnackbar('Failed to delete draft.', 'error');
    }
  };

  // ——————————————————————————————————————————
  // Handle “Edit” action for one draft
  // ——————————————————————————————————————————
  const handleEditDraft = (id) => {
    setDraftsModalOpen(false);
    nav(`/applications/new-application?draftId=${id}`);
  };

  // ——————————————————————————————————————————
  // Snackbar helpers
  // ——————————————————————————————————————————
  const openSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };
  const closeSnackbar = () =>
    setSnackbar((prev) => ({ ...prev, open: false }));

  // ——————————————————————————————————————————
  // UI helper to format a date/time string
  // ——————————————————————————————————————————
  const formatDate = (isoString) => {
    if (!isoString) return '—';
    const d = new Date(isoString);
    return d.toLocaleString();
  };

  // ——————————————————————————————————————————
  // MAIN RENDER
  // ——————————————————————————————————————————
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
                            boxShadow: `0 4px 20px ${theme.palette.primary.main}33`,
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

      {/* Spacer */}
      <Box sx={{ height: 32 }} />






      <Card>
        <MyApplicationsTable /></Card>


      {/* ———————————————————————————————————————————— */}
      {/* DRAFTS MODAL */}
      {/* ———————————————————————————————————————————— */}
      <Dialog
        open={draftsModalOpen}
        onClose={() => setDraftsModalOpen(false)}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle
          sx={{
            background: 'linear-gradient(to right, #90caf9, #e3f2fd)',
            color: '#0d47a1',
            fontWeight: 'bold',
          }}
        >
          SAved Draft Applications
          <IconButton
            aria-label="close"

            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Backdrop
            open={loadingDrafts}
            sx={{
              position: 'absolute',
              zIndex: (theme) => theme.zIndex.drawer + 1,
              color: '#fff'
            }}
          >
            <CircularProgress color="inherit" />
          </Backdrop>

          {!loadingDrafts && draftList.length === 0 && (
            <Typography
              variant="body1"
              align="center"
              sx={{ mt: 2, mb: 2 }}
            >
              No saved drafts found.
            </Typography>
          )}

          {!loadingDrafts && draftList.length > 0 && (
            <TableContainer component={Paper} sx={{ mt: 2, mb: 2 }}>
              <Table size={downSm ? 'small' : 'medium'}>
                <TableHead>
                  <TableRow>
                    <TableCell align="left">Reference No</TableCell>
                    <TableCell align="left">Purpose</TableCell>
                    <TableCell align="left">Last Updated</TableCell>
                    <TableCell align="left">Step Reached</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {draftList.map((draft) => (
                    <TableRow key={draft.instanceId}>
                      <TableCell align="left">
                        {draft.referenceNo || '—'}
                      </TableCell>
                      <TableCell align="left">
                        {draft.applicationPurpose || '—'}
                      </TableCell>
                      <TableCell align="left">
                        {formatDate(draft.lastUpdatedOn)}
                      </TableCell>
                      <TableCell align="left">
                        {draft.draftStep != null
                          ? steps[draft.draftStep]
                          : '—'}
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Edit Draft">
                          <IconButton
                            color="primary"
                            onClick={() =>
                              handleEditDraft(draft.instanceId)
                            }
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Draft">
                          <IconButton
                            color="error"
                            onClick={() =>
                              handleDeleteDraft(draft.instanceId)
                            }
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
        <DialogActions>
          <Button
            onClick={() => setDraftsModalOpen(false)}
            color="primary"
            variant="outlined"
          >
            Close
          </Button>
          <Button
            onClick={() => setRefreshToggle((p) => !p)}
            startIcon={<RefreshIcon />}
            color="primary"
            variant="contained"
          >
            Refresh
          </Button>
        </DialogActions>
      </Dialog>

      {/* Centralized Snackbar */}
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

// Keep the same steps array so “Step Reached” is human‐readable
const steps = [
  'Application Purpose',
  'Supplier Details',
  'Applicant/Client',
  'Contract Details',
  'Transaction Details',
  'Attachments',
  'Preview & Submit'
];

/**
 * @param {string} isoString – an ISO Date string (e.g. "2025-06-05T05:15:20.650Z")
 * @returns {string} – localized string (e.g., "6/5/2025, 5:15:20 AM")
 */
function formatDate(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  return d.toLocaleString();
}
