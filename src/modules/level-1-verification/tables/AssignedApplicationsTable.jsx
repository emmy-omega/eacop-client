// src/modules/DtProcessingMngmnt/Pages/AssignedTasksTable.jsx

import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  Grid,
  Grow,
  IconButton,
  InputAdornment,
  LinearProgress,
  Paper,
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

import GroupIcon from '@mui/icons-material/Group';
import TimelineIcon from '@mui/icons-material/Timeline';
import DownloadIcon from '@mui/icons-material/Download';
import SearchIcon from '@mui/icons-material/Search';
import DescriptionIcon from '@mui/icons-material/Description';
import VisibilityIcon from '@mui/icons-material/Visibility';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import BusinessIcon from '@mui/icons-material/Business';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CodeIcon from '@mui/icons-material/Code';
import CloseIcon from '@mui/icons-material/Close';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import FolderOffOutlinedIcon from '@mui/icons-material/FolderOffOutlined';
import FilterListRoundedIcon from '@mui/icons-material/FilterListRounded';

import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';

import useAuth from 'hooks/useAuth';
import { getApplicationTasks2, getApplicationByTask } from '../VerificationApis';

const ROWS_PER_PAGE = 20;

const COLORS = {
  navy: '#061B3A',
  blue: '#0F559F',
  blueDark: '#083D7A',
  gold: '#FFD400',
  ink: '#142238',
  muted: '#5D6B7C',
  line: '#D8E2F0',
  surface: '#FFFFFF',
  softBlue: '#F4F8FD',
  softGold: '#FFF9DA',
  success: '#118A4B',
  warning: '#B7791F',
  danger: '#B42318'
};

const STATUS_COLORS = {
  SUBMITTED: 'info',
  APPROVED: 'success',
  VERIFIED: 'success',
  RE_VERIFIED: 'success',
  RECOMMENDED: 'success',
  CONFIRMED: 'success',
  REJECTED: 'error',
  NOT_RECOMMENDED: 'warning',
  CLARIFICATION_REQUESTED: 'warning',
  DRAFTED: 'default'
};

function formatEnumLabel(enumValue) {
  const value = String(enumValue ?? '').trim();
  if (!value) return '—';

  return value
    .toLowerCase()
    .split('_')
    .filter(Boolean)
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

function formatDateTimeNice(value, locale) {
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
    const diffMs = date.getTime() - Date.now();
    const abs = Math.abs(diffMs);
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;
    const month = 30 * day;
    const year = 365 * day;

    let valueToFormat = 0;
    let unit = 'minute';

    if (abs >= year) {
      valueToFormat = Math.round(diffMs / year);
      unit = 'year';
    } else if (abs >= month) {
      valueToFormat = Math.round(diffMs / month);
      unit = 'month';
    } else if (abs >= day) {
      valueToFormat = Math.round(diffMs / day);
      unit = 'day';
    } else if (abs >= hour) {
      valueToFormat = Math.round(diffMs / hour);
      unit = 'hour';
    } else if (abs >= minute) {
      valueToFormat = Math.round(diffMs / minute);
      unit = 'minute';
    }

    secondary = rtf.format(valueToFormat, unit);
  } catch {
    secondary = '';
  }

  return {
    primary,
    secondary,
    title: date.toLocaleString()
  };
}

function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

function mimeFromExt(ext) {
  const value = String(ext || '').toLowerCase();

  if (value === 'pdf') return 'application/pdf';
  if (['png', 'jpg', 'jpeg'].includes(value)) return `image/${value === 'jpg' ? 'jpeg' : value}`;
  if (value === 'csv') return 'text/csv';
  if (value === 'xls') return 'application/vnd.ms-excel';
  if (value === 'xlsx') {
    return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  }

  return 'application/octet-stream';
}

function base64ToBlob(base64, mime) {
  const byteCharacters = atob(base64 || '');
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += 512) {
    const slice = byteCharacters.slice(offset, offset + 512);
    const byteNumbers = new Array(slice.length);

    for (let index = 0; index < slice.length; index += 1) {
      byteNumbers[index] = slice.charCodeAt(index);
    }

    byteArrays.push(new Uint8Array(byteNumbers));
  }

  return new Blob(byteArrays, {
    type: mime || 'application/octet-stream'
  });
}

function downloadBase64(base64, fileName, ext) {
  if (!base64) return false;

  try {
    const blob = base64ToBlob(base64, mimeFromExt(ext));
    const url = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName || `attachment.${ext || 'bin'}`;

    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    window.setTimeout(() => URL.revokeObjectURL(url), 250);
    return true;
  } catch {
    return false;
  }
}

async function copyText(value) {
  if (!value) return false;

  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(String(value));
      return true;
    }
  } catch {
    // Fallback below.
  }

  try {
    const textArea = document.createElement('textarea');
    textArea.value = String(value);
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

function fileKind(ext = '') {
  const value = String(ext || '').toLowerCase();

  if (value === 'pdf') return 'PDF';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(value)) return 'Image';
  if (['xls', 'xlsx', 'csv'].includes(value)) return 'Spreadsheet';
  if (['doc', 'docx', 'rtf', 'txt', 'md'].includes(value)) return 'Document';

  return value ? value.toUpperCase() : 'File';
}

function extractApplication(resOrObj) {
  const payload = resOrObj?.data ?? resOrObj;
  if (!payload) return null;

  if (
    payload.referenceNo ||
    payload.createdOn ||
    payload.applicationPurpose ||
    payload.supplierDetails ||
    payload.clientDetails
  ) {
    return payload;
  }

  if (payload.application) return payload.application;
  if (payload.data?.application) return payload.data.application;

  if (payload.data && (payload.data.referenceNo || payload.data.createdOn)) {
    return payload.data;
  }

  return null;
}

