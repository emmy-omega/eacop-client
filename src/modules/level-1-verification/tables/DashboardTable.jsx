import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  Alert,
  Backdrop,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';

import Slide from '@mui/material/Slide';
import { alpha } from '@mui/material/styles';

import {
  Visibility as VisibilityIcon,
  RestartAlt as RestartAltIcon,
  FilterAlt as FilterAltIcon,
  Search as SearchIcon,
  ContentCopy as ContentCopyIcon,
  OpenInNew as OpenInNewIcon,
  Close as CloseIcon,
  SearchOff as SearchOffIcon,
  DescriptionRounded as DescriptionRoundedIcon,
  Badge as BadgeIcon,
  RefreshRounded as RefreshRoundedIcon,
  EditNote as EditNoteIcon,
  AddCircleOutlineRounded as AddCircleOutlineRoundedIcon
} from '@mui/icons-material';

import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';

const LEFT_STRIPE_W = 3;
const AMENDMENT_PURPOSE = 'LOCAL_SUPPLY_PAYMENT_AMENDMENT';
const AMENDABLE_STATUSES = new Set(['CONTRACTOR_REJECTED', 'NOT_RECOMMENDED', 'REJECTED']);
const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];
const DEFAULT_QUERY = { page: 0, size: 100 };

const COLORS = {
  navy: '#061B3A',
  blue: '#0F559F',
  gold: '#FFD400',
  ink: '#142238',
  muted: '#5D6B7C',
  line: '#D8E2F0',
  surface: '#FFFFFF',
  softBlue: '#F4F8FD'
};

const STATUS_OPTIONS = [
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

const STATUS_META = {
  DRAFTED: { color: 'default', tone: 'default' },
  SUBMITTED: { color: 'info', tone: 'info' },
  CONTRACTOR_VERIFIED: { color: 'success', tone: 'success' },
  CONTRACTOR_REJECTED: { color: 'error', tone: 'error' },
  CONFIRMED: { color: 'success', tone: 'success' },
  RECOMMENDED: { color: 'success', tone: 'success' },
  NOT_RECOMMENDED: { color: 'warning', tone: 'warning' },
  VERIFIED: { color: 'success', tone: 'success' },
  CLARIFICATION_REQUESTED: { color: 'warning', tone: 'warning' },
  RE_VERIFIED: { color: 'info', tone: 'info' },
  REJECTED: { color: 'error', tone: 'error' },
  APPROVED: { color: 'success', tone: 'success' }
};

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit'
});

