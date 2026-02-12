
import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Backdrop,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  IconButton,
  Button,
  Typography,
  List,
  ListItem,
  ListItemText,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  Chip,
  Divider,
  FormControl,
  DialogContentText,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  useTheme,
  Stack,
  Tooltip,
  InputAdornment
} from '@mui/material';
import Slide from '@mui/material/Slide';
import {
  Visibility as VisibilityIcon,
  RestartAlt as RestartAltIcon,
  FilterAlt as FilterAltIcon,
  Search as SearchIcon,
  ContentCopy as ContentCopyIcon,
  OpenInNew as OpenInNewIcon
} from '@mui/icons-material';
import InfoIcon from '@mui/icons-material/Info';
import CloseIcon from '@mui/icons-material/Close';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import BadgeIcon from '@mui/icons-material/Badge';
import LabelImportantIcon from '@mui/icons-material/LabelImportant';
import PersonIcon from '@mui/icons-material/Person';
import { alpha } from '@mui/material/styles';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';
import { useNavigate } from 'react-router-dom';
import { EditNote as EditNoteIcon } from '@mui/icons-material';


function formatEnumLabel(enumValue) {
  if (!enumValue) return '—';
  return enumValue
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function getStatusChipProps(status) {
  const label = formatEnumLabel(status);
  switch (status) {
    case 'DRAFTED':
      return { color: 'default', label };
    case 'SUBMITTED':
      return { color: 'info', label };
    case 'CONTRACTOR_VERIFIED':
      return { color: 'success', label };
    case 'CONTRACTOR_REJECTED':
      return { color: 'error', label };
    case 'CONFIRMED':
      return { color: 'success', label };
    case 'RECOMMENDED':
      return { color: 'success', label };
    case 'NOT_RECOMMENDED':
      return { color: 'warning', label };
    case 'VERIFIED':
      return { color: 'success', label };
    case 'CLARIFICATION_REQUESTED':
      return { color: 'warning', label };
    case 'RE_VERIFIED':
      return { color: 'info', label };
    case 'REJECTED':
      return { color: 'error', label };
    case 'APPROVED':
      return { color: 'success', label };
    default:
      return { color: 'default', label };
  }
}

const LEFT_STRIPE_W = 3;
const AMENDMENT_PURPOSE = 'LOCAL_SUPPLY_PAYMENT_AMENDMENT';
const AMENDABLE_STATUSES = new Set(['CONTRACTOR_REJECTED', 'NOT_RECOMMENDED', 'REJECTED']);

const canAmend = (app) =>
  !!app?.referenceNo &&
  app?.applicationPurpose === AMENDMENT_PURPOSE &&
  AMENDABLE_STATUSES.has(app?.status);
const statusAccent = (status, theme) => {
  const map = {
    APPROVED: theme.palette.success.main,
    VERIFIED: theme.palette.success.main,
    RE_VERIFIED: theme.palette.info.main,
    SUBMITTED: theme.palette.info.main,
    CLARIFICATION_REQUESTED: theme.palette.warning.main,
    NOT_RECOMMENDED: theme.palette.warning.main,
    REJECTED: theme.palette.error.main,
    CONTRACTOR_REJECTED: theme.palette.error.main,
    CONTRACTOR_VERIFIED: theme.palette.success.main,
    CONFIRMED: theme.palette.success.main,
    DRAFTED: theme.palette.grey[400]
  };
  return map[status] || theme.palette.divider;
};



export default function MyApplications({ onLoadingChange }) {

  const theme = useTheme();
  const nav = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
    // Let parent (HomePage) know when we are loading
  useEffect(() => {
    if (typeof onLoadingChange === 'function') {
      onLoadingChange(loading);
    }
  }, [loading, onLoadingChange]);

  const [selectedApp, setSelectedApp] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

useEffect(() => {
  const ac = new AbortController();

  setLoading(true);
  ApplicationsApis.getMyApplications({ page: 0, size: 100 }, ac.signal)
    .then((list) => {
      console.log('[MyApplications] list length →', list?.length);
      setApplications(Array.isArray(list) ? list : []);
    })
    .catch((err) => {
      if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') return;
      console.error('[MyApplications] Error fetching applications:', err);
      openSnackbar('Failed to load applications.', 'error');
    })
    .finally(() => setLoading(false));

  return () => ac.abort();
}, []);




  const openSnackbar = (message, severity = 'success') => setSnackbar({ open: true, message, severity });
  const closeSnackbar = () => setSnackbar((prev) => ({ ...prev, open: false }));

  const formatDate = (isoString) => {
    if (!isoString) return '—';
    const d = new Date(isoString);
    return d.toLocaleString();
  };

  const handleOpenModal = (app) => {
    setSelectedApp(app);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedApp(null);
  };

  const resetFilters = () => {
    setStatusFilter('');
    setDateFrom('');
    setDateTo('');
    setSearch('');
    setPage(0);
  };



  const quickStats = useMemo(() => {
    const counts = applications.reduce(
      (acc, a) => {
        acc.all += 1;
        if (a.status === 'SUBMITTED') acc.submitted += 1;
        if (a.status === 'APPROVED') acc.approved += 1;
        if (a.status === 'REJECTED' || a.status === 'CONTRACTOR_REJECTED') acc.rejected += 1;
        if (a.status === 'CLARIFICATION_REQUESTED') acc.clar += 1;
        return acc;
      },
      { all: 0, submitted: 0, approved: 0, rejected: 0, clar: 0 }
    );
    return counts;
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = search.trim().toLowerCase();
       return applications
    .filter((app) => {
       if (statusFilter && app.status !== statusFilter) return false;

       if (dateFrom) {
         const from = new Date(dateFrom);
         const created = new Date(app.createdOn);
         if (created < from) return false;
       }

       if (dateTo) {
         const to = new Date(dateTo);
         const created = new Date(app.createdOn);
         if (created > to) return false;
       }

       if (q) {
         const ref = (app.referenceNo || '').toLowerCase();
         const purpose = (formatEnumLabel(app.applicationPurpose) || '').toLowerCase();
         const name = (app.supplierDetails?.legalName || '').toLowerCase();
        const status = (app.status || '').toLowerCase();
         if (!ref.includes(q) && !purpose.includes(q) && !name.includes(q) && !status.includes(q)) return false;
       }

       return true;
     })
     // 🔽 sort by createdOn (newest first)
     .sort((a, b) => {
       const da = a.createdOn ? new Date(a.createdOn).getTime() : 0;
       const db = b.createdOn ? new Date(b.createdOn).getTime() : 0;
       return db - da; // descending
     });
  }, [applications, statusFilter, dateFrom, dateTo, search]);

  const pagedApplications = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredApplications.slice(start, start + rowsPerPage);
  }, [filteredApplications, page, rowsPerPage]);