function isAbortLike(error) {
  return (
    error?.name === 'AbortError' ||
    error?.name === 'CanceledError' ||
    error?.code === 'ERR_CANCELED' ||
    /aborted|cancelled|canceled/i.test(error?.message || '')
  );
}

function fmtLabel(key = '') {
  return String(key)
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (match) => match.toUpperCase());
}

function isEmptyValue(value) {
  if (value == null) return true;
  if (typeof value === 'string' && value.trim() === '') return true;
  if (Array.isArray(value) && value.length === 0) return true;
  if (typeof value === 'object' && Object.keys(value).length === 0) return true;
  return false;
}

function displayValue(value) {
  if (value == null) return '—';
  if (typeof value === 'string') return value || '—';
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);

  try {
    return JSON.stringify(value);
  } catch {
    return '—';
  }
}

function entriesExcept(object, exclude = []) {
  return Object.entries(object || {}).filter(([key, value]) => {
    return !exclude.includes(key) && !isEmptyValue(value);
  });
}

function computeAmount(row) {
  if (row?.amount !== null && row?.amount !== undefined && Number.isFinite(Number(row.amount))) {
    return Number(row.amount);
  }

  const quantity = Number(row?.quantity);
  const unitPrice = Number(row?.unitPrice);

  if (!Number.isFinite(quantity) || !Number.isFinite(unitPrice)) return null;

  return quantity * unitPrice;
}

function formatAmount(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) return '—';

  return number.toLocaleString(undefined, {
    maximumFractionDigits: 2
  });
}

function getDateRangeBounds(dateFrom, dateTo) {
  const from = dateFrom ? new Date(`${dateFrom}T00:00:00.000`).getTime() : null;
  const to = dateTo ? new Date(`${dateTo}T23:59:59.999`).getTime() : null;

  return {
    from: Number.isFinite(from) ? from : null,
    to: Number.isFinite(to) ? to : null
  };
}

