// src/modules/DtProcessingMngmnt/Pages/AssignedTasksTable.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, Button, TablePagination, InputAdornment, IconButton, Stack,
  CircularProgress, LinearProgress, Typography, TextField, Divider, Grow, Tooltip,
  Menu, MenuItem, Drawer, Alert, Grid, Card, CardContent, useTheme
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import DescriptionIcon from '@mui/icons-material/Description';
import VisibilityIcon from '@mui/icons-material/Visibility';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import BusinessIcon from '@mui/icons-material/Business';
import PersonIcon from '@mui/icons-material/Person';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';

import useAuth from 'hooks/useAuth';
import { getApplicationTasks2, getApplicationByTask } from '../VerificationApis';

const ROWS_PER_PAGE = 20;

/* -------------------------- display utilities -------------------------- */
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
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  }).format(d);
  let secondary = '';
  try {
    const diffMs = Date.now() - d.getTime();
    const abs = Math.abs(diffMs);
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    const MIN = 60 * 1000, HOUR = 60 * MIN, DAY = 24 * HOUR, MONTH = 30 * DAY, YEAR = 365 * DAY;
    let n, unit;
    if (abs >= YEAR)       { n = Math.round(diffMs / YEAR); unit = 'year'; }
    else if (abs >= MONTH) { n = Math.round(diffMs / MONTH); unit = 'month'; }
    else if (abs >= DAY)   { n = Math.round(diffMs / DAY); unit = 'day'; }
    else if (abs >= HOUR)  { n = Math.round(diffMs / HOUR); unit = 'hour'; }
    else if (abs >= MIN)   { n = Math.round(diffMs / MIN); unit = 'minute'; }
    else                   { n = 0; unit = 'minute'; }
    secondary = rtf.format(-n, unit);
  } catch { secondary = ''; }
  return { primary, secondary, title: d.toLocaleString() };
}
const mimeFromExt = (ext) => {
  const e = String(ext || '').toLowerCase();
  if (e === 'pdf') return 'application/pdf';
  if (['png','jpg','jpeg'].includes(e)) return `image/${e === 'jpg' ? 'jpeg' : e}`;
  if (e === 'csv') return 'text/csv';
  if (['xls','xlsx'].includes(e)) return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  return 'application/octet-stream';
};
const downloadBase64 = (b64, fileName, ext) => {
  try {
    const url = `data:${mimeFromExt(ext)};base64,${b64}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName || `attachment.${ext || 'bin'}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch {
    // noop
  }
};
// ✅ Add this helper near the top (below other helpers)
const extractApplication = (resOrObj) => {
  // Normalize a variety of server shapes into a plain `application` object
  const p = resOrObj?.data ?? resOrObj;
  if (!p) return null;

  // If the whole payload already looks like an application (has referenceNo/createdOn), return as-is
  if (p.referenceNo || p.createdOn || p.applicationPurpose || p.supplierDetails || p.clientDetails) {
    return p;
  }

  // Common wrappers: { application: {...} } OR { data: { application: {...} } }
  if (p.application) return p.application;
  if (p.data?.application) return p.data.application;

  // Sometimes the API returns { status, message, data: {...app...} }
  if (p.data && (p.data.referenceNo || p.data.createdOn)) return p.data;

  return null;
};

/* --------------------------------- Component -------------------------------- */
export default function AssignedTasksTable({ onlyMine = true, onCount }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [newRecords, setNewRecords] = useState([]);
  const previousRowsRef = useRef([]);

  // Actions menu
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [menuRow, setMenuRow] = useState(null);

  // Details drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [drawerError, setDrawerError] = useState('');
  const [drawerData, setDrawerData] = useState(null);
  const [showJson, setShowJson] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 300);

  /* ------------------------------- fetch & shape ------------------------------ */
  useEffect(() => {
    const ctrl = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError('');

        const list = await getApplicationTasks2({}, ctrl.signal);

        const shaped = (Array.isArray(list) ? list : []).map((t) => {
          const app = t.application ?? {};
          return {
            id: t.id,
            name: (t.name || t.taskName || '').trim(),
            owner: t.owner || '',
            applicationPurpose: app.applicationPurpose || '',
            status: normalizeStatus(app.status || 'SUBMITTED'),
            timestamp: app.createdOn || null,
            assignee: t.assignee || '',
            application: app
          };
        });

        const mine = onlyMine && user?.username
          ? shaped.filter((r) => String(r.assignee) === String(user.username))
          : shaped;

        mine.sort((a, b) => {
          const A = new Date(a.timestamp || 0).getTime();
          const B = new Date(b.timestamp || 0).getTime();
          return B - A;
        });

        setRows(mine);
        setPage(0);
      } catch (e) {
        console.error('[AssignedTasksTable] load error', e);
        const status = e?.response?.status;
        setError(
          status === 403
            ? 'Not authorized to view tasks. Please contact IT to grant the required role/scope.'
            : 'Could not load tasks – please retry.'
        );
      } finally {
        setLoading(false);
      }
    };

    load();
    return () => ctrl.abort();
  }, [onlyMine, user?.username]);

  // Track new rows (for "NEW" chip)
  useEffect(() => {
    const prevIds = previousRowsRef.current.map((r) => r.id);
    const currIds = rows.map((r) => r.id);
    const added = currIds.filter((id) => !prevIds.includes(id));
    if (added.length) setNewRecords((prev) => [...prev, ...added]);
    previousRowsRef.current = rows;
  }, [rows]);

  /* --------------------------------- filters --------------------------------- */
  const filteredRows = useMemo(() => {
    const q = (debouncedSearch || '').trim().toLowerCase();
    return rows.filter((r) => {
      if (q) {
        const text = [
          r.id, r.name, r.owner, r.applicationPurpose, r.status, r.application?.referenceNo
        ].filter(Boolean).join(' ').toLowerCase();
        if (!text.includes(q)) return false;
      }
      if (dateFrom || dateTo) {
        const created = new Date(r.timestamp || 0);
        if (dateFrom) {
          const from = new Date(dateFrom);
          if (created < from) return false;
        }
        if (dateTo) {
          const to = new Date(dateTo);
          to.setHours(23, 59, 59, 999);
          if (created > to) return false;
        }
      }
      return true;
    });
  }, [rows, debouncedSearch, dateFrom, dateTo]);

  useEffect(() => { onCount?.(filteredRows.length); }, [filteredRows, onCount]);
  useEffect(() => { setPage(0); }, [debouncedSearch, dateFrom, dateTo]);

  /* --------------------------------- export ---------------------------------- */
  const handleExportExcel = () => {
    if (!filteredRows || filteredRows.length === 0) return;
    const data = filteredRows.map((r) => ({
      'Task Id': r.id,
      'Name': r.name,
      'Owner': r.owner,
      'Application Purpose': formatEnumLabel(r.applicationPurpose),
      'Status': r.status,
      'Timestamp (Created On)': r.timestamp,
      'Reference No': r.application?.referenceNo || ''
    }));
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'Tasks');
    XLSX.writeFile(wb, 'assigned-tasks.xlsx');
  };

  /* --------------------------------- actions --------------------------------- */
  const openMenu = (event, row) => { setMenuAnchor(event.currentTarget); setMenuRow(row); };
  const closeMenu = () => { setMenuAnchor(null); setMenuRow(null); };

 // 🔁 Replace your existing handleViewDetails with this version
