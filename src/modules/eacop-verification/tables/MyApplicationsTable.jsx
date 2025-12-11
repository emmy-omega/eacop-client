// MyApplicationsTable.jsx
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
  Tooltip,
  Divider,
  Button,
  IconButton,
  LinearProgress,
  TablePagination,
  InputAdornment,
  CircularProgress,
  Typography,
  TextField,
  useTheme,
  Grow,
} from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import * as XLSX from 'xlsx';
import SearchIcon from '@mui/icons-material/Search';
import {
  Visibility as VisibilityIcon,
  PendingActions as PendingIcon,
  CheckCircleOutline as ApprovedIcon,
} from '@mui/icons-material';
import useAuth from 'hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { getAllApplications } from '../../../modules/level-1-verification/VerificationApis';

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

export default function MyApplicationsTable({ onView, onCount }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const debouncedSearch = useDebouncedValue(search, 300);

  const previousRowsRef = useRef([]);
  const [newRecords, setNewRecords] = useState([]);

  useEffect(() => {
    const prevIds = previousRowsRef.current.map((r) => r.instanceId);
    const currIds = rows.map((r) => r.instanceId);
    const added = currIds.filter((id) => !prevIds.includes(id));
    if (added.length) setNewRecords((prev) => [...prev, ...added]);
    previousRowsRef.current = rows;
  }, [rows]);

  useEffect(() => {
    if (!user?.username) {
      setLoading(false);
      return;
    }
    const ctrl = new AbortController();
    (async () => {
      try {
        setLoading(true);
        const list = await getAllApplications({}, ctrl.signal);
        const mine = (list || []).filter(
          (app) => app.supplierDetails?.tin?.toString() === user.username.toString()
        );
        // newest first
        mine.sort((a, b) => new Date(b.createdOn || 0) - new Date(a.createdOn || 0));
        setRows(mine);
        setError('');
      } catch (e) {
        console.error(e);
        setError('Could not load applications – please retry.');
      } finally {
        setLoading(false);
      }
    })();
    return () => ctrl.abort();
  }, [user.username]);

  const filteredRows = useMemo(() => {
    const q = (debouncedSearch || '').trim().toLowerCase();
    return rows.filter((app) => {
      if (!q) return true;
      const hay = [
        app.referenceNo,
        app.applicationPurpose,
        app.applicationStatus,
        app.supplierDetails?.legalName,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [rows, debouncedSearch]);

  useEffect(() => {
    onCount?.(filteredRows.length);
  }, [filteredRows, onCount]);

  useEffect(() => setPage(0), [debouncedSearch]);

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

  if (error)
    return (
      <Box sx={{ textAlign: 'center', mt: 5 }}>
        <Typography color="error">{error}</Typography>
        <Button sx={{ mt: 2 }} onClick={() => window.location.reload()}>
          Retry
        </Button>
      </Box>
    );

  const handleExportExcel = () => {
    if (!filteredRows.length) return;
    const data = filteredRows.map((a) => ({
      'ID No': a.referenceNo,
      Purpose: formatEnumLabel(a.applicationPurpose),
      Status: a.applicationStatus || 'Pending',
      Supplier: a.supplierDetails?.legalName ?? '',
    }));
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Applications');
    XLSX.writeFile(wb, 'my-eacop-applications.xlsx');
  };


const handleView = (app) => {
  // mark as read
  setNewRecords((prev) => prev.filter((id) => id !== app.instanceId));

  const encodedRef = encodeURIComponent(app.referenceNo); // 👈 encode reference

  if (onView) {
    onView(app);
  } else {
    navigate(`/verifications/verification/${encodedRef}`, { state: app });
  }
};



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
          label="Search (ID, purpose, status, supplier)…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="EACOP ID Number or Status…"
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
          EACOP SELF APPLICATIONS
        </Typography>

        <Tooltip title="Export to Excel">
          <IconButton color="success" onClick={handleExportExcel} sx={{ p: 0.5 }} disabled={!filteredRows.length}>
            <DescriptionIcon />
          </IconButton>
        </Tooltip>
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
        <Table stickyHeader>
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
              {['ID No', 'Purpose', 'Status', 'Supplier', 'Action'].map((h, idx) => (
                <TableCell
                  key={h}
                  sx={{
                    borderRight: idx < 4 ? '1px solid rgba(0,0,0,0.05)' : 'none',
                  }}
                >
                  {h}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {!filteredRows.length && (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No applications found.
                </TableCell>
              </TableRow>
            )}

            {filteredRows
              .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
              .map((app, idx) => (
                <TableRow
                  key={app.instanceId}
                  hover
                  sx={{
                    '&:nth-of-type(odd)': { bgcolor: (th) => th.palette.action.hover },
                    '&:hover': { bgcolor: (th) => th.palette.action.selected },
                  }}
                >
                  <TableCell sx={{ py: 1.25, fontWeight: 600 }}>
                    {app.referenceNo}
                    {newRecords.includes(app.instanceId) && (
                      <Grow in timeout={500}>
                        <Chip label="NEW" size="small" color="info" sx={{ ml: 1, height: 22 }} />
                      </Grow>
                    )}
                  </TableCell>

                  <TableCell sx={{ py: 1.25 }}>
                    {formatEnumLabel(app.applicationPurpose)}
                  </TableCell>

                  <TableCell sx={{ py: 1.25 }}>
                    <Chip
                      label={(app.applicationStatus || 'Pending').toUpperCase()}
                      size="small"
                      icon={
                        app.applicationStatus === 'Verified' ? (
                          <ApprovedIcon fontSize="small" />
                        ) : (
                          <PendingIcon fontSize="small" />
                        )
                      }
                      color={
                        app.applicationStatus === 'Verified'
                          ? 'success'
                          : app.applicationStatus === 'Rejected'
                          ? 'error'
                          : 'warning'
                      }
                      variant="outlined"
                      sx={{ borderRadius: '16px' }}
                    />
                  </TableCell>

                  <TableCell sx={{ py: 1.25 }}>{app.supplierDetails?.legalName ?? '—'}</TableCell>

                  <TableCell sx={{ py: 1.25 }}>
                    <Button size="small" startIcon={<VisibilityIcon />} onClick={() => handleView(app)}>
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
