import React, { useEffect, useState, useRef } from 'react';
import GetAppIcon from '@mui/icons-material/GetApp';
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
    InputAdornment,
    CircularProgress,
    Typography,
    TextField,
    useTheme,
    Grow
} from '@mui/material';
import * as XLSX from 'xlsx';
import SearchIcon from '@mui/icons-material/Search';
import {
    Visibility as VisibilityIcon,
    PendingActions as PendingIcon,
    CheckCircleOutline as ApprovedIcon
} from '@mui/icons-material';
import useAuth from 'hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { getAllApplications } from '../VerificationApis';

const ROWS_PER_PAGE = 20;

const Lvl1VerificationTable = ({ onView, onCount }) => {
    const { user, isLoggedIn } = useAuth();
    const navigate = useNavigate();
    const theme = useTheme();

    const [rows, setRows] = useState([]);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');


    const previousRowsRef = useRef([]);
    const [newRecords, setNewRecords] = useState([]);
    useEffect(() => {
        if (!isLoggedIn || !user) {
            setLoading(false);
        }
    }, [isLoggedIn, user]);


    useEffect(() => {
        const prevIds = previousRowsRef.current.map(r => r.instanceId);
        const currIds = rows.map(r => r.instanceId);
        const added = currIds.filter(id => !prevIds.includes(id));
        if (added.length) setNewRecords(prev => [...prev, ...added]);
        previousRowsRef.current = rows;
    }, [rows]);


    useEffect(() => {
        if (!user?.username) {
            setLoading(false);
            return;
        }
        const ctrl = new AbortController();
        (async () => {
            try {
                setLoading(true);
                const list = await getAllApplications({}, ctrl.signal);
                const mine = list.filter(
                    app => app.supplierDetails?.tin?.toString() === user.username.toString()
                );
                setRows(mine);
                setError('');
            } catch (e) {
                console.error(e);
                setError('Could not load applications – please retry.');
            } finally {
                setLoading(false);
            }
        })();
        return () => ctrl.abort();
    }, [user.username]);


    const normalizedQuery = search.trim().toLowerCase();
    const filteredRows = rows.filter(app => {
        if (!normalizedQuery) return true;
        const text = [
            app.referenceNo,
            app.applicationPurpose,
            app.applicationStatus,
            app.supplierDetails?.legalName
        ]
            .join(' ')
            .toLowerCase();
        return text.includes(normalizedQuery);
    });


    useEffect(() => {
        if (onCount) onCount(filteredRows.length);
    }, [filteredRows, onCount]);

    useEffect(() => setPage(0), [search]);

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

    const handleExportExcel = () => {
        const data = filteredRows.map(a => ({
            'ID No': a.referenceNo,
            Purpose: a.applicationPurpose,
            Status: a.applicationStatus || 'Pending',
            Supplier: a.supplierDetails?.legalName ?? ''
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, 'Applications');
        XLSX.writeFile(wb, 'my-eacop-applications.xlsx');
    };

    const handleView = app => {
        setNewRecords(prev => prev.filter(id => id !== app.instanceId));
        onView ? onView(app) : navigate(`/everification/${app.referenceNo}`);
    };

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
                <TextField
                    label="Search here"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="EACOP ID Number or Status…"
                    size="small"
                    sx={{ width: 260 }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon color="action" />
                            </InputAdornment>
                        )
                    }}
                />
                <Typography variant="h6" fontWeight={700} color="primary">
                    EACOP Application Submissions
                </Typography>
                <Button variant="outlined" startIcon={<GetAppIcon />} onClick={handleExportExcel}>
                    Export to Excel
                </Button>
            </Box>


            <TableContainer
                sx={{
                    maxHeight: 440,
                    border: '1px solid #C6D4EB',
                    borderRadius: 1,
                    boxShadow: theme.shadows[1],
                    mb: 2,
                    '& .MuiTable-root': { borderCollapse: 'collapse' }
                }}
            >
                <Table >
                    <TableHead>
                        <TableRow sx={{ backgroundColor: 'primary.main' }}>
                            {['ID No', 'Purpose', 'Status', 'Supplier', 'Action'].map(h => (
                                <TableCell
                                    key={h}
                                    sx={{
                                        color: theme.palette.common.white,
                                        fontWeight: 700,
                                        borderRight: '1px solid rgba(255,255,255,0.15)',
                                        textTransform: 'uppercase',
                                        letterSpacing: 0.4,
                                        py: 1.5,
                                        '&:last-of-type': { borderRight: 'none' }
                                    }}
                                >
                                    {h}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {!filteredRows.length && (
                            <TableRow>
                                <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                                    No applications found.
                                </TableCell>
                            </TableRow>
                        )}
                        {filteredRows
                            .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
                            .map((app, idx) => (
                                <TableRow
                                    key={app.instanceId}
                                    hover
                                    sx={{
                                        backgroundColor: idx % 2 ? '#E9F0FA' : '#fff',
                                        '&:hover': { backgroundColor: theme.palette.action.hover }
                                    }}
                                >
                                    <TableCell sx={{ border: '1px solid #C6D4EB', py: 1.5, fontWeight: 500 }}>
                                        {app.referenceNo}
                                        {newRecords.includes(app.instanceId) && (
                                            <Grow in timeout={500}>
                                                <Chip label="NEW" size="small" color="info" sx={{ ml: 1, height: 22 }} />
                                            </Grow>
                                        )}
                                    </TableCell>
                                    <TableCell sx={{ border: '1px solid #C6D4EB', py: 1.5 }}>
                                        {app.applicationPurpose}
                                    </TableCell>
                                    <TableCell sx={{ border: '1px solid #C6D4EB', py: 1.5 }}>
                                        <Chip
                                            label={app.applicationStatus || 'Pending'}
                                            size="small"
                                            icon={
                                                app.applicationStatus === 'Verified' ? (
                                                    <ApprovedIcon fontSize="small" />
                                                ) : (
                                                    <PendingIcon fontSize="small" />
                                                )
                                            }
                                            color={
                                                app.applicationStatus === 'Verified'
                                                    ? 'success'
                                                    : app.applicationStatus === 'Rejected'
                                                        ? 'error'
                                                        : 'warning'
                                            }
                                        />
                                    </TableCell>
                                    <TableCell sx={{ border: '1px solid #C6D4EB', py: 1.5 }}>
                                        {app.supplierDetails?.legalName ?? '—'}
                                    </TableCell>
                                    <TableCell sx={{ border: '1px solid #C6D4EB', py: 1.5 }}>
                                        <Button size="small" startIcon={<VisibilityIcon />} onClick={() => handleView(app)}>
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
        </Paper>
    );
};

export default Lvl1VerificationTable;
