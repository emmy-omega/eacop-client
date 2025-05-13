

import React, { useEffect, useState } from 'react';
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
    Typography
} from '@mui/material';
import {
    PendingActions as PendingIcon,
    CheckCircleOutline as ApprovedIcon,
    Visibility as VisibilityIcon,
    Download as DownloadIcon
} from '@mui/icons-material';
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
                    (app) => app.supplierDetails?.tin?.toString() === user.username.toString()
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

    return (
        <Paper>
            my applications to EACOP:<b>{user.username}</b>
            <TableContainer>
                <Table size="small">
                    <TableHead sx={{ backgroundColor: 'primary.main' }}>
                        <TableRow>
                            {['ID No', 'Purpose', 'Status', 'Supplier', 'Action'].map((h) => (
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
                                    No applications found.
                                </TableCell>
                            </TableRow>
                        )}
                        {rows
                            .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
                            .map((app) => (
                                <TableRow key={app.instanceId} hover>
                                    <TableCell>{app.referenceNo}</TableCell>
                                    <TableCell>{app.applicationPurpose}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={app.applicationStatus || 'Pending'}
                                            size="small"
                                            color={
                                                app.applicationStatus === 'Verified'
                                                    ? 'success'
                                                    : app.applicationStatus === 'Rejected'
                                                        ? 'error'
                                                        : 'warning'
                                            }
                                            icon={
                                                app.applicationStatus === 'Verified'
                                                    ? <ApprovedIcon />
                                                    : <PendingIcon />
                                            }
                                        />
                                    </TableCell>
                                    <TableCell>{app.supplierDetails?.legalName ?? '—'}</TableCell>
                                    <TableCell>
                                        <Button
                                            size="small"
                                            startIcon={<VisibilityIcon />}
                                            onClick={() => {
                                                if (onView) {
                                                    return onView(app);
                                                }

                                                navigate(`/everification/${app.referenceNo}`);
                                            }}
                                        >
                                            View
                                        </Button>
                                        <Button
                                            size="small"
                                            startIcon={<DownloadIcon />}
                                            sx={{ ml: 1 }}
                                            onClick={() => console.log('Download', app.referenceNo)}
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
        </Paper>
    );
};

export default Lvl1VerificationTable;