function buildTaskSearchText(row) {
  return [
    row?.id,
    row?.name,
    row?.owner,
    row?.assignee,
    row?.applicationPurpose,
    formatEnumLabel(row?.applicationPurpose),
    row?.status,
    row?.application?.referenceNo,
    row?.application?.supplierDetails?.legalName,
    row?.application?.clientDetails?.clientLegalName
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function shapeTask(task) {
  const app = task?.application ?? task?.applicationDetails ?? task?.data?.application ?? {};

  const id = task?.id ?? task?.taskId ?? task?.processTaskId ?? task?.instanceId ?? app?.taskId;
  const name = String(task?.name || task?.taskName || task?.activityName || '').trim();

  return {
    id,
    name,
    owner: task?.owner || task?.ownerName || '',
    applicationPurpose: app?.applicationPurpose || '',
    status: normalizeStatus(app?.status || task?.status || 'SUBMITTED'),
    timestamp: app?.createdOn || task?.createdOn || task?.createdAt || null,
    assignee: task?.assignee || task?.assignedTo || '',
    application: app || {},
    rawTask: task
  };
}

function normalizeUsername(value) {
  return String(value || '').trim().toLowerCase();
}

function AssignedTasksTable({ onlyMine = true, onCount }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();

  const isSmDown = useMediaQuery(theme.breakpoints.down('sm'));
  const isMdDown = useMediaQuery(theme.breakpoints.down('md'));

  const showOwnerColumn = !isSmDown;
  const showPurposeColumn = !isMdDown;
  const showTimestampColumn = !isSmDown;

  const requestSeqRef = useRef(0);
  const drawerSeqRef = useRef(0);
  const previousRowsRef = useRef([]);
  const hasLoadedOnceRef = useRef(false);

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [newRecords, setNewRecords] = useState([]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [drawerError, setDrawerError] = useState('');
  const [drawerData, setDrawerData] = useState(null);
  const [showJson, setShowJson] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info'
  });

  const debouncedSearch = useDebouncedValue(search, 300);

  const openSnackbar = useCallback((message, severity = 'info') => {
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

  const loadTasks = useCallback(
    async (signal, options = {}) => {
      const requestSeq = requestSeqRef.current + 1;
      requestSeqRef.current = requestSeq;

      const isManualRefresh = Boolean(options.refresh);

      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      try {
        const list = await getApplicationTasks2({}, signal);

        if (signal?.aborted || requestSeqRef.current !== requestSeq) return;

        const shaped = (Array.isArray(list) ? list : []).map(shapeTask).filter((row) => row.id);

        const currentUsername = normalizeUsername(user?.username);

        const visibleRows =
          onlyMine && currentUsername
            ? shaped.filter((row) => normalizeUsername(row.assignee) === currentUsername)
            : shaped;

        visibleRows.sort((a, b) => {
          const aTime = new Date(a.timestamp || 0).getTime();
          const bTime = new Date(b.timestamp || 0).getTime();
          return bTime - aTime;
        });

        setRows(visibleRows);
        setPage(0);
      } catch (loadError) {
        if (isAbortLike(loadError) || signal?.aborted) return;

        console.error('[AssignedTasksTable] load error:', loadError);

        const status = loadError?.response?.status;
        setError(
          status === 403
            ? 'Not authorized to view tasks. Please contact IT to grant the required role or scope.'
            : 'Could not load verification tasks. Please retry.'
        );
      } finally {
        if (requestSeqRef.current === requestSeq) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [onlyMine, user?.username]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadTasks(controller.signal, { refresh: hasLoadedOnceRef.current });

    return () => controller.abort();
  }, [loadTasks, reloadToken]);

  useEffect(() => {
    if (!hasLoadedOnceRef.current) {
      previousRowsRef.current = rows;
      hasLoadedOnceRef.current = true;
      return;
    }

    const previousIds = new Set(previousRowsRef.current.map((row) => row.id));
    const addedIds = rows.filter((row) => !previousIds.has(row.id)).map((row) => row.id);

    if (addedIds.length) {
      setNewRecords((current) => Array.from(new Set([...current, ...addedIds])));
    }

    previousRowsRef.current = rows;
  }, [rows]);

  const filteredRows = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    const { from, to } = getDateRangeBounds(dateFrom, dateTo);

    return rows.filter((row) => {
      if (query && !buildTaskSearchText(row).includes(query)) return false;

      if (from !== null || to !== null) {
        const created = new Date(row.timestamp || 0).getTime();

        if (!Number.isFinite(created)) return false;
        if (from !== null && created < from) return false;
        if (to !== null && created > to) return false;
      }

      return true;
    });
  }, [rows, debouncedSearch, dateFrom, dateTo]);

  const pagedRows = useMemo(() => {
    const start = page * ROWS_PER_PAGE;
    return filteredRows.slice(start, start + ROWS_PER_PAGE);
  }, [filteredRows, page]);

  const visibleColumnCount = useMemo(() => {
    return [
      true,
      true,
      showOwnerColumn,
      showPurposeColumn,
      true,
      showTimestampColumn,
      true
    ].filter(Boolean).length;
  }, [showOwnerColumn, showPurposeColumn, showTimestampColumn]);

  const stats = useMemo(() => {
    const statuses = new Map();
    const purposes = new Set();
    const assignees = new Set();

    rows.forEach((row) => {
      statuses.set(row.status || 'UNKNOWN', (statuses.get(row.status || 'UNKNOWN') || 0) + 1);

      if (row.applicationPurpose) purposes.add(row.applicationPurpose);
      if (row.assignee) assignees.add(row.assignee);
    });

    return {
      total: rows.length,
      visible: filteredRows.length,
      statuses,
      purposes,
      assignees
    };
  }, [rows, filteredRows.length]);

  useEffect(() => {
    onCount?.(filteredRows.length);
  }, [filteredRows.length, onCount]);

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, dateFrom, dateTo]);

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(filteredRows.length / ROWS_PER_PAGE) - 1);

    if (page > maxPage) {
      setPage(maxPage);
    }
  }, [filteredRows.length, page]);

  const handleClearFilters = useCallback(() => {
    setDateFrom('');
    setDateTo('');
    setSearch('');
    setPage(0);
  }, []);

  const handleRefresh = useCallback(() => {
    setReloadToken((current) => current + 1);
  }, []);

  const handleExportExcel = useCallback(() => {
    if (!filteredRows.length) {
      openSnackbar('No records available for export.', 'warning');
      return;
    }

    const data = filteredRows.map((row) => ({
      'Task Id': row.id,
      Name: row.name,
      Owner: row.owner,
      Assignee: row.assignee,
      'Application Purpose': formatEnumLabel(row.applicationPurpose),
      Status: row.status,
      'Timestamp / Created On': row.timestamp,
      'Reference No': row.application?.referenceNo || ''
    }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);

    worksheet['!cols'] = [
      { wch: 18 },
      { wch: 28 },
      { wch: 22 },
      { wch: 22 },
      { wch: 32 },
      { wch: 18 },
      { wch: 24 },
      { wch: 22 }
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Tasks');
    XLSX.writeFile(workbook, 'assigned-verification-tasks.xlsx');

    openSnackbar('Tasks exported to Excel.', 'success');
  }, [filteredRows, openSnackbar]);

  const handleViewDetails = useCallback(async (row) => {
    const requestSeq = drawerSeqRef.current + 1;
    drawerSeqRef.current = requestSeq;

    setDrawerOpen(true);
    setDrawerLoading(true);
    setDrawerError('');
    setShowJson(false);

    const optimisticApplication = row?.application ? { application: row.application } : null;

    if (optimisticApplication) {
      setDrawerData(optimisticApplication);
    } else {
      setDrawerData(null);
    }

    try {
      const response = await getApplicationByTask(row.id);

      if (drawerSeqRef.current !== requestSeq) return;

      const application = extractApplication(response);

      if (application) {
        setDrawerData({ application });
      } else if (!optimisticApplication) {
        setDrawerError('No application details are available for this task.');
      }
    } catch (detailsError) {
      if (drawerSeqRef.current !== requestSeq) return;

      console.error('[AssignedTasksTable] details error:', detailsError);

      if (!optimisticApplication) {
        setDrawerError('Failed to load application details.');
      } else {
        openSnackbar('Live details could not be loaded. Showing task snapshot.', 'warning');
      }
    } finally {
      if (drawerSeqRef.current === requestSeq) {
        setDrawerLoading(false);
      }
    }
  }, [openSnackbar]);

  const handleOpenApplication = useCallback(
    (row) => {
      const referenceNo = row?.application?.referenceNo;

      if (!referenceNo) {
        openSnackbar('No application reference is available for this task.', 'warning');
        return;
      }

      navigate(`/verifications/application/${encodeURIComponent(referenceNo)}`, {
        state: {
          taskId: row.id,
          task: {
            id: row.id,
            name: row.name,
            owner: row.owner,
            assignee: row.assignee ?? ''
          },
          application: row.application
        }
      });
    },
    [navigate, openSnackbar]
  );

  const handleCopyRef = useCallback(
    async (row) => {
      const referenceNo = row?.application?.referenceNo;

      if (!referenceNo) {
        openSnackbar('No reference number available to copy.', 'warning');
        return;
      }

      const copied = await copyText(referenceNo);
      openSnackbar(copied ? 'Reference number copied.' : 'Could not copy reference number.', copied ? 'info' : 'error');
    },
    [openSnackbar]
  );

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    setShowJson(false);
    setDrawerError('');
  }, []);

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setError('');
          handleRefresh();
        }}
      />
    );
  }

  return (
    <Box sx={{ p: { xs: 1, sm: 1.5 } }}>
      <Paper
        elevation={0}
        sx={{
          mb: 1.5,
          p: { xs: 1.25, sm: 1.5 },
          borderRadius: 3,
          border: `1px solid ${COLORS.line}`,
          backgroundColor: COLORS.surface
        }}
      >
        <Stack
          direction={{ xs: 'column', lg: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', lg: 'center' }}
        >
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                display: 'grid',
                placeItems: 'center',
                borderRadius: 2.5,
                color: COLORS.blue,
                backgroundColor: alpha(COLORS.blue, 0.08),
                border: `1px solid ${alpha(COLORS.blue, 0.16)}`
              }}
            >
              <AssignmentIndIcon />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h6"
                sx={{
                  color: COLORS.navy,
                  fontWeight: 900,
                  letterSpacing: -0.2,
                  lineHeight: 1.2,
                  textTransform: 'uppercase'
                }}
              >
                Application Verification Tasks
              </Typography>

              <Typography
                sx={{
                  mt: 0.25,
                  color: COLORS.muted,
                  fontSize: 13,
                  lineHeight: 1.45
                }}
              >
                Review assigned work, inspect application objects, and open verification actions.
              </Typography>
            </Box>
          </Stack>

          <Box sx={{ flex: 1 }} />

          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            <Chip
              size="small"
              icon={<TaskAltOutlinedIcon />}
              label={`Total: ${stats.total}`}
              color={stats.total ? 'primary' : 'default'}
              variant="outlined"
              sx={chipSx}
            />

            <Chip
              size="small"
              icon={<FilterListRoundedIcon />}
              label={`Visible: ${stats.visible}`}
              variant="outlined"
              sx={chipSx}
            />

            <Chip
              size="small"
              label={onlyMine ? 'My queue' : 'All tasks'}
              color={onlyMine ? 'success' : 'info'}
              variant="outlined"
              sx={chipSx}
            />
          </Stack>
        </Stack>

        <Divider sx={{ my: 1.5, borderColor: COLORS.line }} />

        <Stack
          direction={{ xs: 'column', xl: 'row' }}
          spacing={1.25}
          alignItems={{ xs: 'stretch', xl: 'center' }}
        >
          <TextField
            label="Search task, owner, purpose, status, reference…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            size="small"
            sx={{
              width: { xs: '100%', xl: 420 },
              ...controlSx
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              )
            }}
          />

          <TextField
            label="From Date"
            type="date"
            size="small"
            InputLabelProps={{ shrink: true }}
            value={dateFrom}
            onChange={(event) => setDateFrom(event.target.value)}
            sx={controlSx}
          />

          <TextField
            label="To Date"
            type="date"
            size="small"
            InputLabelProps={{ shrink: true }}
            value={dateTo}
            onChange={(event) => setDateTo(event.target.value)}
            sx={controlSx}
          />

          <Box sx={{ flex: 1 }} />

          <Button
            variant="outlined"
            startIcon={<RestartAltRoundedIcon />}
            onClick={handleClearFilters}
            disabled={!search && !dateFrom && !dateTo}
            sx={buttonSx}
          >
            Clear
          </Button>

          <Button
            variant="outlined"
            startIcon={refreshing ? <CircularProgress size={16} /> : <RestartAltRoundedIcon />}
            onClick={handleRefresh}
            disabled={refreshing}
            sx={buttonSx}
          >
            Refresh
          </Button>

          <Button
            variant="outlined"
            color="success"
            startIcon={<FileDownloadOutlinedIcon />}
            onClick={handleExportExcel}
            disabled={!filteredRows.length}
            sx={buttonSx}
          >
            Export Excel
          </Button>
        </Stack>

        {refreshing && (
          <LinearProgress
            sx={{
              mt: 1.5,
              height: 3,
              borderRadius: 999,
              backgroundColor: alpha(COLORS.blue, 0.08),
              '& .MuiLinearProgress-bar': {
                backgroundColor: COLORS.gold
              }
            }}
          />
        )}
      </Paper>

      <WorkQueueSummary stats={stats} />

      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: 3,
          border: `1px solid ${COLORS.line}`,
          overflowX: 'auto',
          backgroundColor: COLORS.surface
        }}
      >
        <Table
          stickyHeader
          sx={{
            tableLayout: 'fixed',
            minWidth: 920,
            width: '100%'
          }}
          aria-label="Application verification tasks table"
        >
          <TableHead>
            <TableRow
              sx={{
                '& th': {
                  backgroundColor: COLORS.softBlue,
                  color: COLORS.navy,
                  fontWeight: 900,
                  letterSpacing: 0.2,
                  borderBottom: `1px solid ${COLORS.line}`,
                  py: 1.25,
                  whiteSpace: 'nowrap'
                }
              }}
            >
              <TableCell sx={{ width: 170 }}>Reference No</TableCell>
              <TableCell sx={{ width: 220 }}>Task Name</TableCell>
              {showOwnerColumn && <TableCell sx={{ width: 170 }}>Owner</TableCell>}
              {showPurposeColumn && <TableCell sx={{ width: 240 }}>Application Purpose</TableCell>}
              <TableCell sx={{ width: 150 }}>Status</TableCell>
              {showTimestampColumn && <TableCell sx={{ width: 210 }}>Created</TableCell>}
              <TableCell align="right" sx={{ width: 150 }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {!filteredRows.length && (
              <TableRow>
                <TableCell colSpan={visibleColumnCount}>
                  <EmptyState hasFilters={Boolean(search || dateFrom || dateTo)} onClear={handleClearFilters} />
                </TableCell>
              </TableRow>
            )}

            {pagedRows.map((row) => {
              const dateDisplay = formatDateTimeNice(row.timestamp);
              const purposeLabel = formatEnumLabel(row.applicationPurpose).toUpperCase();
              const referenceNo = row.application?.referenceNo || '';
              const statusColor = STATUS_COLORS[row.status] || 'default';

              return (
                <TableRow
                  key={row.id}
                  hover
                  sx={{
                    backgroundColor: newRecords.includes(row.id)
                      ? alpha(COLORS.gold, 0.08)
                      : 'inherit',
                    '&:nth-of-type(odd)': {
                      bgcolor: (currentTheme) => alpha(currentTheme.palette.primary.main, 0.025)
                    },
                    '&:hover': {
                      bgcolor: alpha(COLORS.blue, 0.075)
                    }
                  }}
                >
                  <TableCell
                    sx={{
                      py: 1,
                      pr: 2,
                      pl: 2,
                      wordBreak: 'break-word',
                      fontWeight: 850,
                      color: COLORS.ink,
                      fontVariantNumeric: 'tabular-nums'
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <Typography
                        sx={{
                          fontWeight: 850,
                          fontSize: 13.5,
                          wordBreak: 'break-word'
                        }}
                      >
                        {(referenceNo || '—').toUpperCase()}
                      </Typography>

                      {referenceNo && (
                        <Tooltip title="Copy reference">
                          <IconButton
                            size="small"
                            onClick={() => handleCopyRef(row)}
                            aria-label={`Copy reference ${referenceNo}`}
                            sx={{ p: 0.25 }}
                          >
                            <ContentCopyIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </TableCell>

                  <TableCell sx={{ py: 1 }}>
                    <Stack direction="row" alignItems="center" spacing={0.75} sx={{ minWidth: 0 }}>
                      <Typography
                        sx={{
                          color: COLORS.ink,
                          fontWeight: 800,
                          fontSize: 13,
                          letterSpacing: 0.2,
                          textTransform: 'uppercase',
                          lineHeight: 1.25,
                          minWidth: 0
                        }}
                        title={row.name || '—'}
                      >
                        {row.name || '—'}
                      </Typography>

                      {newRecords.includes(row.id) && (
                        <Grow in timeout={300}>
                          <Chip
                            label="NEW"
                            size="small"
                            color="info"
                            variant="outlined"
                            sx={{
                              height: 18,
                              borderRadius: 1.5,
                              '& .MuiChip-label': {
                                px: 0.6,
                                fontSize: 10,
                                fontWeight: 900,
                                letterSpacing: 0.5
                              }
                            }}
                          />
                        </Grow>
                      )}
                    </Stack>
                  </TableCell>

                  {showOwnerColumn && (
                    <TableCell sx={{ py: 1, wordBreak: 'break-word', color: COLORS.ink }}>
                      {(row.owner || '—').toUpperCase()}
                    </TableCell>
                  )}

                  {showPurposeColumn && (
                    <TableCell sx={{ py: 1 }}>
                      <Chip
                        size="small"
                        variant="outlined"
                        label={purposeLabel || '—'}
                        sx={{
                          ...chipSx,
                          maxWidth: 220,
                          '& .MuiChip-label': {
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }
                        }}
                      />
                    </TableCell>
                  )}

                  <TableCell sx={{ py: 1 }}>
                    <Chip
                      variant="outlined"
                      label={row.status || '—'}
                      color={statusColor}
                      size="small"
                      sx={chipSx}
                    />
                  </TableCell>

                  {showTimestampColumn && (
                    <TableCell sx={{ py: 1 }}>
                      <Tooltip title={dateDisplay.title || ''} arrow>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="body2" sx={{ fontWeight: 750, color: COLORS.ink }}>
                            {dateDisplay.primary}
                          </Typography>
                          {dateDisplay.secondary ? (
                            <Typography variant="caption" sx={{ color: COLORS.muted }}>
                              {dateDisplay.secondary}
                            </Typography>
                          ) : null}
                        </Box>
                      </Tooltip>
                    </TableCell>
                  )}

                  <TableCell align="right" sx={{ py: 0.5, whiteSpace: 'nowrap' }}>
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      <Tooltip title="View application details">
                        <IconButton
                          size="small"
                          onClick={() => handleViewDetails(row)}
                          aria-label={`View details for ${referenceNo || row.id}`}
                          sx={{ color: COLORS.blue }}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title={referenceNo ? `Open application ${referenceNo}` : 'No reference yet'}>
                        <span>
                          <IconButton
                            size="small"
                            disabled={!referenceNo}
                            onClick={() => handleOpenApplication(row)}
                            aria-label={`Open application ${referenceNo || ''}`}
                            sx={{ color: COLORS.blue }}
                          >
                            <OpenInNewIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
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
        count={filteredRows.length}
        page={page}
        onPageChange={(_event, nextPage) => setPage(nextPage)}
        rowsPerPage={ROWS_PER_PAGE}
        rowsPerPageOptions={[ROWS_PER_PAGE]}
        sx={{
          '.MuiTablePagination-toolbar': {
            pl: 0,
            pr: 1,
            flexWrap: 'wrap'
          }
        }}
      />

      <ApplicationDetailsDrawer
        open={drawerOpen}
        loading={drawerLoading}
        error={drawerError}
        data={drawerData}
        showJson={showJson}
        onToggleJson={() => setShowJson((current) => !current)}
        onClose={handleCloseDrawer}
        onDownloadAttachment={(attachment) => {
          const downloaded = downloadBase64(
            attachment?.fileContent,
            attachment?.fileName,
            attachment?.fileType
          );

          openSnackbar(
            downloaded ? 'Attachment download started.' : 'Attachment could not be downloaded.',
            downloaded ? 'success' : 'error'
          );
        }}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={closeSnackbar}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center'
        }}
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

function WorkQueueSummary({ stats }) {
  const submitted = stats.statuses.get('SUBMITTED') || 0;
  const verified = (stats.statuses.get('VERIFIED') || 0) + (stats.statuses.get('RE_VERIFIED') || 0);
  const rejected = stats.statuses.get('REJECTED') || 0;

  const items = [
    {
      label: 'Queue Size',
      value: stats.total,
      icon: <TaskAltOutlinedIcon />,
      tone: 'blue'
    },
    {
      label: 'Filtered View',
      value: stats.visible,
      icon: <FilterListRoundedIcon />,
      tone: 'blue'
    },
    {
      label: 'Submitted',
      value: submitted,
      icon: <InfoOutlinedIcon />,
      tone: 'info'
    },
    {
      label: 'Verified',
      value: verified,
      icon: <TaskAltOutlinedIcon />,
      tone: 'success'
    },
    {
      label: 'Rejected',
      value: rejected,
      icon: <WarningAmberRoundedIcon />,
      tone: 'danger'
    }
  ];

  return (
    <Grid container spacing={1.25} sx={{ mb: 1.5 }}>
      {items.map((item) => (
        <Grid key={item.label} item xs={12} sm={6} md={2.4}>
          <Paper
            elevation={0}
            sx={{
              p: 1.5,
              height: '100%',
              borderRadius: 2.5,
              border: `1px solid ${COLORS.line}`,
              backgroundColor: COLORS.surface
            }}
          >
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 2,
                  color:
                    item.tone === 'success'
                      ? COLORS.success
                      : item.tone === 'danger'
                        ? COLORS.danger
                        : COLORS.blue,
                  backgroundColor:
                    item.tone === 'success'
                      ? alpha(COLORS.success, 0.08)
                      : item.tone === 'danger'
                        ? alpha(COLORS.danger, 0.08)
                        : alpha(COLORS.blue, 0.08)
                }}
              >
                {item.icon}
              </Box>

              <Box>
                <Typography
                  sx={{
                    color: COLORS.muted,
                    fontSize: 11.5,
                    fontWeight: 900,
                    textTransform: 'uppercase',
                    letterSpacing: 0.4
                  }}
                >
                  {item.label}
                </Typography>
                <Typography
                  sx={{
                    color: COLORS.navy,
                    fontSize: 18,
                    fontWeight: 900,
                    lineHeight: 1.25
                  }}
                >
                  {item.value}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
}

function LoadingState() {
  return (
    <Box
      sx={{
        mt: 8,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: COLORS.muted
      }}
      role="status"
      aria-label="Loading assigned tasks"
    >
      <CircularProgress size={48} thickness={4} sx={{ mb: 2, color: COLORS.blue }} />
      <Typography variant="subtitle1" fontWeight={800} sx={{ color: COLORS.navy }}>
        Fetching verification tasks…
      </Typography>
      <Typography variant="caption">
        This may take a few seconds depending on network speed.
      </Typography>
      <LinearProgress
        sx={{
          mt: 3,
          width: '60%',
          maxWidth: 320,
          height: 4,
          borderRadius: 2,
          backgroundColor: alpha(COLORS.blue, 0.08),
          '& .MuiLinearProgress-bar': {
            backgroundColor: COLORS.gold
          }
        }}
      />
    </Box>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <Paper
      elevation={0}
      sx={{
        maxWidth: 520,
        mx: 'auto',
        mt: 6,
        p: 3,
        textAlign: 'center',
        borderRadius: 3,
        border: `1px solid ${alpha(COLORS.danger, 0.18)}`,
        backgroundColor: COLORS.surface
      }}
    >
      <WarningAmberRoundedIcon sx={{ fontSize: 46, color: COLORS.danger, mb: 1 }} />
      <Typography variant="h6" sx={{ color: COLORS.navy, fontWeight: 900 }}>
        Could not load tasks
      </Typography>
      <Typography sx={{ mt: 0.75, color: COLORS.muted, lineHeight: 1.6 }}>
        {message}
      </Typography>
      <Button
        sx={{ mt: 2, borderRadius: 2, textTransform: 'none', fontWeight: 850 }}
        variant="contained"
        onClick={onRetry}
      >
        Retry
      </Button>
    </Paper>
  );
}

function EmptyState({ hasFilters, onClear }) {
  return (
    <Box sx={{ py: 6, textAlign: 'center' }}>
      <FolderOffOutlinedIcon sx={{ fontSize: 48, color: COLORS.blue, mb: 1 }} />
      <Typography sx={{ color: COLORS.navy, fontWeight: 900 }}>
        {hasFilters ? 'No tasks match your filters' : 'No tasks found'}
      </Typography>
      <Typography sx={{ mt: 0.5, color: COLORS.muted, fontSize: 13.5 }}>
        {hasFilters
          ? 'Adjust the search, date range, or clear filters to see more records.'
          : 'Assigned verification tasks will appear here once available.'}
      </Typography>
      {hasFilters && (
        <Button
          sx={{ mt: 2, borderRadius: 2, textTransform: 'none', fontWeight: 850 }}
          variant="outlined"
          startIcon={<RestartAltRoundedIcon />}
          onClick={onClear}
        >
          Clear filters
        </Button>
      )}
    </Box>
  );
}

function ApplicationDetailsDrawer({
  open,
  loading,
  error,
  data,
  showJson,
  onToggleJson,
  onClose,
  onDownloadAttachment
}) {
  const theme = useTheme();
  const app = data?.application || {};
  const created = formatDateTimeNice(app.createdOn);
  const status = normalizeStatus(app.status || 'SUBMITTED');
  const purpose = formatEnumLabel(app.applicationPurpose);

  const items = Array.isArray(app?.transactionDetails?.transactionItems)
    ? app.transactionDetails.transactionItems
    : [];

  const attachments = Array.isArray(app?.attachments) ? app.attachments : [];

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: {
            xs: '100%',
            sm: 700,
            md: 800
          },
          backgroundColor: COLORS.softBlue
        }
      }}
    >
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 2,
          px: 2,
          py: 1.5,
          backgroundColor: COLORS.navy,
          color: '#FFFFFF',
          borderBottom: `1px solid ${alpha('#FFFFFF', 0.16)}`,
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}
      >
        <InfoOutlinedIcon />
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1.2 }}>
            Application Details
          </Typography>
          <Typography sx={{ color: alpha('#FFFFFF', 0.78), fontSize: 12.5 }}>
            Snapshot and live application object for verification review.
          </Typography>
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        <Tooltip title={showJson ? 'Hide raw JSON' : 'Show raw JSON'}>
          <IconButton size="small" onClick={onToggleJson} sx={{ color: '#FFFFFF' }}>
            {showJson ? <CloseIcon fontSize="small" /> : <CodeIcon fontSize="small" />}
          </IconButton>
        </Tooltip>

        <Tooltip title="Close">
          <IconButton size="small" onClick={onClose} sx={{ color: '#FFFFFF' }}>
            <CloseIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {loading && (
        <LinearProgress
          sx={{
            height: 3,
            backgroundColor: alpha(COLORS.blue, 0.08),
            '& .MuiLinearProgress-bar': {
              backgroundColor: COLORS.gold
            }
          }}
        />
      )}

      <Box sx={{ p: 2 }}>
        {loading && !data && (
          <SectionCard sx={{ p: 3, textAlign: 'center' }}>
            <CircularProgress sx={{ mb: 1, color: COLORS.blue }} />
            <Typography variant="body2" color="text.secondary">
              Loading application details…
            </Typography>
          </SectionCard>
        )}

        {!!error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {!data && !loading && !error && (
          <Alert severity="info" sx={{ borderRadius: 2 }}>
            No application has been selected.
          </Alert>
        )}

        {!!data && (
          <>
            <SectionCard sx={{ mb: 2, p: 2.25 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={1}
              >
                <ReceiptLongIcon sx={{ color: COLORS.blue }} />
                <Typography variant="subtitle1" fontWeight={900} sx={{ color: COLORS.navy }}>
                  {app.referenceNo || '—'}
                </Typography>

                <Chip
                  label={status}
                  size="small"
                  color={STATUS_COLORS[status] || 'info'}
                  variant="outlined"
                  sx={chipSx}
                />

                <Chip
                  label={purpose}
                  size="small"
                  variant="outlined"
                  sx={chipSx}
                />

                <Box sx={{ flexGrow: 1 }} />

                <Typography variant="caption" color="text.secondary">
                  Created:{' '}
                  <Box component="strong" sx={{ fontWeight: 800 }}>
                    {created.primary}
                  </Box>
                  {created.secondary ? ` • ${created.secondary}` : ''}
                </Typography>
              </Stack>
            </SectionCard>

            {showJson && (
              <SectionCard sx={{ p: 2, mb: 2 }}>
                <Typography sx={{ color: COLORS.navy, fontWeight: 900, mb: 1 }}>
                  Raw Application JSON
                </Typography>
                <Box
                  component="pre"
                  sx={{
                    m: 0,
                    p: 1.5,
                    maxHeight: 360,
                    overflow: 'auto',
                    borderRadius: 2,
                    backgroundColor: '#0B1220',
                    color: '#E6EDF7',
                    fontSize: 12,
                    lineHeight: 1.55
                  }}
                >
                  {JSON.stringify(data, null, 2)}
                </Box>
              </SectionCard>
            )}

            <SectionCard sx={{ p: 2, mb: 2 }}>
              <SectionHeader
                icon={<BusinessIcon fontSize="small" />}
                title="Supplier"
              />
              <KeyValueGrid data={app?.supplierDetails} />
            </SectionCard>

            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} md={6}>
                <SectionCard sx={{ p: 2, height: '100%' }}>
                  <SectionHeader icon={<GroupIcon fontSize="small" />} title="Client" />
                  <KeyValueGrid data={app?.clientDetails} />
                </SectionCard>
              </Grid>

              <Grid item xs={12} md={6}>
                <SectionCard sx={{ p: 2, height: '100%' }}>
                  <SectionHeader icon={<DescriptionIcon fontSize="small" />} title="Contract" />
                  <KeyValueGrid data={app?.contractDetails} />
                </SectionCard>
              </Grid>
            </Grid>

            <SectionCard sx={{ p: 2, mb: 2 }}>
              <SectionHeader icon={<TimelineIcon fontSize="small" />} title="Transaction" />
              <KeyValueGrid
                data={app?.transactionDetails}
                exclude={['transactionItems']}
              />
            </SectionCard>

            <ItemsSection items={items} />

            <AttachmentsSection
              attachments={attachments}
              onDownloadAttachment={onDownloadAttachment}
            />

            <Box sx={{ height: 8 }} />
          </>
        )}
      </Box>
    </Drawer>
  );
}

function SectionCard({ children, sx }) {
  return (
    <Paper
      elevation={0}
      variant="outlined"
      sx={{
        borderRadius: 3,
        border: `1px solid ${COLORS.line}`,
        backgroundColor: COLORS.surface,
        boxShadow: `0 10px 28px ${alpha('#000', 0.04)}`,
        ...sx
      }}
    >
      {children}
    </Paper>
  );
}

function SectionHeader({ icon, title, right }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.25 }}>
      <Box
        sx={{
          width: 30,
          height: 30,
          display: 'grid',
          placeItems: 'center',
          borderRadius: 1.5,
          color: COLORS.blue,
          backgroundColor: alpha(COLORS.blue, 0.08)
        }}
      >
        {icon}
      </Box>

      <Typography variant="subtitle1" fontWeight={900} sx={{ color: COLORS.navy }}>
        {title}
      </Typography>

      <Box sx={{ flexGrow: 1 }} />

      {right}
    </Stack>
  );
}

function KeyValueGrid({ data, exclude = [], cols = { xs: 12, sm: 6 } }) {
  const entries = entriesExcept(data, exclude);

  if (!entries.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        No data
      </Typography>
    );
  }

  return (
    <Grid container spacing={1.25}>
      {entries.map(([key, value]) => (
        <Grid key={key} item xs={cols.xs ?? 12} sm={cols.sm ?? 6} md={cols.md ?? 6}>
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: COLORS.muted,
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: 0.3
              }}
            >
              {fmtLabel(key)}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                mt: 0.2,
                color: COLORS.ink,
                fontWeight: 700,
                wordBreak: 'break-word'
              }}
            >
              {displayValue(value)}
            </Typography>
          </Box>
        </Grid>
      ))}
    </Grid>
  );
}

