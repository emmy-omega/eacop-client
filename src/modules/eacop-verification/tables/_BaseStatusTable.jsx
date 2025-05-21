
import React, { useState } from 'react';
import {
    Box, Table, TableBody, TableCell, TableContainer, TableHead,
    TableRow, Paper, Button, TablePagination, Chip, Typography
} from '@mui/material';
import {
    Visibility as VisibilityIcon,
    Download as DownloadIcon,
    CheckCircleOutline as ApprovedIcon,
    Cancel as RejectedIcon
} from '@mui/icons-material';

const ROWS_PER_PAGE = 20;


export default function BaseStatusTable({
    allApplications = [],
    searchQ = '',
    onView,
    desiredStatus,
    label
}) {
    const rows = allApplications.filter(
        a =>
            a.status === desiredStatus &&
            (a.referenceNo?.toLowerCase().includes(searchQ.toLowerCase()) ||
                a.applicationPurpose?.toLowerCase().includes(searchQ.toLowerCase()))
    );

    const [page, setPage] = useState(0);

    return (
        <Box>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                {label}
            </Typography>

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
                        {rows.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} align="center">
                                    No records found.
                                </TableCell>
                            </TableRow>
                        )}
                        {rows
                            .slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE)
                            .map(r => (
                                <TableRow key={r.id} hover>
                                    <TableCell>{r.referenceNo}</TableCell>
                                    <TableCell>{r.applicationPurpose}</TableCell>
                                    <TableCell>
                                        {desiredStatus === 'Verified' ? (
                                            <Chip
                                                icon={<ApprovedIcon />}
                                                label="Verified"
                                                color="success"
                                                size="small"
                                            />
                                        ) : (
                                            <Chip
                                                icon={<RejectedIcon />}
                                                label="Rejected"
                                                color="error"
                                                size="small"
                                            />
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            size="small"
                                            startIcon={<VisibilityIcon />}
                                            onClick={() => onView(r.id)}
                                        >
                                            View
                                        </Button>
                                        <Button
                                            size="small"
                                            startIcon={<DownloadIcon />}
                                            sx={{ ml: 1 }}
                                            onClick={() =>
                                                console.log(`[${label}] Download app:`, r.id)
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
}