const handleViewDetails = async (row) => {
  setDrawerOpen(true);
  setDrawerLoading(true);
  setDrawerError('');

  // ✅ Optimistically show details from the row immediately (no flicker)
  const optimisticApp = row?.application ? { application: row.application } : null;
  if (optimisticApp) setDrawerData(optimisticApp);

  try {
    const res = await getApplicationByTask(row.id);
    const app = extractApplication(res);
    if (app) {
      setDrawerData({ application: app });
    } else if (!optimisticApp) {
      // If we didn't have anything to show and still couldn't parse
      setDrawerError('No details available for this task.');
    }
  } catch (e) {
    console.error('[AssignedTasksTable] details error', e);
    if (!optimisticApp) setDrawerError('Failed to load application details.');
  } finally {
    setDrawerLoading(false);
  }
};

  const handleOpenApplication = (row) => {
    const ref = row?.application?.referenceNo;
    if (ref) navigate(`/verifications/application/${ref}`, { state: row });
  };
  const handleCopyRef = async (row) => {
    const ref = row?.application?.referenceNo;
    if (!ref) return;
    try { await navigator.clipboard.writeText(ref); } catch {}
  };

  /* ------------------------------ load/error UI ------------------------------ */
  if (loading) {
    return (
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'text.secondary' }} role="status" aria-label="Loading">
        <CircularProgress size={48} thickness={4} sx={{ mb: 2, color: 'primary.main' }} />
        <Typography variant="subtitle1" fontWeight={600}>Fetching tasks…</Typography>
        <Typography variant="caption">This may take a few seconds depending on network speed.</Typography>
        <LinearProgress sx={{ mt: 3, width: '60%', maxWidth: 320, height: 4, borderRadius: 2, backgroundColor: 'grey.200', '& .MuiLinearProgress-bar': { backgroundColor: 'primary.light' } }} />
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

  /* ----------------------------------- UI ----------------------------------- */
  return (
    <Box sx={{ p: 1 }}>
      {/* Controls */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 2, alignItems: 'center', mb: 2 }}>
        <TextField
          label="Search (name, owner, purpose, status, ref)…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={{ width: 360 }}
          InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon /></InputAdornment>) }}
        />
        <Typography variant="h6" fontWeight={800} color="primary">APPLICATION TASKS</Typography>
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

      {/* Table */}
      <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 2, overflow: 'hidden' }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow sx={{ '& th': { background: '#e3f2fd', fontWeight: 700, letterSpacing: 0.3, borderBottom: '2px solid #90caf9', color: '#184488', py: 1.25 } }}>
              {['Name', 'Owner', 'Application Purpose', 'Status', 'Timestamp', 'Actions'].map((h) => (<TableCell key={h}>{h}</TableCell>))}
            </TableRow>
          </TableHead>
          <TableBody>
            {!filteredRows.length && (
              <TableRow><TableCell colSpan={6} align="center">No tasks found.</TableCell></TableRow>
            )}
            {filteredRows
              .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
              .map((r) => {
                const tsFmt = formatDateTimeNice(r.timestamp, undefined);
                const purposeLabel = formatEnumLabel(r.applicationPurpose);
                const refNo = r.application?.referenceNo || '—';
                const statusColor =
                  r.status === 'SUBMITTED' ? 'info'
                  : r.status === 'APPROVED' ? 'success'
                  : r.status === 'REJECTED' ? 'error'
                  : 'default';
                return (
                  <TableRow key={r.id} hover sx={{ '&:nth-of-type(odd)': { bgcolor: (th) => th.palette.action.hover }, '&:hover': { bgcolor: (th) => th.palette.action.selected } }}>
                    <TableCell sx={{ py: 1, fontWeight: 600 }}>
                      {r.name || '—'}
                      {newRecords.includes(r.id) && (
                        <Grow in timeout={500}><Chip label="NEW" size="small" color="info" sx={{ ml: 1 }} /></Grow>
                      )}
                    </TableCell>
                    <TableCell sx={{ py: 1, wordBreak: 'break-word' }}>{r.owner || '—'}</TableCell>
                    <TableCell sx={{ py: 1 }}>{purposeLabel || '—'}</TableCell>
                    <TableCell sx={{ py: 1 }}>
                      <Chip variant="outlined" label={r.status || '—'} color={statusColor} size="small" sx={{ borderRadius: '16px' }} />
                    </TableCell>
                    <TableCell sx={{ py: 1 }}>
                      <Tooltip title={tsFmt.title || ''} arrow>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="body2" fontWeight={600}>{tsFmt.primary}</Typography>
                          {tsFmt.secondary ? <Typography variant="caption" color="text.secondary">{tsFmt.secondary}</Typography> : null}
                        </Box>
                      </Tooltip>
                    </TableCell>
                    <TableCell sx={{ py: 0.5, minWidth: 220 }}>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Tooltip title="View details">
                          <IconButton size="small" onClick={() => handleViewDetails(r)}><VisibilityIcon fontSize="small" /></IconButton>
                        </Tooltip>
                        <Tooltip title={refNo === '—' ? 'No reference yet' : `Open application ${refNo}`}>
                          <span>
                            <IconButton size="small" disabled={refNo === '—'} onClick={() => handleOpenApplication(r)}>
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
        onPageChange={(_, p) => setPage(p)}
        rowsPerPage={ROWS_PER_PAGE}
        rowsPerPageOptions={[ROWS_PER_PAGE]}
        sx={{ '.MuiTablePagination-toolbar': { pl: 0, pr: 1 } }}
      />

      <Divider sx={{ my: 3, height: '3px', background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)', borderRadius: 2 }} />

     

      {/* Details Drawer – ENTERPRISE PRESENTATION */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setShowJson(false); }}
        PaperProps={{ sx: { width: { xs: '100%', sm: 680 }, p: 2 } }}
      >
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
          <InfoOutlinedIcon />
          <Typography variant="h6" fontWeight={700}>Application Details</Typography>
        </Stack>

        {drawerLoading && (
          <Box sx={{ py: 6, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <CircularProgress sx={{ mb: 2 }} />
            <Typography variant="body2" color="text.secondary">Loading…</Typography>
          </Box>
        )}

        {drawerError && <Alert severity="error" sx={{ mb: 2 }}>{drawerError}</Alert>}

        {!drawerLoading && !drawerError && drawerData && (() => {
          const app = drawerData?.application ?? {};
          const createdFmt = formatDateTimeNice(app.createdOn);
          const items = app?.transactionDetails?.transactionItems || [];
          const atts = app?.attachments || [];
          return (
            <Box>
              {/* Top Summary */}
              <Card variant="outlined" sx={{ mb: 2, borderRadius: 2 }}>
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={8}>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                        <ReceiptLongIcon fontSize="small" />
                        <Typography variant="subtitle1" fontWeight={700}>
                          {app.referenceNo || '—'}
                        </Typography>
                        <Chip
                          label={normalizeStatus(app.status || 'SUBMITTED')}
                          size="small"
                          color="info"
                          variant="outlined"
                          sx={{ ml: 1 }}
                        />
                        <Chip
                          label={formatEnumLabel(app.applicationPurpose) || '—'}
                          size="small"
                          variant="outlined"
                          sx={{ ml: 1 }}
                        />
                      </Stack>
                      <Typography variant="body2" color="text.secondary">
                        Created: <strong>{createdFmt.primary}</strong> {createdFmt.secondary && `• ${createdFmt.secondary}`}
                      </Typography>
                    </Grid>
                   
                  </Grid>
                </CardContent>
              </Card>

              {/* Parties section */}
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ borderRadius: 2 }}>
                    <CardContent>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                        <BusinessIcon fontSize="small" />
                        <Typography variant="subtitle1" fontWeight={700}>Supplier</Typography>
                      </Stack>
                      <KeyVal label="Legal Name" value={app?.supplierDetails?.legalName} />
                      <KeyVal label="TIN / BRN" value={`${app?.supplierDetails?.tin || '—'} / ${app?.supplierDetails?.brn || '—'}`} />
                      <KeyVal label="Country" value={app?.supplierDetails?.countryOfIncorporation} />
                      <KeyVal label="Work Location" value={app?.supplierDetails?.workLocation} />
                      <KeyVal label="Applicant Level" value={app?.supplierDetails?.applicantLevel} />
                      <KeyVal label="Email" value={app?.supplierDetails?.emailAddress} />
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ borderRadius: 2 }}>
                    <CardContent>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                        <PersonIcon fontSize="small" />
                        <Typography variant="subtitle1" fontWeight={700}>Client</Typography>
                      </Stack>
                      <KeyVal label="Legal Name" value={app?.clientDetails?.clientLegalName} />
                      <KeyVal label="TIN" value={app?.clientDetails?.clientTIN} />
                      <KeyVal label="Applicant Level" value={app?.clientDetails?.clientApplicantLevel} />
                      <KeyVal label="Phone" value={app?.clientDetails?.phoneNumber} />
                      <KeyVal label="Email" value={app?.clientDetails?.clientEmailAddress} />
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {/* Contract & Transaction */}
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ borderRadius: 2 }}>
                    <CardContent>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                        <AssignmentIndIcon fontSize="small" />
                        <Typography variant="subtitle1" fontWeight={700}>Contract</Typography>
                      </Stack>
                      <KeyVal label="Category" value={formatEnumLabel(app?.contractDetails?.contractCategory)} />
                      <KeyVal label="Number" value={app?.contractDetails?.number} />
                      <KeyVal label="Description" value={app?.contractDetails?.description} />
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ borderRadius: 2 }}>
                    <CardContent>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                        <Inventory2Icon fontSize="small" />
                        <Typography variant="subtitle1" fontWeight={700}>Transaction</Typography>
                      </Stack>
                      <KeyVal label="Description" value={app?.transactionDetails?.description} />
                      <KeyVal label="Period"
                        value={`${app?.transactionDetails?.transactionStartDate || '—'} → ${app?.transactionDetails?.transactionEndDate || '—'}`} />
                      <KeyVal label="Usage / Performance"
                        value={`${app?.transactionDetails?.countryOfUsage || '—'} / ${app?.transactionDetails?.countryOfPerformance || '—'}`} />
                      <KeyVal label="First-time Import" value={app?.transactionDetails?.isFirstTimeImport === 'Y' ? 'Yes' : 'No'} />
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {/* Items Table */}
              <Card variant="outlined" sx={{ borderRadius: 2, mb: 2 }}>
                <CardContent>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <Inventory2Icon fontSize="small" />
                    <Typography variant="subtitle1" fontWeight={700}>Items</Typography>
                    <Chip label={`${items.length} total`} size="small" variant="outlined" sx={{ ml: 1 }} />
                  </Stack>
                  <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1 }}>
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow>
                          {['#', 'Description', 'Qty', 'Unit Price', 'Amount', 'Currency', 'Product Type', 'HS Code', 'EFRIS Code'].map((h) => (
                            <TableCell key={h} sx={{ bgcolor: 'grey.50', fontWeight: 700 }}>{h}</TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {items.length === 0 && (
                          <TableRow><TableCell colSpan={9} align="center">No items</TableCell></TableRow>
                        )}
                        {items.map((it, idx) => (
                          <TableRow key={idx}>
                            <TableCell>{idx + 1}</TableCell>
                            <TableCell sx={{ maxWidth: 260, whiteSpace: 'normal' }}>{it.description || '—'}</TableCell>
                            <TableCell>{it.quantity ?? '—'}</TableCell>
                            <TableCell>{it.unitPrice != null ? Number(it.unitPrice).toLocaleString() : '—'}</TableCell>
                            <TableCell>{it.amount != null ? Number(it.amount).toLocaleString() : '—'}</TableCell>
                            <TableCell>{it.currency || '—'}</TableCell>
                            <TableCell>{formatEnumLabel(it.productType) || '—'}</TableCell>
                            <TableCell>{it.hsCode || '—'}</TableCell>
                            <TableCell>{it.efrisCode || '—'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>

              {/* Attachments */}
              <Card variant="outlined" sx={{ borderRadius: 2, mb: 2 }}>
                <CardContent>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <AttachFileIcon fontSize="small" />
                    <Typography variant="subtitle1" fontWeight={700}>Attachments</Typography>
                    <Chip label={`${atts.length} file(s)`} size="small" variant="outlined" sx={{ ml: 1 }} />
                  </Stack>
                  {atts.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">No attachments</Typography>
                  ) : (
                    <Stack spacing={1}>
                      {atts.map((a, i) => (
                        <Paper key={`${a.fileName}-${i}`} variant="outlined"
                               sx={{ p: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 1 }}>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>{a.fileName || 'Attachment'}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formatEnumLabel(a.attachmentType)} • {a.fileType?.toUpperCase() || 'FILE'}{a.fileDescription ? ` • ${a.fileDescription}` : ''}
                            </Typography>
                          </Box>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => downloadBase64(a.fileContent, a.fileName, a.fileType)}
                          >
                            Download
                          </Button>
                        </Paper>
                      ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>

              {/* Raw JSON (toggle) */}
              {showJson && (
                <Box component="pre"
                  sx={{
                    p: 1.5, borderRadius: 1,
                    bgcolor: theme.palette.mode === 'light' ? '#f6f8fa' : 'rgba(255,255,255,0.04)',
                    fontSize: 12, overflow: 'auto', maxHeight: '50vh', border: '1px solid', borderColor: 'divider'
                  }}>
                  {JSON.stringify(app, null, 2)}
                </Box>
              )}
            </Box>
          );
        })()}
      </Drawer>
    </Box>
  );
}

/* --------------------------- tiny helper component --------------------------- */
function KeyVal({ label, value }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '140px 1fr', rowGap: 0.5, columnGap: 1, mb: 0.75 }}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="body2" fontWeight={600}>{value ?? '—'}</Typography>
    </Box>
  );
}