function ItemsSection({ items }) {
  return (
    <SectionCard sx={{ p: 2, mb: 2 }}>
      <SectionHeader
        icon={<Inventory2Icon fontSize="small" />}
        title="Items"
        right={<Chip label={`${items.length} total`} size="small" variant="outlined" sx={chipSx} />}
      />

      <TableContainer
        component={Paper}
        elevation={0}
        variant="outlined"
        sx={{ borderRadius: 2, borderColor: COLORS.line }}
      >
        <Table size="small" stickyHeader aria-label="Application transaction items">
          <TableHead>
            <TableRow
              sx={{
                '& th': {
                  backgroundColor: COLORS.softBlue,
                  color: COLORS.navy,
                  fontWeight: 900,
                  borderBottom: `1px solid ${COLORS.line}`
                }
              }}
            >
              {['#', 'Description', 'Qty', 'Unit Price', 'Amount', 'Currency', 'Product Type', 'HS Code', 'EFRIS Code'].map((header) => (
                <TableCell key={header}>{header}</TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody
            sx={{
              '& tr:nth-of-type(odd) td': {
                bgcolor: alpha(COLORS.blue, 0.025)
              }
            }}
          >
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  No items
                </TableCell>
              </TableRow>
            )}

            {items.map((item, index) => {
              const amount = computeAmount(item);

              return (
                <TableRow key={`${item?.efrisCode || 'item'}-${index}`} hover>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell sx={{ maxWidth: 320, whiteSpace: 'normal', wordBreak: 'break-word' }}>
                    {item.description || item.codeDescription || '—'}
                  </TableCell>
                  <TableCell>{item.quantity ?? '—'}</TableCell>
                  <TableCell align="right">{formatAmount(item.unitPrice)}</TableCell>
                  <TableCell align="right">{formatAmount(amount)}</TableCell>
                  <TableCell>{item.currency || '—'}</TableCell>
                  <TableCell>{formatEnumLabel(item.productType)}</TableCell>
                  <TableCell>{item.hsCode || '—'}</TableCell>
                  <TableCell>{item.efrisCode || '—'}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </SectionCard>
  );
}

function AttachmentsSection({ attachments, onDownloadAttachment }) {
  return (
    <SectionCard sx={{ p: 2, mb: 2 }}>
      <SectionHeader
        icon={<AttachFileIcon fontSize="small" />}
        title="Attachments"
        right={<Chip label={`${attachments.length} file(s)`} size="small" variant="outlined" sx={chipSx} />}
      />

      {attachments.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No attachments
        </Typography>
      ) : (
        <Stack spacing={1}>
          {attachments.map((attachment, index) => (
            <Paper
              key={`${attachment.fileName || 'attachment'}-${index}`}
              elevation={0}
              variant="outlined"
              sx={{
                p: 1.25,
                borderRadius: 2,
                borderColor: COLORS.line,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                justifyContent: 'space-between',
                '&:hover': {
                  backgroundColor: alpha(COLORS.blue, 0.04)
                }
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="body2"
                  fontWeight={850}
                  noWrap
                  title={attachment.fileName}
                  sx={{ color: COLORS.ink }}
                >
                  {attachment.fileName || 'Attachment'}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block' }}
                >
                  {formatEnumLabel(attachment.attachmentType)} • {fileKind(attachment.fileType)}
                  {attachment.fileDescription ? ` • ${attachment.fileDescription}` : ''}
                </Typography>
              </Box>

              <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
                <Button
                  size="small"
                  variant="text"
                  onClick={() => onDownloadAttachment(attachment)}
                  startIcon={<DownloadIcon />}
                  sx={buttonSx}
                >
                  Download
                </Button>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </SectionCard>
  );
}

const chipSx = {
  borderRadius: 2,
  fontWeight: 800
};

const buttonSx = {
  borderRadius: 2,
  textTransform: 'none',
  fontWeight: 850
};

const controlSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    backgroundColor: '#FFFFFF'
  }
};

export default memo(AssignedTasksTable);