import React, { useState, useEffect, forwardRef } from 'react';
import {
    Box, Paper, TableContainer, Table, TableHead, TableRow, TableCell,
    TableBody, TablePagination, TextField, Chip, Switch, IconButton,
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, Snackbar, Select, MenuItem, InputLabel, FormControl, Slide
} from '@mui/material';
import { Visibility as VisibilityIcon, GetApp as DownloadIcon } from '@mui/icons-material';

import {
    fetchGroupedUsers,
    fetchUserGroups,
    fetchAvailableRoles,
    fetchAvailableGroups,
    enableUser,
    disableUser,
    removeRole,
    assignRole,
    removeGroup,
    assignGroup
} from '../apis/EacopUsersMgtApis';

// Only these six realm roles allowed:
const REALM_ROLES = [
    'EACOP_L1_Client',
    'EACOP_L2_Client',
    'EACOP_approver',
    'admin',
    'approver',
    'verifier'
];

const Transition = forwardRef((props, ref) => <Slide direction="up" ref={ref} {...props} />);

export default function UraUsersTable() {
    // State slices
    const [users, setUsers] = useState([]);
    const [allRoles, setAllRoles] = useState([]);
    const [allGroups, setAllGroups] = useState([]);
    const [search, setSearch] = useState(localStorage.getItem('uraUsersTableSearch') || '');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmUser, setConfirmUser] = useState(null);
    const [confirmType, setConfirmType] = useState(''); // 'enable' | 'disable'

    const [detailOpen, setDetailOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [editedRoles, setEditedRoles] = useState([]);
    const [editedGroups, setEditedGroups] = useState([]);

    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    // Load users & metadata once
    useEffect(() => {
        async function loadAll() {
            try {
                // 1) Fetch users and their groups
                const rawUsers = await fetchGroupedUsers(); // always array
                const withGroups = await Promise.all(
                    rawUsers.map(async (u) => {
                        const groups = await fetchUserGroups(u.username);
                        // Filter each user’s roles to only REALM_ROLES
                        const filteredRoles = Array.isArray(u.roles)
                            ? u.roles.filter((r) => REALM_ROLES.includes(r))
                            : [];
                        return {
                            ...u,
                            groups,
                            roles: filteredRoles,
                            active: !!u.active
                        };
                    })
                );
                setUsers(withGroups);

                // 2) Fetch enums
                const [rolesList, groupsList] = await Promise.all([
                    fetchAvailableRoles(),
                    fetchAvailableGroups()
                ]);
                // Only keep the six realm roles
                setAllRoles(rolesList.filter((r) => REALM_ROLES.includes(r)));
                setAllGroups(groupsList);
            } catch (e) {
                console.error('Error loading data', e);
                setSnackbar({ open: true, message: 'Failed to load data', severity: 'error' });
            }
        }
        loadAll();
    }, []);

    // Search handler
    const handleSearchChange = (e) => {
        const v = e.target.value;
        setSearch(v);
        localStorage.setItem('uraUsersTableSearch', v);
        setPage(0);
    };

    // Filter rows
    const filtered = users.filter((u) => {
        const t = search.toLowerCase();
        return (
            u.username.toLowerCase().includes(t) ||
            u.email.toLowerCase().includes(t) ||
            (u.firstName || '').toLowerCase().includes(t) ||
            u.groups.some((g) => g.toLowerCase().includes(t)) ||
            u.roles.some((r) => r.toLowerCase().includes(t))
        );
    });

    // Enable/disable prompt
    const promptToggle = (u) => {
        setConfirmUser(u);
        setConfirmType(u.active ? 'disable' : 'enable');
        setConfirmOpen(true);
    };
    const handleConfirm = async () => {
        try {
            const fn = confirmType === 'enable' ? enableUser : disableUser;
            await fn(confirmUser.username);
            setUsers((us) =>
                us.map((x) =>
                    x.username === confirmUser.username
                        ? { ...x, active: confirmType === 'enable' }
                        : x
                )
            );
            setSnackbar({ open: true, message: `User ${confirmType}d`, severity: 'success' });
        } catch {
            setSnackbar({ open: true, message: 'Action failed', severity: 'error' });
        } finally {
            setConfirmOpen(false);
        }
    };

    // Detail modal open/close
    const openDetail = (u) => {
        setSelectedUser(u);
        setEditedRoles(u.roles);
        setEditedGroups(u.groups);
        setDetailOpen(true);
    };
    const closeDetail = () => setDetailOpen(false);

    // Role/group edits
    const handleRemoveRole = async (r) => { try { await removeRole({ username: selectedUser.username, role: r }); setEditedRoles(rs => rs.filter(x => x !== r)); setSnackbar({ open: true, message: 'Role removed', severity: 'success' }); } catch { setSnackbar({ open: true, message: 'Remove failed', severity: 'error' }); } };
    const handleAssignRole = async (r) => { try { await assignRole({ username: selectedUser.username, role: r }); setEditedRoles(rs => [...new Set([...rs, r])]); setSnackbar({ open: true, message: 'Role assigned', severity: 'success' }); } catch { setSnackbar({ open: true, message: 'Assign failed', severity: 'error' }); } };
    const handleRemoveGroup = async (g) => { try { await removeGroup({ username: selectedUser.username, group: g }); setEditedGroups(gs => gs.filter(x => x !== g)); setSnackbar({ open: true, message: 'Group removed', severity: 'success' }); } catch { setSnackbar({ open: true, message: 'Remove failed', severity: 'error' }); } };
    const handleAssignGroup = async (g) => { try { await assignGroup({ username: selectedUser.username, group: g }); setEditedGroups(gs => [...new Set([...gs, g])]); setSnackbar({ open: true, message: 'Group assigned', severity: 'success' }); } catch { setSnackbar({ open: true, message: 'Assign failed', severity: 'error' }); } };

    // CSV export
    const exportCSV = () => {
        const header = ['Username', 'Email', 'First Name', 'Groups', 'Roles', 'Status'];
        const rows = users.map((u) => [
            u.username, u.email, u.firstName || '', u.groups.join(';'), u.roles.join(';'), u.active ? 'Active' : 'Disabled'
        ]);
        const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'ura_users.csv';
        a.click();
    };

    return (
        <Box p={2}>
            {/* Search + Export */}
            <Box display="flex" mb={2} alignItems="center">
                <TextField
                    size="small"
                    placeholder="Search users..."
                    value={search}
                    onChange={handleSearchChange}
                    sx={{ mr: 2, flex: 1 }}
                />
                <Button variant="contained" startIcon={<DownloadIcon />} onClick={exportCSV}>
                    Export CSV
                </Button>
            </Box>

            {/* Table */}
            <Paper elevation={3}>
                <TableContainer>
                    <Table size="small">
                        <TableHead sx={{ backgroundColor: '#e3f2fd' }}>
                            <TableRow>
                                {['Username', 'Email', 'First Name', 'Groups', 'Status', 'Actions'].map((h) => (
                                    <TableCell key={h} sx={{ fontWeight: 'bold' }}>{h}</TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((u) => (
                                <TableRow key={u.username}>
                                    <TableCell>{u.username}</TableCell>
                                    <TableCell>{u.email}</TableCell>
                                    <TableCell>{u.firstName}</TableCell>
                                    <TableCell>
                                        {u.groups.map((g) => (
                                            <Chip key={g} label={g} size="small" sx={{ mr: 0.5 }} />
                                        ))}
                                    </TableCell>
                                    <TableCell>
                                        <Switch size="small" checked={u.active} onChange={() => promptToggle(u)} />
                                    </TableCell>
                                    <TableCell align="right">
                                        <IconButton size="small" onClick={() => openDetail(u)}>
                                            <VisibilityIcon fontSize="small" />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
                <TablePagination
                    component="div"
                    count={filtered.length}
                    page={page}
                    rowsPerPage={rowsPerPage}
                    onPageChange={(_, p) => setPage(p)}
                    onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                    rowsPerPageOptions={[5, 10, 25]}
                />
            </Paper>

            {/* Confirm Dialog */}
            <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} TransitionComponent={Transition}>
                <DialogTitle>{confirmType === 'enable' ? 'Enable' : 'Disable'} User</DialogTitle>
                <DialogContent>
                    Are you sure you want to {confirmType} <strong>{confirmUser?.username}</strong>?
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
                    <Button onClick={handleConfirm} color="primary">Confirm</Button>
                </DialogActions>
            </Dialog>

            {/* Detail & Edit Dialog */}
            <Dialog fullWidth maxWidth="md" open={detailOpen} onClose={closeDetail} TransitionComponent={Transition}>
                <DialogTitle>User Details: {selectedUser?.username}</DialogTitle>
                <DialogContent dividers>
                    <Box mb={2}><strong>Email:</strong> {selectedUser?.email}</Box>
                    <Box mb={2}>
                        <strong>Groups:</strong>{' '}
                        {editedGroups.map((g) => (
                            <Chip key={g} label={g} onDelete={() => handleRemoveGroup(g)} sx={{ mr: 0.5 }} />
                        ))}
                        <FormControl size="small" sx={{ minWidth: 140, mt: 1 }}>
                            <InputLabel>Add Group</InputLabel>
                            <Select value="" onChange={(e) => handleAssignGroup(e.target.value)}>
                                {allGroups.filter((g) => !editedGroups.includes(g)).map((g) => (
                                    <MenuItem key={g} value={g}>{g}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>
                    <Box mb={2}>
                        <strong>Roles:</strong>{' '}
                        {editedRoles.map((r) => (
                            <Chip key={r} label={r} color="primary" onDelete={() => handleRemoveRole(r)} sx={{ mr: 0.5 }} />
                        ))}
                        <FormControl size="small" sx={{ minWidth: 140, mt: 1 }}>
                            <InputLabel>Add Role</InputLabel>
                            <Select value="" onChange={(e) => handleAssignRole(e.target.value)}>
                                {allRoles.filter((r) => !editedRoles.includes(r)).map((r) => (
                                    <MenuItem key={r} value={r}>{r}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={closeDetail}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() => setSnackbar(s => ({ ...s, open: false }))}
                message={snackbar.message}
            />
        </Box>
    );
}
