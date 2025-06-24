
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
import DescriptionIcon from '@mui/icons-material/Description';
import GetAppIcon from '@mui/icons-material/GetApp';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CloseIcon from '@mui/icons-material/Close';
import AssignmentIcon from '@mui/icons-material/Assignment'; 
import { Slide } from '@mui/material';
import { Visibility as VisibilityIcon } from '@mui/icons-material';
import { getProcessingQueueAll } from 'modules/level-1-verification/VerificationApis';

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


    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            try {
                const payload = await getProcessingQueueAll({ status: 'open', page: 0, size: 1000 });
                const data = Array.isArray(payload) ? payload : payload.content || [];
                setRows(data);
                setPageInfo(info => ({ ...info, total: data.length }));
            } catch (e) {
                console.error(e);
                setError('Could not load applications');
            } finally {
                setLoading(false);
            }
        }
        fetchData();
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


            <TableContainer>
                <Table size="small">
                    <TableHead>
                        <TableRow sx={{ backgroundColor: 'primary.main' }}>
                            <TableCell sx={{ color: '#fff', fontWeight: 600 }}>Reference No</TableCell>
                            <TableCell sx={{ color: '#fff', fontWeight: 600 }}>Purpose</TableCell>
                            <TableCell sx={{ color: '#fff', fontWeight: 600 }}>Status</TableCell>
                            <TableCell sx={{ color: '#fff', fontWeight: 600 }}>Action</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {pageData.length === 0 && (
                           <Box
                           display="flex"
                           flexDirection="column"
                           alignItems="center"
                           justifyContent="center"
                           textAlign="center"
                           mt={0}
                           px={1}
                         >
                           <SearchOffIcon sx={{ fontSize: 64, color: '#90caf9', mb: 2 }} />
                           <Typography variant="h6" color="text.secondary" gutterBottom>
                             No applications found
                           </Typography>
                           <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 360 }}>
                             It looks like there aren’t any records matching your criteria.
                             Try clearing your filters and search again.
                           </Typography>
                          
                         </Box>
                        )}
                        {pageData.map((app, idx) => (
                            <TableRow key={app.instanceId} hover  sx={{
                                backgroundColor: idx % 2 ? '#E9F0FA' : '#fff',
                                '&:hover': { backgroundColor: theme.palette.action.hover 
                                    
                                }
                            }}>
                                <TableCell>{app.referenceNo}</TableCell>
                                <TableCell>
                                    <Box sx={{ whiteSpace: 'normal', wordWrap: 'break-word', maxWidth: 200 }}>
                                        {app.applicationPurpose?.replace(/_/g, ' ')}
                                    </Box>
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
                                        onClick={() => {
                                            setSelected(app);
                                            setDetailOpen(true);
                                        }}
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

<Dialog
  open={detailOpen}
  onClose={() => setDetailOpen(false)}
  maxWidth="sm"
  fullWidth
  TransitionComponent={Slide}
  TransitionProps={{ direction: 'up' }}
  aria-labelledby="app-details-title"
  PaperProps={{
    sx: {
      borderRadius: 0,
      boxShadow: '0 8px 32px 0 #1976d222',
      background: 'rgba(255,255,255,0.98)'
    }
  }}
>
  {/* ---- Header ---- */}
  <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, px: 3 }}>
    <AssignmentIcon sx={{ color: 'primary.main', mr: 1, fontSize: 28 }} />
    <DialogTitle
      id="app-details-title"
      sx={{
        p: 0,
        fontWeight: 800,
        fontSize: { xs: 18, sm: 20 },
        color: 'primary.main',
        letterSpacing: 0.2
      }}
    >
      Application&nbsp;Details
    </DialogTitle>
  </Box>

  {/* Decorative bar */}
  <Box
    sx={{
      height: 3,
      width: '100%',
      background: 'linear-gradient(93deg,#1976d2 40%,#FFF9C4 100%)',
      mb: 2,
      borderRadius: 2,
      boxShadow: '0 1px 7px #2196f33c'
    }}
  />

  {/* ---- Content ---- */}
  <DialogContent dividers>
    {selected ? (
      <Box
        sx={{
          p: 2,
          borderRadius: 3,
          bgcolor: 'rgba(33,150,243,0.07)',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          columnGap: 2,
          rowGap: 1.5
        }}
      >
        <DialogContentText><strong>Reference&nbsp;No:</strong>&nbsp;{selected.referenceNo}</DialogContentText>
        <DialogContentText>
  <strong>Purpose:</strong>&nbsp;
  {selected.applicationPurpose?.replace(/_/g, ' ')}
</DialogContentText>
        <DialogContentText><strong>Status:</strong>&nbsp;{selected.status}</DialogContentText>
        <DialogContentText><strong>Supplier:</strong>&nbsp;{selected.supplierDetails?.legalName}</DialogContentText>
        <DialogContentText><strong>Client&nbsp;TIN:</strong>&nbsp;{selected.clientDetails?.clientTIN}</DialogContentText>
      </Box>
    ) : (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    )}
  </DialogContent>

  {/* ---- Actions ---- */}
  <DialogActions
    sx={{
      py: 1,
      px: 2,
      bgcolor: 'grey.50',
      borderBottomLeftRadius: 4,
      borderBottomRightRadius: 4
    }}
  >
    <Button
      onClick={() => setDetailOpen(false)}
      startIcon={<CloseIcon />}
      variant="contained"
      color="primary"
      sx={{
        borderRadius: 2,
        fontWeight: 700,
        minWidth: 128,
        fontSize: 16,
        boxShadow: '0 2px 8px #1976d218',
        background: 'linear-gradient(93deg,#2463eb 40%,#1976d2 100%)',
        '&:hover': {
          background: 'linear-gradient(93deg,#1976d2 10%,#2463eb 100%)'
        }
      }}
    >
      Close
    </Button>
  </DialogActions>
</Dialog>
        </Paper>
    );
}