const SlideUpTransition = React.forwardRef(function SlideUpTransition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

function formatEnumLabel(enumValue) {
  if (!enumValue) return '—';

  return String(enumValue)
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function getTimestamp(value) {
  if (!value) return null;

  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

function formatDate(value) {
  const timestamp = getTimestamp(value);
  if (timestamp === null) return '—';

  return dateFormatter.format(new Date(timestamp));
}

function getStatusChipProps(status) {
  const meta = STATUS_META[status] || STATUS_META.DRAFTED;

  return {
    color: meta.color,
    label: formatEnumLabel(status)
  };
}

function statusAccent(status, theme) {
  const tone = STATUS_META[status]?.tone;

  switch (tone) {
    case 'success':
      return theme.palette.success.main;
    case 'warning':
      return theme.palette.warning.main;
    case 'error':
      return theme.palette.error.main;
    case 'info':
      return theme.palette.info.main;
    default:
      return theme.palette.grey[400];
  }
}

function canAmend(app) {
  return Boolean(
    app?.referenceNo &&
      app?.applicationPurpose === AMENDMENT_PURPOSE &&
      AMENDABLE_STATUSES.has(app?.status)
  );
}

function isAbortError(error) {
  return (
    error?.name === 'AbortError' ||
    error?.name === 'CanceledError' ||
    error?.code === 'ERR_CANCELED' ||
    /aborted|canceled|cancelled/i.test(error?.message || '')
  );
}

function toLower(value) {
  return String(value || '').toLowerCase();
}
function normalizeApplicationsList(payload) {
  if (Array.isArray(payload)) return payload;

  const candidates = [
    payload?.records,
    payload?.content,
    payload?.items,
    payload?.results,
    payload?.data,
    payload?.data?.records,
    payload?.data?.content,
    payload?.data?.items,
    payload?.data?.results,
    payload?.data?.data,
    payload?.payload,
    payload?.payload?.records,
    payload?.payload?.content
  ];

  const list = candidates.find(Array.isArray);
  return Array.isArray(list) ? list : [];
}

function normalizeStatus(value) {
  if (value == null) return '';

  if (typeof value === 'object') {
    return String(value.name ?? value.code ?? value.value ?? value.status ?? '')
      .trim()
      .toUpperCase();
  }

  return String(value).trim().toUpperCase();
}

function isDraftedApplication(app) {
  return normalizeStatus(app?.status) === 'DRAFTED';
}
function buildSearchBlob(app) {
  return [
    app?.referenceNo,
    app?.applicationPurpose,
    formatEnumLabel(app?.applicationPurpose),
    app?.supplierDetails?.legalName,
    app?.status,
    formatEnumLabel(app?.status),
    app?.countryOfPerformance
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

async function copyToClipboard(value) {
  if (!value) return false;

  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fallback below.
  }

  try {
    const textArea = document.createElement('textarea');
    textArea.value = value;
    textArea.setAttribute('readonly', '');
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.select();

    const copied = document.execCommand('copy');
    document.body.removeChild(textArea);

    return copied;
  } catch {
    return false;
  }
}

function getDateRangeBounds(dateFrom, dateTo) {
  const from = dateFrom ? new Date(`${dateFrom}T00:00:00.000`).getTime() : null;
  const to = dateTo ? new Date(`${dateTo}T23:59:59.999`).getTime() : null;

  return {
    from: Number.isFinite(from) ? from : null,
    to: Number.isFinite(to) ? to : null
  };
}

function MyApplications({ onLoadingChange }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const fullScreenDialog = useMediaQuery(theme.breakpoints.down('sm'));

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  const [selectedApp, setSelectedApp] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const openSnackbar = useCallback((message, severity = 'success') => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  }, []);

  const closeSnackbar = useCallback((_event, reason) => {
    if (reason === 'clickaway') return;

    setSnackbar((current) => ({
      ...current,
      open: false
    }));
  }, []);

  useEffect(() => {
    if (typeof onLoadingChange === 'function') {
      onLoadingChange(loading);
    }
  }, [loading, onLoadingChange]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadApplications() {
      setLoading(true);

      try {
       const payload = await ApplicationsApis.getMyApplications(DEFAULT_QUERY, controller.signal);

if (!active) return;

const nonDraftApplications = normalizeApplicationsList(payload)
  .filter((app) => !isDraftedApplication(app));

setApplications(nonDraftApplications);
      } catch (error) {
        if (!active || isAbortError(error)) return;

        console.error('[MyApplications] Error fetching applications:', error);
        openSnackbar('Failed to load applications. Please try again.', 'error');
        setApplications([]);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadApplications();

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadToken, openSnackbar]);

  const quickStats = useMemo(() => {
    return applications.reduce(
      (acc, app) => {
        acc.all += 1;

        if (app.status === 'SUBMITTED') acc.submitted += 1;
        if (app.status === 'APPROVED') acc.approved += 1;
        if (app.status === 'REJECTED' || app.status === 'CONTRACTOR_REJECTED') acc.rejected += 1;
        if (app.status === 'CLARIFICATION_REQUESTED') acc.clarification += 1;
        if (canAmend(app)) acc.amendable += 1;

        return acc;
      },
      {
        all: 0,
        submitted: 0,
        approved: 0,
        rejected: 0,
        clarification: 0,
        amendable: 0
      }
    );
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();
    const { from, to } = getDateRangeBounds(dateFrom, dateTo);

    return applications
      .filter((app) => {
        if (statusFilter && app?.status !== statusFilter) return false;

        const createdTime = getTimestamp(app?.createdOn);

        if (from !== null && (createdTime === null || createdTime < from)) return false;
        if (to !== null && (createdTime === null || createdTime > to)) return false;

        if (query && !buildSearchBlob(app).includes(query)) return false;

        return true;
      })
      .sort((a, b) => {
        const bTime = getTimestamp(b?.createdOn) || 0;
        const aTime = getTimestamp(a?.createdOn) || 0;

        return bTime - aTime;
      });
  }, [applications, statusFilter, dateFrom, dateTo, search]);

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(filteredApplications.length / rowsPerPage) - 1);

    if (page > maxPage) {
      setPage(maxPage);
    }
  }, [filteredApplications.length, page, rowsPerPage]);

  const pagedApplications = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredApplications.slice(start, start + rowsPerPage);
  }, [filteredApplications, page, rowsPerPage]);

  const hasActiveFilters = Boolean(statusFilter || dateFrom || dateTo || search.trim());

  const handleRefresh = useCallback(() => {
    setReloadToken((current) => current + 1);
  }, []);

  const handleOpenModal = useCallback((app) => {
    setSelectedApp(app);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setSelectedApp(null);
  }, []);

  const resetFilters = useCallback(() => {
    setStatusFilter('');
    setDateFrom('');
    setDateTo('');
    setSearch('');
    setPage(0);
  }, []);

  const handleCopyReference = useCallback(
    async (referenceNo) => {
      if (!referenceNo) {
        openSnackbar('No reference number available to copy.', 'warning');
        return;
      }

      const copied = await copyToClipboard(referenceNo);
      openSnackbar(copied ? 'Reference copied.' : 'Copy failed.', copied ? 'info' : 'error');
    },
    [openSnackbar]
  );

  const handleStartAmendment = useCallback(
    (app) => {
      if (!app?.referenceNo) {
        openSnackbar('Missing reference number; cannot start amendment.', 'error');
        return;
      }

      if (!canAmend(app)) {
        openSnackbar('This application is not eligible for amendment.', 'warning');
        return;
      }

      navigate('/applications/new-application', {
        state: {
          mode: 'AMEND',
          purpose: AMENDMENT_PURPOSE,
          referenceNo: app.referenceNo
        }
      });
    },
    [navigate, openSnackbar]
  );

  const handleOpenApplications = useCallback(() => {
    navigate('/applications/all-applications');
  }, [navigate]);

  const handleNewApplication = useCallback(() => {
    navigate('/applications/new-application');
  }, [navigate]);

  return (
    <Box
      sx={{
        p: {
          xs: 1,
          sm: 1.5
        }
      }}
    >
      <Paper
        elevation={0}
        sx={{
          mb: 1.5,
          p: {
            xs: 1.25,
            sm: 1.5
          },
          borderRadius: 2.5,
          border: `1px solid ${COLORS.line}`,
          backgroundColor: COLORS.surface
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'minmax(210px, 0.85fr) minmax(260px, 1.35fr) 190px 160px 160px auto auto'
            },
            alignItems: 'center',
            columnGap: 1.25,
            rowGap: 1
          }}
        >
          <Box>
            <Typography
              variant="h6"
              sx={{
                color: COLORS.navy,
                fontWeight: 900,
                textTransform: 'uppercase',
                letterSpacing: 0.2,
                lineHeight: 1.1
              }}
            >
              My Applications
            </Typography>
           
          </Box>

          <TextField
            size="small"
            placeholder="Search reference, purpose, name or status…"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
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
            sx={controlSx}
          />

          <FormControl size="small" fullWidth sx={controlSx}>
            <InputLabel id="status-filter-label">Status</InputLabel>
            <Select
              labelId="status-filter-label"
              value={statusFilter}
              label="Status"
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">All</MenuItem>
              {STATUS_OPTIONS.map((status) => (
                <MenuItem key={status} value={status}>
                  {formatEnumLabel(status)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="From"
            type="date"
            size="small"
            InputLabelProps={{ shrink: true }}
            value={dateFrom}
            onChange={(event) => {
              setDateFrom(event.target.value);
              setPage(0);
            }}
            sx={controlSx}
          />

          <TextField
            label="To"
            type="date"
            size="small"
            InputLabelProps={{ shrink: true }}
            value={dateTo}
            onChange={(event) => {
              setDateTo(event.target.value);
              setPage(0);
            }}
            sx={controlSx}
          />

          <Button
            variant="outlined"
            startIcon={<RestartAltIcon />}
            onClick={resetFilters}
            disabled={!hasActiveFilters}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 800,
              whiteSpace: 'nowrap'
            }}
          >
            Reset
          </Button>

          <Tooltip title="Reload applications">
            <span>
              <IconButton
                onClick={handleRefresh}
                disabled={loading}
                sx={{
                  border: `1px solid ${COLORS.line}`,
                  borderRadius: 2,
                  color: COLORS.blue
                }}
              >
                <RefreshRoundedIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      </Paper>

      <StatsRail quickStats={quickStats} />

      <Backdrop
        open={loading}
        sx={{
          color: '#FFFFFF',
          zIndex: (currentTheme) => currentTheme.zIndex.drawer + 1,
          backgroundColor: alpha(COLORS.navy, 0.72),
          backdropFilter: 'blur(2px)'
        }}
      >
        <Stack spacing={1.25} alignItems="center">
          <CircularProgress color="inherit" />
          <Typography variant="body2" sx={{ fontWeight: 800 }}>
            Loading your applications…
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.85 }}>
            Fetching the latest EACOP application records.
          </Typography>
        </Stack>
      </Backdrop>

      {!loading && filteredApplications.length === 0 && (
        <EmptyState
          hasActiveFilters={hasActiveFilters}
          onReset={resetFilters}
          onNewApplication={handleNewApplication}
        />
      )}

      {!loading && filteredApplications.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            borderRadius: 2.5,
            overflow: 'hidden',
            border: `1px solid ${COLORS.line}`,
            backgroundColor: COLORS.surface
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
                      bgcolor: COLORS.gold
                    },
                    '& th': {
                      bgcolor: COLORS.softBlue,
                      color: COLORS.navy,
                      fontWeight: 900,
                      borderBottom: `1px solid ${COLORS.line}`,
                      whiteSpace: 'nowrap'
                    }
                  }}
                >
                  <TableCell sx={{ minWidth: 170 }}>Reference No</TableCell>
                  <TableCell sx={{ minWidth: 220 }}>Application Purpose</TableCell>
                  <TableCell sx={{ minWidth: 190 }}>Created On</TableCell>
                  <TableCell sx={{ minWidth: 155 }}>Status</TableCell>
                  <TableCell align="center" sx={{ minWidth: 150 }}>
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {pagedApplications.map((app, index) => (
                  <ApplicationRow
                    key={app.instanceId || app.id || app.referenceNo || `${page}-${index}`}
                    app={app}
                    index={page * rowsPerPage + index}
                    onView={handleOpenModal}
                    onCopyReference={handleCopyReference}
                    onStartAmendment={handleStartAmendment}
                  />
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={filteredApplications.length}
            page={page}
            onPageChange={(_event, nextPage) => setPage(nextPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(Number.parseInt(event.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={PAGE_SIZE_OPTIONS}
            labelRowsPerPage="Rows"
          />
        </Paper>
      )}

      <Divider
        sx={{
          my: 2,
          borderColor: COLORS.line
        }}
      />

      <ApplicationDetailsDialog
        open={modalOpen}
        fullScreen={fullScreenDialog}
        selectedApp={selectedApp}
        onClose={handleCloseModal}
        onCopyReference={handleCopyReference}
        onStartAmendment={handleStartAmendment}
        onOpenApplications={handleOpenApplications}
      />

      <Snackbar
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={closeSnackbar}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            width: '100%',
            borderRadius: 2,
            fontWeight: 700
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

const ApplicationRow = memo(function ApplicationRow({
  app,
  index,
  onView,
  onCopyReference,
  onStartAmendment
}) {
  const theme = useTheme();
  const amendable = canAmend(app);
  const accent = statusAccent(app?.status, theme);
  const statusChip = getStatusChipProps(app?.status);

  return (
    <TableRow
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
          bgcolor: alpha(accent, 0.92)
        },
        backgroundColor: index % 2 === 0 ? COLORS.surface : alpha(COLORS.blue, 0.025),
        transition: 'background-color 160ms ease',
        '&:hover': {
          backgroundColor: alpha(COLORS.blue, 0.075)
        }
      }}
    >
      <TableCell sx={{ py: 1, whiteSpace: 'nowrap' }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Typography
            variant="body2"
            sx={{
              color: COLORS.ink,
              fontWeight: 850,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: 0.2
            }}
          >
            {app?.referenceNo || '—'}
          </Typography>

          <Tooltip title="Copy reference">
            <span>
              <IconButton
                size="small"
                disabled={!app?.referenceNo}
                onClick={() => onCopyReference(app?.referenceNo)}
                aria-label={`Copy reference ${app?.referenceNo || ''}`}
              >
                <ContentCopyIcon fontSize="inherit" />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </TableCell>

      <TableCell sx={{ py: 1 }}>
        <Chip
          size="small"
          variant="outlined"
          label={formatEnumLabel(app?.applicationPurpose).toUpperCase()}
          sx={{
            maxWidth: 260,
            borderRadius: 1.5,
            color: COLORS.navy,
            borderColor: COLORS.line,
            fontWeight: 800,
            '& .MuiChip-label': {
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }
          }}
        />
      </TableCell>

      <TableCell sx={{ py: 1, color: COLORS.ink, whiteSpace: 'nowrap' }}>
        {formatDate(app?.createdOn)}
      </TableCell>

      <TableCell sx={{ py: 1 }}>
        <Tooltip
          title={amendable ? 'Click to amend / resubmit this application' : ''}
          disableHoverListener={!amendable}
        >
          <Chip
            variant="outlined"
            size="small"
            color={statusChip.color}
            label={statusChip.label.toUpperCase()}
            clickable={amendable}
            onClick={() => {
              if (amendable) onStartAmendment(app);
            }}
            sx={{
              borderRadius: 2,
              cursor: amendable ? 'pointer' : 'default',
              fontWeight: amendable ? 900 : 750,
              ...(amendable && {
                boxShadow: `0 2px 10px ${alpha(theme.palette.warning.main, 0.16)}`
              })
            }}
          />
        </Tooltip>
      </TableCell>

      <TableCell align="center" sx={{ py: 0.75 }}>
        <Stack direction="row" spacing={1} justifyContent="center">
          <Button
            size="small"
            startIcon={<VisibilityIcon />}
            onClick={() => onView(app)}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 800
            }}
          >
            View
          </Button>

          {amendable && (
            <Tooltip title="Amend / resubmit this Local Supply Payment Amendment application">
              <Button
                size="small"
                color="warning"
                variant="outlined"
                startIcon={<EditNoteIcon />}
                onClick={() => onStartAmendment(app)}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 850
                }}
              >
                Amend
              </Button>
            </Tooltip>
          )}
        </Stack>
      </TableCell>
    </TableRow>
  );
});

