

import React, { useState, useEffect, useMemo } from 'react';
import {
    Box,
    Backdrop,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Snackbar,
    Alert,
    IconButton,
    Button,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Divider,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    useTheme,
} from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import CloseIcon from '@mui/icons-material/Close';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';


function formatEnumLabel(enumValue) {
    if (!enumValue) return '—';
    return enumValue
        .toLowerCase()
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}


function getStatusChipProps(status) {
    const label = formatEnumLabel(status);
    switch (status) {
        case 'DRAFTED':
            return { color: 'default', label };
        case 'SUBMITTED':
            return { color: 'info', label };
        case 'CONTRACTOR_VERIFIED':
            return { color: 'success', label };
        case 'CONTRACTOR_REJECTED':
            return { color: 'error', label };
        case 'CONFIRMED':
            return { color: 'success', label };
        case 'RECOMMENDED':
            return { color: 'success', label };
        case 'NOT_RECOMMENDED':
            return { color: 'warning', label };
        case 'VERIFIED':
            return { color: 'success', label };
        case 'CLARIFICATION_REQUESTED':
            return { color: 'warning', label };
        case 'RE_VERIFIED':
            return { color: 'info', label };
        case 'REJECTED':
            return { color: 'error', label };
        case 'APPROVED':
            return { color: 'success', label };
        default:
            return { color: 'default', label };
    }
}

