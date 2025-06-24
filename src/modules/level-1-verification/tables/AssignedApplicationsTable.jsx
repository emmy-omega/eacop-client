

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
    InputAdornment, IconButton,
    CircularProgress,
    Typography,
    TextField,Divider,
    Grow, Tooltip,
    useTheme
} from '@mui/material';
import GetAppIcon from '@mui/icons-material/GetApp';
import SearchIcon from '@mui/icons-material/Search';
import {
    Visibility as VisibilityIcon,
    PendingActions as PendingIcon,
    CheckCircleOutline as ApprovedIcon
} from '@mui/icons-material';
import * as XLSX from 'xlsx';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import useAuth from 'hooks/useAuth';
import DescriptionIcon from '@mui/icons-material/Description';
import { getApplicationsForProcessing } from '../VerificationApis';


function formatEnumLabel(enumValue) {
    if (!enumValue) return '—';
    return enumValue
        .toLowerCase()
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

const ROWS_PER_PAGE = 20;

const AssignedApplicationsTable = ({ onCount }) => {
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


    useEffect(() => {
        const ctrl = new AbortController();
        const fetchQueue = async signal => {
            try {
                setLoading(true);
                const list = await getApplicationsForProcessing(signal);
                const mine = list.filter(
                    t => t.assignee?.toString() === user.username.toString()
                );
                setRows(mine);
                setError('');
                setPage(0);
            } catch (e) {
                console.error('[ProcessingQueue] load error', e);
                setError('Could not load processing queue – please retry.');
            } finally {
                setLoading(false);
            }
        };
        if (user?.username) fetchQueue(ctrl.signal);
        return () => ctrl.abort();
    }, [user.username]);


    useEffect(() => {
        const prevIds = previousRowsRef.current.map(r => r.id);
        const currIds = rows.map(r => r.id);
        const added = currIds.filter(id => !prevIds.includes(id));
        if (added.length) setNewRecords(prev => [...prev, ...added]);
        previousRowsRef.current = rows;
    }, [rows]);

    const filteredRows = useMemo(() => {
        return rows.filter(app => {

            const queryMatch = search.trim().toLowerCase();
            if (queryMatch) {
                const text = [
                    app.application?.referenceNo,
                    app.name,
                    app.application?.applicationPurpose,
                    app.supplierDetails?.legalName
                ]
                    .join(' ')
                    .toLowerCase();
                if (!text.includes(queryMatch)) return false;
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
    }, [rows, search, dateFrom, dateTo]);


    useEffect(() => {
        if (onCount) onCount(filteredRows.length);
    }, [filteredRows, onCount]);


    useEffect(() => {
        setPage(0);
    }, [search, dateFrom, dateTo]);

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

    if (loading)
        return (
            <Box sx={{ textAlign: 'center', mt: 5 }}>
                <CircularProgress />
            </Box>
        );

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
                    label="Search by ReferenceNo…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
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
                <Typography variant="h6" fontWeight={700} color="primary">
                    VERIFICATION ASSIGNMENTS
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <TextField
                        label="From Date"
                        type="date"
                        size="small"
                        InputLabelProps={{ shrink: true }}
                        value={dateFrom}
                        onChange={e => setDateFrom(e.target.value)}
                    />
                    <TextField
                        label="To Date"
                        type="date"
                        size="small"
                        InputLabelProps={{ shrink: true }}
                        value={dateTo}
                        onChange={e => setDateTo(e.target.value)}
                    />
                    <Button
                        variant="contained"
                        onClick={() => {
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
                        <TableRow  sx={{
                                    background: '#e3f2fd',
                                    fontSize: 6,
                                    height: 10,
                                    fontWeight: 400,
                                    letterSpacing: 0.2,
                                    borderBottom: '2px solid #90caf9',
                                    color: '#184488'
                                }}>
                            {['Reference No', 'Task', 'Purpose', 'Owner', 'Status', 'Action'].map(h => (
                                <TableCell key={h} sx={{ color: '#000000', fontWeight: 'bold' }}>
                                    {h}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {!filteredRows.length && (
                            <TableRow>
                                <TableCell colSpan={6} align="center">
                                    No Applications found.
                                </TableCell>
                            </TableRow>
                        )}
                        {filteredRows
                            .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
                            .map((t, idx) => (
                                <TableRow
                                    key={t.id}
                                    sx={{
                                        backgroundColor:
                                            idx % 2 === 0
                                                ? theme.palette.background.default
                                                : theme.palette.action.hover,
                                        '&:hover': { backgroundColor: theme.palette.action.selected },
                                    }}
                                >
                                    <TableCell sx={{ py: 1 }}>
                                        {t.application?.referenceNo}
                                        {/* {newRecords.includes(t.id) && (
                                            <Grow in timeout={500}>
                                                <Chip label="NEW" size="small" color="info" sx={{ ml: 1 }} />
                                            </Grow>
                                        )} */}
                                    </TableCell>
                                    <TableCell sx={{ py: 1 }}>
                                        {t.name?.toUpperCase()}
                                    </TableCell>
                                    <TableCell sx={{ py: 1, maxWidth: 350 }}>
                                        {formatEnumLabel(t.application?.applicationPurpose).toUpperCase()}
                                    </TableCell>
                                    <TableCell
                                        sx={{
                                            py: 1,
                                            whiteSpace: 'normal',
                                            wordBreak: 'break-word'
                                        }}
                                    >
                                        {t.owner ?? '—'}
                                    </TableCell>
                                    <TableCell sx={{ py: 1 }}>
                                        {t.application?.status === 'SUBMITTED' ? (
                                            <Chip

                                                variant="outlined"
                                                label="SUBMITTED"
                                                sx={{ borderRadius: '16px' }}
                                                color="info"
                                                size="small"
                                            />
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
                                                label="Pending"
                                                color="warning"
                                                size="small"
                                            />
                                        )}
                                    </TableCell>
                                    <TableCell sx={{
                                        border: '1px solid #C6D4EB',
                                        py: 0.5,
                                    }}>
                                        <Button
                                            size="small"
                                            component={RouterLink}
                                            to={`/verifications/application/${t.application.referenceNo}`}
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
            
        </Box>
    );
};

export default AssignedApplicationsTable;
