import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Button,
    CircularProgress
} from '@mui/material';
import useAuth from 'hooks/useAuth';
import { getTasksByAssignee } from '../VerificationApis'; // ← correct relative path
import { useNavigate } from 'react-router-dom';

const AssignedTasksTable = ({ onView }) => {
    const { state } = useAuth();
    const username = state.user?.username;
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!username) {
            setError('No logged-in user');
            return;
        }
        const ac = new AbortController();
        (async () => {
            try {
                setLoading(true);
                setError('');
                const list = await getTasksByAssignee(username, ac.signal);
                setTasks(list);
            } catch {
                setError('Failed to load tasks');
            } finally {
                setLoading(false);
            }
        })();
        return () => ac.abort();
    }, [username]);

    const handleClick = (taskId) => {
        // If parent gave us an onView, use it; otherwise default to navigate
        if (typeof onView === 'function') {
            onView(taskId);
        } else {
            navigate(`/verifications/tasks/${taskId}`);
        }
    };

    if (loading) return <Box textAlign="center" mt={4}><CircularProgress /></Box>;
    if (error) return <Box textAlign="center" mt={4}><Typography color="error">{error}</Typography></Box>;

    return (
        <Box>
            <Typography variant="h6" gutterBottom>
                Tasks Assigned to <strong>{username}</strong>
            </Typography>
            <TableContainer component={Paper} sx={{ mb: 2 }}>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            {['Name', 'Description', 'Owner', 'Assignee', 'Action'].map(h => (
                                <TableCell key={h} sx={{ fontWeight: 600 }}>{h}</TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {tasks.length === 0
                            ? <TableRow><TableCell colSpan={5} align="center">No tasks found</TableCell></TableRow>
                            : tasks.map(t => (
                                <TableRow key={t.id} hover>
                                    <TableCell>{t.name}</TableCell>
                                    <TableCell>{t.description}</TableCell>
                                    <TableCell>{t.owner}</TableCell>
                                    <TableCell>{t.assignee}</TableCell>
                                    <TableCell>
                                        <Button
                                            size="small"
                                            variant="contained"
                                            onClick={() => handleClick(t.id)}
                                        >
                                            View
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        }
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default AssignedTasksTable;
