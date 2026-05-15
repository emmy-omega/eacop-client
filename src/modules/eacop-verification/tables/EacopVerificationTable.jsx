import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';

import {
  Alert,
  Badge,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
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
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';

import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import DescriptionIcon from '@mui/icons-material/Description';
import TuneIcon from '@mui/icons-material/Tune';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PendingIcon from '@mui/icons-material/PendingActions';
import ApprovedIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';

import useAuth from 'hooks/useAuth';
import { getApplicationsForProcessing } from 'modules/level-1-verification/VerificationApis';

const ROWS_PER_PAGE = 20;

const PURPOSE_OPTIONS = [
  'LOCAL_SUPPLY_PAYMENT_FIRST_TIME',
  'LOCAL_SUPPLY_PAYMENT_AMENDMENT',
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME',
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL',
  'IMPORTATION_OF_GOODS'
];

const STATUS_OPTIONS = [
  'SUBMITTED',
  'CONTRACTOR_VERIFIED',
  'PENDING'
];

const EXCEL_FILE_NAME = 'eacop_verification_assignments.xlsx';

const text = {
  ink: '#172B4D',
  muted: '#5E6C84',
  subtle: '#6B778C'
};

const surface = {
  page: '#F6F8FB',
  card: '#FFFFFF',
  border: '#D8DEE9',
  header: '#F4F7FB',
  blueSoft: '#EAF2FF',
  blueBorder: '#B8D4FF',
  goldSoft: '#FFF8DB'
};

function formatEnumLabel(enumValue) {
  const raw = String(enumValue ?? '').trim();

  if (!raw) return '—';

  return raw
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function normalizeStatus(status) {
  if (status == null) return '';

  if (typeof status === 'string') {
    return status.trim().toUpperCase();
  }

  if (typeof status === 'object') {
    const value = status.name ?? status.code ?? status.value ?? status.status ?? '';
    return String(value).trim().toUpperCase();
  }

  return String(status).trim().toUpperCase();
}

function normalizeText(value) {
  return String(value ?? '').trim();
}

function toSearchableText(value) {
  return normalizeText(value).toLowerCase();
}

function safeDateMs(value) {
  if (!value) return 0;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

function isAbortError(error) {
  return (
    error?.name === 'AbortError' ||
    error?.name === 'CanceledError' ||
    error?.code === 'ERR_CANCELED' ||
    error?.message === 'canceled'
  );
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.header?.message ||
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    'Could not load your queue. Please retry.'
  );
}

function getApplication(task) {
  return task?.application ?? {};
}

function getSupplierName(task) {
  return getApplication(task)?.supplierDetails?.legalName ?? '';
}

function getReferenceNo(task) {
  return getApplication(task)?.referenceNo ?? '';
}

function getPurpose(task) {
  return getApplication(task)?.applicationPurpose ?? '';
}

function getCreatedOn(task) {
  return getApplication(task)?.createdOn ?? '';
}

function useDebouncedValue(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timeoutId);
  }, [value, delay]);

  return debouncedValue;
}

function formatDateTimeNice(value, locale = undefined) {
  if (!value) {
    return {
      primary: '—',
      secondary: '',
      title: ''
    };
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    const fallback = String(value);
    return {
      primary: fallback || '—',
      secondary: '',
      title: fallback
    };
  }

  const primary = new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);

  let secondary = '';

  try {
    const diffMs = Date.now() - date.getTime();
    const abs = Math.abs(diffMs);

    const MINUTE = 60 * 1000;
    const HOUR = 60 * MINUTE;
    const DAY = 24 * HOUR;
    const MONTH = 30 * DAY;
    const YEAR = 365 * DAY;

    let amount = 0;
    let unit = 'minute';

    if (abs >= YEAR) {
      amount = Math.round(diffMs / YEAR);
      unit = 'year';
    } else if (abs >= MONTH) {
      amount = Math.round(diffMs / MONTH);
      unit = 'month';
    } else if (abs >= DAY) {
      amount = Math.round(diffMs / DAY);
      unit = 'day';
    } else if (abs >= HOUR) {
      amount = Math.round(diffMs / HOUR);
      unit = 'hour';
    } else if (abs >= MINUTE) {
      amount = Math.round(diffMs / MINUTE);
      unit = 'minute';
    }

    secondary = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(
      -amount,
      unit
    );
  } catch {
    secondary = '';
  }

  return {
    primary,
    secondary,
    title: date.toLocaleString()
  };
}

