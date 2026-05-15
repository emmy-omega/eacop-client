// src/modules/applications/tables/ApprovedApplicationsTable.jsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  AlertTitle,
  alpha,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import * as XLSX from 'xlsx';

import AssignmentIcon from '@mui/icons-material/Assignment';
import ClearRoundedIcon from '@mui/icons-material/ClearRounded';
import DescriptionIcon from '@mui/icons-material/Description';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import SearchIcon from '@mui/icons-material/Search';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import VisibilityIcon from '@mui/icons-material/Visibility';

import DetailDialog from '../pages/DetailDialog';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';

const DEFAULT_ROWS_PER_PAGE = 20;
const DEFAULT_FETCH_SIZE = 1000;

const STATUS_COLORS = Object.freeze({
  DRAFTED: 'default',
  SUBMITTED: 'primary',
  CONTRACTOR_VERIFIED: 'info',
  CONTRACTOR_REJECTED: 'warning',
  CONFIRMED: 'success',
  RECOMMENDED: 'success',
  NOT_RECOMMENDED: 'error',
  VERIFIED: 'success',
  CLARIFICATION_REQUESTED: 'warning',
  RE_VERIFIED: 'info',
  REJECTED: 'error',
  APPROVED: 'success'
});

const SORT_OPTIONS = Object.freeze([
  { value: 'referenceNo', label: 'Reference No' },
  { value: 'applicationPurpose', label: 'Purpose' },
  { value: 'supplierName', label: 'Supplier' },
  { value: 'status', label: 'Status' }
]);

const TABLE_COLUMNS = Object.freeze([
  { id: 'referenceNo', label: 'Reference No', minWidth: 160, sortable: true },
  { id: 'applicationPurpose', label: 'Purpose', minWidth: 260, sortable: true },
  { id: 'applicationPurpose', label: 'Supplier', minWidth: 220, sortable: true, hideOnSmall: true },
  { id: 'status', label: 'Status', minWidth: 150, sortable: true },
  { id: 'actions', label: 'Action', width: 120, sortable: false, align: 'right' }
]);

const isAbortError = (error) =>
  error?.name === 'AbortError' ||
  error?.name === 'CanceledError' ||
  error?.code === 'ERR_CANCELED' ||
  error?.appContext?.isAbort === true ||
  error?.message === 'canceled';

