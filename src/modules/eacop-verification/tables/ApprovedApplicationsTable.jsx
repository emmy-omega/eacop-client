
import React, { useEffect, useState, useMemo } from 'react';
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,IconButton,Tooltip,
    CircularProgress,
    Typography,
    Button,
    Select,
    MenuItem,Divider,
    TextField,
    InputLabel,
    FormControl,
    Chip,useTheme,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions
} from '@mui/material';
import * as XLSX from 'xlsx';
import DetailDialog from '../pages/DetailDialog';
import DescriptionIcon from '@mui/icons-material/Description';
import GetAppIcon from '@mui/icons-material/GetApp';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CloseIcon from '@mui/icons-material/Close';
import AssignmentIcon from '@mui/icons-material/Assignment'; 
import { Slide } from '@mui/material';
import { Visibility as VisibilityIcon } from '@mui/icons-material';
import { getProcessingQueueAll } from 'modules/level-1-verification/VerificationApis';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';

const ROWS_PER_PAGE = 20;


const STATUS_COLORS = {
    DRAFTED: 'default',
    SUBMITTED: 'primary',
    CONTRACTOR_VERIFIED: 'info',
    CONTRACTOR_REJECTED: 'warning',
    CONFIRMED: 'success',
    RECOMMENDED: 'success',
    NOT_RECOMMENDED: 'error',
    VERIFIED: 'success',
    CLARIFICATION_REQUESTED: 'warning',
    RE_VERIFIED: 'info',
    REJECTED: 'error',
    APPROVED: 'success'
};