const StatsRail = memo(function StatsRail({ quickStats }) {
  return (
    <Stack
      direction="row"
      spacing={1}
      useFlexGap
      sx={{
        mb: 1.25,
        flexWrap: 'wrap'
      }}
    >
      <Chip
        icon={<FilterAltIcon />}
        label={`All • ${quickStats.all}`}
        size="small"
        variant="outlined"
        sx={statChipSx}
      />
      <Chip
        color="info"
        label={`Submitted • ${quickStats.submitted}`}
        size="small"
        variant="outlined"
        sx={statChipSx}
      />
      <Chip
        color="success"
        label={`Approved • ${quickStats.approved}`}
        size="small"
        variant="outlined"
        sx={statChipSx}
      />
      <Chip
        color="error"
        label={`Rejected • ${quickStats.rejected}`}
        size="small"
        variant="outlined"
        sx={statChipSx}
      />
      <Chip
        color="warning"
        label={`Clarification • ${quickStats.clarification}`}
        size="small"
        variant="outlined"
        sx={statChipSx}
      />
      <Chip
        color="warning"
        label={`Amendable • ${quickStats.amendable}`}
        size="small"
        variant="filled"
        sx={{
          ...statChipSx,
          fontWeight: 900
        }}
      />
    </Stack>
  );
});