const handleStartAmendment = (app) => {
  if (!app?.referenceNo) {
    openSnackbar('Missing reference number; cannot start amendment.', 'error');
    return;
  }
  if (!canAmend(app)) {
    openSnackbar('This application is not eligible for amendment.', 'warning');
    return;
  }

  nav('/applications/new-application', {
    state: {
      mode: 'AMEND',
      purpose: AMENDMENT_PURPOSE,
      referenceNo: app.referenceNo
    }
  });
};


  return (
    <Box sx={{ p: 1 }}>
     
     <Box
  sx={{
    display: 'grid',
    gridTemplateColumns: {
      xs: '1fr', 
      md: '1fr minmax(260px, 1.2fr) 180px 160px 160px auto' 
    },
    alignItems: 'center',
    columnGap: 1.25,
    rowGap: 1,
    mb: 1.5
  }}
>
  <Typography variant="h6" fontWeight={800} color="primary" sx={{ textTransform: 'uppercase' }}>
    My Applications
  </Typography>

  <TextField
    size="small"
    placeholder="Search reference, purpose, name or status…"
    value={search}
    onChange={(e) => {
      setSearch(e.target.value);
      setPage(0);
    }}
    fullWidth
    InputProps={{
      startAdornment: (
        <InputAdornment position="start">
          <SearchIcon fontSize="small" />
        </InputAdornment>
      )
    }}
  />

  <FormControl sx={{ minWidth: 180 }} size="small">
    <InputLabel id="status-filter-label">Status</InputLabel>
    <Select
      labelId="status-filter-label"
      value={statusFilter}
      label="Status"
      onChange={(e) => {
        setStatusFilter(e.target.value);
        setPage(0);
      }}
    >
      <MenuItem value="">All</MenuItem>
      <MenuItem value="DRAFTED">Drafted</MenuItem>
      <MenuItem value="SUBMITTED">Submitted</MenuItem>
      <MenuItem value="CONTRACTOR_VERIFIED">Contractor Verified</MenuItem>
      <MenuItem value="CONTRACTOR_REJECTED">Contractor Rejected</MenuItem>
      <MenuItem value="CONFIRMED">Confirmed</MenuItem>
      <MenuItem value="RECOMMENDED">Recommended</MenuItem>
      <MenuItem value="NOT_RECOMMENDED">Not Recommended</MenuItem>
      <MenuItem value="VERIFIED">Verified</MenuItem>
      <MenuItem value="CLARIFICATION_REQUESTED">Clarification Requested</MenuItem>
      <MenuItem value="RE_VERIFIED">Re-Verified</MenuItem>
      <MenuItem value="REJECTED">Rejected</MenuItem>
      <MenuItem value="APPROVED">Approved</MenuItem>
    </Select>
  </FormControl>

  <TextField
    label="From"
    type="date"
    size="small"
    InputLabelProps={{ shrink: true }}
    value={dateFrom}
    onChange={(e) => {
      setDateFrom(e.target.value);
      setPage(0);
    }}
  />

  <TextField
    label="To"
    type="date"
    size="small"
    InputLabelProps={{ shrink: true }}
    value={dateTo}
    onChange={(e) => {
      setDateTo(e.target.value);
      setPage(0);
    }}
  />

 
  <Button
    variant="outlined"
    startIcon={<RestartAltIcon />}
    onClick={resetFilters}
    sx={{ borderRadius: 2, justifySelf: { xs: 'start', md: 'end' } }}
  >
    Reset
  </Button>
</Box>


     
      <Stack direction="row" spacing={1} sx={{ mb: 1, flexWrap: 'wrap' }}>
        <Chip icon={<FilterAltIcon />} label={`All • ${quickStats.all}`} size="small" variant="outlined" />
        <Chip color="info" label={`Submitted • ${quickStats.submitted}`} size="small" variant="outlined" />
        <Chip color="success" label={`Approved • ${quickStats.approved}`} size="small" variant="outlined" />
        <Chip color="error" label={`Rejected • ${quickStats.rejected}`} size="small" variant="outlined" />
        <Chip color="warning" label={`Clarification • ${quickStats.clar}`} size="small" variant="outlined" />
      </Stack>

     
            <Backdrop
        open={loading}
        sx={{
          color: '#fff',
          zIndex: (t) => t.zIndex.drawer + 1,
          backdropFilter: 'blur(2px)',
        }}
      >
        <Stack spacing={1.5} alignItems="center">
          <CircularProgress color="inherit" />
          <Typography variant="body2">
            Loading your applications…
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.85 }}>
            Fetching the latest EACOP application records.
          </Typography>
        </Stack>
      </Backdrop>


      
      {!loading && filteredApplications.length === 0 && (
        <Box display="flex" flexDirection="column" alignItems="center" textAlign="center" mt={6} px={2}>
          <SearchOffIcon sx={{ fontSize: 64, color: '#90caf9', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No applications found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 420 }}>
            Looks like nothing matches your filters. Clear them or start a new application.
          </Typography>
          <Button variant="contained" size="medium" onClick={() => nav('/applications/new-application')}>
            + New Application
          </Button>
        </Box>
      )}

