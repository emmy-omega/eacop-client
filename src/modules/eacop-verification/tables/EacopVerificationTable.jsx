import React, { useEffect, useState, useMemo, useRef } from 'react';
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
  IconButton,
  TablePagination,
  LinearProgress,
  CircularProgress,
  Typography,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  Button,
  InputLabel,
  Tooltip,
  Divider,
  Stack,
  useTheme
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import {
  Visibility as VisibilityIcon,
  PendingActions as PendingIcon,
  CheckCircleOutline as ApprovedIcon
} from '@mui/icons-material';
import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';
import useAuth from 'hooks/useAuth';
import DescriptionIcon from '@mui/icons-material/Description';
import { getApplicationsForProcessing } from 'modules/level-1-verification/VerificationApis';


function formatEnumLabel(enumValue) {
  const s = String(enumValue ?? '');
  if (!s) return '—';
  return s
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

const normalizeStatus = (status) => {
  if (status == null) return '';
  if (typeof status === 'string') return status.trim().toUpperCase();
  if (typeof status === 'object') {
    const v = status.name ?? status.code ?? status.value ?? status.status ?? '';
    return String(v).trim().toUpperCase();
  }
  return String(status).trim().toUpperCase();
};

function useDebouncedValue(value, delay = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

function formatDateTimeNice(value, locale) {
  if (!value) return { primary: '—', secondary: '', title: '' };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    const s = String(value);
    return { primary: s || '—', secondary: '', title: s };
  }

  const primary = new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d);

  let secondary = '';
  try {
    const diffMs = Date.now() - d.getTime();
    const abs = Math.abs(diffMs);

    const MIN = 60 * 1000;
    const HOUR = 60 * MIN;
    const DAY = 24 * HOUR;
    const MONTH = 30 * DAY;
    const YEAR = 365 * DAY;

    let n, unit;
    if (abs >= YEAR)      { n = Math.round(diffMs / YEAR); unit = 'year'; }
    else if (abs >= MONTH){ n = Math.round(diffMs / MONTH); unit = 'month'; }
    else if (abs >= DAY)  { n = Math.round(diffMs / DAY); unit = 'day'; }
    else if (abs >= HOUR) { n = Math.round(diffMs / HOUR); unit = 'hour'; }
    else if (abs >= MIN)  { n = Math.round(diffMs / MIN); unit = 'minute'; }
    else                  { n = 0; unit = 'minute'; }

    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    secondary = rtf.format(-n, unit); // negative -> "ago"
  } catch {
    secondary = '';
  }

  return { primary, secondary, title: d.toLocaleString() };
}


const ROWS_PER_PAGE = 20;
const PURPOSE_OPTIONS = [
  'LOCAL_SUPPLY_PAYMENT_FIRST_TIME',
  'LOCAL_SUPPLY_PAYMENT_AMENDMENT',
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_FIRST_TIME',
  'TEMPORARY_IMPORTATION_OF_MOTOR_VEHICLE_RENEWAL',
  'IMPORTATION_OF_GOODS'
];


