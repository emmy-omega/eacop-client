import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    CircularProgress,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    TablePagination,
    Button
} from '@mui/material';
import { getAllTasks } from '../VerificationApis';
import { useAuth0 } from 'contexts/Auth0Context';

const DEFAULT_ROWS_PER_PAGE = 10;

const AssignedTasksTable = ({ onView }) => {
    const { user } = useAuth0();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

    useEffect(() => {
        const controller = new AbortController();

        const load = async () => {
            try {
                setLoading(true);
                const all = await getAllTasks(controller.signal);
                const mine = all.filter((t) => t.assignee === user?.username);
                setTasks(mine);
                setError('');
            } catch (e) {
                console.error(e);
                setError('Could not load tasks');
            } finally {
                setLoading(false);
            }
        };

        load();
        return () => controller.abort();
    }, [user]);

    const handleChangePage = (_, newPage) => setPage(newPage);
    const handleChangeRowsPerPage = (e) => {
        setRowsPerPage(parseInt(e.target.value, 10));
        setPage(0);
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" mt={4}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Typography color="error" align="center" mt={4}>
                {error}
            </Typography>
        );
    }

    if (tasks.length === 0) {
        return (
            <>
                my tasks as per endpoint:<b>trial</b>
                <Typography align="center" mt={4}>
                    You have no assigned tasks.
                </Typography>
            </>
        );
    }

    return (
        <Paper elevation={2}>
            <TableContainer>
                <Table>
                    <TableHead>
                        <TableRow
                            sx={{

                                background: `linear-gradient(
        90deg,
        ${theme.palette.primary.light} 0%,
        ${theme.palette.primary.main} 100%
      )`
                            }}
                        >
                            {[
                                'Task ID',
                                'Name',
                                'Description',
                                'Assignee',
                                'Owner',
                                'Actions'
                            ].map((h, idx) => (
                                <TableCell
                                    key={h}
                                    align={idx === 5 ? 'right' : 'left'}
                                    sx={{
                                        color: '#fff',
                                        fontWeight: 700,
                                        borderRight: '1px solid rgba(255,255,255,0.15)',
                                        '&:last-of-type': { borderRight: 'none' },
                                        textTransform: 'uppercase',
                                        letterSpacing: 0.4
                                    }}
                                >
                                    {h}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {tasks
                            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                            .map((task) => (
                                <TableRow key={task.id}>
                                    <TableCell>{task.id}</TableCell>
                                    <TableCell>{task.name}</TableCell>
                                    <TableCell>{task.description ?? '—'}</TableCell>
                                    <TableCell>{task.assignee ?? '—'}</TableCell>
                                    <TableCell>{task.owner ?? '—'}</TableCell>
                                    <TableCell align="right">
                                        <Button
                                            variant="contained"
                                            size="small"
                                            onClick={() => onView(task)}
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
                count={tasks.length}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                rowsPerPageOptions={[5, 10, 25]}
            />
        </Paper>
    );
};

export default AssignedTasksTable;
