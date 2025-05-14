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
    CircularProgress,
    Typography,
    useTheme
} from '@mui/material';
import {
    Visibility as VisibilityIcon
} from '@mui/icons-material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import { useAuth0 } from 'contexts/Auth0Context';
import { useNavigate } from 'react-router-dom';
import { getAllApplications } from '../VerificationApis';

const ROWS_PER_PAGE = 20;

const Lvl1VerificationTable = ({ onView }) => {
    const { state: { user } } = useAuth0();
    const navigate = useNavigate();
    const [rows, setRows] = useState([]);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const theme = useTheme();


    const previousRowsRef = useRef([]);
    const [newRecords, setNewRecords] = useState([]);


    useEffect(() => {
        const prevIds = previousRowsRef.current.map(r => r.instanceId);
        const currentIds = rows.map(r => r.instanceId);
        const added = currentIds.filter(id => !prevIds.includes(id));
        if (added.length) {
            setNewRecords(prev => [...prev, ...added]);
        }
        previousRowsRef.current = rows;
    }, [rows]);

    const handleView = (app) => {
        setNewRecords(prev => prev.filter(id => id !== app.instanceId));
        if (onView) {
            onView(app);
        } else {
            navigate(`/everification/${app.referenceNo}`);
        }
    };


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
                const filtered = list.filter(
                    app => app.supplierDetails?.tin?.toString() === user.username.toString()
                );
                setRows(filtered);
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

    const handleExportExcel = () => {

        console.log('Export to Excel:', rows);
    };

    return (
        <Paper elevation={3} sx={{ p: 2, borderRadius: 2 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    My Applications to EACOP: <Box component="span" fontWeight={600}>{user.username}</Box>
                </Typography>
                <Button
                    variant="outlined"
                    startIcon={<GetAppIcon />}
                    onClick={handleExportExcel}
                >
                    Export to Excel
                </Button>
            </Box>

            {/* Table */}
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
                        <TableRow
                            sx={{ backgroundColor: 'primary.main' }}
                        >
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
                        {rows.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                                    No applications found.
                                </TableCell>
                            </TableRow>
                        )}

                        {rows
                            .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
                            .map((app, idx) => (
                                <TableRow
                                    key={app.instanceId}
                                    hover
                                    sx={{
                                        backgroundColor: idx % 2 ? '#E9F0FA' : '#fff',
                                        '&:hover': {
                                            backgroundColor: theme.palette.action.hover
                                        }
                                    }}
                                >

                                    <TableCell
                                        sx={{ border: '1px solid #C6D4EB', py: 1.5, fontWeight: 500 }}
                                    >
                                        {app.referenceNo}
                                        {newRecords.includes(app.instanceId) && (
                                            <Chip
                                                label="NEW"
                                                size="small"
                                                color="info"
                                                sx={{ ml: 1, height: 22 }}
                                            />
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
                                                app.applicationStatus === 'Verified'
                                                    ? <CheckCircleOutlineIcon fontSize="small" />
                                                    : <PendingActionsIcon fontSize="small" />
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
                                        <Button
                                            size="small"
                                            startIcon={<VisibilityIcon />}
                                            onClick={() => handleView(app)}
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
                count={rows.length}
                page={page}
                onPageChange={(_, p) => setPage(p)}
                rowsPerPage={ROWS_PER_PAGE}
                rowsPerPageOptions={[5, 10, 20]}
                sx={{
                    '.MuiTablePagination-toolbar': {
                        pl: 0,
                        pr: 1
                    }
                }}
            />
        </Paper>
    );
};

export default Lvl1VerificationTable;
