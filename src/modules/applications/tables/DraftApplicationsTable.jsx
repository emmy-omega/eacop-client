// src/pages/DraftApplicationsTable.jsx

import React, { useEffect, useState } from 'react';
import {
    Box,
    Paper,
    Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, TablePagination,
    CircularProgress,
    Typography,
    IconButton
} from '@mui/material';
import { Edit as EditIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import ApplicationsApis from '../apis/ApplicationsApis';

export default function DraftApplicationsTable() {
    const navigate = useNavigate();
    const [rows, setRows] = useState([]);
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(10);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Load only DRAFTED status via your new endpoint
    useEffect(() => {
        async function loadDrafts() {
            setLoading(true);
            try {
                const payload = await ApplicationsApis.getApplicationDrafts({ page: 0, size: 100 });
                // assume payload.content or payload.data holds array
                const drafts = Array.isArray(payload?.content)
                    ? payload.content
                    : payload.data || [];
                setRows(drafts.filter(a => a.status === 'DRAFTED'));
            } catch (e) {
                console.error(e);
                setError('Could not load drafts.');
            } finally {
                setLoading(false);
            }
        }
        loadDrafts();
    }, []);

    if (loading) return (
        <Box textAlign="center" mt={4}>
            <CircularProgress />
        </Box>
    );
    if (error) return (
        <Box textAlign="center" mt={4}>
            <Typography color="error">{error}</Typography>
        </Box>
    );

    const paged = rows.slice(page * size, (page + 1) * size);

    return (
        <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
                My Draft Applications
            </Typography>
            <TableContainer>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            {['Reference No', 'Purpose', 'Saved On', 'Action'].map(h => (
                                <TableCell key={h} sx={{ fontWeight: 600 }}>
                                    {h}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {paged.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center">
                                    No drafts found.
                                </TableCell>
                            </TableRow>
                        ) : paged.map(app => (
                            <TableRow key={app.referenceNo}>
                                <TableCell>{app.referenceNo}</TableCell>
                                <TableCell>{app.applicationPurpose}</TableCell>
                                <TableCell>
                                    {new Date(app.updatedAt || app.createdAt).toLocaleString()}
                                </TableCell>
                                <TableCell>
                                    <IconButton
                                        onClick={() =>
                                            navigate('/applications/new-application', {
                                                state: {
                                                    draft: {
                                                        formData: app,
                                                        activeStep: app.draftStep ?? 0
                                                    }
                                                }
                                            })
                                        }
                                    >
                                        <EditIcon />
                                    </IconButton>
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
                rowsPerPage={size}
                onRowsPerPageChange={e => {
                    setSize(+e.target.value);
                    setPage(0);
                }}
                rowsPerPageOptions={[5, 10, 20]}
            />
        </Paper>
    );
}
