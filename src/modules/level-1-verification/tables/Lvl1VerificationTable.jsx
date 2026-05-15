import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  Grow,
  IconButton,
  InputAdornment,
  InputLabel,
  LinearProgress,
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
  useMediaQuery
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import DescriptionIcon from '@mui/icons-material/Description';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import FilterAltOffRoundedIcon from '@mui/icons-material/FilterAltOffRounded';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import BadgeRoundedIcon from '@mui/icons-material/BadgeRounded';
import * as XLSX from 'xlsx';
import useAuth from 'hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';

const DEFAULT_ROWS_PER_PAGE = 20;
const ROWS_PER_PAGE_OPTIONS = [10, 20, 50, 100];

const STATUS_OPTIONS = [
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

const STATUS_CHIP_PROPS = {
  DRAFTED: { color: 'default' },
  SUBMITTED: { color: 'info' },
  CONTRACTOR_VERIFIED: { color: 'success' },
  CONTRACTOR_REJECTED: { color: 'error' },
  CONFIRMED: { color: 'success' },
  RECOMMENDED: { color: 'success' },
  NOT_RECOMMENDED: { color: 'warning' },
  VERIFIED: { color: 'success' },
  CLARIFICATION_REQUESTED: { color: 'warning' },
  RE_VERIFIED: { color: 'info' },
  REJECTED: { color: 'error' },
  APPROVED: { color: 'success' }
};

function normalizeText(value) {
  return String(value ?? '').trim();
}

function normalizeStatus(value) {
  return normalizeText(value).toUpperCase();
}

function formatEnumLabel(enumValue) {
  const value = normalizeText(enumValue);
  if (!value) return '—';

  return value
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function getStatusChipProps(status) {
  const normalized = normalizeStatus(status);
  return {
    ...(STATUS_CHIP_PROPS[normalized] || { color: 'default' }),
    label: formatEnumLabel(normalized).toUpperCase()
  };
}

function getApplicationId(app, index) {
  return (
    app?.instanceId ||
    app?.id ||
    app?.applicationId ||
    app?.referenceNo ||
    `application-${index}`
  );
}

function getSupplierTin(app) {
  return normalizeText(
    app?.supplierDetails?.tin ||
      app?.supplierTin ||
      app?.taxpayerTin ||
      app?.tin
  );
}

function getSupplierName(app) {
  return normalizeText(
    app?.supplierDetails?.legalName ||
      app?.supplierDetails?.tradingName ||
      app?.supplierName ||
      app?.taxpayerName
  );
}

function parseLocalDate(value, endOfDay = false) {
  if (!value) return null;

  const [year, month, day] = String(value).split('-').map(Number);
  if (!year || !month || !day) return null;

  return endOfDay
    ? new Date(year, month - 1, day, 23, 59, 59, 999)
    : new Date(year, month - 1, day, 0, 0, 0, 0);
}

function toDateTime(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDateTime(value) {
  const parsed = toDateTime(value);
  if (!parsed) return '—';

  return parsed.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function useDebouncedValue(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timer);
  }, [delay, value]);

  return debouncedValue;
}

function buildSearchIndex(app) {
  return [
    app?.referenceNo,
    app?.applicationPurpose,
    app?.status,
    getSupplierName(app),
    getSupplierTin(app),
    app?.instanceId,
    app?.id
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function exportApplicationsToExcel(applications) {
  const data = applications.map((app) => ({
    'Reference No': app?.referenceNo || '',
    'Created On': formatDateTime(app?.createdOn),
    Status: formatEnumLabel(app?.status),
    Purpose: formatEnumLabel(app?.applicationPurpose),
    'Supplier Legal Name': getSupplierName(app),
    'Supplier TIN': getSupplierTin(app),
    'Instance ID': app?.instanceId || app?.id || ''
  }));

  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(data);
  worksheet['!cols'] = [
    { wch: 24 },
    { wch: 24 },
    { wch: 24 },
    { wch: 38 },
    { wch: 34 },
    { wch: 18 },
    { wch: 28 }
  ];

  XLSX.utils.book_append_sheet(workbook, worksheet, 'My Applications');
  XLSX.writeFile(workbook, 'my-eacop-applications.xlsx');
}

function LoadingState() {
  return (
    <Box
      sx={{
        py: 7,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: 'text.secondary'
      }}
      role="status"
      aria-label="Loading applications"
    >
      <CircularProgress size={42} thickness={4} sx={{ mb: 2 }} />
      <Typography variant="subtitle1" fontWeight={700} color="text.primary">
        Fetching applications…
      </Typography>
      <Typography variant="body2" sx={{ mt: 0.5 }}>
        Loading your Level 1 verification application list.
      </Typography>
      <LinearProgress
        sx={{
          mt: 3,
          width: '60%',
          maxWidth: 320,
          height: 4,
          borderRadius: 999
        }}
      />
    </Box>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 4,
        textAlign: 'center',
        borderRadius: 3,
        borderColor: 'error.light',
        bgcolor: (theme) => alpha(theme.palette.error.main, 0.035)
      }}
    >
      <Typography variant="subtitle1" fontWeight={800} color="error.main">
        Could not load applications
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
        {message || 'Please retry. If the issue persists, contact support.'}
      </Typography>
      <Button sx={{ mt: 2 }} variant="contained" startIcon={<RefreshRoundedIcon />} onClick={onRetry}>
        Retry
      </Button>
    </Paper>
  );
}

function EmptyState({ hasFilters, onClearFilters }) {
  return (
    <Box sx={{ py: 6, textAlign: 'center' }}>
      <SearchOffRoundedIcon sx={{ fontSize: 46, color: 'text.disabled', mb: 1 }} />
      <Typography variant="subtitle1" fontWeight={800}>
        {hasFilters ? 'No matching applications' : 'No applications found'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        {hasFilters
          ? 'Clear filters or adjust your search terms to broaden the result set.'
          : 'Applications assigned to your TIN will appear here once available.'}
      </Typography>
      {hasFilters && (
        <Button sx={{ mt: 2 }} startIcon={<FilterAltOffRoundedIcon />} onClick={onClearFilters}>
          Clear filters
        </Button>
      )}
    </Box>
  );
}

export default function Lvl1VerificationTable({ onView, onCount }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isSmDown = useMediaQuery(theme.breakpoints.down('sm'));
  const isMdDown = useMediaQuery(theme.breakpoints.down('md'));

  const showSupplierColumn = !isSmDown;
  const showCreatedColumn = !isMdDown;

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);
  const [refreshKey, setRefreshKey] = useState(0);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const previousIdsRef = useRef(new Set());
  const hasLoadedOnceRef = useRef(false);
  const [newRecordIds, setNewRecordIds] = useState(() => new Set());

  const debouncedSearch = useDebouncedValue(search, 300);
  const userName = normalizeText(user?.username);

  const closeSnackbar = useCallback(() => {
    setSnackbar((previous) => ({ ...previous, open: false }));
  }, []);

  const showSnackbar = useCallback((message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const clearFilters = useCallback(() => {
    setStatusFilter('');
    setDateFrom('');
    setDateTo('');
    setSearch('');
    setPage(0);
  }, []);

  const reload = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  useEffect(() => {
    if (!userName) {
      setApplications([]);
      setLoading(false);
      setError('Unable to identify your user account. Please sign in again.');
      onCount?.(0);
      return undefined;
    }

    const controller = new AbortController();
    let mounted = true;

    async function loadApplications() {
      setLoading(true);
      setError('');

      try {
        const list = await ApplicationsApis.getMyApplicationsLevelOne(controller.signal);
        if (!mounted) return;

        const safeList = Array.isArray(list) ? list : [];
        const mine = safeList
          .filter((app) => getSupplierTin(app) === userName)
          .sort((a, b) => {
            const left = toDateTime(a?.createdOn)?.getTime() || 0;
            const right = toDateTime(b?.createdOn)?.getTime() || 0;
            return right - left;
          });

        const currentIds = new Set(mine.map((app, index) => getApplicationId(app, index)));

        if (hasLoadedOnceRef.current) {
          const added = [...currentIds].filter((id) => !previousIdsRef.current.has(id));
          if (added.length) {
            setNewRecordIds((previous) => {
              const next = new Set(previous);
              added.forEach((id) => next.add(id));
              return next;
            });
            showSnackbar(`${added.length} new application${added.length === 1 ? '' : 's'} loaded.`, 'info');
          }
        }

        previousIdsRef.current = currentIds;
        hasLoadedOnceRef.current = true;
        setApplications(mine);
      } catch (err) {
        if (!mounted) return;

        const aborted =
          err?.name === 'CanceledError' ||
          err?.name === 'AbortError' ||
          err?.code === 'ERR_CANCELED' ||
          err?.appContext?.isAbort;

        if (!aborted) {
          setApplications([]);
          setError('Could not load applications. Check your connection and retry.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadApplications();

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [onCount, refreshKey, showSnackbar, userName]);

  const statusCounts = useMemo(() => {
    const map = new Map();
    applications.forEach((app) => {
      const status = normalizeStatus(app?.status) || 'UNKNOWN';
      map.set(status, (map.get(status) || 0) + 1);
    });
    return map;
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const query = normalizeText(debouncedSearch).toLowerCase();
    const from = parseLocalDate(dateFrom);
    const to = parseLocalDate(dateTo, true);

    return applications.filter((app) => {
      if (statusFilter && normalizeStatus(app?.status) !== statusFilter) return false;

      if (query && !buildSearchIndex(app).includes(query)) return false;

      const created = toDateTime(app?.createdOn);
      if (from && (!created || created < from)) return false;
      if (to && (!created || created > to)) return false;

      return true;
    });
  }, [applications, dateFrom, dateTo, debouncedSearch, statusFilter]);

  useEffect(() => {
    onCount?.(filteredApplications.length);
  }, [filteredApplications.length, onCount]);

  useEffect(() => {
    setPage(0);
  }, [statusFilter, debouncedSearch, dateFrom, dateTo, rowsPerPage]);

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(filteredApplications.length / rowsPerPage) - 1);
    if (page > maxPage) setPage(maxPage);
  }, [filteredApplications.length, page, rowsPerPage]);

  const pagedApplications = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredApplications.slice(start, start + rowsPerPage);
  }, [filteredApplications, page, rowsPerPage]);

  const hasFilters = Boolean(statusFilter || dateFrom || dateTo || search);

  const columnCount = 4 + (showSupplierColumn ? 1 : 0) + (showCreatedColumn ? 1 : 0);

  const handleExportExcel = useCallback(() => {
    if (!filteredApplications.length) {
      showSnackbar('There are no applications to export.', 'warning');
      return;
    }

    exportApplicationsToExcel(filteredApplications);
    showSnackbar('Excel export generated.', 'success');
  }, [filteredApplications, showSnackbar]);

  const handleView = useCallback(
    (app, index) => {
      const rowId = getApplicationId(app, index);
      setNewRecordIds((previous) => {
        if (!previous.has(rowId)) return previous;
        const next = new Set(previous);
        next.delete(rowId);
        return next;
      });

      if (typeof onView === 'function') {
        onView(app);
        return;
      }

      navigate(`/everification/${app?.referenceNo || ''}`, { state: app });
    },
    [navigate, onView]
  );

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 3,
        overflow: 'hidden',
        border: `1px solid ${alpha(theme.palette.divider, 0.75)}`,
        bgcolor: 'background.paper'
      }}
    >
      <Box sx={{ p: { xs: 1.5, md: 2 } }}>
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', lg: 'center' }}
          justifyContent="space-between"
          sx={{ mb: 1.5 }}
        >
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                display: 'grid',
                placeItems: 'center',
                color: 'primary.main',
                bgcolor: alpha(theme.palette.primary.main, 0.08),
                flexShrink: 0
              }}
            >
              <AssignmentTurnedInRoundedIcon />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" fontWeight={900} color="text.primary" noWrap>
                My Applications
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Search, classify, export, and open Level 1 verification records.
              </Typography>
            </Box>
            <Chip
              size="small"
              color="primary"
              variant="outlined"
              label={`${filteredApplications.length} shown`}
              sx={{ fontWeight: 800 }}
            />
          </Stack>

          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1}
            alignItems={{ xs: 'stretch', md: 'center' }}
            justifyContent="flex-end"
            sx={{ flexWrap: 'wrap' }}
          >
            <TextField
              label="Search reference, purpose, supplier, TIN"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              size="small"
              sx={{ width: { xs: '100%', md: 340 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <Tooltip title="Clear search">
                      <IconButton size="small" onClick={() => setSearch('')} edge="end">
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ) : null
              }}
            />

            <FormControl sx={{ minWidth: { xs: '100%', md: 210 } }} size="small">
              <InputLabel id="status-filter-label">Status</InputLabel>
              <Select
                labelId="status-filter-label"
                value={statusFilter}
                label="Status"
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <MenuItem value="">All Statuses</MenuItem>
                {STATUS_OPTIONS.map((status) => (
                  <MenuItem key={status} value={status}>
                    {formatEnumLabel(status)} {statusCounts.has(status) ? `(${statusCounts.get(status)})` : ''}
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
              onChange={(event) => setDateFrom(event.target.value)}
              sx={{ width: { xs: '100%', md: 150 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CalendarMonthRoundedIcon fontSize="small" />
                  </InputAdornment>
                )
              }}
            />

            <TextField
              label="To"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={dateTo}
              onChange={(event) => setDateTo(event.target.value)}
              inputProps={{ min: dateFrom || undefined }}
              sx={{ width: { xs: '100%', md: 150 } }}
            />

            <Tooltip title="Clear filters">
              <span>
                <Button
                  variant="outlined"
                  startIcon={<FilterAltOffRoundedIcon />}
                  onClick={clearFilters}
                  disabled={!hasFilters}
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  Clear
                </Button>
              </span>
            </Tooltip>

            <Tooltip title="Refresh applications">
              <IconButton color="primary" onClick={reload} aria-label="refresh applications">
                <RefreshRoundedIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Export filtered records to Excel">
              <span>
                <IconButton
                  color="success"
                  onClick={handleExportExcel}
                  disabled={!filteredApplications.length}
                  aria-label="export applications to Excel"
                >
                  <DescriptionIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Stack>

        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mb: 1.5 }}>
          <Chip
            size="small"
            label={`All ${applications.length}`}
            color={!statusFilter ? 'primary' : 'default'}
            variant={!statusFilter ? 'filled' : 'outlined'}
            onClick={() => setStatusFilter('')}
            sx={{ fontWeight: 800 }}
          />
          {STATUS_OPTIONS.filter((status) => statusCounts.has(status)).map((status) => (
            <Chip
              key={status}
              size="small"
              label={`${formatEnumLabel(status)} ${statusCounts.get(status)}`}
              color={getStatusChipProps(status).color}
              variant={statusFilter === status ? 'filled' : 'outlined'}
              onClick={() => setStatusFilter(status)}
              sx={{ fontWeight: 700 }}
            />
          ))}
        </Stack>
      </Box>

      <Divider />

      <TableContainer
        sx={{
          overflowX: 'auto',
          maxHeight: 620
        }}
      >
        <Table
          stickyHeader
          size="small"
          aria-label="Level 1 verification applications table"
          sx={{
            minWidth: showSupplierColumn && showCreatedColumn ? 980 : 760,
            '& th': {
              bgcolor: alpha(theme.palette.primary.main, 0.08),
              color: 'primary.dark',
              fontWeight: 900,
              borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.18)}`,
              whiteSpace: 'nowrap'
            },
            '& td': {
              borderBottom: `1px solid ${alpha(theme.palette.divider, 0.65)}`
            }
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell>Reference No</TableCell>
              <TableCell>Application Purpose</TableCell>
              {showSupplierColumn && <TableCell>Supplier</TableCell>}
              {showCreatedColumn && <TableCell>Created On</TableCell>}
              <TableCell>Status</TableCell>
              <TableCell align="right">Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {!pagedApplications.length && (
              <TableRow>
                <TableCell colSpan={columnCount}>
                  <EmptyState hasFilters={hasFilters} onClearFilters={clearFilters} />
                </TableCell>
              </TableRow>
            )}

            {pagedApplications.map((app, index) => {
              const absoluteIndex = page * rowsPerPage + index;
              const rowId = getApplicationId(app, absoluteIndex);
              const isNew = newRecordIds.has(rowId);
              const supplierName = getSupplierName(app);
              const supplierTin = getSupplierTin(app);

              return (
                <TableRow
                  key={rowId}
                  hover
                  sx={{
                    bgcolor: isNew
                      ? alpha(theme.palette.info.main, 0.055)
                      : absoluteIndex % 2 === 0
                        ? 'background.paper'
                        : alpha(theme.palette.action.hover, 0.42),
                    '&:hover': {
                      bgcolor: alpha(theme.palette.primary.main, 0.055)
                    }
                  }}
                >
                  <TableCell sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="body2" fontWeight={800}>
                        {app?.referenceNo || '—'}
                      </Typography>
                      {isNew && (
                        <Grow in timeout={400}>
                          <Chip label="NEW" size="small" color="info" sx={{ height: 20, fontWeight: 900 }} />
                        </Grow>
                      )}
                    </Stack>
                  </TableCell>

                  <TableCell sx={{ minWidth: 220 }}>
                    <Typography variant="body2" fontWeight={700} noWrap title={formatEnumLabel(app?.applicationPurpose)}>
                      {formatEnumLabel(app?.applicationPurpose)}
                    </Typography>
                  </TableCell>

                  {showSupplierColumn && (
                    <TableCell sx={{ minWidth: 230 }}>
                      <Stack spacing={0.25}>
                        <Typography variant="body2" fontWeight={700} noWrap title={supplierName || '—'}>
                          {supplierName || '—'}
                        </Typography>
                        {supplierTin && (
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <BadgeRoundedIcon fontSize="inherit" color="action" />
                            <Typography variant="caption" color="text.secondary">
                              {supplierTin}
                            </Typography>
                          </Stack>
                        )}
                      </Stack>
                    </TableCell>
                  )}

                  {showCreatedColumn && (
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Typography variant="body2">{formatDateTime(app?.createdOn)}</Typography>
                    </TableCell>
                  )}

                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Chip
                      variant="outlined"
                      size="small"
                      {...getStatusChipProps(app?.status)}
                      sx={{ borderRadius: 999, fontWeight: 800 }}
                    />
                  </TableCell>

                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Tooltip title="Open application">
                      <Button
                        size="small"
                        variant="text"
                        startIcon={<VisibilityIcon fontSize="small" />}
                        onClick={() => handleView(app, absoluteIndex)}
                        sx={{ fontWeight: 800 }}
                      >
                        View
                      </Button>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Box
        sx={{
          px: { xs: 1, md: 2 },
          py: 0.5,
          borderTop: `1px solid ${alpha(theme.palette.divider, 0.75)}`,
          display: 'flex',
          justifyContent: 'flex-end'
        }}
      >
        <TablePagination
          component="div"
          count={filteredApplications.length}
          page={page}
          onPageChange={(_, nextPage) => setPage(nextPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(Number(event.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
          showFirstButton
          showLastButton
          labelRowsPerPage="Rows"
          sx={{ '.MuiTablePagination-toolbar': { px: 0 } }}
        />
      </Box>

      <Snackbar
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={closeSnackbar}
      >
        <Alert onClose={closeSnackbar} severity={snackbar.severity} variant="filled" sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Paper>
  );
}
