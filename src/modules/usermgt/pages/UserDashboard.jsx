// src/modules/usermgt/pages/UserDashboard.jsx
import React, { useEffect, useState, useMemo } from 'react';
import {
    Box,
    Typography,
    Grid,
    Paper,
    IconButton,
    Tooltip,
    TextField,
    CircularProgress,
    Card,
    CardActionArea,
    CardContent,
    useTheme,
    alpha
} from '@mui/material';
import TableChartIcon from '@mui/icons-material/TableChart';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import SearchIcon from '@mui/icons-material/Search';
import PeopleIcon from '@mui/icons-material/People';
import GroupIcon from '@mui/icons-material/Group';
import WorkIcon from '@mui/icons-material/Work';
import SettingsIcon from '@mui/icons-material/Settings';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip as ReTooltip, ResponsiveContainer } from 'recharts';

import { fetchGroupedUsers } from '../../usermgt/apis/EacopUsersMgtApis';         // your API util
//import UserTable from '../tables/UserTable';            // your table component
import pipelineMap from 'assets/images/eacop_client_background_image.png';

const cardOpacity = 0.8;
const buildCardSx = theme => ({
    backgroundColor: alpha(theme.palette.common.white, cardOpacity),
    border: `2px solid ${alpha(theme.palette.primary.main, 0.5)}`,
    borderRadius: 2,
    transition: 'transform 0.2s, box-shadow 0.3s, background 0.3s',
    cursor: 'pointer',
    '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.3)}`,
        background: `linear-gradient(
      500deg,
      ${alpha(theme.palette.primary.light, 0.5)} 0%,
      ${alpha(theme.palette.primary.light, 0.3)} 100%
    )`
    }
});

const linkCards = [
    { title: 'Manage URA Users', icon: <PeopleIcon fontSize="large" />, route: '/usermgt/ura_users' },
    { title: 'Assign Roles', icon: <GroupIcon fontSize="large" />, route: '/usermgt/roles' },
    { title: 'Departments', icon: <WorkIcon fontSize="large" />, route: '/usermgt/departments' },
    { title: 'Settings', icon: <SettingsIcon fontSize="large" />, route: '/usermgt/settings' }
];

const COLORS = ['#4caf50', '#2196f3', '#ff9800', '#f44336'];

