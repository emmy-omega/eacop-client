
import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  Box,
  CircularProgress,
  Snackbar,
  Alert,
  IconButton,
  Button,
  Typography,
  Table,
  TableBody,useMediaQuery,
  TableCell,
  TablePagination,
  TableContainer,
  LinearProgress,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Tooltip,
  useTheme,
  Grow,
  InputAdornment,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DescriptionIcon from '@mui/icons-material/Description';
import SearchIcon from '@mui/icons-material/Search';
import {
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import * as XLSX from 'xlsx';
import useAuth from 'hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';

const ROWS_PER_PAGE = 20;

function formatEnumLabel(enumValue) {
  if (!enumValue) return '—';
  return enumValue
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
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

function useDebouncedValue(value, delay = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export default function Lvl1VerificationTable({ onView, onCount }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isSmDown = useMediaQuery(theme.breakpoints.down('sm'));
  const isMdDown = useMediaQuery(theme.breakpoints.down('md'));

  // Responsive visibility flags
  const showNameCol = !isSmDown;   // Hide "Name" on very small screens
  const showCreatedCol = !isMdDown; // Hide "Created On" on md-down
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(0);

  const [selectedApp, setSelectedApp] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'info',
  });

  const previousRowsRef = useRef([]);
  const [newRecords, setNewRecords] = useState([]);

  const debouncedSearch = useDebouncedValue(search, 300);

  useEffect(() => {
    if (!user?.username) {
      setLoading(false);
      return;
    }
    const ctrl = new AbortController();

    (async () => {
      try {
        setLoading(true);
        const list = await ApplicationsApis.getMyApplicationsLevelOne(ctrl.signal);

        const mine = Array.isArray(list)
          ? list.filter(
              (app) => app.supplierDetails?.tin?.toString() === user.username.toString()
            )
          : [];

        
        mine.sort((a, b) => new Date(b.createdOn) - new Date(a.createdOn));
        setApplications(mine);
        setError('');
      } catch (e) {
        if (e.name !== 'CanceledError') {
          console.error(e);
          setError('Could not load applications – please retry.');
        }
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      ctrl.abort();
    };
  }, [user?.username]);

  useEffect(() => {
    const prevIds = previousRowsRef.current.map((r) => r.instanceId);
    const currIds = applications.map((r) => r.instanceId);
    const added = currIds.filter((id) => !prevIds.includes(id));
    if (added.length) {
      setNewRecords((prev) => [...prev, ...added]);
    }
    previousRowsRef.current = applications;
  }, [applications]);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      if (statusFilter && app.status !== statusFilter) return false;

      const query = (debouncedSearch || '').trim().toLowerCase();
      if (query) {
        const s = [
          app.referenceNo,
          app.supplierDetails?.legalName,
          app.applicationPurpose,
        ]
          .join(' ')
          .toLowerCase();
        if (!s.includes(query)) return false;
      }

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
      return true;
    });
  }, [applications, statusFilter, debouncedSearch, dateFrom, dateTo]);

  useEffect(() => {
    onCount?.(filteredApplications.length);
  }, [filteredApplications, onCount]);

  useEffect(() => {
    setPage(0);
  }, [statusFilter, debouncedSearch, dateFrom, dateTo]);

  const openSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };
  const closeSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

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

  const handleExportExcel = () => {
    if (!filteredApplications || filteredApplications.length === 0) return;

    const data = filteredApplications.map((app) => ({
      'Reference No': app.referenceNo || '',
      'Created On': formatDate(app.createdOn),
      Status: formatEnumLabel(app.status),
      Purpose: formatEnumLabel(app.applicationPurpose),
      'Supplier Legal Name': app.supplierDetails?.legalName || '',
      'Supplier TIN': app.supplierDetails?.tin || '',
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'My Applications');
    XLSX.writeFile(wb, 'my-eacop-applications.xlsx');
  };

  const handleView = (app) => {
    setNewRecords((prev) => prev.filter((id) => id !== app.instanceId));
    if (onView) {
      onView(app);
    } else {
      navigate(`/everification/${app.referenceNo}`);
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

  if (error) {
    return (
      <Box sx={{ textAlign: 'center', mt: 5 }}>
        <Typography color="error">{error}</Typography>
        <Button sx={{ mt: 2 }} onClick={() => window.location.reload()}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 1 }}>
   
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          mb: 2,
        }}
      >
        <FormControl sx={{ minWidth: 280 }} size="small">
          <InputLabel id="status-filter-label">Filter by Status</InputLabel>
          <Select
            labelId="status-filter-label"
            value={statusFilter}
            label="Filter by Status"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="">All Statuses</MenuItem>
            {[
              'DRAFTED','SUBMITTED','CONTRACTOR_VERIFIED','CONTRACTOR_REJECTED','CONFIRMED',
              'RECOMMENDED','NOT_RECOMMENDED','VERIFIED','CLARIFICATION_REQUESTED','RE_VERIFIED','REJECTED','APPROVED'
            ].map((s) => (
              <MenuItem key={s} value={s}>{formatEnumLabel(s)}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <Typography variant="h6" fontWeight={800} color="primary">
          MY APPLICATIONS TABLE
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <TextField
            label="Search (Ref, purpose, supplier)…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            size="small"
            sx={{ width: 300 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="From Date"
            type="date"
            size="small"
            InputLabelProps={{ shrink: true }}
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />

          <TextField
            label="To Date"
            type="date"
            size="small"
            InputLabelProps={{ shrink: true }}
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />

          <Button
            variant="outlined"
            onClick={() => {
              setStatusFilter('');
              setDateFrom('');
              setDateTo('');
              setSearch('');
            }}
          >
            Clear
          </Button>

          <Tooltip title="Export to Excel">
            <IconButton color="success" onClick={handleExportExcel} sx={{ p: 0.5 }}>
              <DescriptionIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

     
      <TableContainer
  component={Paper}
  variant="outlined"
  sx={{
    borderRadius: 1,
    boxShadow: 2,
    overflowX: 'auto',    // allow horizontal scroll
    overflowY: 'hidden',
  }}
>
  <Table
    stickyHeader
    sx={{
      tableLayout: 'fixed',
      minWidth: 900,      // enough room but scrollable
      width: '100%',
    }}
  >
    <TableHead>
      <TableRow
        sx={{
          '& th': {
            background: '#e3f2fd',
            fontWeight: 700,
            letterSpacing: 0.3,
            borderBottom: '2px solid #90caf9',
            color: '#184488',
            py: 1.25,
            whiteSpace: 'nowrap',
          },
        }}
      >
        <TableCell>Reference No</TableCell>
        <TableCell>Application Purpose</TableCell>
        {showNameCol && <TableCell>Name</TableCell>}
        {showCreatedCol && <TableCell>Created On</TableCell>}
        <TableCell>Status</TableCell>
        <TableCell align="right">Action</TableCell>
      </TableRow>
    </TableHead>

    <TableBody>
      {!filteredApplications.length && (
        <TableRow>
          <TableCell colSpan={6} align="center">
            No applications found.
          </TableCell>
        </TableRow>
      )}

      {filteredApplications
        .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
        .map((app) => (
          <TableRow
            key={app.instanceId}
            hover
            sx={{
              '&:nth-of-type(odd)': { bgcolor: (th) => th.palette.action.hover },
              '&:hover': { bgcolor: (th) => th.palette.action.selected },
            }}
          >
            {/* Reference No */}
            <TableCell sx={{ py: 0.75, fontWeight: 600, minWidth: 140 }}>
              {app.referenceNo || '—'}
              {newRecords.includes(app.instanceId) && (
                <Grow in timeout={500}>
                  <Chip
                    label="NEW"
                    size="small"
                    color="info"
                    sx={{ ml: 1, height: 22 }}
                  />
                </Grow>
              )}
            </TableCell>

            {/* Application Purpose */}
            <TableCell sx={{ py: 0.75, minWidth: 180 }}>
              {(formatEnumLabel(app.applicationPurpose) || '').toUpperCase()}
            </TableCell>

            {/* Supplier Name (hidden on xs) */}
            {showNameCol && (
              <TableCell sx={{ py: 0.75, minWidth: 200 }}>
                {app.supplierDetails?.legalName || '—'}
              </TableCell>
            )}

            {/* Created On (hidden on md-down) */}
            {showCreatedCol && (
              <TableCell sx={{ py: 0.75, minWidth: 180 }}>
                {formatDate(app.createdOn)}
              </TableCell>
            )}

            {/* Status */}
            <TableCell sx={{ py: 0.75, minWidth: 130 }}>
              <Chip
                variant="outlined"
                size="small"
                {...{
                  ...getStatusChipProps(app.status),
                  label: getStatusChipProps(app.status).label?.toUpperCase(),
                }}
                sx={{ borderRadius: '16px' }}
              />
            </TableCell>

            {/* Action – keep visible & right-aligned */}
            <TableCell
              align="right"
              sx={{
                py: 0.75,
                minWidth: 120,
                whiteSpace: 'nowrap',
              }}
            >
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  color: 'primary.main',
                  cursor: 'pointer',
                  '&:hover': { textDecoration: 'underline' },
                }}
                onClick={() => handleView(app)}
              >
                <VisibilityIcon fontSize="small" sx={{ mr: 0.5 }} />
                View
              </Box>
            </TableCell>
          </TableRow>
        ))}
    </TableBody>
  </Table>
</TableContainer>


      <TablePagination
        component="div"
        count={filteredApplications.length}
        page={page}
        onPageChange={(_, p) => setPage(p)}
        rowsPerPage={ROWS_PER_PAGE}
        rowsPerPageOptions={[ROWS_PER_PAGE]}
        sx={{ '.MuiTablePagination-toolbar': { pl: 0, pr: 1 } }}
      />

      <Divider
        sx={{
          my: 3,
          height: '3px',
          background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)',
          borderRadius: 2,
        }}
      />

   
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
