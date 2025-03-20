import React, { useState } from 'react';
import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Button,
    Chip,
    TablePagination
} from '@mui/material';

const EacopVerificationTable = ({ data, onView }) => {
    const [page, setPage] = useState(0);
    const rowsPerPage = 5;

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    return (
        <Box>
            <TableContainer component={Paper}>
                <Table aria-label="eacop verifications table">
                    <TableHead>
                        <TableRow sx={{ backgroundColor: 'primary.main' }}>
                            <TableCell sx={{ fontWeight: 'bold', color: 'white' }}>ID</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', color: 'white' }}>Type</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', color: 'white' }}>Status</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', color: 'white' }}>Date</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', color: 'white' }}>Amount</TableCell>
                            <TableCell sx={{ fontWeight: 'bold', color: 'white' }}>Action</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {data
                            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                            .map((row) => (
                                <TableRow key={row.id}>
                                    <TableCell>
                                        {row.id}{' '}
                                        {row.isNew && (
                                            <Chip label="New" color="primary" size="small" sx={{ ml: 1 }} />
                                        )}
                                    </TableCell>
                                    <TableCell>{row.type}</TableCell>
                                    <TableCell>{row.status}</TableCell>
                                    <TableCell>{row.date}</TableCell>
                                    <TableCell>{row.amount}</TableCell>
                                    <TableCell>
                                        <Button variant="contained" onClick={() => onView(row.id)}>
                                            View
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        {data.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} align="center">
                                    No applications found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
            <TablePagination
                component="div"
                count={data.length}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                rowsPerPageOptions={[]}
            />
        </Box>
    );
};

export default EacopVerificationTable;