{!loading && filteredApplications.length > 0 && (
  <Paper
    sx={{
      borderRadius: 2,
      overflow: 'hidden',
      boxShadow: '0 2px 12px rgba(24,68,136,0.08)'
    }}
  >
    <TableContainer sx={{ maxHeight: '62vh' }}>
      <Table
        stickyHeader
        size="small"
        aria-label="my applications table"
        sx={{
        
          '& th:first-of-type, & td:first-of-type': {
            pl: `calc(${theme.spacing(2)} + ${LEFT_STRIPE_W}px)`
          }
        }}
      >
        <TableHead>
          <TableRow
            sx={{
              position: 'relative',
            
              '&:before': {
                content: '""',
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: LEFT_STRIPE_W,
                bgcolor: alpha(theme.palette.primary.main, 0.9)
              },
              '& th': {
                bgcolor: alpha(theme.palette.primary.main, 0.08),
                color: theme.palette.primary.darker,
                fontWeight: 800,
                borderBottom: `2px solid ${alpha(theme.palette.primary.light, 0.5)}`
              }
            }}
          >
            <TableCell sx={{ minWidth: 160 }}>Reference No</TableCell>
            <TableCell sx={{ minWidth: 200 }}>Application Purpose</TableCell>
            
            <TableCell sx={{ minWidth: 180 }}>Created On</TableCell>
            <TableCell sx={{ minWidth: 140 }}>Status</TableCell>
            <TableCell align="center" sx={{ minWidth: 110 }}>
              Action
            </TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {pagedApplications.map((app, index) => {
            const accent = statusAccent(app.status, theme);
            return (
              <TableRow
                key={app.instanceId ?? app.id ?? app.referenceNo ?? index}

                hover
                sx={{
                  position: 'relative',
                  '&:before': {
                    content: '""',
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: LEFT_STRIPE_W,
                    bgcolor: alpha(accent, 0.9)
                  },
                  backgroundColor:
                    index % 2 === 0
                      ? theme.palette.background.default
                      : alpha(theme.palette.primary.light, 0.04),
                  transition: 'background-color .2s ease',
                  '&:hover': { backgroundColor: alpha(theme.palette.primary.light, 0.12) }
                }}
              >
                <TableCell sx={{ py: 1, whiteSpace: 'nowrap' }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      sx={{
                        fontVariantNumeric: 'tabular-nums', 
                        letterSpacing: 0.3
                      }}
                    >
                      {app.referenceNo || '—'}
                    </Typography>
                    <Tooltip title="Copy reference">
                      <IconButton
                        size="small"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(app.referenceNo || '');
                            openSnackbar('Reference copied.', 'info');
                          } catch {
                            openSnackbar('Copy failed.', 'error');
                          }
                        }}
                      >
                        <ContentCopyIcon fontSize="inherit" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>

                <TableCell sx={{ py: 1 }}>
                  <Chip
                    size="small"
                    variant="outlined"
                    label={formatEnumLabel(app.applicationPurpose).toUpperCase()}
                    sx={{ borderRadius: 1.5 }}
                  />
                </TableCell>

               

                <TableCell sx={{ py: 1 }}>
                  {formatDate(app.createdOn)}
                </TableCell>

              <TableCell sx={{ py: 1 }}>
  <Tooltip
    title={
      canAmend(app)
        ? 'Click to amend / resubmit this application'
        : ''
    }
    disableHoverListener={!canAmend(app)}
  >
    <Chip
      variant="outlined"
      size="small"
      {...{
        ...getStatusChipProps(app.status),
        label: getStatusChipProps(app.status).label?.toUpperCase()
      }}
      clickable={canAmend(app)}
      onClick={() => {
        if (canAmend(app)) handleStartAmendment(app);
      }}
      sx={{
        borderRadius: '16px',
        cursor: canAmend(app) ? 'pointer' : 'default',
        ...(canAmend(app) && {
          fontWeight: 900,
          boxShadow: '0 2px 10px rgba(245, 124, 0, 0.15)'
        })
      }}
    />
  </Tooltip>
</TableCell>

                <TableCell align="center" sx={{ py: 0.5 }}>
  <Stack direction="row" spacing={1} justifyContent="center">
    <Button
      size="small"
      startIcon={<VisibilityIcon />}
      onClick={() => handleOpenModal(app)}
      sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
    >
      View
    </Button>

    {canAmend(app) && (
      <Tooltip title="Amend / resubmit this Local Supply Payment Amendment application">
        <Button
          size="small"
          color="warning"
          variant="outlined"
          startIcon={<EditNoteIcon />}
          onClick={() => handleStartAmendment(app)}
          sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 800 }}
        >
          Amend
        </Button>
      </Tooltip>
    )}
  </Stack>
</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>

    <TablePagination
      component="div"
      count={filteredApplications.length}
      page={page}
      onPageChange={(_, p) => setPage(p)}
      rowsPerPage={rowsPerPage}
      onRowsPerPageChange={(e) => {
        setRowsPerPage(parseInt(e.target.value, 10));
        setPage(0);
      }}
      rowsPerPageOptions={[5, 10, 20, 50]}
    />
  </Paper>
)}


      <Divider
        sx={{
          my: 2,
          height: 3,
          background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)'
        }}
      />

    
      <Dialog
        open={modalOpen}
        onClose={handleCloseModal}
        fullWidth
        maxWidth="sm"
        TransitionComponent={Slide}
        TransitionProps={{ direction: 'up' }}
        aria-labelledby="app-details-title"
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 16px 48px 0 #1976d222',
            overflow: 'hidden'
          }
        }}
      >
       
        <Box
          sx={{
            px: 3,
            pt: 2.5,
            pb: 1.5,
            background: 'linear-gradient(93deg,#1976d2 20%,#60a5fa 100%)',
            color: '#fff'
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <DescriptionRoundedIcon sx={{ fontSize: 28 }} />
            <DialogTitle
              id="app-details-title"
              sx={{ p: 0, fontWeight: 900, fontSize: { xs: 18, sm: 20 }, letterSpacing: 0.3, color: '#fff' }}
            >
              Application Details
            </DialogTitle>
            <Box sx={{ flex: 1 }} />
            <Tooltip title="Close">
              <IconButton onClick={handleCloseModal} sx={{ color: '#fff' }}>
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </Stack>

         
          <Box
            sx={{
              mt: 1.25,
              height: 3,
              width: '100%',
              background: 'linear-gradient(90deg,#FFF59D 0%,#BBDEFB 100%)',
              borderRadius: 2
            }}
          />
        </Box>

        <DialogContent dividers sx={{ p: 0 }}>
          {selectedApp ? (
            <Box sx={{ p: 2.25 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                sx={{ mb: 1.75 }}
              >
                <Chip
                  variant="filled"
                  size="small"
                  color="primary"
                  icon={<BadgeIcon />}
                  label={(selectedApp.referenceNo || '').toUpperCase()}
                />
                <Tooltip title="Copy reference">
                  <IconButton
                    size="small"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(selectedApp.referenceNo || '');
                        openSnackbar('Reference copied.', 'info');
                      } catch {
                        openSnackbar('Copy failed.', 'error');
                      }
                    }}
                  >
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 1.25,
                  p: 1.25,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.info.main, 0.06),
                  border: `1px dashed ${alpha(theme.palette.info.main, 0.35)}`
                }}
              >
                <DialogContentText>
                  <strong>Application&nbsp;Purpose:</strong>&nbsp;
                  {formatEnumLabel(selectedApp.applicationPurpose).toUpperCase()}
                </DialogContentText>

                <DialogContentText>
                  <strong>Name:</strong>&nbsp;{selectedApp.supplierDetails?.legalName || '—'}
                </DialogContentText>

                <DialogContentText>
                  <strong>Created&nbsp;On:</strong>&nbsp;{formatDate(selectedApp.createdOn)}
                </DialogContentText>

                <DialogContentText sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <strong>Status:</strong>
                  <Chip
                    variant="outlined"
                    size="small"
                    {...getStatusChipProps(selectedApp.status)}
                    sx={{ borderRadius: 2, fontWeight: 600 }}
                  />
                </DialogContentText>

                {selectedApp?.countryOfPerformance && (
                  <DialogContentText>
                    <strong>Country&nbsp;of&nbsp;Performance:</strong>&nbsp;{selectedApp.countryOfPerformance}
                  </DialogContentText>
                )}
              </Box>

              {selectedApp?.remarks?.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 0.5 }}>
                    Remarks
                  </Typography>
                  <List dense sx={{ mt: 0, pl: 0 }}>
                    {selectedApp.remarks.map((r) => (
                      <ListItem key={r.instanceId} disableGutters sx={{ pl: 0 }}>
                        <ListItemText primary={r.message} />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}
            </Box>
          ) : (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          )}
        </DialogContent>

        <DialogActions
          sx={{
            py: 1,
            px: 2,
            bgcolor: 'grey.50'
          }}
        >
          <Button
            onClick={handleCloseModal}
            startIcon={<CloseIcon />}
            variant="outlined"
            color="primary"
            sx={{ borderRadius: 2 }}
          >
            Close
          </Button>
          {selectedApp && canAmend(selectedApp) && (
  <Button
    variant="outlined"
    color="warning"
    startIcon={<EditNoteIcon />}
    onClick={() => handleStartAmendment(selectedApp)}
    sx={{ borderRadius: 2, fontWeight: 800 }}
  >
    Amend / Resubmit
  </Button>
)}
          <Button
            variant="contained"
            color="primary"
            startIcon={<OpenInNewIcon />}
            onClick={() => {
              
              nav('/applications/all-applications');
            }}
            sx={{
              borderRadius: 2,
              fontWeight: 700,
              boxShadow: '0 2px 8px #1976d218',
              background: 'linear-gradient(93deg,#2463eb 40%,#1976d2 100%)',
              '&:hover': { background: 'linear-gradient(93deg,#1976d2 10%,#2463eb 100%)' }
            }}
          >
            Open Applications
          </Button>
        </DialogActions>
      </Dialog>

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
    </Box>
  );
}