const EacopVerificationTable = ({ onCount }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [purposeFilter, setPurposeFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const previousRowsRef = useRef([]);

  const debouncedSearch = useDebouncedValue(search, 300);

 
  useEffect(() => {
    const ctrl = new AbortController();

    const fetchQueue = async (signal) => {
      if (!user?.username) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const list = await getApplicationsForProcessing(signal);
        const mine = Array.isArray(list)
          ? list.filter((t) => String(t.assignee) === String(user.username))
          : [];

       
        mine.sort((a, b) => {
          const A = new Date(a.application?.createdOn || 0).getTime();
          const B = new Date(b.application?.createdOn || 0).getTime();
          return B - A;
        });

        setRows(mine);
        setError('');
        setPage(0);
      } catch (e) {
        console.error('[EacopVerificationTable] load error', e);
        setError('Could not load your queue – please retry.');
      } finally {
        setLoading(false);
      }
    };

    if (user?.username) {
      fetchQueue(ctrl.signal);
    } else {
      setLoading(false);
    }
    return () => ctrl.abort();
  }, [user?.username]);

  useEffect(() => {
    previousRowsRef.current = rows;
  }, [rows]);

 
  const filteredRows = useMemo(() => {
    return rows.filter((t) => {
      const app = t.application || {};

      if (statusFilter && normalizeStatus(app.status) !== normalizeStatus(statusFilter)) {
        return false;
      }

      if (purposeFilter && app.applicationPurpose !== purposeFilter) {
        return false;
      }

      const created = new Date(app.createdOn || 0);

      if (dateFrom) {
        const from = new Date(dateFrom);
        if (created < from) return false;
      }

      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        if (created > to) return false;
      }

      const q = (debouncedSearch || '').trim().toLowerCase();
      if (q) {
        const text = [
          t.id,
          app.referenceNo,
          app.applicationPurpose,
          t.owner,
          app.supplierDetails?.legalName
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }

      return true;
    });
  }, [rows, debouncedSearch, statusFilter, purposeFilter, dateFrom, dateTo]);

  useEffect(() => {
    onCount?.(filteredRows.length);
  }, [filteredRows, onCount]);

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, statusFilter, purposeFilter, dateFrom, dateTo]);

  
  const handleExportExcel = () => {
    if (!filteredRows || filteredRows.length === 0) return;

    const safe = (fn, fallback = '') => { try { return fn() ?? fallback; } catch { return fallback; } };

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
        Status: normalizeStatus(safe(() => app.status) || 'PENDING'),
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
        'Contract Value': contract.value != null ? Number(contract.value).toLocaleString() : '',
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
        'Unit Price': item?.unitPrice != null ? Number(item.unitPrice).toLocaleString() : '',
        Quantity: item?.quantity != null ? Number(item.quantity).toLocaleString() : '',
        Amount: item?.amount != null ? Number(item.amount).toLocaleString() : ''
      }));
    });

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Applications');
    XLSX.writeFile(wb, 'eacop_verification_assignments.xlsx');
  };

  
  if (loading) {
    return (
      <Box
        sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'text.secondary' }}
        role="status"
        aria-label="Loading"
      >
        <CircularProgress size={48} thickness={4} sx={{ mb: 2, color: 'primary.main' }} />
        <Typography variant="subtitle1" fontWeight={500}>Fetching data… please hold on</Typography>
        <Typography variant="caption">This may take a few seconds depending on network speed.</Typography>
        <LinearProgress
          sx={{
            mt: 3, width: '60%', maxWidth: 280, height: 4, borderRadius: 2, backgroundColor: 'grey.200',
            '& .MuiLinearProgress-bar': { backgroundColor: 'primary.light' },
          }}
        />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ textAlign: 'center', mt: 6 }}>
        <Typography color="error">{error}</Typography>
        <Button startIcon={<RefreshIcon />} sx={{ mt: 2 }} onClick={() => window.location.reload()}>
          Retry
        </Button>
      </Box>
    );
  }

  
  return (
    <Paper elevation={1} sx={{ p: 2, borderRadius: 2 }}>
    
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: 2,
          alignItems: 'center',
          mb: 2
        }}
      >
        <TextField
          label="Search (Ref, supplier, owner)…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={{ width: 260 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            )
          }}
        />

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="status-filter-label">Filter by Status</InputLabel>
          <Select
            labelId="status-filter-label"
            value={statusFilter}
            label="Filter by Status"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="">All Statuses</MenuItem>
            <MenuItem value="SUBMITTED">Submitted</MenuItem>
            <MenuItem value="CONTRACTOR_VERIFIED">Contractor Verified</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 240 }}>
          <InputLabel id="purpose-filter-label">Filter by Purpose</InputLabel>
          <Select
            labelId="purpose-filter-label"
            value={purposeFilter}
            label="Filter by Purpose"
            onChange={(e) => setPurposeFilter(e.target.value)}
          >
            <MenuItem value="">All Purposes</MenuItem>
            {PURPOSE_OPTIONS.map((p) => (
              <MenuItem key={p} value={p}>
                {formatEnumLabel(p)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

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
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="contained"
            onClick={() => {
              setSearch('');
              setStatusFilter('');
              setPurposeFilter('');
              setDateFrom('');
              setDateTo('');
            }}
          >
            Clear Filters
          </Button>

          <Tooltip title="Export to Excel">
            <IconButton
              color="success"
              onClick={handleExportExcel}
              sx={{ p: 0.5 }}
              disabled={!filteredRows.length}
            >
              <DescriptionIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

     
      <TableContainer
        component={Paper}
        sx={{ borderRadius: 1, boxShadow: 2, overflow: 'hidden' }}
      >
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow
              sx={{
                '& th': {
                  background: '#e3f2fd',
                  fontWeight: 700,
                  letterSpacing: 0.3,
                  borderBottom: '2px solid #90caf9',
                  color: '#184488',
                  py: 1.25
                }
              }}
            >
              {['Reference No', 'Application Purpose', 'Owner', 'Created On', 'Status', 'Action'].map((header, idx) => (
                <TableCell
                  key={header}
                  sx={{
                    textTransform: 'uppercase',
                    letterSpacing: 0.4,
                    borderRight: idx < 5 ? '1px solid rgba(0,0,0,0.06)' : 'none'
                  }}
                >
                  {header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {!filteredRows.length && (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 2 }}>
                  No applications found.
                </TableCell>
              </TableRow>
            )}

            {filteredRows
              .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
              .map((t, idx) => {
                const app = t.application ?? {};
                const purpose = (formatEnumLabel(app.applicationPurpose) || '—').toUpperCase();
                const createdFmt = formatDateTimeNice(app.createdOn);
                const status = normalizeStatus(app.status);

                return (
                  <TableRow
                    key={t.id}
                    hover
                    sx={{
                      backgroundColor:
                        idx % 2 === 0 ? theme.palette.background.default : theme.palette.action.hover,
                      '&:hover': { backgroundColor: theme.palette.action.selected }
                    }}
                  >
                  
                    <TableCell
                      sx={{
                        py: 0.75,
                        cursor: 'pointer',
                        color: 'primary.main',
                        textDecoration: 'underline'
                      }}
                      onClick={() => navigate(`/verifications/tasks/${t.id}`, { state: t })}
                    >
                      {app.referenceNo ?? '—'}
                    </TableCell>

                   
                    <TableCell sx={{ py: 0.75, maxWidth: 360, whiteSpace: 'normal' }}>
                      {purpose}
                    </TableCell>

                   
                    <TableCell sx={{ py: 0.75, wordBreak: 'break-word' }}>
                    {(t?.owner || '—').toUpperCase()}
                    </TableCell>

                   
                    <TableCell sx={{ py: 0.75 }}>
                      <Tooltip title={createdFmt.title || ''} arrow>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="body2" fontWeight={600}>{createdFmt.primary}</Typography>
                          {createdFmt.secondary ? (
                            <Typography variant="caption" color="text.secondary">
                              {createdFmt.secondary}
                            </Typography>
                          ) : null}
                        </Box>
                      </Tooltip>
                    </TableCell>

                   
                    <TableCell sx={{ py: 0.75 }}>
                      {status === 'CONTRACTOR_VERIFIED' ? (
                        <Chip
                          icon={<ApprovedIcon fontSize="small" />}
                          label="CONTRACTOR VERIFIED"
                          color="success"
                          size="small"
                          sx={{ borderRadius: '16px' }}
                        />
                      ) : status === 'SUBMITTED' ? (
                        <Chip
                        icon={<ApprovedIcon fontSize="small" />}
                          label="SUBMITTED"
                          color="info"
                          size="small"
                          sx={{ borderRadius: '16px' }}
                        />
                      ) : (
                        <Chip
                          icon={<PendingIcon fontSize="small" />}
                          label={status || 'PENDING'}
                          color="warning"
                          size="small"
                          sx={{ borderRadius: '16px' }}
                        />
                      )}
                    </TableCell>

                    <TableCell sx={{ py: 0.75, whiteSpace: 'nowrap' }}>
  <Tooltip title="Click to view details" arrow>
    <Button
      size="small"
      onClick={() => navigate(`/verifications/tasks/${t.id}`, { state: t })}
      startIcon={<VisibilityIcon />}
      sx={{
        minWidth: { xs: 36, sm: 64 },
        px: { xs: 0.5, sm: 1.25 },
        borderRadius: 1.5,
        // tighter startIcon spacing on mobile
        '& .MuiButton-startIcon': { ml: 0, mr: { xs: 0, sm: 0.5 } },
        // bigger, responsive icon size
        '& .MuiSvgIcon-root': { fontSize: { xs: 22, sm: 24 } }
      }}
    >
      {/* hide text on xs for a cleaner, compact look */}
      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
        View
      </Box>
    </Button>
  </Tooltip>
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
          borderRadius: 2
        }}
      />
    </Paper>
  );
};

export default EacopVerificationTable;