const formatEnum = (value) => {
  if (!value) return '—';

  return String(value)
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getSupplierName = (application) =>
  application?.supplierDetails?.legalName ||
  application?.supplierDetails?.tradingName ||
  application?.supplierName ||
  application?.taxpayerName ||
  '—';

const getRowKey = (application, index) =>
  application?.instanceId ||
  application?.id ||
  application?.applicationId ||
  application?.referenceNo ||
  `application-${index}`;

const normalizeApplicationsEnvelope = (payload) => {
  if (!payload) return [];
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
};

const toComparableValue = (row, field) => {
  if (field === 'supplierName') return row.supplierName;
  if (field === 'applicationPurpose') return row.applicationPurposeLabel;
  if (field === 'status') return row.statusLabel;

  return row?.[field] ?? '';
};

const compareRows = (a, b, field, direction) => {
  const av = toComparableValue(a, field);
  const bv = toComparableValue(b, field);

  const result = String(av ?? '').localeCompare(String(bv ?? ''), undefined, {
    numeric: true,
    sensitivity: 'base'
  });

  return direction === 'asc' ? result : -result;
};

const getStatusColor = (status) => STATUS_COLORS[String(status || '').toUpperCase()] || 'default';

const visuallyHidden = {
  border: 0,
  clip: 'rect(0 0 0 0)',
  height: 1,
  margin: -1,
  overflow: 'hidden',
  padding: 0,
  position: 'absolute',
  whiteSpace: 'nowrap',
  width: 1
};

export default function ApprovedApplicationsTable() {
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('md'));
  const detailAbortRef = useRef(null);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const [statusFilter, setStatusFilter] = useState('');
  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState('referenceNo');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const loadApplications = useCallback(async (signal) => {
    setLoading(true);
    setError('');

    try {
      const payload = await ApplicationsApis.getMyApplications2(
        { status: 'open', page: 0, size: DEFAULT_FETCH_SIZE },
        signal
      );

      if (signal?.aborted) return;

      const applications = normalizeApplicationsEnvelope(payload);
      setRows(applications);
      setPage(0);
    } catch (err) {
      if (isAbortError(err) || signal?.aborted) return;

      console.error('[ApprovedApplicationsTable] loadApplications failed:', err);
      setError('Could not load applications. Please refresh and try again.');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadApplications(controller.signal);

    return () => controller.abort();
  }, [loadApplications, refreshKey]);

  useEffect(() => {
    return () => {
      detailAbortRef.current?.abort?.();
    };
  }, []);

  const preparedRows = useMemo(() => {
    return rows.map((application, index) => {
      const status = application?.status || '';
      const applicationPurpose = application?.applicationPurpose || '';

      return {
        ...application,
        _key: getRowKey(application, index),
        _sourceIndex: index,
        supplierName: getSupplierName(application),
        statusLabel: formatEnum(status),
        applicationPurposeLabel: formatEnum(applicationPurpose)
      };
    });
  }, [rows]);

  const statusOptions = useMemo(() => {
    const dynamic = new Set(preparedRows.map((row) => row.status).filter(Boolean));
    Object.keys(STATUS_COLORS).forEach((status) => dynamic.add(status));

    return Array.from(dynamic).sort((a, b) => formatEnum(a).localeCompare(formatEnum(b)));
  }, [preparedRows]);

  const statusCounts = useMemo(() => {
    const map = new Map();

    for (const row of preparedRows) {
      const status = row.status || 'UNKNOWN';
      map.set(status, (map.get(status) || 0) + 1);
    }

    return map;
  }, [preparedRows]);

  const filteredSortedRows = useMemo(() => {
    const search = query.trim().toLowerCase();

    const filtered = preparedRows.filter((row) => {
      const matchesStatus = statusFilter ? row.status === statusFilter : true;

      if (!matchesStatus) return false;
      if (!search) return true;

      const searchable = [
        row.referenceNo,
        row.applicationPurpose,
        row.applicationPurposeLabel,
        row.status,
        row.statusLabel,
        row.supplierName,
        row.supplierDetails?.legalName,
        row.supplierDetails?.tradingName,
        row.supplierDetails?.tin,
        row.tin,
        row.instanceId
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchable.includes(search);
    });

    return [...filtered].sort((a, b) => compareRows(a, b, sortField, sortOrder));
  }, [preparedRows, query, statusFilter, sortField, sortOrder]);

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(filteredSortedRows.length / rowsPerPage) - 1);

    if (page > maxPage) {
      setPage(maxPage);
    }
  }, [filteredSortedRows.length, page, rowsPerPage]);

  const pageData = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredSortedRows.slice(start, start + rowsPerPage);
  }, [filteredSortedRows, page, rowsPerPage]);

  const hasActiveFilters = Boolean(statusFilter || query.trim());

  const clearFilters = useCallback(() => {
    setStatusFilter('');
    setQuery('');
    setPage(0);
  }, []);

  const handleRequestSort = useCallback(
    (field) => {
      if (sortField === field) {
        setSortOrder((current) => (current === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortOrder('asc');
      }
      setPage(0);
    },
    [sortField]
  );

  const handleViewDetails = useCallback(async (row) => {
    const referenceNo = row?.referenceNo;

    if (!referenceNo) {
      setDetailOpen(true);
      setSelected(null);
      setDetailError('This application does not have a reference number.');
      setDetailLoading(false);
      return;
    }

    detailAbortRef.current?.abort?.();
    const controller = new AbortController();
    detailAbortRef.current = controller;

    setDetailOpen(true);
    setSelected(null);
    setDetailError('');
    setDetailLoading(true);

    try {
      const fullApplication = await ApplicationsApis.fetchApplicationByReference(
        referenceNo,
        controller.signal
      );

      if (controller.signal.aborted) return;

      if (!fullApplication) {
        setDetailError(`No application found for reference: ${referenceNo}`);
        setSelected(null);
        return;
      }

      setSelected(fullApplication);
    } catch (err) {
      if (isAbortError(err) || controller.signal.aborted) return;

      console.error('[ApprovedApplicationsTable] handleViewDetails failed:', err);
      setDetailError('Failed to load application details. Please try again.');
      setSelected(null);
    } finally {
      if (!controller.signal.aborted) {
        setDetailLoading(false);
      }
    }
  }, []);

  const handleCloseDetail = useCallback(() => {
    detailAbortRef.current?.abort?.();
    setDetailOpen(false);
    setSelected(null);
    setDetailError('');
    setDetailLoading(false);
  }, []);

  const handleExportExcel = useCallback(() => {
    const exportRows = filteredSortedRows.map((application, index) => ({
      '#': index + 1,
      'Reference No': application.referenceNo || '',
      Purpose: application.applicationPurposeLabel || '',
      Status: application.statusLabel || '',
      Supplier: application.supplierName === '—' ? '' : application.supplierName,
      TIN: application.supplierDetails?.tin || application.tin || '',
      'Instance ID': application.instanceId || ''
    }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(exportRows);

    worksheet['!cols'] = [
      { wch: 6 },
      { wch: 24 },
      { wch: 36 },
      { wch: 22 },
      { wch: 32 },
      { wch: 16 },
      { wch: 28 }
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Applications');
    XLSX.writeFile(workbook, 'eacop-applications.xlsx');
  }, [filteredSortedRows]);

  const refresh = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 3,
        overflow: 'hidden',
        border: `1px solid ${alpha(theme.palette.divider, 0.85)}`,
        bgcolor: 'background.paper'
      }}
    >
      <Box
        sx={{
          px: { xs: 1.5, md: 2 },
          py: 2,
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
          bgcolor: alpha(theme.palette.primary.main, 0.035)
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', md: 'center' }}
        >
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2,
                display: 'grid',
                placeItems: 'center',
                color: 'primary.main',
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                flexShrink: 0
              }}
            >
              <AssignmentIcon fontSize="small" />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1.2 }}>
                  All Applications
                </Typography>
                <Chip
                  size="small"
                  color="primary"
                  variant="outlined"
                  label={`${filteredSortedRows.length} shown`}
                />
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                Search, classify by status, export, and open application details from one focused list.
              </Typography>
            </Box>
          </Stack>

          <Box sx={{ flex: 1 }} />

          <Stack direction="row" spacing={1} alignItems="center" justifyContent="flex-end">
            <Tooltip title="Refresh applications" arrow>
              <span>
                <IconButton onClick={refresh} disabled={loading} aria-label="refresh applications">
                  {loading ? <CircularProgress size={20} /> : <RefreshRoundedIcon />}
                </IconButton>
              </span>
            </Tooltip>

            <Tooltip title="Export filtered records to Excel" arrow>
              <span>
                <IconButton
                  color="success"
                  onClick={handleExportExcel}
                  disabled={!filteredSortedRows.length || loading}
                  aria-label="export applications to Excel"
                >
                  <DescriptionIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Stack>

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.25}
          alignItems={{ xs: 'stretch', md: 'center' }}
          sx={{ mt: 2 }}
        >
          <TextField
            size="small"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
            placeholder="Search reference, purpose, supplier, TIN…"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: query ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => {
                      setQuery('');
                      setPage(0);
                    }}
                    aria-label="clear search"
                  >
                    <ClearRoundedIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null
            }}
            sx={{ width: { xs: '100%', md: 360 } }}
          />

          <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 220 } }}>
            <InputLabel id="application-status-filter-label">Status</InputLabel>
            <Select
              labelId="application-status-filter-label"
              label="Status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">All statuses</MenuItem>
              {statusOptions.map((status) => (
                <MenuItem key={status} value={status}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip
                      size="small"
                      label={formatEnum(status)}
                      color={getStatusColor(status)}
                      variant="outlined"
                      sx={{ minWidth: 120 }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {statusCounts.get(status) || 0}
                    </Typography>
                  </Stack>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 180 } }}>
            <InputLabel id="application-sort-field-label">Sort by</InputLabel>
            <Select
              labelId="application-sort-field-label"
              label="Sort by"
              value={sortField}
              onChange={(event) => {
                setSortField(event.target.value);
                setPage(0);
              }}
            >
              {SORT_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 160 } }}>
            <InputLabel id="application-sort-order-label">Order</InputLabel>
            <Select
              labelId="application-sort-order-label"
              label="Order"
              value={sortOrder}
              onChange={(event) => {
                setSortOrder(event.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="asc">Ascending</MenuItem>
              <MenuItem value="desc">Descending</MenuItem>
            </Select>
          </FormControl>

          {hasActiveFilters && (
            <Button color="inherit" onClick={clearFilters} startIcon={<ClearRoundedIcon />}>
              Clear
            </Button>
          )}
        </Stack>

        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.5 }}>
          <Chip
            size="small"
            label={`All: ${preparedRows.length}`}
            color={!statusFilter ? 'primary' : 'default'}
            variant={!statusFilter ? 'filled' : 'outlined'}
            onClick={() => {
              setStatusFilter('');
              setPage(0);
            }}
          />
          {Array.from(statusCounts.entries())
            .slice(0, 8)
            .map(([status, count]) => (
              <Chip
                key={status}
                size="small"
                label={`${formatEnum(status)}: ${count}`}
                color={getStatusColor(status)}
                variant={statusFilter === status ? 'filled' : 'outlined'}
                onClick={() => {
                  setStatusFilter(status);
                  setPage(0);
                }}
              />
            ))}
        </Stack>
      </Box>

      {loading && <LinearProgress />}

      {error && !loading && (
        <Box sx={{ p: 2 }}>
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={refresh}>
                Retry
              </Button>
            }
          >
            <AlertTitle>Applications unavailable</AlertTitle>
            {error}
          </Alert>
        </Box>
      )}

      {!error && (
        <TableContainer sx={{ maxHeight: 560 }}>
          <Table size="small" stickyHeader aria-label="applications table">
            <TableHead>
              <TableRow>
                {TABLE_COLUMNS.map((column) => {
                  if (column.hideOnSmall && isSmall) return null;

                  return (
                    <TableCell
                      key={column.id}
                      align={column.align || 'left'}
                      sortDirection={sortField === column.id ? sortOrder : false}
                      sx={{
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        fontWeight: 900,
                        whiteSpace: 'nowrap',
                        minWidth: column.minWidth,
                        width: column.width,
                        borderBottom: 0
                      }}
                    >
                      {column.sortable ? (
                        <TableSortLabel
                          active={sortField === column.id}
                          direction={sortField === column.id ? sortOrder : 'asc'}
                          onClick={() => handleRequestSort(column.id)}
                          sx={{
                            color: 'inherit',
                            '&.Mui-active': { color: 'inherit' },
                            '& .MuiTableSortLabel-icon': { color: 'inherit !important' }
                          }}
                        >
                          {column.label}
                          {sortField === column.id && (
                            <Box component="span" sx={visuallyHidden}>
                              {sortOrder === 'desc' ? 'sorted descending' : 'sorted ascending'}
                            </Box>
                          )}
                        </TableSortLabel>
                      ) : (
                        column.label
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            </TableHead>

            <TableBody>
              {!loading && pageData.length === 0 && (
                <TableRow>
                  <TableCell colSpan={TABLE_COLUMNS.length}>
                    <EmptyState hasActiveFilters={hasActiveFilters} onClear={clearFilters} />
                  </TableCell>
                </TableRow>
              )}

              {loading && pageData.length === 0 && (
                Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={`loading-${index}`}>
                    <TableCell colSpan={TABLE_COLUMNS.length}>
                      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ py: 0.75 }}>
                        <CircularProgress size={16} />
                        <Typography variant="body2" color="text.secondary">
                          Loading applications…
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}

              {pageData.map((application, index) => (
                <TableRow
                  key={application._key}
                  hover
                  sx={{
                    bgcolor:
                      index % 2 === 0
                        ? theme.palette.background.paper
                        : alpha(theme.palette.primary.main, 0.025),
                    '& .MuiTableCell-root': { py: 0.9 }
                  }}
                >
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 800 }}>
                      {application.referenceNo || '—'}
                    </Typography>
                    {isSmall && application.supplierName !== '—' && (
                      <Typography variant="caption" color="text.secondary">
                        {application.supplierName}
                      </Typography>
                    )}
                  </TableCell>

                  <TableCell
                    sx={{
                      maxWidth: { xs: 220, md: 360 },
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                    title={application.applicationPurposeLabel}
                  >
                    {application.applicationPurposeLabel}
                  </TableCell>

                  {!isSmall && (
                    <TableCell
                      sx={{
                        maxWidth: 300,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                      title={application.supplierName}
                    >
                      {application.supplierName}
                    </TableCell>
                  )}

                  <TableCell>
                    <Chip
                      label={application.statusLabel}
                      size="small"
                      color={getStatusColor(application.status)}
                      variant="outlined"
                      sx={{ fontWeight: 800 }}
                    />
                  </TableCell>

                  <TableCell align="right">
                    <Tooltip title="View full application details" arrow>
                      <span>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<VisibilityIcon />}
                          onClick={() => handleViewDetails(application)}
                        >
                          View
                        </Button>
                      </span>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Divider />

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1}
        alignItems={{ xs: 'stretch', md: 'center' }}
        sx={{ px: 2, py: 1 }}
      >
        <Typography variant="caption" color="text.secondary">
          Showing {filteredSortedRows.length ? page * rowsPerPage + 1 : 0}–
          {Math.min((page + 1) * rowsPerPage, filteredSortedRows.length)} of{' '}
          {filteredSortedRows.length} records
        </Typography>

        <Box sx={{ flex: 1 }} />

        <TablePagination
          component="div"
          count={filteredSortedRows.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 20, 50, 100]}
          showFirstButton
          showLastButton
          labelRowsPerPage="Rows"
          sx={{ overflow: 'visible' }}
        />
      </Stack>

      <DetailDialog
        open={detailOpen}
        onClose={handleCloseDetail}
        app={selected}
        loading={detailLoading}
        error={detailError}
      />
    </Paper>
  );
}

function EmptyState({ hasActiveFilters, onClear }) {
  return (
    <Box
      sx={{
        py: 6,
        textAlign: 'center',
        display: 'grid',
        placeItems: 'center'
      }}
    >
      <SearchOffIcon sx={{ fontSize: 48, color: 'primary.light', mb: 1 }} />
      <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>
        {hasActiveFilters ? 'No matching applications' : 'No applications found'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 420 }}>
        {hasActiveFilters
          ? 'Try a different reference, supplier, purpose, or status classification.'
          : 'Applications assigned to this view will appear here.'}
      </Typography>
      {hasActiveFilters && (
        <Button onClick={onClear} startIcon={<ClearRoundedIcon />} sx={{ mt: 1.5 }}>
          Clear filters
        </Button>
      )}
    </Box>
  );
}