export default function MyApplications() {
    const theme = useTheme();

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedApp, setSelectedApp] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'info',
    });


    const [statusFilter, setStatusFilter] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    useEffect(() => {
        setLoading(true);
        ApplicationsApis.getMyApplications()
            .then((data) => {
                let list = [];
                if (Array.isArray(data)) {
                    list = data;
                } else if (Array.isArray(data.data)) {
                    list = data.data;
                }
                setApplications(list);
            })
            .catch((err) => {
                console.error('[MyApplications] Error fetching applications:', err);
                openSnackbar('Failed to load applications.', 'error');
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const openSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };
    const closeSnackbar = () =>
        setSnackbar((prev) => ({ ...prev, open: false }));

    const formatDate = (isoString) => {
        if (!isoString) return '—';
        const d = new Date(isoString);
        return d.toLocaleString();
    };

    const handleOpenModal = (app) => {
        setSelectedApp(app);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setSelectedApp(null);
    };


    const filteredApplications = useMemo(() => {
        return applications.filter((app) => {

            if (statusFilter && app.status !== statusFilter) return false;


            if (dateFrom) {
                const from = new Date(dateFrom);
                const created = new Date(app.createdOn);
                if (created < from) return false;
            }

            if (dateTo) {
                const to = new Date(dateTo);
                const created = new Date(app.createdOn);
                if (created > to) return false;
            }
            return true;
        });
    }, [applications, statusFilter, dateFrom, dateTo]);

    return (
        <Box sx={{ p: 1 }}>

            <Typography variant="h6" fontWeight={700} color="primary">
                My Applications
            </Typography>


            <Box
                sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 2,
                    mb: 2,
                    alignItems: 'center',
                }}
            >
                <FormControl sx={{ minWidth: 200 }} size="small">
                    <InputLabel id="status-filter-label">Filter by Status</InputLabel>
                    <Select
                        labelId="status-filter-label"
                        value={statusFilter}
                        label="Filter by Status"
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <MenuItem value="">All Statuses</MenuItem>
                        <MenuItem value="DRAFTED">Drafted</MenuItem>
                        <MenuItem value="SUBMITTED">Submitted</MenuItem>
                        <MenuItem value="CONTRACTOR_VERIFIED">
                            Contractor Verified
                        </MenuItem>
                        <MenuItem value="CONTRACTOR_REJECTED">
                            Contractor Rejected
                        </MenuItem>
                        <MenuItem value="CONFIRMED">Confirmed</MenuItem>
                        <MenuItem value="RECOMMENDED">Recommended</MenuItem>
                        <MenuItem value="NOT_RECOMMENDED">Not Recommended</MenuItem>
                        <MenuItem value="VERIFIED">Verified</MenuItem>
                        <MenuItem value="CLARIFICATION_REQUESTED">
                            Clarification Requested
                        </MenuItem>
                        <MenuItem value="RE_VERIFIED">Re-Verified</MenuItem>
                        <MenuItem value="REJECTED">Rejected</MenuItem>
                        <MenuItem value="APPROVED">Approved</MenuItem>
                    </Select>
                </FormControl>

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
                    variant="contained"
                    onClick={() => {
                        setStatusFilter('');
                        setDateFrom('');
                        setDateTo('');
                    }}
                    sx={{ ml: 'auto' }}
                >
                    Clear Filters
                </Button>
            </Box>


            <Backdrop
                open={loading}
                sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
            >
                <CircularProgress color="inherit" />
            </Backdrop>


            {!loading && filteredApplications.length === 0 && (
                <Typography>No applications found.</Typography>
            )}


            {!loading && filteredApplications.length > 0 && (
                <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 3 }}>
                    <Table>
                        <TableHead>
                            <TableRow
                                sx={{
                                    background: 'linear-gradient(to right, #e3f2fd, #ffffff)',
                                }}
                            >
                                <TableCell sx={{ fontWeight: 'bold' }}>Reference No</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                    Application Purpose
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Created On</TableCell>


                                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                                <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                                    Action
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredApplications.map((app, index) => (
                                <TableRow
                                    key={app.instanceId}
                                    sx={{
                                        backgroundColor:
                                            index % 2 === 0
                                                ? theme.palette.background.default
                                                : theme.palette.action.hover,
                                        '&:hover': { backgroundColor: theme.palette.action.selected },
                                    }}
                                >
                                    <TableCell sx={{ py: 0.5 }}>
                                        {app.referenceNo || '—'}
                                    </TableCell>
                                    <TableCell sx={{ py: 0.5 }}>
                                        {formatEnumLabel(app.applicationPurpose)}
                                    </TableCell>
                                    <TableCell sx={{ py: 0.5 }}>
                                        {app.supplierDetails?.legalName || '—'}
                                    </TableCell>
                                    <TableCell sx={{ py: 0.5 }}>
                                        {formatDate(app.createdOn)}
                                    </TableCell>



                                    <TableCell sx={{ py: 0.5 }}>
                                        <Chip
                                            variant="outlined"
                                            size="small"
                                            {...getStatusChipProps(app.status)}
                                            sx={{ borderRadius: '16px' }}
                                        />
                                    </TableCell>
                                    <TableCell align="center" sx={{ py: 0.5 }}>
                                        <IconButton
                                            color="primary"
                                            onClick={() => handleOpenModal(app)}
                                            size="small"
                                        >
                                            <InfoIcon />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}


            <Divider
                sx={{
                    my: 3,
                    height: '3px',
                    background: 'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)',
                }}
            />


            <Dialog open={modalOpen} onClose={handleCloseModal} fullWidth maxWidth="sm">
                <DialogTitle
                    sx={{
                        background: 'linear-gradient(to right, #90caf9, #e3f2fd)',
                        color: '#0d47a1',
                        fontWeight: 'bold',
                    }}
                >
                    Application Details
                    <IconButton
                        aria-label="close"
                        onClick={handleCloseModal}
                        sx={{
                            position: 'absolute',
                            right: 8,
                            top: 8,
                            color: (theme) => theme.palette.grey[500],
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent dividers>
                    {selectedApp ? (
                        <Box sx={{ mb: 2 }}>
                            <Typography variant="subtitle2" color="textSecondary">
                                Created On:
                            </Typography>
                            <Typography gutterBottom>
                                {formatDate(selectedApp.createdOn)}
                            </Typography>

                            <Typography variant="subtitle2" color="textSecondary">
                                Reference No:
                            </Typography>
                            <Typography gutterBottom>
                                {selectedApp.referenceNo || '—'}
                            </Typography>

                            <Typography variant="subtitle2" color="textSecondary">
                                Application Purpose:
                            </Typography>
                            <Typography gutterBottom>
                                {formatEnumLabel(selectedApp.applicationPurpose)}
                            </Typography>

                            <Typography variant="subtitle2" color="textSecondary">
                                Status:
                            </Typography>
                            <Chip
                                variant="outlined"
                                size="small"
                                {...getStatusChipProps(selectedApp.status)}
                                sx={{ borderRadius: '16px', mb: 1 }}
                            />

                            <Typography variant="subtitle2" color="textSecondary">
                                Name:
                            </Typography>
                            <Typography gutterBottom>
                                {selectedApp.supplierDetails?.legalName || '—'}
                            </Typography>
                        </Box>
                    ) : (
                        <Typography>Loading details...</Typography>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseModal} color="primary">
                        Close
                    </Button>
                </DialogActions>
            </Dialog>


            <Snackbar
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={closeSnackbar}
            >
                <Alert
                    onClose={closeSnackbar}
                    severity={snackbar.severity}
                    sx={{ width: '100%' }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
