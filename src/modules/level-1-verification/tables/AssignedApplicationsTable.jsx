// src/modules/DtProcessingMngmnt/Pages/AssignedTasksTable.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, Button, TablePagination, InputAdornment, IconButton, Stack,
  CircularProgress, LinearProgress, Typography, TextField, Divider, Grow, Tooltip,
  Menu, MenuItem, Drawer, Alert,styled, useMediaQuery,alpha ,Grid, Card, CardContent, useTheme
} from '@mui/material';
import GroupIcon from '@mui/icons-material/Group';
import TimelineIcon from '@mui/icons-material/Timeline';
import DownloadIcon from '@mui/icons-material/Download';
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
import CodeIcon from '@mui/icons-material/Code';
import CloseIcon from '@mui/icons-material/Close';
import useAuth from 'hooks/useAuth';
import { getApplicationTasks2, getApplicationByTask } from '../VerificationApis';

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

const extractApplication = (resOrObj) => {

  const p = resOrObj?.data ?? resOrObj;
  if (!p) return null;

 
  if (p.referenceNo || p.createdOn || p.applicationPurpose || p.supplierDetails || p.clientDetails) {
    return p;
  }

  
  if (p.application) return p.application;
  if (p.data?.application) return p.data.application;

  
  if (p.data && (p.data.referenceNo || p.data.createdOn)) return p.data;

  return null;
};

const SectionCard = styled(Paper)(({ theme }) => ({
  borderRadius: 14,
  border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
  boxShadow: '0 10px 30px rgba(0,0,0,.06)',
}));

const SectionHeader = ({ icon, title, right }) => (
  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
    {icon}
    <Typography variant="subtitle1" fontWeight={800} sx={{ letterSpacing: .2 }}>
      {title}
    </Typography>
    <Box sx={{ flexGrow: 1 }} />
    {right}
  </Stack>
);


const fileKind = (ext = '') => {
  const e = String(ext || '').toLowerCase();
  if (['pdf'].includes(e)) return 'PDF';
  if (['png','jpg','jpeg','gif','webp'].includes(e)) return 'Image';
  if (['xls','xlsx','csv'].includes(e)) return 'Spreadsheet';
  if (['doc','docx','rtf','txt','md'].includes(e)) return 'Doc';
  return e ? e.toUpperCase() : 'FILE';
};
/// --- helpers: label formatting, empties, object flatteners ---
const fmtLabel = (k = '') =>
  String(k)
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (m) => m.toUpperCase());

const isEmptyVal = (v) => {
  if (v == null) return true;
  if (typeof v === 'string' && v.trim() === '') return true;
  if (Array.isArray(v) && v.length === 0) return true;
  if (typeof v === 'object') return Object.keys(v).length === 0;
  return false;
};

const displayVal = (v) => {
  if (v == null) return '—';
  if (typeof v === 'string') return v || '—';
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  try { return JSON.stringify(v); } catch { return '—'; }
};

const entriesExcept = (obj, exclude = []) =>
  Object.entries(obj || {}).filter(([k, v]) => !exclude.includes(k) && !isEmptyVal(v));

const unionKeys = (rows) => {
  const s = new Set();
  (rows || []).forEach((r) => Object.keys(r || {}).forEach((k) => s.add(k)));
  return Array.from(s);
};
function KeyValAll({ label, value }) {
  return (
    <Box sx={{ mb: 1 }}>
      <Typography variant="caption" sx={{ opacity: 0.7 }}>{fmtLabel(label)}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
        {displayVal(value)}
      </Typography>
    </Box>
  );
}

function KeyValueGridAll({ data, exclude = [], cols = { xs: 12, sm: 6 } }) {
  const kv = entriesExcept(data, exclude);
  if (!kv.length) return <Typography variant="body2" color="text.secondary">No data</Typography>;
  return (
    <Grid container spacing={1.25}>
      {kv.map(([k, v]) => (
        <Grid key={k} item xs={cols.xs ?? 12} sm={cols.sm ?? 6} md={cols.md ?? 6}>
          <KeyValAll label={k} value={v} />
        </Grid>
      ))}
    </Grid>
  );
}