function EmptyState({ hasActiveFilters, onReset, onNewApplication }) {
  return (
    <Paper
      elevation={0}
      sx={{
        mt: 3,
        px: 2,
        py: 6,
        borderRadius: 3,
        border: `1px solid ${COLORS.line}`,
        backgroundColor: COLORS.surface,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center'
      }}
    >
      <Box
        sx={{
          width: 76,
          height: 76,
          mb: 2,
          display: 'grid',
          placeItems: 'center',
          borderRadius: '50%',
          color: COLORS.blue,
          backgroundColor: alpha(COLORS.blue, 0.08)
        }}
      >
        <SearchOffIcon sx={{ fontSize: 42 }} />
      </Box>

      <Typography variant="h6" sx={{ color: COLORS.navy, fontWeight: 900 }}>
        No applications found
      </Typography>

      <Typography
        variant="body2"
        sx={{
          mt: 0.75,
          mb: 3,
          maxWidth: 460,
          color: COLORS.muted,
          lineHeight: 1.7
        }}
      >
        {hasActiveFilters
          ? 'No records match the current filters. Clear the filters or adjust your search criteria.'
          : 'You do not have any application records yet. Start a new application to begin.'}
      </Typography>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
        {hasActiveFilters && (
          <Button
            variant="outlined"
            startIcon={<RestartAltIcon />}
            onClick={onReset}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 850
            }}
          >
            Clear filters
          </Button>
        )}

        <Button
          variant="contained"
          startIcon={<AddCircleOutlineRoundedIcon />}
          onClick={onNewApplication}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 850,
            backgroundColor: COLORS.blue,
            '&:hover': {
              backgroundColor: COLORS.navy
            }
          }}
        >
          New Application
        </Button>
      </Stack>
    </Paper>
  );
}

