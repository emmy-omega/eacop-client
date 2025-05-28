import React, { useEffect, useRef, useState } from 'react';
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
    Grow,
    useTheme
} from '@mui/material';
import * as XLSX from 'xlsx';
import {
    Visibility as VisibilityIcon,
    PendingActions as PendingIcon,
    CheckCircleOutline as ApprovedIcon
} from '@mui/icons-material';
import SearchIcon from '@mui/icons-material/Search';
import useAuth from 'hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Link as RouterLink } from 'react-router-dom';
import { getApplicationsForProcessing } from '../VerificationApis';

const ROWS_PER_PAGE = 20;

const AssignedApplicationsTable = ({ onView, onCount }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const theme = useTheme();

    const [rows, setRows] = useState([]);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const previousRowsRef = useRef([]);
    const [newRecords, setNewRecords] = useState([]);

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

    useEffect(() => {
        if (!user?.username) {
            setLoading(false);
            return;
        }
        const ctrl = new AbortController();
        fetchQueue(ctrl.signal);
        return () => ctrl.abort();
    }, [user.username]);



    useEffect(() => {
        const prevIds = previousRowsRef.current.map(r => r.id);
        const currIds = rows.map(r => r.id);
        const added = currIds.filter(id => !prevIds.includes(id));
        if (added.length) setNewRecords(prev => [...prev, ...added]);
        previousRowsRef.current = rows;
    }, [rows]);


    const normalizedQuery = search.trim().toLowerCase();
    const filteredRows = rows.filter(app => {
        if (!normalizedQuery) return true;
        const text = [
            app.application?.referenceNo,
            app.application?.applicationPurpose,
            app.application?.status,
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
                <Button sx={{ mt: 2 }} onClick={() => fetchQueue()}>
                    Retry
                </Button>
            </Box>
        );

    const handleExportExcel = () => {
        const data = filteredRows.map(a => ({
            'ID No': a.application?.referenceNo,
            Purpose: a.application?.referenceNo,
            Status: a.application?.status || 'Pending',
            Supplier: a.supplierDetails?.legalName ?? ''
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, 'Applications');
        XLSX.writeFile(wb, 'assigned-eacop-applications.xlsx');
    };

    // const handleView = t => {
    //     setNewRecords(prev => prev.filter(id => id !== t.id));
    //     navigate('/verifications/application/${t.application.referenceNo}`,{statue: t});

    //     );
    // };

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
                    label="Search applications…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    variant="outlined"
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
                    Verification Assignments
                </Typography>
                <Button
                    variant="outlined"
                    startIcon={<GetAppIcon />}
                    onClick={handleExportExcel}
                    disabled={!filteredRows.length}
                >
                    Export to Excel
                </Button>
            </Box>


            <TableContainer component={Paper} sx={{ mb: 2 }}>
                <Table >
                    <TableHead>
                        <TableRow sx={{ backgroundColor: 'primary.main' }}>
                            {['Reference No', 'Task', 'Purpose', 'Owner', 'Status', 'Action'].map(h => (
                                <TableCell key={h} sx={{ color: '#fff', fontWeight: 600 }}>
                                    {h}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {!filteredRows.length && (
                            <TableRow>
                                <TableCell colSpan={6} align="center">
                                    No pending tasks.
                                </TableCell>
                            </TableRow>
                        )}
                        {filteredRows
                            .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
                            .map((t, idx) => (
                                <TableRow key={t.id} hover>
                                    <TableCell>
                                        {t.application?.referenceNo}
                                        {newRecords.includes(t.id) && (
                                            <Grow in timeout={500}>
                                                <Chip label="NEW" size="small" color="info" sx={{ ml: 1, height: 22 }} />
                                            </Grow>
                                        )}
                                    </TableCell>
                                    <TableCell>{t.name}</TableCell>
                                    <TableCell sx={{ whiteSpace: 'normal', wordWrap: 'break-word', maxWidth: 200 }}>
                                        {t.application?.applicationPurpose}
                                    </TableCell>
                                    <TableCell>{t.owner ?? '—'}</TableCell>
                                    <TableCell>
                                        {t.application?.status === 'Verified' ? (
                                            <Chip icon={<ApprovedIcon />} label="Verified" color="success" size="small" />
                                        ) : t.application?.status === 'Rejected' ? (
                                            <Chip icon={<PendingIcon />} label="Rejected" color="error" size="small" />
                                        ) : (
                                            <Chip icon={<PendingIcon />} label="Pending" color="warning" size="small" />
                                        )}
                                    </TableCell>
                                    <TableCell>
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
        </Paper>
    );
};

export default AssignedApplicationsTable;
