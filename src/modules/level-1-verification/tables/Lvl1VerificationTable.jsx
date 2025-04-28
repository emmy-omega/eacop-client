/* ─────────────────────────────────────────────────────────
   src/tables/Lvl1VerificationTable.jsx
   – loads every backend page once, paginates in-memory
   ───────────────────────────────────────────────────────── */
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
import { getAllApplications } from '../VerificationApis';

const rowsPerPage = 20;

const Lvl1VerificationTable = ({ onView }) => {
    const [rows, setRows] = useState([]);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    /* ----- initial load (will fetch every backend page) ----- */
    useEffect(() => {
        const abort = new AbortController();
        load(abort.signal);
        return () => abort.abort();
    }, []);

    const load = async (signal) => {
        try {
            setLoading(true);
            const list = await getAllApplications({}, signal);
            console.log('Aggregated applications ►', list);
            setRows(list);
            setError('');
        } catch (e) {
            console.error(e);
            setError('Could not load applications – check network & retry.');
        } finally {
            setLoading(false);
        }
    };

    /* ---------------- states ---------------- */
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
                <Button sx={{ mt: 2 }} onClick={() => load()}>
                    Retry
                </Button>
            </Box>
        );

    /* ---------------- table ---------------- */
    return (
        <Box>
            <TableContainer component={Paper} sx={{ mb: 2 }}>
                <Table size="small">
                    <TableHead>
                        <TableRow sx={{ backgroundColor: 'primary.main' }}>
                            {['ID', 'PURPOSE', 'STATUS', 'SUPPLIER', 'ACTION'].map((h) => (
                                <TableCell
                                    key={h}
                                    sx={{ color: '#fff', fontWeight: 600 }}
                                >
                                    {h}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {rows.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} align="center">
                                    No applications
                                </TableCell>
                            </TableRow>
                        )}

                        {rows
                            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                            .map((r) => (
                                <TableRow key={r.instanceId} hover>
                                    <TableCell>{r.referenceNo}</TableCell>
                                    <TableCell>{r.applicationPurpose}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={r.applicationStatus ?? 'Pending'}
                                            size="small"
                                            color={
                                                r.applicationStatus === 'Verified'
                                                    ? 'success'
                                                    : r.applicationStatus === 'Rejected'
                                                        ? 'error'
                                                        : 'warning'
                                            }
                                        />
                                    </TableCell>
                                    <TableCell>
                                        {r.supplierDetails?.legalName ?? '—'}
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            size="small"
                                            variant="contained"
                                            onClick={() => onView(r)}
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
                rowsPerPage={rowsPerPage}
                rowsPerPageOptions={[]}
            />
        </Box>
    );
};

export default Lvl1VerificationTable;