export default function ApprovedApplicationsTable() {

    const [rows, setRows] = useState([]);
    const [pageInfo, setPageInfo] = useState({ page: 0, size: ROWS_PER_PAGE, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

 const theme = useTheme();
    const [statusFilter, setStatusFilter] = useState('');
    const [purposeFilter, setPurposeFilter] = useState('');
    const [sortField, setSortField] = useState('referenceNo');
    const [sortOrder, setSortOrder] = useState('asc');


   const [detailOpen, setDetailOpen] = useState(false);
const [selected, setSelected] = useState(null);

// NEW: dialog fetch state
const [detailLoading, setDetailLoading] = useState(false);
const [detailError, setDetailError] = useState('');



    useEffect(() => {
        const controller = new AbortController();
      
        (async () => {
          setLoading(true);
          try {
            const payload = await ApplicationsApis.getMyApplications2(
              { status: 'open', page: 0, size: 1000 },
              controller.signal
            );
            const data = Array.isArray(payload) ? payload : payload.content || payload.data || [];
            setRows(data);
            setPageInfo(info => ({ ...info, total: data.length }));
          } catch (e) {
            console.error(e);
            setError('Could not load applications');
          } finally {
            setLoading(false);
          }
        })();
      
        return () => controller.abort();
      }, []);

    const filteredSorted = useMemo(() => {
        let data = rows;

        if (statusFilter) {
            data = data.filter(r => r.status === statusFilter);
        }
        if (purposeFilter) {
            const q = purposeFilter.trim().toLowerCase();
            data = data.filter(r => r.applicationPurpose.toLowerCase().includes(q));
        }

        return data.sort((a, b) => {
            const aVal = (a[sortField] || '').toString().toLowerCase();
            const bVal = (b[sortField] || '').toString().toLowerCase();
            if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    }, [rows, statusFilter, purposeFilter, sortField, sortOrder]);
const handleViewDetails = async (row) => {
  const ref = row?.referenceNo;
  if (!ref) return;

  // open dialog immediately with loader
  setDetailOpen(true);
  setSelected(null);        // DetailDialog already shows spinner when app is null
  setDetailError('');
  setDetailLoading(true);

  try {
    const full = await ApplicationsApis.fetchApplicationByReference(ref);

    if (!full) {
      // 404 or null from API wrapper
      setDetailError(`No application found for reference: ${ref}`);
      setSelected(null);
      return;
    }

    setSelected(full); // ✅ this is the detailed object (supplierDetails, contractDetails, items, attachments…)
  } catch (e) {
    console.error('[handleViewDetails] failed:', e);
    setDetailError('Failed to load application details. Please try again.');
    setSelected(null);
  } finally {
    setDetailLoading(false);
  }
};

    const handleExportExcel = () => {
        const data = filteredSorted.map(a => ({
            'Reference No': a.referenceNo,
            Purpose: a.applicationPurpose,
            Status: a.status,
            Supplier: a.supplierDetails?.legalName ?? ''

        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, 'Applications');
        XLSX.writeFile(wb, 'my-applications.xlsx');

    }
    const pageData = useMemo(() => {
        const start = pageInfo.page * pageInfo.size;
        return filteredSorted.slice(start, start + pageInfo.size);
    }, [filteredSorted, pageInfo]);

    if (loading) {
        return (
            <Box textAlign="center" mt={4}>
                <CircularProgress />
            </Box>
        );
    }
    if (error) {
        return (
            <Box textAlign="center" mt={4}>
                <Typography color="error">{error}</Typography>
            </Box>
        );
    }

    return (
        <Paper elevation={1} sx={{ p: 1, borderRadius: 1 }}>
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
                <FormControl size="small" sx={{ minWidth: 300 }}>
                    <InputLabel>Status</InputLabel>
                    <Select
                        label="Status"
                        value={statusFilter}
                        onChange={e => { setStatusFilter(e.target.value); setPageInfo(pi => ({ ...pi, page: 0 })); }}
                    >
                        <MenuItem value="">All</MenuItem>
                        {Object.keys(STATUS_COLORS).map(s => (
                            <MenuItem key={s} value={s}>{s}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
                {/* 
                <TextField
                    size="small"
                    label="Search Purpose"
                    value={purposeFilter}
                    onChange={e => { setPurposeFilter(e.target.value); setPageInfo(pi => ({ ...pi, page: 0 })); }}
                /> */}

                {/* <FormControl size="small" sx={{ minWidth: 140 }}>
                    <InputLabel>Sort By</InputLabel>
                    <Select
                        label="Sort By"
                        value={sortField}
                        onChange={e => setSortField(e.target.value)}
                    >
                        <MenuItem value="referenceNo">Reference No</MenuItem>
                        <MenuItem value="applicationPurpose">Purpose</MenuItem>
                        <MenuItem value="status">Status</MenuItem>
                    </Select>
                </FormControl> */}

                <FormControl size="small" sx={{ minWidth: 160 }}>
                    <InputLabel>Order</InputLabel>
                    <Select
                        label="Order"
                        value={sortOrder}
                        onChange={e => setSortOrder(e.target.value)}
                    >
                        <MenuItem value="asc">Ascending</MenuItem>
                        <MenuItem value="desc">Descending</MenuItem>
                    </Select>
                </FormControl>
                <Typography variant="h6" fontWeight={700} color="primary">
                                   ALL APPLICATIONS TABLE
                               </Typography>
                {/* <Button
                    variant="contained"
                    startIcon={<GetAppIcon />}
                    onClick={handleExportExcel}
                    disabled={!filteredSorted.length}
                >
                    Export to Excel
                </Button> */}
                 <Tooltip title="Export to Excel">
                                                        <IconButton
                                                            color="success"
                                                            onClick={handleExportExcel}
                                                            sx={{ p: 0.5 }}
                                                            disabled={!filteredSorted.length}
                                                        >
                                                            <DescriptionIcon />
                                                        </IconButton>
                                                    </Tooltip>
            </Box>


            <TableContainer
  component={Paper}
  sx={{ borderRadius: 1, boxShadow: 2, overflow: 'hidden' }}
>
  
  <Table size="small">
    <TableHead>
      <TableRow
        sx={{
          background: '#e3f2fd',
          height: 32,
          '& .MuiTableCell-root': {
            py: 0.5,           
            fontWeight: 600,
            color: '#184488',
            borderBottom: '2px solid #90caf9'
          }
        }}
      >
        <TableCell>Reference&nbsp;No</TableCell>
        <TableCell>Purpose</TableCell>
        <TableCell>Status</TableCell>
        <TableCell>Action</TableCell>
      </TableRow>
    </TableHead>

    <TableBody>
      {pageData.length === 0 && (
        <TableRow>
          <TableCell colSpan={4} sx={{ p: 3 }}>
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              textAlign="center"
            >
              <SearchOffIcon sx={{ fontSize: 48, color: '#90caf9', mb: 1 }} />
              <Typography variant="subtitle1" color="text.secondary">
                No applications found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360 }}>
                It looks like there aren’t any records matching your criteria.  
                Try clearing your filters and search again.
              </Typography>
            </Box>
          </TableCell>
        </TableRow>
      )}

      {pageData.map((app, index) => (
        <TableRow
          key={app.instanceId}
          hover
          sx={{
            backgroundColor:
              index % 2 === 0
                ? theme.palette.background.default
                : theme.palette.action.hover,
            '&:hover': { backgroundColor: theme.palette.action.selected },
            '& .MuiTableCell-root': { py: 0.5 }   // tighter body padding
          }}
        >
          <TableCell>{app.referenceNo}</TableCell>

          {/*  ❯❯ single‑line purpose with ellipsis  ❮❮ */}
          <TableCell sx={{ maxWidth: 250, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {app.applicationPurpose?.replace(/_/g, ' ')}
          </TableCell>

          <TableCell>
            <Chip
              label={app.status}
              size="small"
              color={STATUS_COLORS[app.status] || 'default'}
            />
          </TableCell>

          <TableCell>
            <Button
  size="small"
  startIcon={<VisibilityIcon />}
  onClick={() => handleViewDetails(app)}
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
                count={filteredSorted.length}
                page={pageInfo.page}
                onPageChange={(_, newPage) => setPageInfo(pi => ({ ...pi, page: newPage }))}
                rowsPerPage={pageInfo.size}
                onRowsPerPageChange={e => {
                    const newSize = parseInt(e.target.value, 10);
                    setPageInfo({ page: 0, size: newSize, total: filteredSorted.length });
                }}
                rowsPerPageOptions={[5, 10, 20, 50]}
            />
             <Divider
                            sx={{
                                my: 3,
                                height: '3px',
                                background:
                                    'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)',
                            }}
                        />

<DetailDialog
  open={detailOpen}
  onClose={() => {
    setDetailOpen(false);
    setSelected(null);
    setDetailError('');
    setDetailLoading(false);
  }}
  app={selected}
  loading={detailLoading}
  error={detailError}
/>

        </Paper>
    );
}
