/* ClientDashboardAnalytics.jsx ------------------------------------------------
   A modern, client-facing landing page that appears right after login.
   -------------------------------------------------------------------------- */
import React, { useState, useMemo } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Chip,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CardActionArea,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  HelpOutline as HelpIcon,
  Description as DescriptionIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
  PendingActions as PendingIcon,
  CheckCircleOutline as ApprovedIcon,
  Group as GroupIcon
} from '@mui/icons-material';
import { Bar, Pie } from 'react-chartjs-2';
import WelcomeBanner from 'sections/dashboard/analytics/WelcomeBanner';
import 'chart.js/auto';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { Link } from 'react-router-dom';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

/* -------------------------------------------------------------------------- */
/* Mock data – replace with API calls later                                   */
const applications = [
  { id: 1, referenceNo: 'EACOPDT250415001', purpose: 'Local Supply Payment', date: '2025-04-10', status: 'Pending' },
  { id: 2, referenceNo: 'EACOPDT250415002', purpose: 'Importation of Goods', date: '2025-04-08', status: 'Approved' },
  { id: 3, referenceNo: 'EACOPDT250415003', purpose: 'Temporary Import Vehicle', date: '2025-04-05', status: 'Rejected' },
  { id: 4, referenceNo: 'EACOPDT250415004', purpose: 'Local Supply Payment', date: '2025-04-12', status: 'Pending' }
];

const statusColorMap = { Pending: 'warning', Approved: 'success', Rejected: 'error' };

/* Simple time-series + status-split mock charts */
const barData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [{ label: 'Applications', data: [4, 6, 8, 12, 7, 9], backgroundColor: 'rgba(25,118,210,0.6)' }]
};
const pieData = {
  labels: ['Pending', 'Approved', 'Rejected'],
  datasets: [{
    data: [
      applications.filter(a => a.status === 'Pending').length,
      applications.filter(a => a.status === 'Approved').length,
      applications.filter(a => a.status === 'Rejected').length
    ],
    backgroundColor: [
      'rgba(255,193,7,0.8)',
      'rgba(76,175,80,0.8)',
      'rgba(244,67,54,0.8)'
    ]
  }]
};
/* -------------------------------------------------------------------------- */

const DashboardAnalytics = () => {
  const theme = useTheme();
  const downSm = useMediaQuery(theme.breakpoints.down('sm'));
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [detail, setDetail] = useState(null);

  /* ---------- derived data ------------------------------------------------ */
  const filtered = useMemo(() => {
    const txt = search.toLowerCase();
    return applications.filter(
      a =>
        a.referenceNo.toLowerCase().includes(txt) ||
        a.purpose.toLowerCase().includes(txt)
    );
  }, [search]);

  const total = applications.length;
  const pending = applications.filter(a => a.status === 'Pending').length;
  const approved = applications.filter(a => a.status === 'Approved').length;
  const rejected = applications.filter(a => a.status === 'Rejected').length;

  /* ---------- handlers ---------------------------------------------------- */
  const handlePage = (_, p) => setPage(p);
  const handleRows = e => { setRowsPerPage(+e.target.value); setPage(0); };

  /* ---------- render ------------------------------------------------------ */
  return (
    <>

      <Grid item xs={12}>
        <WelcomeBanner />
      </Grid>



      <Box>


        {/* Hero / call-to-action cards */}
        <Box sx={{ background: 'linear-gradient(135deg,#E3F2FD 0%,#FFF9C4 100%)', p: 4, borderRadius: 2, mb: 4 }}>

          <Grid container spacing={3}>
            {/* New Application Card */}
            <Grid item xs={12} sm={6} md={4}>
              <Card sx={{ minWidth: 275, cursor: 'pointer' }}>
                <CardActionArea component={Link} to="/applications/new-application">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <AddCircleOutlineIcon sx={{ fontSize: 40, color: '#1976d2', mr: 1 }} />
                      <Typography variant="h5">New Application</Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      Initiate a new EACOP Transaction Certificate application.
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>

            {/* Pending Verification Card */}
            <Grid item xs={12} sm={6} md={4}>
              <Card sx={{ minWidth: 275, cursor: 'pointer' }}>
                <CardActionArea component={Link} to="/applications/trial-application">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <DescriptionIcon sx={{ fontSize: 40, color: '#f44336', mr: 1 }} />
                      <Typography variant="h5">Non-Resident Application</Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      Level 1 Clients can apply on behalf of a non-resident supplier
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>



            <Grid item xs={12} sm={6} md={4}>
              <Card sx={{ minWidth: 275, cursor: 'pointer' }}>
                <CardActionArea component={Link} to="/verifications/lvl1-verification">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <HelpOutlineIcon sx={{ fontSize: 40, color: '#FFA500', mr: 1 }} />
                      <Typography variant="h5">Help & FAQ</Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      User guide, templates and contact information
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>




          </Grid>
        </Box>





        {/* Search + refresh */}
        <Box mb={2} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <TextField
            placeholder="Search applications..."
            size="small"
            value={search}
            onChange={e => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (<InputAdornment position="start"><SearchIcon /></InputAdornment>)
            }}
            sx={{ width: downSm ? '100%' : 300 }}
          />
          {!downSm && (
            <Tooltip title="Refresh list">
              <IconButton><RefreshIcon /></IconButton>
            </Tooltip>
          )}
        </Box>

        {/* Recent applications table */}
        <TableContainer component={Paper} sx={{ mb: 4 }}>
          <Table size="small">
            <TableHead sx={{ backgroundColor: '#E3F2FD' }}>
              <TableRow>
                {['Reference No', 'Purpose', 'Date', 'Status', 'Actions'].map(h => (
                  <TableCell key={h} sx={{ fontWeight: 'bold' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map(app => (
                <TableRow key={app.id} hover>
                  <TableCell>{app.referenceNo}</TableCell>
                  <TableCell>{app.purpose}</TableCell>
                  <TableCell>{app.date}</TableCell>
                  <TableCell>
                    <Chip label={app.status} color={statusColorMap[app.status]} size="small" />
                  </TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      startIcon={<VisibilityIcon />}
                      onClick={() => setDetail(app)}
                    >
                      View
                    </Button>
                    <Button size="small" startIcon={<DownloadIcon />} sx={{ ml: 1 }}>
                      Download
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={filtered.length}
            page={page}
            onPageChange={handlePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleRows}
            rowsPerPageOptions={[5, 10, 25]}
          />
        </TableContainer>

        {/* Detail dialog */}
        <Dialog open={!!detail} onClose={() => setDetail(null)} fullWidth maxWidth="sm">
          <DialogTitle>Application Details</DialogTitle>
          <DialogContent dividers>
            {detail && (
              <>
                <Typography gutterBottom><strong>Reference No:</strong> {detail.referenceNo}</Typography>
                <Typography gutterBottom><strong>Purpose:</strong> {detail.purpose}</Typography>
                <Typography gutterBottom><strong>Date:</strong> {detail.date}</Typography>
                <Typography gutterBottom>
                  <strong>Status:</strong>{' '}
                  <Chip label={detail.status} color={statusColorMap[detail.status]} />
                </Typography>
                <Typography mt={2} variant="body2">
                  Track progress here or contact URA support for assistance.
                </Typography>
              </>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDetail(null)}>Close</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </>
  );
};

export default DashboardAnalytics;