export default function UserDashboard() {
    const theme = useTheme();
    const nav = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [q, setQ] = useState('');
    const [activeView, setActiveView] = useState('all');

    useEffect(() => {
        (async () => {
            try {
                const data = await fetchGroupedUsers();
                setUsers(Array.isArray(data) ? data : data?.data || []);
            } catch (e) {
                console.error(e);
                setUsers([]);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    // computed stats
    const stats = useMemo(() => {
        const total = users.length;
        const active = users.filter(u => u.isActive).length;
        const inactive = total - active;
        const pending = users.filter(u => u.status === 'Pending').length;
        return { total, active, inactive, pending };
    }, [users]);

    // filter based on search
    const filtered = useMemo(() => {
        return users.filter(u =>
            u.username.toLowerCase().includes(q.toLowerCase()) ||
            u.email.toLowerCase().includes(q.toLowerCase())
        );
    }, [users, q]);

    // role distribution for pie chart
    const roleDist = useMemo(() =>
        Object.entries(
            users.reduce((acc, u) => {
                acc[u.role] = (acc[u.role] || 0) + 1;
                return acc;
            }, {})
        ).map(([role, count]) => ({ name: role, value: count })),
        [users]);

    // status distribution for bar chart
    const statusDist = useMemo(() => [
        { name: 'Active', value: stats.active },
        { name: 'Inactive', value: stats.inactive },
        { name: 'Pending', value: stats.pending }
    ], [stats]);

    if (loading) {
        return (
            <Box textAlign="center" mt={6}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ position: 'relative', overflow: 'hidden', minHeight: '100vh' }}>
            {/* watermark */}
            <Box
                component="img"
                src={pipelineMap}
                alt=""
                sx={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.08,
                    pointerEvents: 'none',
                    zIndex: -1
                }}
            />

            <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, mx: 'auto' }}>
                {/* header */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <TableChartIcon sx={{ fontSize: 40, color: 'primary.main', mr: 1 }} />
                    <Typography variant="h5" sx={{ fontWeight: 700, color: 'primary.main' }}>
                        User Management Dashboard
                    </Typography>
                    <Box sx={{ flexGrow: 1 }} />
                    <Tooltip title="Overview of your organization's users">
                        <IconButton>
                            <InfoOutlinedIcon color="primary" />
                        </IconButton>
                    </Tooltip>
                </Box>

                {/* stats cards */}
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {[
                        { label: 'Total', value: stats.total, color: 'primary.main' },
                        { label: 'Active', value: stats.active, color: 'success.main' },
                        { label: 'Inactive', value: stats.inactive, color: 'text.secondary' },
                        { label: 'Pending', value: stats.pending, color: 'warning.main' }
                    ].map(({ label, value, color }) => (
                        <Grid key={label} item xs={6} sm={3}>
                            <Paper
                                sx={{
                                    p: 2,
                                    textAlign: 'center',
                                    borderLeft: `6px solid ${theme.palette[color]}`,
                                    borderRadius: 2,
                                    backgroundColor: alpha(theme.palette.common.white, 0.8)
                                }}
                            >
                                <Typography variant="subtitle2">{label}</Typography>
                                <Typography variant="h5" sx={{ fontWeight: 700, color }}>
                                    {value}
                                </Typography>
                            </Paper>
                        </Grid>
                    ))}
                </Grid>

                {/* search & toggle */}
                <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            size="small"
                            placeholder="Search by username or email…"
                            value={q}
                            onChange={e => setQ(e.target.value)}
                            InputProps={{
                                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                            }}
                        />
                    </Grid>
                    <Grid item xs={12} md={8}>
                        <Grid container spacing={2}>
                            {['all', 'myteam'].map(view => (
                                <Grid item xs={6} md={4} key={view}>
                                    <Card
                                        sx={{
                                            ...buildCardSx(theme),
                                            borderColor: activeView === view
                                                ? theme.palette.primary.main
                                                : alpha(theme.palette.common.white, cardOpacity)
                                        }}
                                        onClick={() => setActiveView(view)}
                                    >
                                        <CardActionArea>
                                            <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                                                {view === 'all' ? <PeopleIcon sx={{ fontSize: 32, mr: 1, color: 'primary.main' }} />
                                                    : <GroupIcon sx={{ fontSize: 32, mr: 1, color: 'primary.main' }} />}
                                                <Typography variant="subtitle1" fontWeight={600}>
                                                    {view === 'all' ? ' URA Users' : ' EACOP Clients'}
                                                </Typography>
                                            </CardContent>
                                        </CardActionArea>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    </Grid>
                </Grid>

                {/* quick links */}
                <Typography variant="h6" gutterBottom>
                    Quick Actions
                </Typography>
                <Grid container spacing={3} mb={4}>
                    {linkCards.map(card => (
                        <Grid item xs={12} sm={6} md={3} key={card.title}>
                            <Card
                                sx={{ display: 'flex', alignItems: 'center', p: 2, cursor: 'pointer' }}
                                onClick={() => nav(card.route)}
                            >
                                {card.icon}
                                <Box sx={{ ml: 2 }}>
                                    <Typography variant="subtitle1">{card.title}</Typography>
                                    <Typography variant="caption" color="text.secondary">Go &rarr;</Typography>
                                </Box>
                            </Card>
                        </Grid>
                    ))}
                </Grid>

                {/* analytics */}
                <Grid container spacing={3} mb={4}>
                    <Grid item xs={12} md={6}>
                        <Card sx={{ height: 300 }}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Role Distribution
                                </Typography>
                                <ResponsiveContainer width="100%" height="80%">
                                    <PieChart>
                                        <Pie data={roleDist} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} label>
                                            {roleDist.map((entry, idx) => (
                                                <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <ReTooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Card sx={{ height: 300 }}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Status Overview
                                </Typography>
                                <ResponsiveContainer width="100%" height="80%">
                                    <BarChart data={statusDist}>
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <ReTooltip />
                                        <Bar dataKey="value" fill={theme.palette.primary.main} barSize={30} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>

                {/* user table */}
                <Paper
                    sx={{
                        p: 2,
                        borderRadius: 3,
                        backgroundColor: theme.palette.grey[50],
                        backgroundImage:
                            'repeating-radial-gradient(circle at 0 0, rgba(0,0,0,0.04) 0, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 16px)'
                    }}
                >
                    {/* <UserTable data={filtered} /> */}
                </Paper>
            </Box>
        </Box>
    );
}
