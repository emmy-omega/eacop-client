import React, { useState, useEffect, useMemo, forwardRef } from 'react';
import {
    Box,
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Grid,
    Card,
    CardContent,
    Button,
    TextField,
    InputAdornment,
    Paper,
    Switch,
    Dialog,
    DialogTitle, FormControl, InputLabel, Select, Snackbar, Chip, MenuItem,
    DialogContent,
    DialogActions,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    Tooltip,
    Slide,
    useTheme,
    alpha
} from '@mui/material';
import {
    People as PeopleIcon,
    Group as GroupIcon,
    VerifiedUser as VerifiedUserIcon,
    InfoOutlined as InfoOutlinedIcon,
    Add as AddIcon,
    GetApp as DownloadIcon,
    Search as SearchIcon,
    Visibility as VisibilityIcon
} from '@mui/icons-material';
import {
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip as ReTooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';
import pipelineBg from 'assets/images/eacop_client_background_image.png';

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

// Whitelist of realm roles
const REALM_ROLES = [
    'EACOP_L1_Client',
    'EACOP_L2_Client',
    'EACOP_approver',
    'admin',
    'approver',
    'verifier'
];

const Transition = forwardRef((props, ref) => <Slide direction="up" ref={ref} {...props} />);

export default function UraUsersDashboard() {
    const theme = useTheme();
    const [users, setUsers] = useState([]);
    const [allRoles, setAllRoles] = useState([]);
    const [allGroups, setAllGroups] = useState([]);
    const [search, setSearch] = useState(localStorage.getItem('uraUsersSearch') || '');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmUser, setConfirmUser] = useState(null);
    const [confirmType, setConfirmType] = useState('');
    const [detailOpen, setDetailOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [editedRoles, setEditedRoles] = useState([]);
    const [editedGroups, setEditedGroups] = useState([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    // Load data
    useEffect(() => {
        async function loadAll() {
            try {
                const rawUsers = await fetchGroupedUsers();
                const withGroups = await Promise.all(
                    rawUsers.map(async (u) => {
                        const groups = await fetchUserGroups(u.username);
                        const filteredRoles = Array.isArray(u.roles)
                            ? u.roles.filter((r) => REALM_ROLES.includes(r))
                            : [];
                        return { ...u, groups, roles: filteredRoles, active: !!u.active };
                    })
                );
                setUsers(withGroups);

                const [rolesList, groupsList] = await Promise.all([
                    fetchAvailableRoles(),
                    fetchAvailableGroups()
                ]);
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
        localStorage.setItem('uraUsersSearch', v);
        setPage(0);
    };

    // Filter users
    const filtered = useMemo(
        () =>
            users.filter((u) => {
                const t = search.toLowerCase();
                return (
                    u.username.toLowerCase().includes(t) ||
                    u.email.toLowerCase().includes(t) ||
                    (u.firstName || '').toLowerCase().includes(t)
                );
            }),
        [users, search]
    );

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

    // Detail modal
    const openDetail = (u) => {
        setSelectedUser(u);
        setEditedRoles(u.roles);
        setEditedGroups(u.groups);
        setDetailOpen(true);
    };
    const closeDetail = () => setDetailOpen(false);

    // Role/group edits
    const handleRemoveRole = async (r) => {
        try {
            await removeRole({ username: selectedUser.username, role: r });
            setEditedRoles((rs) => rs.filter((x) => x !== r));
            setSnackbar({ open: true, message: 'Role removed', severity: 'success' });
        } catch {
            setSnackbar({ open: true, message: 'Remove failed', severity: 'error' });
        }
    };
    const handleAssignRole = async (r) => {
        try {
            await assignRole({ username: selectedUser.username, role: r });
            setEditedRoles((rs) => [...new Set([...rs, r])]);
            setSnackbar({ open: true, message: 'Role assigned', severity: 'success' });
        } catch {
            setSnackbar({ open: true, message: 'Assign failed', severity: 'error' });
        }
    };
    const handleRemoveGroup = async (g) => {
        try {
            await removeGroup({ username: selectedUser.username, group: g });
            setEditedGroups((gs) => gs.filter((x) => x !== g));
            setSnackbar({ open: true, message: 'Group removed', severity: 'success' });
        } catch {
            setSnackbar({ open: true, message: 'Remove failed', severity: 'error' });
        }
    };
    const handleAssignGroup = async (g) => {
        try {
            await assignGroup({ username: selectedUser.username, group: g });
            setEditedGroups((gs) => [...new Set([...gs, g])]);
            setSnackbar({ open: true, message: 'Group assigned', severity: 'success' });
        } catch {
            setSnackbar({ open: true, message: 'Assign failed', severity: 'error' });
        }
    };

    // CSV export
    const exportCSV = () => {
        const header = ['Username', 'Email', 'First Name', 'Groups', 'Roles', 'Status'];
        const rows = users.map((u) => [
            u.username,
            u.email,
            u.firstName || '',
            u.groups.join(';'),
            u.roles.join(';'),
            u.active ? 'Active' : 'Disabled'
        ]);
        const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'ura_users.csv';
        a.click();
    };

    // Statistics
    const totalUsers = users.length;
    const activeUsers = users.filter((u) => u.active).length;
    const inactiveUsers = totalUsers - activeUsers;
    const uniqueGroups = new Set(users.flatMap((u) => u.groups)).size;

    // Chart data
    const roleDistribution = REALM_ROLES.map((role) => ({
        name: role,
        value: users.filter((u) => u.roles.includes(role)).length
    }));
    const groupCounts = allGroups.map((group) => ({
        name: group,
        value: users.filter((u) => u.groups.includes(group)).length
    }));

    // Card hover style
    const buildCardSx = (bg) => ({
        display: 'flex',
        alignItems: 'center',
        p: 2,
        color: 'common.white',
        bgcolor: bg,
        transition: 'transform 0.3s, box-shadow 0.3s',
        '&:hover': { transform: 'translateY(-8px)', boxShadow: theme.shadows[6] }
    });

    return (
        <Box sx={{ position: 'relative', minHeight: '100vh', bgcolor: 'background.default' }}>
            {/* Background overlay */}
            <Box
                component="img"
                src={pipelineBg}
                alt=""
                sx={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.1,
                    zIndex: -1
                }}
            />

            {/* App Bar */}
            <AppBar position="static" color="primary">
                <Toolbar>
                    <Box component="img" src={URALogo} alt="URA Logo" sx={{ height: 40, mr: 2 }} />
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        URA User Management Dashboard
                    </Typography>
                    <Tooltip title="Overview">
                        <IconButton color="inherit">
                            <InfoOutlinedIcon />
                        </IconButton>
                    </Tooltip>
                </Toolbar>
            </AppBar>

            <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, mx: 'auto' }}>
                {/* Summary Cards */}
                <Grid container spacing={3} mb={4}>
                    {[
                        {
                            label: 'Total Users',
                            value: totalUsers,
                            icon: <PeopleIcon fontSize="large" />,
                            bg: 'info.main'
                        },
                        {
                            label: 'Active Users',
                            value: activeUsers,
                            icon: <VerifiedUserIcon fontSize="large" />,
                            bg: 'success.main'
                        },
                        {
                            label: 'Inactive Users',
                            value: inactiveUsers,
                            icon: <PeopleIcon fontSize="large" />,
                            bg: 'warning.main'
                        },
                        {
                            label: 'Unique Groups',
                            value: uniqueGroups,
                            icon: <GroupIcon fontSize="large" />,
                            bg: 'secondary.main'
                        }
                    ].map((card) => (
                        <Grid item xs={12} sm={6} md={3} key={card.label}>
                            <Card sx={buildCardSx(card.bg)}>
                                <Box sx={{ mr: 2 }}>{card.icon}</Box>
                                <Box>
                                    <Typography variant="subtitle2" gutterBottom>
                                        {card.label}
                                    </Typography>
                                    <Typography variant="h4" fontWeight={700}>
                                        {card.value}
                                    </Typography>
                                </Box>
                            </Card>
                        </Grid>
                    ))}
                </Grid>

                {/* Charts */}
                <Grid container spacing={3} mb={4}>
                    <Grid item xs={12} md={6} lg={4}>
                        <Card sx={{ p: 2, height: 300 }}>
                            <Typography variant="h6" gutterBottom>
                                Role Distribution
                            </Typography>
                            <ResponsiveContainer width="100%" height="85%">
                                <PieChart>
                                    <Pie
                                        data={roleDistribution}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={80}
                                        label
                                    >
                                        {roleDistribution.map((_, idx) => (
                                            <Cell
                                                key={idx}
                                                fill={
                                                    ['#42a5f5', '#66bb6a', '#ffa726', '#ab47bc', '#ef5350', '#26c6da'][
                                                    idx % 6
                                                    ]
                                                }
                                            />
                                        ))}
                                    </Pie>
                                    <ReTooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={6} lg={4}>
                        <Card sx={{ p: 2, height: 300 }}>
                            <Typography variant="h6" gutterBottom>
                                Group Memberships
                            </Typography>
                            <ResponsiveContainer width="100%" height="85%">
                                <BarChart data={groupCounts}>
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <ReTooltip />
                                    <Bar dataKey="value" fill={theme.palette.info.main} barSize={30} />
                                </BarChart>
                            </ResponsiveContainer>
                        </Card>
                    </Grid>

                    <Grid item xs={12} lg={4}>
                        <Card
                            sx={{
                                p: 2,
                                height: 300,
                                position: 'relative',
                                overflow: 'hidden',
                                bgcolor: 'warning.light'
                            }}
                        >
                            <Typography variant="h6">Quick Actions</Typography>
                            <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    sx={{ bgcolor: 'info.main', '&:hover': { bgcolor: 'info.dark' } }}
                                >
                                    Add New User
                                </Button>
                                <Button
                                    variant="outlined"
                                    startIcon={<DownloadIcon />}
                                    onClick={exportCSV}
                                    sx={{
                                        borderColor: 'info.main',
                                        color: 'info.main',
                                        '&:hover': { bgcolor: alpha(theme.palette.info.main, 0.1) }
                                    }}
                                >
                                    Export CSV
                                </Button>
                            </Box>
                        </Card>
                    </Grid>
                </Grid>

                {/* Search & Table */}
                <Paper sx={{ p: 2, mb: 4, backgroundColor: 'background.paper' }} elevation={3}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <TextField
                            placeholder="Search users by name or email…"
                            value={search}
                            onChange={handleSearchChange}
                            size="small"
                            fullWidth
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon color="action" />
                                    </InputAdornment>
                                )
                            }}
                        />
                    </Box>
                    <TableContainer>
                        <Table size="small">
                            <TableHead sx={{ backgroundColor: alpha(theme.palette.primary.light, 0.2) }}>
                                <TableRow>
                                    {[
                                        'Username',
                                        'Email',
                                        'Name',
                                        'Groups',
                                        'Roles',
                                        'Status',
                                        'Actions'
                                    ].map((h) => (
                                        <TableCell key={h} sx={{ fontWeight: 600 }}>
                                            {h}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filtered
                                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                    .map((u) => (
                                        <TableRow key={u.username} hover>
                                            <TableCell>{u.username}</TableCell>
                                            <TableCell>{u.email}</TableCell>
                                            <TableCell>
                                                {u.firstName} {u.lastName}
                                            </TableCell>
                                            <TableCell>
                                                {u.groups.map((g) => (
                                                    <Chip
                                                        key={g}
                                                        label={g}
                                                        size="small"
                                                        sx={{ mr: 0.5, mb: 0.5 }}
                                                    />
                                                ))}
                                            </TableCell>
                                            <TableCell>
                                                {u.roles.map((r) => (
                                                    <Chip
                                                        key={r}
                                                        label={r}
                                                        color="success"
                                                        size="small"
                                                        sx={{ mr: 0.5, mb: 0.5 }}
                                                    />
                                                ))}
                                            </TableCell>
                                            <TableCell>
                                                <Switch
                                                    size="small"
                                                    checked={u.active}
                                                    onChange={() => promptToggle(u)}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Tooltip title="View Details">
                                                    <IconButton size="small" onClick={() => openDetail(u)}>
                                                        <VisibilityIcon />
                                                    </IconButton>
                                                </Tooltip>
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
                        onRowsPerPageChange={(e) => {
                            setRowsPerPage(parseInt(e.target.value, 10));
                            setPage(0);
                        }}
                        rowsPerPageOptions={[5, 10, 25]}
                    />
                </Paper>

                {/* Confirm Dialog */}
                <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} TransitionComponent={Transition}>
                    <DialogTitle>{confirmType === 'enable' ? 'Enable' : 'Disable'} User</DialogTitle>
                    <DialogContent>
                        Are you sure you want to {confirmType} <b>{confirmUser?.username}</b>?
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
                        <Button onClick={handleConfirm} color="primary">
                            Confirm
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Detail Dialog */}
                <Dialog fullWidth maxWidth="sm" open={detailOpen} onClose={closeDetail} TransitionComponent={Transition}>
                    <DialogTitle>User Details: {selectedUser?.username}</DialogTitle>
                    <DialogContent dividers>
                        <Box mb={2}>
                            <Typography variant="subtitle2">Email</Typography>
                            <Typography>{selectedUser?.email}</Typography>
                        </Box>
                        <Box mb={2}>
                            <Typography variant="subtitle2">Groups</Typography>
                            {editedGroups.map((g) => (
                                <Chip
                                    key={g}
                                    label={g}
                                    onDelete={() => handleRemoveGroup(g)}
                                    sx={{ mr: 0.5, mb: 0.5 }}
                                />
                            ))}
                            <FormControl size="small" sx={{ minWidth: 140, mt: 1 }}>
                                <InputLabel>Add Group</InputLabel>
                                <Select value="" onChange={(e) => handleAssignGroup(e.target.value)}>
                                    {allGroups
                                        .filter((g) => !editedGroups.includes(g))
                                        .map((g) => (
                                            <MenuItem key={g} value={g}>
                                                {g}
                                            </MenuItem>
                                        ))}
                                </Select>
                            </FormControl>
                        </Box>
                        <Box mb={2}>
                            <Typography variant="subtitle2">Roles</Typography>
                            {editedRoles.map((r) => (
                                <Chip
                                    key={r}
                                    label={r}
                                    color="primary"
                                    onDelete={() => handleRemoveRole(r)}
                                    sx={{ mr: 0.5, mb: 0.5 }}
                                />
                            ))}
                            <FormControl size="small" sx={{ minWidth: 140, mt: 1 }}>
                                <InputLabel>Add Role</InputLabel>
                                <Select value="" onChange={(e) => handleAssignRole(e.target.value)}>
                                    {allRoles
                                        .filter((r) => !editedRoles.includes(r))
                                        .map((r) => (
                                            <MenuItem key={r} value={r}>
                                                {r}
                                            </MenuItem>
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
                    onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
                    message={snackbar.message}
                />
            </Box>
        </Box>
    );
}
