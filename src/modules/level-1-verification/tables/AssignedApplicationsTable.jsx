
import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Chip, Button, TablePagination, InputAdornment, IconButton,
  CircularProgress, LinearProgress, Typography, TextField, Divider, Grow,
  Tooltip, useTheme,
} from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import SearchIcon from '@mui/icons-material/Search';
import { Visibility as VisibilityIcon, PendingActions as PendingIcon } from '@mui/icons-material';
import * as XLSX from 'xlsx';
import { Link as RouterLink } from 'react-router-dom';
import useAuth from 'hooks/useAuth';
import { getTasksByAssignee, getApplicationByTask } from '../VerificationApis';

const ROWS_PER_PAGE = 20;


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
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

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

    secondary = rtf.format(-n, unit); 
  } catch {
    secondary = '';
  }

  return { primary, secondary, title: d.toLocaleString() };
}


export default function AssignedApplicationsTable({ onCount }) {
  const { user } = useAuth();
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

  
  useEffect(() => {
    const ctrl = new AbortController();

    const fetchAll = async () => {
      if (!user?.username) { setLoading(false); return; }
      try {
        setLoading(true);

        const tasks = await getTasksByAssignee(user.username, ctrl.signal);
        const results = await Promise.allSettled(
          tasks.map((t) => getApplicationByTask(t.id, ctrl.signal))
        );

        const merged = tasks.map((t, i) => {
          const r = results[i];
          const rawApp = r?.status === 'fulfilled' ? r.value : null;
          const app = rawApp?.data?.data ?? rawApp?.data ?? rawApp ?? null;
          return {
            id: t.id,
            name: t.name,
            description: t.description,
            owner: t.owner,
            assignee: t.assignee,
            application: app, 
          };
        });

        
        const submittedOnly = merged.filter(
          (m) => normalizeStatus(m.application?.status) === 'SUBMITTED'
        );

        
        submittedOnly.sort((a, b) => {
          const A = new Date(a.application?.createdOn || 0).getTime();
          const B = new Date(b.application?.createdOn || 0).getTime();
          return B - A;
        });

        setRows(submittedOnly);
        setError('');
        setPage(0);
      } catch (e) {
        console.error('[AssignedApplicationsTable] load error', e);
        setError('Could not load your assignments – please retry.');
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
    return () => ctrl.abort();
  }, [user?.username]);

  
  useEffect(() => {
    const prevIds = previousRowsRef.current.map((r) => r.id);
    const currIds = rows.map((r) => r.id);
    const added = currIds.filter((id) => !prevIds.includes(id));
    if (added.length) setNewRecords((prev) => [...prev, ...added]);
    previousRowsRef.current = rows;
  }, [rows]);

 
  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const app = row.application || {};
      const q = (debouncedSearch || '').trim().toLowerCase();

      if (q) {
        const text = [
          row.id,
          row.name,
          row.description,
          row.owner,
          row.assignee,
          app.referenceNo,
          app.applicationPurpose,
          app.supplierDetails?.legalName,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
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

      return true;
    });
  }, [rows, debouncedSearch, dateFrom, dateTo]);

  useEffect(() => { onCount?.(filteredRows.length); }, [filteredRows, onCount]);
  useEffect(() => { setPage(0); }, [debouncedSearch, dateFrom, dateTo]);

  
  const handleExportExcel = () => {
    if (!filteredRows || filteredRows.length === 0) return;

    const safe = (fn, fallback = '') => { try { return fn() ?? fallback; } catch { return fallback; } };

    const data = filteredRows.flatMap((r) => {
      const app = r.application ?? {};
      const supplier = app.supplierDetails ?? {};
      const client = app.clientDetails ?? {};
      const contract = app.contractDetails ?? {};
      const transaction = app.transactionDetails ?? {};
      const items = transaction.transactionItems ?? [null];

      return (items.length ? items : [null]).map((item, idx) => ({
        'Task Id': r.id,
        'Task Name': r.name,
        'Task Owner': r.owner,
        'Task Assignee': r.assignee,
        'Reference No': safe(() => app.referenceNo),
        'Created On': safe(() => app.createdOn), // already exported
        Status: safe(() => normalizeStatus(app.status)),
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
      <Box sx={{ textAlign: 'center', mt: 5 }}>
        <Typography color="error">{error}</Typography>
        <Button sx={{ mt: 2 }} onClick={() => window.location.reload()}>Retry</Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 1 }}>
     
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 2, alignItems: 'center', mb: 2 }}>
        <TextField
          label="Search (Ref, task, supplier, owner)…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={{ width: 320 }}
          InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon /></InputAdornment>) }}
        />

        <Typography variant="h6" fontWeight={800} color="primary">VERIFICATION ASSIGNMENTS</Typography>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <TextField label="From Date" type="date" size="small" InputLabelProps={{ shrink: true }} value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          <TextField label="To Date" type="date" size="small" InputLabelProps={{ shrink: true }} value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          <Button variant="outlined" onClick={() => { setDateFrom(''); setDateTo(''); setSearch(''); }}>Clear</Button>

          <Tooltip title="Export to Excel">
            <IconButton color="success" onClick={handleExportExcel} sx={{ p: 0.5 }} disabled={!filteredRows.length}>
              <DescriptionIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

     
      <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 2, overflow: 'hidden' }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow sx={{ '& th': { background: '#e3f2fd', fontWeight: 700, letterSpacing: 0.3, borderBottom: '2px solid #90caf9', color: '#184488', py: 1.25 } }}>
              {['Reference No', 'Task', 'Purpose', 'Created On', 'Owner', 'Status', 'Action'].map((h) => (
                <TableCell key={h}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {!filteredRows.length && (
              <TableRow>
                <TableCell colSpan={7} align="center">No applications found.</TableCell>
              </TableRow>
            )}

            {filteredRows
              .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
              .map((t) => {
                const app = t.application ?? {};
                const refNo = app.referenceNo ?? '';
                const purpose = (formatEnumLabel(app.applicationPurpose) || '—').toUpperCase();
                const createdFmt = formatDateTimeNice(app.createdOn);

                return (
                  <TableRow
                    key={t.id}
                    hover
                    sx={{
                      '&:nth-of-type(odd)': { bgcolor: (th) => th.palette.action.hover },
                      '&:hover': { bgcolor: (th) => th.palette.action.selected },
                    }}
                  >
                    <TableCell sx={{ py: 1, fontWeight: 600 }}>
                      {refNo || '—'}
                      {newRecords.includes(t.id) && (
                        <Grow in timeout={500}>
                          <Chip label="NEW" size="small" color="info" sx={{ ml: 1 }} />
                        </Grow>
                      )}
                    </TableCell>

                    <TableCell sx={{ py: 1 }}>{t.name?.toUpperCase() || '—'}</TableCell>

                    <TableCell sx={{ py: 1, maxWidth: 360, whiteSpace: 'normal' }}>{purpose}</TableCell>

                   
                    <TableCell sx={{ py: 1 }}>
                      <Tooltip title={createdFmt.title || ''} arrow>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="body2" fontWeight={600}>{createdFmt.primary}</Typography>
                          {createdFmt.secondary ? (
                            <Typography variant="caption" color="text.secondary">{createdFmt.secondary}</Typography>
                          ) : null}
                        </Box>
                      </Tooltip>
                    </TableCell>

                    <TableCell sx={{ py: 1, wordBreak: 'break-word' }}>{t.owner ?? '—'}</TableCell>

                    <TableCell sx={{ py: 1 }}>
                      <Chip variant="outlined" label="SUBMITTED" sx={{ borderRadius: '16px' }} color="info" size="small" />
                    </TableCell>

                    <TableCell sx={{ py: 0.5 }}>
                      <Button
                        size="small"
                        component={RouterLink}
                        to={`/verifications/application/${refNo}`}
                        state={t}
                        startIcon={<VisibilityIcon />}
                        disabled={!refNo}
                      >
                        View
                      </Button>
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
          borderRadius: 2,
        }}
      />
    </Box>
  );
}
