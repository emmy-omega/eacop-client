// AssignedApplicationsTable.jsx
import React, { useEffect, useRef, useState, useMemo } from 'react';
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
} from '@mui/icons-material';
import * as XLSX from 'xlsx';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import useAuth from 'hooks/useAuth';
import { getApplicationsForProcessing } from '../VerificationApis';

const ROWS_PER_PAGE = 20;

function formatEnumLabel(enumValue) {
  if (!enumValue) return '—';
  return enumValue
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function useDebouncedValue(value, delay = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export default function AssignedApplicationsTable({ onCount }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [newRecords, setNewRecords] = useState([]);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const previousRowsRef = useRef([]);

  const debouncedSearch = useDebouncedValue(search, 300);

 // ---- replace your first useEffect with this one ----
 useEffect(() => {
  const ctrl = new AbortController();

  const fetchQueue = async () => {
    try {
      setLoading(true);

      const list = await getApplicationsForProcessing(ctrl.signal); // raw AbortSignal

      // normalize assignee values (could be string or object)
      const norm = (v) => {
        if (!v) return '';
        if (typeof v === 'string') return v.trim().toLowerCase();
        if (typeof v === 'object') {
          return String(v.username || v.name || v.id || '').trim().toLowerCase();
        }
        return String(v).trim().toLowerCase();
      };

      const mine = list.filter((t) => norm(t.assignee) === norm(user?.username));

      // newest first (fall back if createdOn is at different nesting)
      mine.sort((a, b) => {
        const A = new Date(a.application?.createdOn || a.createdOn || 0).getTime();
        const B = new Date(b.application?.createdOn || b.createdOn || 0).getTime();
        return B - A;
      });

      setRows(mine);            // <= the missing line
      setError('');
      setPage(0);
    } catch (e) {
      console.error('[ProcessingQueue] load error', e);
      setError('Could not load processing queue – please retry.');
    } finally {
      setLoading(false);
    }
  };

  if (user?.username) fetchQueue();
  return () => ctrl.abort();
}, [user?.username]);


// ---- keep your "new records" effect, but it's fine as-is ----


  useEffect(() => {
    const prevIds = previousRowsRef.current.map((r) => r.id);
    const currIds = rows.map((r) => r.id);
    const added = currIds.filter((id) => !prevIds.includes(id));
    if (added.length) setNewRecords((prev) => [...prev, ...added]);
    previousRowsRef.current = rows;
  }, [rows]);

  const filteredRows = useMemo(() => {
    return rows.filter((app) => {
      const query = (debouncedSearch || '').trim().toLowerCase();
      if (query) {
        const text = [
          app.application?.referenceNo,
          app.name,
          app.application?.applicationPurpose,
          app.supplierDetails?.legalName,
          app.owner,
        ]
          .join(' ')
          .toLowerCase();
        if (!text.includes(query)) return false;
      }

      if (dateFrom) {
        const from = new Date(dateFrom);
        const created = new Date(app.application?.createdOn);
        if (created < from) return false;
      }

      if (dateTo) {
        const to = new Date(dateTo);
        const created = new Date(app.application?.createdOn);
        if (created > to) return false;
      }

      return true;
    });
  }, [rows, debouncedSearch, dateFrom, dateTo]);

  useEffect(() => {
    onCount?.(filteredRows.length);
  }, [filteredRows, onCount]);

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, dateFrom, dateTo]);

  const handleExportExcel = () => {
    if (!filteredRows || filteredRows.length === 0) return;

    const safe = (fn, fallback = '') => {
      try {
        return fn() ?? fallback;
      } catch {
        return fallback;
      }
    };

    const data = filteredRows.flatMap((a) => {
      const app = a.application ?? {};
      const supplier = app.supplierDetails ?? {};
      const client = app.clientDetails ?? {};
      const contract = app.contractDetails ?? {};
      const transaction = app.transactionDetails ?? {};
      const items = transaction.transactionItems ?? [null];

      return (items.length ? items : [null]).map((item, idx) => ({
        'Reference No': safe(() => app.referenceNo),
        'Created On': safe(() => app.createdOn),
        Status: safe(() => app.status, 'Pending'),
        Purpose: formatEnumLabel(safe(() => app.applicationPurpose)),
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
        'Contract Value':
          contract.value != null ? Number(contract.value).toLocaleString() : '',
        'Contract Start': safe(() => contract.startDate),
        'Contract End': safe(() => contract.endDate),
        'Transaction Description': safe(() => transaction.description),
        'Transaction Start': safe(() => transaction.transactionStartDate),
        'Transaction End': safe(() => transaction.transactionEndDate),
        'Country of Usage': safe(() => transaction.countryOfUsage),
        'Country of Performance': safe(() => transaction.countryOfPerformance),
        'Item No': item ? idx + 1 : '',
        'Item Type': item?.itemType ?? '',
        'Product Type': item?.productType ?? '',
        'Item Description': item?.description ?? '',
        'HS Code': item?.hsCode ?? '',
        'EFRIS Code': item?.efrisCode ?? '',
        'Unit of Measure': item?.measureUnit ?? '',
        Currency: item?.currency ?? '',
        'Unit Price':
          item?.unitPrice != null ? Number(item.unitPrice).toLocaleString() : '',
        Quantity:
        item?.quantity != null ? Number(item.quantity).toLocaleString() : '',
        Amount: item?.amount != null ? Number(item.amount).toLocaleString() : '',
      }));
    });

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Applications');
    XLSX.writeFile(wb, 'assigned-eacop-applications.xlsx');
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

  if (error)
    return (
      <Box sx={{ textAlign: 'center', mt: 5 }}>
        <Typography color="error">{error}</Typography>
        <Button sx={{ mt: 2 }} onClick={() => window.location.reload()}>
          Retry
        </Button>
      </Box>
    );

  return (
    <Box sx={{ p: 1 }}>
      {/* Toolbar */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: 2,
          alignItems: 'center',
          mb: 2,
        }}
      >
        <TextField
          label="Search (Ref, task, supplier, owner)…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={{ width: 320 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />

        <Typography variant="h6" fontWeight={800} color="primary">
          VERIFICATION ASSIGNMENTS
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
              {['Reference No', 'Task', 'Purpose', 'Owner', 'Status', 'Action'].map((h) => (
                <TableCell key={h}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {!filteredRows.length && (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No applications found.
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
                    {t.application?.referenceNo}
                    {newRecords.includes(t.id) && (
                      <Grow in timeout={500}>
                        <Chip label="NEW" size="small" color="info" sx={{ ml: 1 }} />
                      </Grow>
                    )}
                  </TableCell>

                  <TableCell sx={{ py: 1 }}>{t.name?.toUpperCase()}</TableCell>

                  <TableCell sx={{ py: 1, maxWidth: 360, whiteSpace: 'normal' }}>
                    {formatEnumLabel(t.application?.applicationPurpose).toUpperCase()}
                  </TableCell>

                  <TableCell sx={{ py: 1, wordBreak: 'break-word' }}>{t.owner ?? '—'}</TableCell>

                  <TableCell sx={{ py: 1 }}>
                    {t.application?.status === 'SUBMITTED' ? (
                      <Chip variant="outlined" label="SUBMITTED" sx={{ borderRadius: '16px' }} color="info" size="small" />
                    ) : t.application?.status === 'CONTRACTOR_VERIFIED' ? (
                      <Chip
                        icon={<PendingIcon fontSize="small" />}
                        label="CONTRACTOR_VERIFIED"
                        variant="outlined"
                        color="warning"
                        sx={{ borderRadius: '16px' }}
                        size="small"
                      />
                    ) : (
                      <Chip
                        icon={<PendingIcon fontSize="small" />}
                        label="PENDING"
                        color="warning"
                        size="small"
                      />
                    )}
                  </TableCell>

                  <TableCell sx={{ py: 0.5 }}>
                    <Button
                      size="small"
                      component={RouterLink}
                      to={`/verifications/application/${t.application?.referenceNo ?? ''}`}

                      state={t}
                      startIcon={<VisibilityIcon />}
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