function ApplicationDetailsDialog({
  open,
  fullScreen,
  selectedApp,
  onClose,
  onCopyReference,
  onStartAmendment,
  onOpenApplications
}) {
  const theme = useTheme();
  const amendable = canAmend(selectedApp);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      fullScreen={fullScreen}
      maxWidth="sm"
      TransitionComponent={SlideUpTransition}
      aria-labelledby="app-details-title"
      PaperProps={{
        sx: {
          borderRadius: {
            xs: 0,
            sm: 3
          },
          overflow: 'hidden',
          border: {
            xs: 'none',
            sm: `1px solid ${COLORS.line}`
          },
          boxShadow: `0 24px 70px ${alpha(COLORS.navy, 0.22)}`
        }
      }}
    >
      <Box
        sx={{
          px: {
            xs: 2.25,
            sm: 3
          },
          py: 2.25,
          backgroundColor: COLORS.navy,
          color: '#FFFFFF'
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Box
            sx={{
              width: 38,
              height: 38,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2,
              color: COLORS.navy,
              backgroundColor: COLORS.gold
            }}
          >
            <DescriptionRoundedIcon />
          </Box>

          <DialogTitle
            id="app-details-title"
            sx={{
              p: 0,
              fontWeight: 900,
              fontSize: {
                xs: 18,
                sm: 20
              },
              letterSpacing: 0.1,
              color: '#FFFFFF'
            }}
          >
            Application Details
          </DialogTitle>

          <Box sx={{ flex: 1 }} />

          <Tooltip title="Close">
            <IconButton onClick={onClose} sx={{ color: '#FFFFFF' }} aria-label="Close application details">
              <CloseIcon />
            </IconButton>
          </Tooltip>
        </Stack>

        <Box
          sx={{
            mt: 1.75,
            width: 88,
            height: 4,
            borderRadius: 999,
            backgroundColor: COLORS.gold
          }}
        />
      </Box>

      <DialogContent dividers sx={{ p: 0, backgroundColor: COLORS.surface }}>
        {selectedApp ? (
          <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.25}
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              sx={{ mb: 2 }}
            >
              <Chip
                variant="filled"
                size="small"
                color="primary"
                icon={<BadgeIcon />}
                label={(selectedApp.referenceNo || '—').toUpperCase()}
                sx={{
                  borderRadius: 2,
                  fontWeight: 850
                }}
              />

              <Tooltip title="Copy reference">
                <span>
                  <IconButton
                    size="small"
                    disabled={!selectedApp.referenceNo}
                    onClick={() => onCopyReference(selectedApp.referenceNo)}
                    aria-label="Copy application reference"
                  >
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: '1fr 1fr'
                },
                gap: 1.25,
                p: 1.5,
                borderRadius: 2.5,
                bgcolor: alpha(theme.palette.info.main, 0.055),
                border: `1px solid ${alpha(theme.palette.info.main, 0.22)}`
              }}
            >
              <DetailText
                label="Application Purpose"
                value={formatEnumLabel(selectedApp.applicationPurpose).toUpperCase()}
              />

              <DetailText label="Name" value={selectedApp.supplierDetails?.legalName || '—'} />

              <DetailText label="Created On" value={formatDate(selectedApp.createdOn)} />

              <DialogContentText
                sx={{
                  m: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.75,
                  color: COLORS.ink,
                  fontSize: 13.5
                }}
              >
                <strong>Status:</strong>
                <Chip
                  variant="outlined"
                  size="small"
                  {...getStatusChipProps(selectedApp.status)}
                  sx={{
                    borderRadius: 2,
                    fontWeight: 750
                  }}
                />
              </DialogContentText>

              {selectedApp.countryOfPerformance && (
                <DetailText label="Country of Performance" value={selectedApp.countryOfPerformance} />
              )}
            </Box>

            {Array.isArray(selectedApp.remarks) && selectedApp.remarks.length > 0 && (
              <Box sx={{ mt: 2.25 }}>
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: COLORS.navy,
                    fontWeight: 900,
                    mb: 0.75
                  }}
                >
                  Remarks
                </Typography>

                <List dense disablePadding>
                  {selectedApp.remarks.map((remark, index) => (
                    <ListItem
                      key={remark.instanceId || `${remark.message}-${index}`}
                      disableGutters
                      sx={{
                        px: 1.25,
                        py: 1,
                        mb: 0.75,
                        borderRadius: 2,
                        border: `1px solid ${COLORS.line}`,
                        backgroundColor: COLORS.surface
                      }}
                    >
                      <ListItemText
                        primary={remark.message || '—'}
                        primaryTypographyProps={{
                          fontSize: 13.5,
                          lineHeight: 1.55,
                          color: COLORS.ink
                        }}
                      />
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
          py: 1.5,
          px: {
            xs: 2,
            sm: 2.5
          },
          backgroundColor: COLORS.softBlue,
          borderTop: `1px solid ${COLORS.line}`,
          flexWrap: 'wrap',
          gap: 1
        }}
      >
        <Button
          onClick={onClose}
          startIcon={<CloseIcon />}
          variant="outlined"
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 800
          }}
        >
          Close
        </Button>

        {selectedApp && amendable && (
          <Button
            variant="outlined"
            color="warning"
            startIcon={<EditNoteIcon />}
            onClick={() => onStartAmendment(selectedApp)}
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 850
            }}
          >
            Amend / Resubmit
          </Button>
        )}

        <Button
          variant="contained"
          startIcon={<OpenInNewIcon />}
          onClick={onOpenApplications}
          sx={{
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 850,
            backgroundColor: COLORS.blue,
            boxShadow: 'none',
            '&:hover': {
              backgroundColor: COLORS.navy,
              boxShadow: 'none'
            }
          }}
        >
          Open Applications
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function DetailText({ label, value }) {
  return (
    <DialogContentText
      sx={{
        m: 0,
        color: COLORS.ink,
        fontSize: 13.5,
        lineHeight: 1.6
      }}
    >
      <strong>{label}:</strong>&nbsp;{value || '—'}
    </DialogContentText>
  );
}

const controlSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    backgroundColor: '#FFFFFF'
  }
};

const statChipSx = {
  borderRadius: 2,
  fontWeight: 800,
  backgroundColor: '#FFFFFF'
};

export default memo(MyApplications);