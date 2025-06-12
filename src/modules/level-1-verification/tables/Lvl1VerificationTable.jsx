

import React, { useEffect, useState, useRef, useMemo } from 'react';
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
    TableCell, TablePagination,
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
    TextField, Tooltip,
    useTheme,
    Grow,
} from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import CloseIcon from '@mui/icons-material/Close';
import GetAppIcon from '@mui/icons-material/GetApp';
import SearchIcon from '@mui/icons-material/Search';
import DescriptionIcon from '@mui/icons-material/Description';
import {
    Visibility as VisibilityIcon,
    PendingActions as PendingIcon,
    CheckCircleOutline as ApprovedIcon,
} from '@mui/icons-material';
import * as XLSX from 'xlsx';
import useAuth from 'hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import ApplicationsApis from 'modules/applications/apis/ApplicationsApis';

const ROWS_PER_PAGE = 20;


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

export default function Lvl1VerificationTable({ onView, onCount }) {
    const { user, isLoggedIn } = useAuth();
    const navigate = useNavigate();
    const theme = useTheme();

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState(''); // unused if not needed
    const [statusFilter, setStatusFilter] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [page, setPage] = useState(0);

    const [selectedApp, setSelectedApp] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'info',
    });

    const previousRowsRef = useRef([]);
    const [newRecords, setNewRecords] = useState([]);


    useEffect(() => {
        if (!user?.username) {
            setLoading(false);
            return;
        }
        const ctrl = new AbortController();

        (async () => {
            try {
                setLoading(true);
                const list = await ApplicationsApis.getMyApplicationsLevelOne(ctrl.signal);

                const mine = Array.isArray(list)
                    ? list.filter(
                        (app) => app.supplierDetails?.tin?.toString() === user.username.toString()
                    )
                    : [];
                setApplications(mine);
                setError('');
            } catch (e) {
                if (e.name !== 'CanceledError') {
                    console.error(e);
                    setError('Could not load applications – please retry.');
                }
            } finally {
                setLoading(false);
            }
        })();

        return () => {
            ctrl.abort();
        };
    }, [user?.username]);


    useEffect(() => {
        const prevIds = previousRowsRef.current.map((r) => r.instanceId);
        const currIds = applications.map((r) => r.instanceId);
        const added = currIds.filter((id) => !prevIds.includes(id));
        if (added.length) {
            setNewRecords((prev) => [...prev, ...added]);
        }
        previousRowsRef.current = applications;
    }, [applications]);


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


    useEffect(() => {
        if (onCount) onCount(filteredApplications.length);
    }, [filteredApplications, onCount]);


    useEffect(() => {
        setPage(0);
    }, [statusFilter, dateFrom, dateTo]);

    const openSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };
    const closeSnackbar = () => {
        setSnackbar((prev) => ({ ...prev, open: false }));
    };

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

    const handleExportExcel = () => {
        if (!filteredRows || filteredRows.length === 0) return null;


        const safe = (fn, fallback = '') => {
            try { return fn() ?? fallback; } catch { return fallback; }
        };


        const data = filteredRows.flatMap(a => {
            const app = a.application ?? {};
            const supplier = app.supplierDetails ?? {};
            const client = app.clientDetails ?? {};
            const contract = app.contractDetails ?? {};
            const transaction = app.transactionDetails ?? {};
            const items = transaction.transactionItems ?? [null];

            return (items.length ? items : [null]).map((item, idx) => ({
                'Reference No': safe(() => app.referenceNo),
                'Created On': safe(() => app.createdOn),
                'Status': safe(() => app.status, 'Pending'),
                'Purpose': formatEnumLabel(safe(() => app.applicationPurpose)),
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
                // Transaction Item fields:
                'Item No': item ? (idx + 1) : '',
                'Item Type': item?.itemType ?? '',
                'Product Type': item?.productType ?? '',
                'Item Description': item?.description ?? '',
                'HS Code': item?.hsCode ?? '',
                'EFRIS Code': item?.efrisCode ?? '',
                'Unit of Measure': item?.measureUnit ?? '',
                'Currency': item?.currency ?? '',
                'Unit Price': item?.unitPrice != null ? Number(item.unitPrice).toLocaleString() : '',
                'Quantity': item?.quantity != null ? Number(item.quantity).toLocaleString() : '',
                'Amount': item?.amount != null ? Number(item.amount).toLocaleString() : '',
            }));
        });

        if (!data.length) return null;

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, 'Applications');
        XLSX.writeFile(wb, 'assigned-eacop-applications.xlsx');
    };



    const handleView = (app) => {
        setNewRecords((prev) => prev.filter((id) => id !== app.instanceId));
        if (onView) {
            onView(app);
        } else {
            navigate(`/everification/${app.referenceNo}`);
        }
    };

    if (loading) {
        return (
            <Box sx={{ textAlign: 'center', mt: 5 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ textAlign: 'center', mt: 5 }}>
                <Typography color="error">{error}</Typography>
                <Button sx={{ mt: 2 }} onClick={() => window.location.reload()}>
                    Retry
                </Button>
            </Box>
        );
    }

    return (
        <Box sx={{ p: 1 }}>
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
                <FormControl sx={{ minWidth: 350 }} size="small">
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
                        <MenuItem value="CONTRACTOR_VERIFIED">Contractor Verified</MenuItem>
                        <MenuItem value="CONTRACTOR_REJECTED">Contractor Rejected</MenuItem>
                        <MenuItem value="CONFIRMED">Confirmed</MenuItem>
                        <MenuItem value="RECOMMENDED">Recommended</MenuItem>
                        <MenuItem value="NOT_RECOMMENDED">Not Recommended</MenuItem>
                        <MenuItem value="VERIFIED">Verified</MenuItem>
                        <MenuItem value="CLARIFICATION_REQUESTED">Clarification Requested</MenuItem>
                        <MenuItem value="RE_VERIFIED">Re-Verified</MenuItem>
                        <MenuItem value="REJECTED">Rejected</MenuItem>
                        <MenuItem value="APPROVED">Approved</MenuItem>
                    </Select>
                </FormControl>
                <Typography variant="h6" fontWeight={700} color="primary">
                    MY APPLICATIONS TABLE
                </Typography>


                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 2,
                        flexGrow: 1,
                        justifyContent: { xs: 'flex-start', md: 'flex-end' },
                    }}
                >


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
                    >
                        Clear Filters
                    </Button>
                    <Tooltip title="Export to Excel">
                        <IconButton
                            color="success"
                            onClick={handleExportExcel}
                            sx={{ p: 0.5 }}
                        >
                            <DescriptionIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>


            <TableContainer component={Paper}
                sx={{
                    borderRadius: 1,
                    boxShadow: 2,
                    overflow: 'hidden',
                }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{
                            background: '#e3f2fd',
                            fontSize: 6,
                            height: 10,
                            fontWeight: 400,
                            letterSpacing: 0.2,
                            borderBottom: '2px solid #90caf9',
                            color: '#184488'
                        }}>
                            {[
                                'Reference No',
                                'Application Purpose',
                                'Name',
                                'Created On',
                                'Status',
                                'Action',
                            ].map((h, idx) => (
                                <TableCell
                                    key={h}
                                    sx={{
                                        fontWeight: 'bold',
                                        textTransform: 'uppercase',
                                        letterSpacing: 0.4,
                                        py: 1.5,
                                        borderRight:
                                            idx < 5 ? '1px solid rgba(0,0,0,0.1)' : 'none',
                                    }}
                                >
                                    {h}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {!filteredApplications.length && (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
                                    align="center"
                                    sx={{ py: 3 }}
                                >
                                    No applications found.
                                </TableCell>
                            </TableRow>
                        )}

                        {filteredApplications
                            .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
                            .map((app, idx) => (
                                <TableRow
                                    key={app.instanceId}
                                    hover
                                    sx={{
                                        backgroundColor:
                                            idx % 2 === 0
                                                ? theme.palette.background.default
                                                : theme.palette.action.hover,
                                        '&:hover': {
                                            backgroundColor: theme.palette.action.selected,
                                        },
                                    }}
                                >

                                    <TableCell sx={{ py: 0.5 }}>
                                        {app.referenceNo || '—'}
                                        {/* {newRecords.includes(app.instanceId) && (
                                            <Grow in timeout={500}>
                                                <Chip
                                                    label="NEW"
                                                    size="small"
                                                    color="info"
                                                    sx={{ ml: 1, height: 22 }}
                                                />
                                            </Grow>
                                        )} */}
                                    </TableCell>


                                    <TableCell sx={{ py: 0.5 }}>
                                        {(formatEnumLabel(app.applicationPurpose) || '').toUpperCase()}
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
                                            {
                                            ...{
                                                ...getStatusChipProps(app.status),
                                                label: getStatusChipProps(app.status).label?.toUpperCase(),
                                            }
                                            }
                                            sx={{ borderRadius: '16px' }}
                                        />
                                    </TableCell>


                                    <TableCell
                                        sx={{
                                            border: '1px solid #C6D4EB',
                                            py: 1.5,
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                color: 'primary.main',
                                                cursor: 'pointer',
                                                '&:hover': {
                                                    textDecoration: 'underline',
                                                },
                                            }}
                                            onClick={() => handleView(app)}
                                        >
                                            <VisibilityIcon fontSize="small" sx={{ mr: 0.5 }} />
                                            View
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ))}
                    </TableBody>
                </Table>
            </TableContainer>


            <TablePagination
                component="div"
                count={filteredApplications.length}
                page={page}
                onPageChange={(_, p) => setPage(p)}
                rowsPerPage={ROWS_PER_PAGE}
                rowsPerPageOptions={[5, 10, 20]}
                sx={{ '.MuiTablePagination-toolbar': { pl: 0, pr: 1 } }}
            />


            <Divider
                sx={{
                    my: 3,
                    height: '3px',
                    background:
                        'linear-gradient(to right, #90caf9, #e3f2fd, #90caf9)',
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
