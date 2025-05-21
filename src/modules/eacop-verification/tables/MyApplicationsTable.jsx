// src/modules/level-1-verification/tables/MyApplicationsTable.jsx
import React, { useEffect, useState } from 'react';
import {
    Box, Table, TableBody, TableCell, TableContainer, TableHead,
    TableRow, Paper, Chip, Button, TablePagination, CircularProgress,
    Typography, Stack, IconButton, Tooltip
} from '@mui/material';
import {
    Refresh as RefreshIcon,
    Visibility as VisibilityIcon,
    Download as DownloadIcon,
    PendingActions as PendingIcon,
    CheckCircleOutline as ApprovedIcon,
    Cancel as RejectedIcon
} from '@mui/icons-material';
import { useAuth0 } from 'contexts/Auth0Context';
import { getAllApplications } from 'modules/level-1-verification/VerificationApis';

const ROWS_PER_PAGE = 20;

export default function MyApplicationsTable({ allApplications = [], searchQ = '', onView }) {
    const {
        state: { user }
    } = useAuth0();

    /* —— local filter —— */
    const mine = allApplications.filter(
        a =>
            String(a.createdBy) === String(user.username) &&
            (a.referenceNo?.toLowerCase().includes(searchQ.toLowerCase()) ||
                a.applicationPurpose?.toLowerCase().includes(searchQ.toLowerCase()))
    );

    const [page, setPage] = useState(0);

    if (!user?.username)
        return (
            <Typography color="error" sx={{ mt: 3 }}>
                User context missing.
            </Typography>
        );

    return (
        <Box>
            {/* — title bar — */}
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Typography variant="h6" fontWeight={600}>
                    Applications created by <strong>{user.username}</strong>
                </Typography>
                <Tooltip title="Refresh list from server">
                    <span>
                        {/* disabled because data is supplied by parent; keep icon for UI consistency */}
                        <IconButton disabled>
                            <RefreshIcon />
                        </IconButton>
                    </span>
                </Tooltip>
            </Stack>

            {/* — table — */}
            <TableContainer component={Paper} sx={{ mb: 2 }}>
                <Table size="small">
                    <TableHead>
                        <TableRow sx={{ backgroundColor: 'primary.main' }}>
                            {['Reference', 'Purpose', 'Status', 'Action'].map(h => (
                                <TableCell key={h} sx={{ color: '#fff', fontWeight: 600 }}>
                                    {h}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {mine.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} align="center">
                                    No applications found.
                                </TableCell>
                            </TableRow>
                        )}
                        {mine
                            .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
                            .map(a => (
                                <TableRow key={a.id} hover>
                                    <TableCell>{a.referenceNo}</TableCell>
                                    <TableCell>{a.applicationPurpose}</TableCell>
                                    <TableCell>
                                        {a.status === 'Verified' ? (
                                            <Chip
                                                icon={<ApprovedIcon />}
                                                label="Verified"
                                                color="success"
                                                size="small"
                                            />
                                        ) : a.status === 'Rejected' ? (
                                            <Chip
                                                icon={<RejectedIcon />}
                                                label="Rejected"
                                                color="error"
                                                size="small"
                                            />
                                        ) : (
                                            <Chip
                                                icon={<PendingIcon />}
                                                label={a.status ?? 'Pending'}
                                                color="warning"
                                                size="small"
                                            />
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            size="small"
                                            startIcon={<VisibilityIcon />}
                                            onClick={() => onView(a.id)}
                                        >
                                            View
                                        </Button>
                                        <Button
                                            size="small"
                                            startIcon={<DownloadIcon />}
                                            sx={{ ml: 1 }}
                                            onClick={() =>
                                                console.log('[MyApplicationsTable] Download app:', a.id)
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
                count={mine.length}
                page={page}
                onPageChange={(_, p) => setPage(p)}
                rowsPerPage={ROWS_PER_PAGE}
                rowsPerPageOptions={[5, 10, 20]}
            />
        </Box>
    );
}
