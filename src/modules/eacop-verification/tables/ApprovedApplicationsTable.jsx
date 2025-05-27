// src/modules/level-1-verification/tables/ApprovedApplicationsTable.jsx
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
    TablePagination,
    CircularProgress,
    Typography,
    Button,
    Select,
    MenuItem,
    TextField,
    InputLabel,
    FormControl,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions
} from '@mui/material';
import * as XLSX from 'xlsx';
import GetAppIcon from '@mui/icons-material/GetApp';
import { Visibility as VisibilityIcon } from '@mui/icons-material';
import { getProcessingQueueAll } from 'modules/level-1-verification/VerificationApis';

const ROWS_PER_PAGE = 20;

// Map statuses to MUI chip colors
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
    // Data states
    const [rows, setRows] = useState([]);
    const [pageInfo, setPageInfo] = useState({ page: 0, size: ROWS_PER_PAGE, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Filters & sorting
    const [statusFilter, setStatusFilter] = useState('');
    const [purposeFilter, setPurposeFilter] = useState('');
    const [sortField, setSortField] = useState('referenceNo');
    const [sortOrder, setSortOrder] = useState('asc');

    // Modal
    const [detailOpen, setDetailOpen] = useState(false);
    const [selected, setSelected] = useState(null);

    // Fetch on mount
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
                    mb: 2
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
                    All Applications
                </Typography>
                <Button
                    variant="outlined"
                    startIcon={<GetAppIcon />}
                    onClick={handleExportExcel}
                    disabled={!filteredSorted.length}
                >
                    Export to Excel
                </Button>
            </Box>

            {/* Table */}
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
                            <TableRow>
                                <TableCell colSpan={4} align="center">No records found.</TableCell>
                            </TableRow>
                        )}
                        {pageData.map(app => (
                            <TableRow key={app.instanceId} hover>
                                <TableCell>{app.referenceNo}</TableCell>
                                <TableCell>
                                    <Box sx={{ whiteSpace: 'normal', wordWrap: 'break-word', maxWidth: 200 }}>
                                        {app.applicationPurpose}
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

            {/* Pagination */}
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

            {/* Detail Modal */}
            <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Application Details</DialogTitle>
                <DialogContent dividers>
                    {selected ? (
                        <>
                            <DialogContentText><strong>Reference No:</strong> {selected.referenceNo}</DialogContentText>
                            <DialogContentText><strong>Purpose:</strong> {selected.applicationPurpose}</DialogContentText>
                            <DialogContentText><strong>Status:</strong> {selected.status}</DialogContentText>
                            <DialogContentText><strong>Supplier:</strong> {selected.supplierDetails?.legalName}</DialogContentText>
                            <DialogContentText><strong>Client TIN:</strong> {selected.clientDetails?.clientTIN}</DialogContentText>
                            {/* add more fields as needed */}
                        </>
                    ) : (
                        <CircularProgress size={24} />
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDetailOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Paper>
    );
}