function getStatusMeta(statusValue) {
  const status = normalizeStatus(statusValue);

  if (status === 'CONTRACTOR_VERIFIED') {
    return {
      label: 'Contractor verified',
      color: 'success',
      icon: <ApprovedIcon fontSize="small" />
    };
  }

  if (status === 'SUBMITTED') {
    return {
      label: 'Submitted',
      color: 'info',
      icon: <ApprovedIcon fontSize="small" />
    };
  }

  if (status === 'REJECTED' || status === 'DECLINED') {
    return {
      label: formatEnumLabel(status),
      color: 'error',
      icon: <ErrorOutlineIcon fontSize="small" />
    };
  }

  return {
    label: status ? formatEnumLabel(status) : 'Pending',
    color: 'warning',
    icon: <PendingIcon fontSize="small" />
  };
}

function applyFilters(rows, filters) {
  const {
    statusFilter,
    purposeFilter,
    dateFrom,
    dateTo,
    search
  } = filters;

  const query = toSearchableText(search);
  const fromMs = dateFrom ? safeDateMs(dateFrom) : 0;

  let toMs = 0;
  if (dateTo) {
    const toDate = new Date(dateTo);
    if (!Number.isNaN(toDate.getTime())) {
      toDate.setHours(23, 59, 59, 999);
      toMs = toDate.getTime();
    }
  }

  return rows.filter((task) => {
    const app = getApplication(task);
    const createdMs = safeDateMs(app.createdOn);

    if (statusFilter && normalizeStatus(app.status) !== normalizeStatus(statusFilter)) {
      return false;
    }

    if (purposeFilter && app.applicationPurpose !== purposeFilter) {
      return false;
    }

    if (fromMs && createdMs < fromMs) {
      return false;
    }

    if (toMs && createdMs > toMs) {
      return false;
    }

    if (query) {
      const combinedText = [
        task?.id,
        task?.owner,
        task?.assignee,
        getReferenceNo(task),
        getPurpose(task),
        getSupplierName(task),
        app?.supplierDetails?.tin,
        app?.clientDetails?.clientLegalName,
        app?.clientDetails?.clientTIN,
        app?.contractDetails?.number
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      if (!combinedText.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

function exportRowsToExcel(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return;

  const safe = (fn, fallback = '') => {
    try {
      const value = fn();
      return value ?? fallback;
    } catch {
      return fallback;
    }
  };

  const data = rows.flatMap((task) => {
    const app = task.application ?? {};
    const supplier = app.supplierDetails ?? {};
    const client = app.clientDetails ?? {};
    const contract = app.contractDetails ?? {};
    const transaction = app.transactionDetails ?? {};
    const items = transaction.transactionItems ?? [];

    const exportItems = items.length ? items : [null];

    return exportItems.map((item, index) => ({
      'Task ID': safe(() => task.id),
      Assignee: safe(() => task.assignee),
      Owner: safe(() => task.owner),
      'Reference No': safe(() => app.referenceNo),
      'Created On': safe(() => app.createdOn),
      Status: formatEnumLabel(normalizeStatus(app.status) || 'PENDING'),
      Purpose: formatEnumLabel(app.applicationPurpose),

      'Supplier Legal Name': safe(() => supplier.legalName),
      'Supplier TIN': safe(() => supplier.tin),
      'Supplier Country': safe(() => supplier.countryOfIncorporation),
      'Supplier Email': safe(() => supplier.emailAddress),
      'Supplier Mobile': safe(() => supplier.mobileNumber),

      'Client Legal Name': safe(() => client.clientLegalName),
      'Client TIN': safe(() => client.clientTIN),
      'Client Email': safe(() => client.clientEmailAddress),

      'Contract No': safe(() => contract.number),
      'Contract Description': safe(() => contract.description),
      'Contract Currency': safe(() => contract.currency),
      'Contract Value': contract.value != null ? Number(contract.value) : '',
      'Contract Start': safe(() => contract.startDate),
      'Contract End': safe(() => contract.endDate),

      'Transaction Description': safe(() => transaction.description),
      'Transaction Start': safe(() => transaction.transactionStartDate),
      'Transaction End': safe(() => transaction.transactionEndDate),
      'Country of Usage': safe(() => transaction.countryOfUsage),
      'Country of Performance': safe(() => transaction.countryOfPerformance),

      'Item No': item ? index + 1 : '',
      'Item Type': item?.itemType ?? '',
      'Product Type': item?.productType ?? '',
      'Item Description': item?.description ?? '',
      'HS Code': item?.hsCode ?? '',
      'EFRIS Code': item?.efrisCode ?? '',
      'Unit of Measure': item?.measureUnit ?? '',
      Currency: item?.currency ?? '',
      'Unit Price': item?.unitPrice != null ? Number(item.unitPrice) : '',
      Quantity: item?.quantity != null ? Number(item.quantity) : '',
      Amount: item?.amount != null ? Number(item.amount) : ''
    }));
  });

  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(data);

  worksheet['!cols'] = Object.keys(data[0] ?? {}).map((key) => ({
    wch: Math.min(Math.max(key.length + 4, 14), 36)
  }));

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Applications');
  XLSX.writeFile(workbook, EXCEL_FILE_NAME);
}

const QueueStat = memo(function QueueStat({ label, value, tone = 'default' }) {
  const toneStyles = {
    default: {
      bgcolor: '#FFFFFF',
      borderColor: surface.border
    },
    blue: {
      bgcolor: surface.blueSoft,
      borderColor: surface.blueBorder
    },
    gold: {
      bgcolor: surface.goldSoft,
      borderColor: '#F0D36A'
    }
  };

  return (
    <Box
      sx={{
        px: 1.5,
        py: 1,
        minWidth: 116,
        border: '1px solid',
        borderRadius: 2,
        ...toneStyles[tone]
      }}
    >
      <Typography
        sx={{
          fontSize: 11,
          color: text.muted,
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: 0.4
        }}
      >
        {label}
      </Typography>
      <Typography sx={{ mt: 0.25, fontSize: 20, color: text.ink, fontWeight: 900 }}>
        {value}
      </Typography>
    </Box>
  );
});

const StatusChip = memo(function StatusChip({ status }) {
  const meta = getStatusMeta(status);

  return (
    <Chip
      icon={meta.icon}
      label={meta.label}
      color={meta.color}
      size="small"
      variant="outlined"
      sx={{
        height: 26,
        borderRadius: 999,
        fontWeight: 800,
        '& .MuiChip-label': {
          px: 1
        }
      }}
    />
  );
});

const EmptyState = memo(function EmptyState({ hasFilters, onClearFilters, onRefresh }) {
  return (
    <Box
      sx={{
        py: 7,
        px: 2,
        textAlign: 'center',
        bgcolor: '#FFFFFF'
      }}
    >
      <Box
        sx={{
          mx: 'auto',
          mb: 1.5,
          width: 44,
          height: 44,
          borderRadius: 999,
          display: 'grid',
          placeItems: 'center',
          bgcolor: surface.blueSoft,
          color: '#0B4EA2'
        }}
      >
        <InfoOutlinedIcon />
      </Box>

      <Typography sx={{ fontWeight: 900, color: text.ink }}>
        {hasFilters ? 'No applications match the selected view' : 'No assigned applications found'}
      </Typography>

      <Typography
        sx={{
          mt: 0.5,
          mx: 'auto',
          maxWidth: 520,
          color: text.muted,
          fontSize: 13.5
        }}
      >
        {hasFilters
          ? 'Adjust the classification filters, search reference, supplier, owner, TIN, or clear filters to return to the full queue.'
          : 'When applications are assigned to you, they will appear here with reference number, purpose, owner, age, status, and next action.'}
      </Typography>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        justifyContent="center"
        sx={{ mt: 2 }}
      >
        {hasFilters && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<ClearAllIcon />}
            onClick={onClearFilters}
          >
            Clear filters
          </Button>
        )}

        <Button
          size="small"
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={onRefresh}
          disableElevation
        >
          Refresh queue
        </Button>
      </Stack>
    </Box>
  );
});

const LoadingState = memo(function LoadingState() {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 4,
        borderRadius: 3,
        border: `1px solid ${surface.border}`,
        bgcolor: '#FFFFFF'
      }}
      role="status"
      aria-label="Loading verification queue"
    >
      <Stack alignItems="center" spacing={1.5}>
        <CircularProgress size={42} thickness={4} />
        <Typography sx={{ color: text.ink, fontWeight: 900 }}>
          Loading your verification queue
        </Typography>
        <Typography sx={{ color: text.muted, fontSize: 13 }}>
          Fetching assigned applications and preparing the workspace.
        </Typography>
        <LinearProgress
          sx={{
            mt: 1,
            width: '100%',
            maxWidth: 320,
            height: 5,
            borderRadius: 999
          }}
        />
      </Stack>
    </Paper>
  );
});

function EacopVerificationTable({ onCount }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('md'));

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [purposeFilter, setPurposeFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showFilters, setShowFilters] = useState(!isSmall);

  const debouncedSearch = useDebouncedValue(search, 300);

  const hasFilters = Boolean(
    debouncedSearch || statusFilter || purposeFilter || dateFrom || dateTo
  );

  const activeFilterCount = [
    debouncedSearch,
    statusFilter,
    purposeFilter,
    dateFrom,
    dateTo
  ].filter(Boolean).length;

  const currentUsername = user?.username;

  const clearFilters = useCallback(() => {
    setSearch('');
    setStatusFilter('');
    setPurposeFilter('');
    setDateFrom('');
    setDateTo('');
    setPage(0);
  }, []);

  const fetchQueue = useCallback(
    async ({ signal, silent = false } = {}) => {
      if (!currentUsername) {
        setRows([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      try {
        if (silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError('');

        const list = await getApplicationsForProcessing(signal);

        const mine = Array.isArray(list)
          ? list
              .filter((task) => normalizeText(task?.assignee) === normalizeText(currentUsername))
              .sort((a, b) => safeDateMs(getCreatedOn(b)) - safeDateMs(getCreatedOn(a)))
          : [];

        setRows(mine);
        setPage(0);
      } catch (err) {
        if (isAbortError(err)) return;

        console.error('[EacopVerificationTable] load error', err);
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [currentUsername]
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchQueue({
      signal: controller.signal,
      silent: false
    });

    return () => controller.abort();
  }, [fetchQueue]);

  const handleRefresh = useCallback(() => {
    const controller = new AbortController();

    fetchQueue({
      signal: controller.signal,
      silent: true
    });
  }, [fetchQueue]);

  const filteredRows = useMemo(
    () =>
      applyFilters(rows, {
        search: debouncedSearch,
        statusFilter,
        purposeFilter,
        dateFrom,
        dateTo
      }),
    [rows, debouncedSearch, statusFilter, purposeFilter, dateFrom, dateTo]
  );

  const pagedRows = useMemo(() => {
    const start = page * ROWS_PER_PAGE;
    return filteredRows.slice(start, start + ROWS_PER_PAGE);
  }, [filteredRows, page]);

  const queueSummary = useMemo(() => {
    const contractorVerified = rows.filter(
      (task) => normalizeStatus(getApplication(task)?.status) === 'CONTRACTOR_VERIFIED'
    ).length;

    const submitted = rows.filter(
      (task) => normalizeStatus(getApplication(task)?.status) === 'SUBMITTED'
    ).length;

    return {
      assigned: rows.length,
      visible: filteredRows.length,
      contractorVerified,
      submitted
    };
  }, [rows, filteredRows]);

  useEffect(() => {
    onCount?.(filteredRows.length);
  }, [filteredRows.length, onCount]);

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, statusFilter, purposeFilter, dateFrom, dateTo]);

  const handleView = useCallback(
    (task) => {
      navigate(`/verifications/tasks/${task.id}`, { state: task });
    },
    [navigate]
  );

  const handleExportExcel = useCallback(() => {
    exportRowsToExcel(filteredRows);
  }, [filteredRows]);

  if (loading) {
    return (
      <Box sx={{ p: { xs: 1, md: 2 }, bgcolor: surface.page }}>
        <LoadingState />
      </Box>
    );
  }

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 3,
        border: `1px solid ${surface.border}`,
        bgcolor: surface.card,
        overflow: 'hidden'
      }}
    >
      <Box
        sx={{
          px: { xs: 2, md: 2.5 },
          py: 2,
          bgcolor: '#FFFFFF',
          borderBottom: `1px solid ${surface.border}`
        }}
      >
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={1.5}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', lg: 'center' }}
        >
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
              <Typography
                component="h2"
                sx={{
                  color: text.ink,
                  fontWeight: 950,
                  fontSize: { xs: 18, md: 20 },
                  letterSpacing: -0.2
                }}
              >
                My verification queue
              </Typography>

              <Chip
                size="small"
                label={`${queueSummary.visible} visible`}
                variant="outlined"
                sx={{
                  height: 24,
                  fontWeight: 800,
                  bgcolor: surface.blueSoft,
                  borderColor: surface.blueBorder
                }}
              />
            </Stack>

            <Typography
              sx={{
                mt: 0.5,
                color: text.muted,
                fontSize: 13.5
              }}
            >
              Review applications assigned to you. Search, classify, export, or open a task.
            </Typography>
          </Box>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            alignItems={{ xs: 'stretch', sm: 'center' }}
          >
            <Tooltip title="Show or hide queue classification filters">
              <Badge
                badgeContent={activeFilterCount}
                color="primary"
                invisible={!activeFilterCount}
              >
                <Button
                  variant="outlined"
                  startIcon={<TuneIcon />}
                  onClick={() => setShowFilters((value) => !value)}
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  Filters
                </Button>
              </Badge>
            </Tooltip>

            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
              disabled={refreshing}
              sx={{ whiteSpace: 'nowrap' }}
            >
              {refreshing ? 'Refreshing' : 'Refresh'}
            </Button>

            <Button
              variant="contained"
              disableElevation
              startIcon={<DescriptionIcon />}
              onClick={handleExportExcel}
              disabled={!filteredRows.length}
              sx={{ whiteSpace: 'nowrap' }}
            >
              Export
            </Button>
          </Stack>
        </Stack>

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1}
          sx={{ mt: 2 }}
        >
          <QueueStat label="Assigned" value={queueSummary.assigned} tone="blue" />
          <QueueStat label="Visible" value={queueSummary.visible} />
          <QueueStat label="Submitted" value={queueSummary.submitted} />
          <QueueStat
            label="Verified"
            value={queueSummary.contractorVerified}
            tone="gold"
          />
        </Stack>
      </Box>

      {error && (
        <Box sx={{ px: { xs: 2, md: 2.5 }, pt: 2 }}>
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={handleRefresh}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        </Box>
      )}

      <Collapse in={showFilters} timeout={180}>
        <Box
          sx={{
            px: { xs: 2, md: 2.5 },
            py: 2,
            bgcolor: surface.header,
            borderBottom: `1px solid ${surface.border}`
          }}
        >
          <Stack
            direction={{ xs: 'column', xl: 'row' }}
            spacing={1.2}
            alignItems={{ xs: 'stretch', xl: 'center' }}
          >
            <TextField
              label="Search queue"
              placeholder="Ref, supplier, owner, TIN, contract"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              size="small"
              fullWidth
              sx={{
                minWidth: { xl: 340 },
                maxWidth: { xl: 420 },
                bgcolor: '#FFFFFF'
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                )
              }}
            />

            <FormControl size="small" sx={{ minWidth: 190, bgcolor: '#FFFFFF' }}>
              <InputLabel id="status-filter-label">Status</InputLabel>
              <Select
                labelId="status-filter-label"
                value={statusFilter}
                label="Status"
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <MenuItem value="">All statuses</MenuItem>
                {STATUS_OPTIONS.map((status) => (
                  <MenuItem key={status} value={status}>
                    {formatEnumLabel(status)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 270, bgcolor: '#FFFFFF' }}>
              <InputLabel id="purpose-filter-label">Purpose</InputLabel>
              <Select
                labelId="purpose-filter-label"
                value={purposeFilter}
                label="Purpose"
                onChange={(event) => setPurposeFilter(event.target.value)}
              >
                <MenuItem value="">All purposes</MenuItem>
                {PURPOSE_OPTIONS.map((purpose) => (
                  <MenuItem key={purpose} value={purpose}>
                    {formatEnumLabel(purpose)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <TextField
                label="From"
                type="date"
                size="small"
                value={dateFrom}
                onChange={(event) => setDateFrom(event.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ bgcolor: '#FFFFFF', minWidth: 150 }}
              />

              <TextField
                label="To"
                type="date"
                size="small"
                value={dateTo}
                onChange={(event) => setDateTo(event.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ bgcolor: '#FFFFFF', minWidth: 150 }}
              />
            </Stack>

            <Button
              variant="text"
              startIcon={<ClearAllIcon />}
              onClick={clearFilters}
              disabled={!hasFilters}
              sx={{
                minWidth: 126,
                fontWeight: 800,
                whiteSpace: 'nowrap'
              }}
            >
              Clear
            </Button>
          </Stack>

          <Typography
            sx={{
              mt: 1,
              color: text.subtle,
              fontSize: 12.5
            }}
          >
            Example: search by reference number, supplier legal name, owner, TIN, or contract number.
          </Typography>
        </Box>
      </Collapse>

      {refreshing && <LinearProgress sx={{ height: 3 }} />}

      <TableContainer
        sx={{
          maxHeight: 'calc(100vh - 330px)',
          minHeight: 320,
          bgcolor: '#FFFFFF'
        }}
      >
        <Table
          size="small"
          stickyHeader
          aria-label="EACOP verification applications assigned to the current user"
        >
          <TableHead>
            <TableRow>
              {[
                'Reference No',
                'Application Purpose',
                'Owner',
                'Created On',
                'Status',
                'Action'
              ].map((header, index) => (
                <TableCell
                  key={header}
                  align={header === 'Action' ? 'right' : 'left'}
                  sx={{
                    bgcolor: surface.header,
                    color: '#184488',
                    fontWeight: 950,
                    fontSize: 11.5,
                    textTransform: 'uppercase',
                    letterSpacing: 0.45,
                    borderBottom: `1px solid ${surface.border}`,
                    borderRight:
                      index < 5 ? '1px solid rgba(23, 43, 77, 0.08)' : 'none',
                    py: 1.2,
                    whiteSpace: 'nowrap'
                  }}
                >
                  {header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {!filteredRows.length ? (
              <TableRow>
                <TableCell colSpan={6} sx={{ p: 0, borderBottom: 'none' }}>
                  <EmptyState
                    hasFilters={hasFilters}
                    onClearFilters={clearFilters}
                    onRefresh={handleRefresh}
                  />
                </TableCell>
              </TableRow>
            ) : (
              pagedRows.map((task, index) => {
                const app = getApplication(task);
                const referenceNo = getReferenceNo(task);
                const purpose = getPurpose(task);
                const created = formatDateTimeNice(app.createdOn);
                const status = normalizeStatus(app.status);
                const rowKey = task?.id ?? `${referenceNo}-${index}`;

                return (
                  <TableRow
                    key={rowKey}
                    hover
                    sx={{
                      bgcolor: index % 2 === 0 ? '#FFFFFF' : '#FAFBFC',
                      transition: 'background-color 160ms ease',
                      '&:hover': {
                        bgcolor: '#F0F6FF'
                      },
                      '& td': {
                        borderBottom: `1px solid ${surface.border}`
                      }
                    }}
                  >
                    <TableCell sx={{ py: 1 }}>
                      <Button
                        variant="text"
                        onClick={() => handleView(task)}
                        sx={{
                          justifyContent: 'flex-start',
                          px: 0,
                          minWidth: 0,
                          color: '#0B4EA2',
                          fontWeight: 900,
                          textDecoration: 'none',
                          '&:hover': {
                            textDecoration: 'underline',
                            bgcolor: 'transparent'
                          }
                        }}
                      >
                        {referenceNo || '—'}
                      </Button>

                      {getSupplierName(task) ? (
                        <Typography
                          sx={{
                            mt: -0.25,
                            color: text.muted,
                            fontSize: 12.2,
                            maxWidth: 260,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                          title={getSupplierName(task)}
                        >
                          {getSupplierName(task)}
                        </Typography>
                      ) : null}
                    </TableCell>

                    <TableCell
                      sx={{
                        py: 1,
                        maxWidth: 380,
                        color: text.ink,
                        fontWeight: 750,
                        whiteSpace: 'normal'
                      }}
                    >
                      {formatEnumLabel(purpose)}
                    </TableCell>

                    <TableCell
                      sx={{
                        py: 1,
                        color: text.ink,
                        fontWeight: 750,
                        wordBreak: 'break-word'
                      }}
                    >
                      {normalizeText(task?.owner).toUpperCase() || '—'}
                    </TableCell>

                    <TableCell sx={{ py: 1, minWidth: 150 }}>
                      <Tooltip title={created.title || ''} arrow>
                        <Box>
                          <Typography
                            sx={{
                              color: text.ink,
                              fontSize: 13,
                              fontWeight: 850
                            }}
                          >
                            {created.primary}
                          </Typography>

                          {created.secondary ? (
                            <Typography sx={{ color: text.muted, fontSize: 12 }}>
                              {created.secondary}
                            </Typography>
                          ) : null}
                        </Box>
                      </Tooltip>
                    </TableCell>

                    <TableCell sx={{ py: 1, minWidth: 160 }}>
                      <StatusChip status={status} />
                    </TableCell>

                    <TableCell align="right" sx={{ py: 1, whiteSpace: 'nowrap' }}>
                      <Tooltip title="Open task details" arrow>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleView(task)}
                          startIcon={<VisibilityIcon />}
                          sx={{
                            borderRadius: 2,
                            fontWeight: 900,
                            minWidth: { xs: 38, sm: 82 },
                            px: { xs: 0.75, sm: 1.25 },
                            '& .MuiButton-startIcon': {
                              mr: { xs: 0, sm: 0.6 },
                              ml: 0
                            }
                          }}
                        >
                          <Box
                            component="span"
                            sx={{ display: { xs: 'none', sm: 'inline' } }}
                          >
                            View
                          </Box>
                        </Button>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Divider sx={{ borderColor: surface.border }} />

      <Box
        sx={{
          px: { xs: 1, md: 2 },
          py: 0.5,
          bgcolor: '#FFFFFF'
        }}
      >
        <TablePagination
          component="div"
          count={filteredRows.length}
          page={page}
          onPageChange={(_, nextPage) => setPage(nextPage)}
          rowsPerPage={ROWS_PER_PAGE}
          rowsPerPageOptions={[ROWS_PER_PAGE]}
          labelRowsPerPage=""
          sx={{
            '.MuiTablePagination-toolbar': {
              px: 0,
              minHeight: 48
            },
            '.MuiTablePagination-selectLabel': {
              display: 'none'
            },
            '.MuiTablePagination-displayedRows': {
              color: text.muted,
              fontWeight: 700
            }
          }}
        />
      </Box>
    </Paper>
  );
}

export default memo(EacopVerificationTable);