export default function AssignedTasksTable({ onlyMine = true, onCount }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
const isSmDown = useMediaQuery(theme.breakpoints.down('sm'));
const isMdDown = useMediaQuery(theme.breakpoints.down('md'));

// Decide which columns to show on smaller screens
const showOwnerCol = !isSmDown;       // hide Owner on very small screens
const showPurposeCol = !isMdDown;     // hide Purpose on md-down
const showTimestampCol = !isSmDown;   // hide Timestamp on very small screens

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [newRecords, setNewRecords] = useState([]);
  const previousRowsRef = useRef([]);

  
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [menuRow, setMenuRow] = useState(null);

  
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [drawerError, setDrawerError] = useState('');
  const [drawerData, setDrawerData] = useState(null);
  const [showJson, setShowJson] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 300);

  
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

  
  useEffect(() => {
    const prevIds = previousRowsRef.current.map((r) => r.id);
    const currIds = rows.map((r) => r.id);
    const added = currIds.filter((id) => !prevIds.includes(id));
    if (added.length) setNewRecords((prev) => [...prev, ...added]);
    previousRowsRef.current = rows;
  }, [rows]);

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


  const openMenu = (event, row) => { setMenuAnchor(event.currentTarget); setMenuRow(row); };
  const closeMenu = () => { setMenuAnchor(null); setMenuRow(null); };


