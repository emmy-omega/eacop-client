
import React, { useEffect, useState } from 'react';
import {
    Box, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Paper, Chip, Button,
    TablePagination, CircularProgress, Typography,
    Stack, IconButton, Tooltip
} from '@mui/material';
import {
    Group as GroupIcon,
    Refresh as RefreshIcon,
    HelpOutline as HelpIcon,
    Visibility as VisibilityIcon,
    Download as DownloadIcon,
    PendingActions as PendingIcon,
    CheckCircleOutline as ApprovedIcon
} from '@mui/icons-material';
import useAuth from 'hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { getApplicationsForProcessing } from 'modules/level-1-verification/VerificationApis';

const ROWS_PER_PAGE = 20;

const EacopVerificationTable = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [rows, setRows] = useState([]);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchQueue = async (signal) => {
        if (!user?.username) return;
        try {
            setLoading(true);
            const list = await getApplicationsForProcessing(signal);
            const mine = Array.isArray(list)
                ? list.filter(t => String(t.assignee) === String(user.username))
                : [];
            setRows(mine);
            setError('');
            setPage(0);
        } catch (e) {
            console.error('[EacopVerificationTable] load error', e);
            setError('Could not load your queue – please retry.');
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

    if (loading) {
        return <Box textAlign="center" mt={6}><CircularProgress /></Box>;
    }
    if (error) {
        return (
            <Box textAlign="center" mt={6}>
                <Typography color="error">{error}</Typography>
                <Button startIcon={<RefreshIcon />} sx={{ mt: 2 }} onClick={() => fetchQueue()}>
                    Retry
                </Button>
            </Box>
        );
    }

    return (
        <Box>
            <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 2 }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <GroupIcon color="primary" />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Tasks for <strong>{user.username}</strong>
                    </Typography>
                </Box>
                <Box>
                    <Tooltip title="Refresh">
                        <IconButton onClick={() => fetchQueue()}>
                            <RefreshIcon />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Help">
                        <IconButton onClick={() => alert('These are tasks assigned to you.')}>
                            <HelpIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Stack>

            <TableContainer component={Paper} sx={{ mb: 2 }}>
                <Table size="small">
                    <TableHead>
                        <TableRow sx={{ backgroundColor: 'primary.main' }}>
                            {['Task ID', 'Reference', 'Purpose', 'Status', 'Action'].map(h => (
                                <TableCell key={h} sx={{ color: '#fff', fontWeight: 600 }}>
                                    {h}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {rows.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} align="center">
                                    No pending tasks.
                                </TableCell>
                            </TableRow>
                        )}

                        {rows
                            .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
                            .map(t => (
                                <TableRow key={t.id} hover>
                                    <TableCell>{t.id}</TableCell>
                                    <TableCell>{t.application?.referenceNo}</TableCell>
                                    <TableCell>{t.application?.applicationPurpose}</TableCell>
                                    <TableCell>
                                        {t.application?.status === 'Verified' ? (
                                            <Chip
                                                icon={<ApprovedIcon />}
                                                label="Verified"
                                                color="success"
                                                size="small"
                                            />
                                        ) : t.application?.status === 'Rejected' ? (
                                            <Chip
                                                icon={<PendingIcon />}
                                                label="Rejected"
                                                color="error"
                                                size="small"
                                            />
                                        ) : (
                                            <Chip
                                                icon={<PendingIcon />}
                                                label={t.application?.status ?? 'Pending'}
                                                color="warning"
                                                size="small"
                                            />
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            size="small"
                                            startIcon={<VisibilityIcon />}
                                            onClick={() => {
                                                console.log(
                                                    '[AssignedApplicationsTable] View task:',
                                                    t.id,
                                                    JSON.stringify(t, null, 2)
                                                );
                                                navigate(`/verifications/tasks/${t.id}`, { state: t });
                                            }}
                                        >
                                            View
                                        </Button>
                                        <Button
                                            size="small"
                                            startIcon={<DownloadIcon />}
                                            sx={{ ml: 1 }}
                                            onClick={() =>
                                                console.log('[AssignedApplicationsTable] Download app:', t.id)
                                            }
                                        >
                                            Download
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
            />
        </Box>
    );
};

export default EacopVerificationTable;

