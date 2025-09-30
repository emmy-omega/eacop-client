// EacopApplicationsTable.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  TablePagination,
  InputAdornment,
  IconButton,
  CircularProgress,
  LinearProgress,
  Typography,
  TextField,
  Divider,
  Grow,
  Tooltip,
  useTheme,
} from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import SearchIcon from '@mui/icons-material/Search';
import {
  Visibility as VisibilityIcon,
  PendingActions as PendingIcon,
  CheckCircleOutline as ApprovedIcon,
  Refresh as RefreshIcon,
  HelpOutline as HelpIcon,
} from '@mui/icons-material';
import * as XLSX from 'xlsx';
import { useAuth } from 'contexts/AuthProvider';
import { useNavigate } from 'react-router-dom';
import { getApplicationsForProcessing } from '../VerificationApis';

const ROWS_PER_PAGE = 20;

function useDebouncedValue(value, delay = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

function formatEnumLabel(enumValue) {
  if (!enumValue) return '—';
  return enumValue
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export default function EacopApplicationsTable() {
  const {
    state: { user },
  } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const previousRowsRef = useRef([]);
  const [newRecords, setNewRecords] = useState([]);

  const debouncedSearch = useDebouncedValue(search, 300);

  const fetchQueue = async (signal) => {
    try {
      setLoading(true);
      const list = await getApplicationsForProcessing(signal);
      const mine = Array.isArray(list)
        ? list.filter((t) => String(t.assignee) === String(user.username))
        : [];

      // newest first
      mine.sort((a, b) => new Date(b.application?.createdOn || 0) - new Date(a.application?.createdOn || 0));

      setRows(mine);
      setError('');
      setPage(0);
    } catch (e) {
      console.error('[EacopApplicationsTable] load error', e);
      setError('Could not load your queue – please retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.username) {
      setLoading(false);
      return;
    }
    const ctrl = new AbortController();
    fetchQueue(ctrl.signal);
    return () => ctrl.abort();
  }, [user.username]);

  useEffect(() => {
    const prevIds = previousRowsRef.current.map((r) => r.id);
    const currIds = rows.map((r) => r.id);
    const added = currIds.filter((id) => !prevIds.includes(id));
    if (added.length) setNewRecords((prev) => [...prev, ...added]);
    previousRowsRef.current = rows;
  }, [rows]);

  const filteredRows = useMemo(() => {
    return rows.filter((t) => {
      const q = (debouncedSearch || '').trim().toLowerCase();
      if (q) {
        const hay = [
          t.id,
          t.application?.referenceNo,
          t.application?.applicationPurpose,
          t.application?.status,
          t.name,
          t.owner,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (dateFrom) {
        const created = new Date(t.application?.createdOn || 0);
        if (created < new Date(dateFrom)) return false;
      }
      if (dateTo) {
        const created = new Date(t.application?.createdOn || 0);
        if (created > new Date(dateTo)) return false;
      }
      return true;
    });
  }, [rows, debouncedSearch, dateFrom, dateTo]);

  const handleExportExcel = () => {
    if (!filteredRows.length) return;

    const data = filteredRows.map((t, i) => ({
      'Task ID': t.id || '',
      'Reference No': t.application?.referenceNo || '',
      Purpose: formatEnumLabel(t.application?.applicationPurpose || ''),
      Status: t.application?.status || 'Pending',
      Owner: t.owner || '',
      'Created On': t.application?.createdOn ? new Date(t.application.createdOn).toLocaleString() : '',
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Assignments');
    XLSX.writeFile(wb, 'eacop-assignments.xlsx');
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
        <Typography variant="caption">This may take a few seconds depending on network speed.</Typography>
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
      <Box textAlign="center" mt={6}>
        <Typography color="error">{error}</Typography>
        <Button startIcon={<RefreshIcon />} sx={{ mt: 2 }} onClick={() => fetchQueue()}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 1 }}>
      {/* Toolbar */}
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
        <TextField
          label="Search (task, ref, purpose, owner)…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={{ width: 320 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />

        <Typography variant="h6" fontWeight={800} color="primary">
          EACOP ASSIGNMENTS
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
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
              setSearch('');
              setDateFrom('');
              setDateTo('');
            }}
          >
            Clear
          </Button>
          <Tooltip title="Export to Excel">
            <IconButton color="success" onClick={handleExportExcel} sx={{ p: 0.5 }} disabled={!filteredRows.length}>
              <DescriptionIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Table */}
      <TableContainer
        component={Paper}
        sx={{
          borderRadius: 2,
          boxShadow: 2,
          overflow: 'hidden',
        }}
      >
        <Table stickyHeader size="small">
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
                },
              }}
            >
              {['Task ID', 'Reference', 'Purpose', 'Owner', 'Status', 'Action'].map((h) => (
                <TableCell key={h}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {!filteredRows.length && (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No pending tasks.
                </TableCell>
              </TableRow>
            )}

            {filteredRows
              .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
              .map((t, idx) => (
                <TableRow
                  key={t.id}
                  hover
                  sx={{
                    '&:nth-of-type(odd)': { bgcolor: (th) => th.palette.action.hover },
                    '&:hover': { bgcolor: (th) => th.palette.action.selected },
                  }}
                >
                  <TableCell sx={{ py: 1, fontWeight: 600 }}>
                    {t.id}
                    {newRecords.includes(t.id) && (
                      <Grow in timeout={500}>
                        <Chip label="NEW" size="small" color="info" sx={{ ml: 1 }} />
                      </Grow>
                    )}
                  </TableCell>
                  <TableCell sx={{ py: 1 }}>{t.application?.referenceNo}</TableCell>
                  <TableCell sx={{ py: 1, maxWidth: 360, whiteSpace: 'normal' }}>
                    {formatEnumLabel(t.application?.applicationPurpose)}
                  </TableCell>
                  <TableCell sx={{ py: 1 }}>{(t?.owner || '—').toUpperCase()}</TableCell>
                  <TableCell sx={{ py: 1 }}>
                    {t.application?.status === 'Verified' ? (
                      <Chip icon={<ApprovedIcon />} label="Verified" color="success" size="small" />
                    ) : t.application?.status === 'Rejected' ? (
                      <Chip icon={<PendingIcon />} label="Rejected" color="error" size="small" />
                    ) : (
                      <Chip icon={<PendingIcon />} label={t.application?.status ?? 'Pending'} color="warning" size="small" />
                    )}
                  </TableCell>
                  <TableCell sx={{ py: 0.75 }}>
                    <Button
                      size="small"
                      startIcon={<VisibilityIcon />}
                      onClick={() =>
                        navigate(`/verifications/tasks/${t.id}`, { state: t })
                      }
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={filteredRows.length}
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
    </Box>
  );
}