const handleViewDetails = async (row) => {
  setDrawerOpen(true);
  setDrawerLoading(true);
  setDrawerError('');


  const optimisticApp = row?.application ? { application: row.application } : null;
  if (optimisticApp) setDrawerData(optimisticApp);

  try {
    const res = await getApplicationByTask(row.id);
    const app = extractApplication(res);
    if (app) {
      setDrawerData({ application: app });
    } else if (!optimisticApp) {
    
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
  if (!ref) return;

  navigate(`/verifications/application/${encodeURIComponent(ref)}`, {
    state: {
      taskId: row.id,               // IMPORTANT: task id for /applications/task/{id}
      task: {
        id: row.id,
        name: row.name,
        owner: row.owner,
        assignee: row.assignee ?? '',
      },
      application: row.application,  // seed/preview only
    },
  });
};

  const handleCopyRef = async (row) => {
    const ref = row?.application?.referenceNo;
    if (!ref) return;
    try { await navigator.clipboard.writeText(ref); } catch {}
  };

 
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
        <Typography variant="h6" fontWeight={800} color="primary"> APPLICATION VERIFICATION TASKS</Typography>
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

   
   <TableContainer
  component={Paper}
  sx={{
    borderRadius: 2,
    boxShadow: 2,
    overflowX: 'auto',        // allow horizontal scroll
    overflowY: 'hidden',
  }}
>
  <Table
    stickyHeader
    sx={{
      tableLayout: 'fixed',
      minWidth: 900,          // gives room for columns but still scrollable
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
        <TableCell>Name</TableCell>
        {showOwnerCol && <TableCell>Owner</TableCell>}
        {showPurposeCol && <TableCell>Application Purpose</TableCell>}
        <TableCell>Status</TableCell>
        {showTimestampCol && <TableCell>Timestamp</TableCell>}
        <TableCell align="right">Actions</TableCell>
      </TableRow>
    </TableHead>

    <TableBody>
      {!filteredRows.length && (
        <TableRow>
          <TableCell colSpan={7} align="center">
            No tasks found.
          </TableCell>
        </TableRow>
      )}

      {filteredRows
        .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
        .map((r) => {
          const tsFmt = formatDateTimeNice(r.timestamp, undefined);
          const purposeLabel = (formatEnumLabel(r?.applicationPurpose) || '').toUpperCase();
          const refNo = r.application?.referenceNo || '—';
          const statusColor =
            r.status === 'SUBMITTED'
              ? 'info'
              : r.status === 'APPROVED'
              ? 'success'
              : r.status === 'REJECTED'
              ? 'error'
              : 'default';

          return (
            <TableRow
              key={r.id}
              hover
              sx={{
                '&:nth-of-type(odd)': { bgcolor: (th) => th.palette.action.hover },
                '&:hover': { bgcolor: (th) => th.palette.action.selected },
              }}
            >
              {/* Reference No */}
              <TableCell
                sx={{
                  py: 1,
                  pr: 2,
                  pl: 2,
                  minWidth: 140,
                  wordBreak: 'break-word',
                  fontWeight: 600,
                }}
              >
                {(refNo || '—').toUpperCase()}
              </TableCell>

              {/* Name + NEW chip */}
              <TableCell sx={{ py: 1, minWidth: 200 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
                  <Typography
                   
                    sx={{
                      fontWeight: 700,
                      fontSize: 13,
                      letterSpacing: 0.3,
                      textTransform: 'uppercase',
                      lineHeight: 1.2,
                      minWidth: 0,
                    }}
                    title={r?.name || '—'}
                  >
                    {r?.name || '—'}
                  </Typography>

                  {newRecords.includes(r.id) && (
                    <Grow in timeout={300}>
                      <Chip
                        label="NEW"
                        size="small"
                        color="info"
                        variant="outlined"
                        sx={{
                          height: 18,
                          px: 0.5,
                          borderColor: (t) => t.palette.info.main,
                          bgcolor: (t) =>
                            t.palette.mode === 'dark'
                              ? 'rgba(2,136,209,.12)'
                              : 'rgba(2,136,209,.08)',
                          '& .MuiChip-label': {
                            px: 0.5,
                            fontSize: 10.5,
                            fontWeight: 800,
                            letterSpacing: 0.5,
                          },
                        }}
                      />
                    </Grow>
                  )}
                </Box>
              </TableCell>

              {/* Owner (hidden on very small screens) */}
              {showOwnerCol && (
                <TableCell sx={{ py: 1, wordBreak: 'break-word', minWidth: 160 }}>
                  {(r?.owner || '—').toUpperCase()}
                </TableCell>
              )}

              {/* Application Purpose (hidden on md-down) */}
              {showPurposeCol && (
                <TableCell sx={{ py: 1, minWidth: 200 }}>
                  {purposeLabel || '—'}
                </TableCell>
              )}

              {/* Status */}
              <TableCell sx={{ py: 1, minWidth: 120 }}>
                <Chip
                  variant="outlined"
                  label={r.status || '—'}
                  color={statusColor}
                  size="small"
                  sx={{ borderRadius: '16px' }}
                />
              </TableCell>

              {/* Timestamp (hidden on very small screens) */}
              {showTimestampCol && (
                <TableCell sx={{ py: 1, minWidth: 180 }}>
                  <Tooltip title={tsFmt.title || ''} arrow>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Typography variant="body2" fontWeight={600}>
                        {tsFmt.primary}
                      </Typography>
                      {tsFmt.secondary ? (
                        <Typography variant="caption" color="text.secondary">
                          {tsFmt.secondary}
                        </Typography>
                      ) : null}
                    </Box>
                  </Tooltip>
                </TableCell>
              )}

              {/* Actions – keep to the right, don’t wrap weirdly */}
              <TableCell
                align="right"
                sx={{
                  py: 0.5,
                  pl: 1,
                  pr: 1,
                  minWidth: 140,
                  whiteSpace: 'nowrap',
                }}
              >
                <Stack
                  direction="row"
                  spacing={0.5}
                  alignItems="center"
                  sx={{ justifyContent: 'flex-end' }}
                >
                  <Tooltip title="View details">
                    <IconButton size="small" onClick={() => handleViewDetails(r)}>
                      <VisibilityIcon fontSize="small" sx={{ mr: 0.5, color: 'primary.main' }} />
                    </IconButton>
                  </Tooltip>

                  <Tooltip
                    title={refNo === '—' ? 'No reference yet' : `Open application ${refNo}`}
                  >
                    <span>
                      <IconButton
                        sx={{ mr: 0.5, color: 'primary.main' }}
                        size="small"
                        disabled={refNo === '—'}
                        onClick={() => handleOpenApplication(r)}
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
        onPageChange={(_, p) => setPage(p)}
        rowsPerPage={ROWS_PER_PAGE}
        rowsPerPageOptions={[ROWS_PER_PAGE]}
        sx={{ '.MuiTablePagination-toolbar': { pl: 0, pr: 1 } }}
      />

      <Divider sx={{ my: 3, height: '3px', background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)', borderRadius: 2 }} />

     

     
      <Drawer
  anchor="right"
  open={drawerOpen}
  onClose={() => { setDrawerOpen(false); setShowJson(false); }}
  PaperProps={{
    sx: {
      width: { xs: '100%', sm: 700, md: 760 },
      bgcolor: theme => alpha(theme.palette.background.default, 0.9),
      backdropFilter: 'blur(6px)',
    }
  }}
>

  <Box
    sx={{
      position: 'sticky',
      top: 0,
      zIndex: 1,
      px: 2,
      py: 1.5,
      bgcolor: theme => alpha(theme.palette.background.paper, 0.85),
      borderBottom: theme => `1px solid ${alpha(theme.palette.divider, .7)}`,
      display: 'flex',
      alignItems: 'center',
      gap: 1
    }}
  >
    <InfoOutlinedIcon color="primary" />
    <Typography variant="h6" fontWeight={800} sx={{ letterSpacing: .2 }}>
      Application Details
    </Typography>
    <Box sx={{ flexGrow: 1 }} />
    {/* Toggle raw JSON */}
    <Tooltip title={showJson ? 'Hide raw JSON' : 'Show raw JSON'}>
      <IconButton size="small" onClick={() => setShowJson(s => !s)}>
        {showJson ? <CloseIcon fontSize="small" /> : <CodeIcon fontSize="small" />}
      </IconButton>
    </Tooltip>
    <Tooltip title="Close">
      <IconButton size="small" onClick={() => { setDrawerOpen(false); setShowJson(false); }}>
        <CloseIcon />
      </IconButton>
    </Tooltip>
  </Box>

  <Box sx={{ p: 2 }}>
   
    {drawerLoading && (
      <SectionCard variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
        <CircularProgress sx={{ mb: 1 }} />
        <Typography variant="body2" color="text.secondary">Loading…</Typography>
      </SectionCard>
    )}

   
    {!!drawerError && (
      <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
        {drawerError}
      </Alert>
    )}

   
    {!drawerLoading && !drawerError && drawerData && (() => {
      const app = drawerData?.application ?? {};
      const createdFmt = formatDateTimeNice(app.createdOn);
      const items = app?.transactionDetails?.transactionItems || [];
      const atts  = app?.attachments || [];
      const safeStatus = normalizeStatus(app.status || 'SUBMITTED');
      const purpose = formatEnumLabel(app.applicationPurpose) || '—';

      return (
        <Box>
     

          <SectionCard variant="outlined" sx={{ mb: 2, p: 2.25 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <ReceiptLongIcon color="primary" />
              <Typography variant="subtitle1" fontWeight={800}>
                {app.referenceNo || '—'}
              </Typography>
              <Chip
                label={safeStatus}
                size="small"
                color={safeStatus === 'VERIFIED' ? 'success' : safeStatus === 'REJECTED' ? 'error' : 'info'}
                variant="outlined"
                sx={{ fontWeight: 700, ml: .5 }}
              />
              <Chip
                label={purpose}
                size="small"
                variant="outlined"
                sx={{ ml: .5 }}
              />
              <Box sx={{ flexGrow: 1 }} />
              <Typography variant="caption" color="text.secondary">
                Created:&nbsp;
                <Box component="strong" sx={{ fontWeight: 700 }}>
                  {createdFmt.primary}
                </Box>
                {createdFmt.secondary ? ` • ${createdFmt.secondary}` : ''}
              </Typography>
            </Stack>
          </SectionCard>

         {/* Supplier */}
<SectionCard variant="outlined" sx={{ p: 2 }}>
  <SectionHeader icon={<BusinessIcon fontSize="small" color="primary" />} title="Supplier" />
  <KeyValueGridAll data={app?.supplierDetails} exclude={[]} />
</SectionCard>



          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} md={6}>
              <SectionCard variant="outlined" sx={{ p: 2 }}>
                <SectionHeader
                  icon={<GroupIcon fontSize="small" color="primary" />}
                  title="Client"
                />
                <KeyVal label="Legal Name" value={app?.clientDetails?.clientLegalName} />
                <KeyVal label="TIN" value={app?.clientDetails?.clientTIN} />
                <KeyVal label="Applicant Level" value={app?.clientDetails?.clientApplicantLevel} />
                <KeyVal label="Phone" value={app?.clientDetails?.phoneNumber} />
                <KeyVal label="Email" value={app?.clientDetails?.clientEmailAddress} />
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={6}>
             <SectionCard variant="outlined" sx={{ p: 2 }}>
                <SectionHeader
                  icon={<DescriptionIcon fontSize="small" color="primary" />}
                  title="Contract"
                />
                <KeyVal label="Category"    value={formatEnumLabel(app?.contractDetails?.contractCategory)} />
                <KeyVal label="Number"      value={app?.contractDetails?.number} />
                <KeyVal label="Description" value={app?.contractDetails?.description} />
              </SectionCard>
            </Grid>
          </Grid>

         
          <Grid container spacing={2} sx={{ mb: 2 }}>
           

            <Grid item xs={12} md={12}>
              <SectionCard variant="outlined" sx={{ p: 2 }}>
                <SectionHeader
                  icon={<TimelineIcon fontSize="small" color="primary" />}
                  title="Transaction"
                />
                <KeyVal label="Description" value={app?.transactionDetails?.description} />
                <KeyVal
                  label="Period"
                  value={`${app?.transactionDetails?.transactionStartDate || '—'} → ${app?.transactionDetails?.transactionEndDate || '—'}`}
                />
                <KeyVal
                  label="Usage / Performance"
                  value={`${app?.transactionDetails?.countryOfUsage || '—'} / ${app?.transactionDetails?.countryOfPerformance || '—'}`}
                />
                <KeyVal
                  label="First-time Import"
                  value={app?.transactionDetails?.isFirstTimeImport === 'Y' ? 'Yes' : 'No'}
                />
              </SectionCard>
            </Grid>
          </Grid>

    
          <SectionCard variant="outlined" sx={{ p: 2, mb: 2 }}>
            <SectionHeader
              icon={<Inventory2Icon fontSize="small" color="primary" />}
              title="Items"
              right={<Chip label={`${items.length} total`} size="small" variant="outlined" />}
            />
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    {['#', 'Description', 'Qty', 'Unit Price', 'Amount', 'Currency', 'Product Type', 'HS Code', 'EFRIS Code']
                      .map((h) => (
                        <TableCell
                          key={h}
                          sx={{
                            bgcolor: 'primary.main',
                            color: 'primary.contrastText',
                            fontWeight: 700,
                            py: .8
                          }}
                        >
                          {h}
                        </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody
                  sx={{
                    '& tr:nth-of-type(odd) td': { bgcolor: theme => alpha(theme.palette.primary.light, 0.03) }
                  }}
                >
                  {items.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} align="center">No items</TableCell>
                    </TableRow>
                  )}
                  {items.map((it, idx) => (
                    <TableRow key={idx} hover>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell sx={{ maxWidth: 320, whiteSpace: 'normal' }}>{it.description || '—'}</TableCell>
                      <TableCell>{it.quantity ?? '—'}</TableCell>
                      <TableCell align="right">
                        {it.unitPrice != null ? Number(it.unitPrice).toLocaleString() : '—'}
                      </TableCell>
                      <TableCell align="right">
                        {it.amount != null ? Number(it.amount).toLocaleString() : '—'}
                      </TableCell>
                      <TableCell>{it.currency || '—'}</TableCell>
                      <TableCell>{formatEnumLabel(it.productType) || '—'}</TableCell>
                      <TableCell>{it.hsCode || '—'}</TableCell>
                      <TableCell>{it.efrisCode || '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>

         
          <SectionCard variant="outlined" sx={{ p: 2, mb: 2 }}>
            <SectionHeader
              icon={<AttachFileIcon fontSize="small" color="primary" />}
              title="Attachments"
              right={<Chip label={`${atts.length} file(s)`} size="small" variant="outlined" />}
            />
            {atts.length === 0 ? (
              <Typography variant="body2" color="text.secondary">No attachments</Typography>
            ) : (
              <Stack spacing={1}>
                {atts.map((a, i) => (
                  <Paper
                    key={`${a.fileName}-${i}`}
                    variant="outlined"
                    sx={{
                      p: 1.25,
                      borderRadius: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      justifyContent: 'space-between',
                      transition: 'background .2s',
                      '&:hover': { backgroundColor: theme => alpha(theme.palette.primary.light, 0.04) }
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={700} noWrap title={a.fileName}>
                        {a.fileName || 'Attachment'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        {formatEnumLabel(a.attachmentType)} • {fileKind(a.fileType)}
                        {a.fileDescription ? ` • ${a.fileDescription}` : ''}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
                      <Button
                        size="small"
                        variant="text"
                        onClick={() => downloadBase64(a.fileContent, a.fileName, a.fileType)}
                        startIcon={<DownloadIcon />}
                      >
                        Download
                      </Button>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
          </SectionCard>

         

       
          <Box sx={{ height: 8 }} />
        </Box>
      );
    })()}
  </Box>
</Drawer>

    </Box>
  );
}


function KeyVal({ label, value }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '140px 1fr', rowGap: 0.5, columnGap: 1, mb: 0.75 }}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="body2" fontWeight={600}>{value ?? '—'}</Typography>
    </Box>
  );
}
