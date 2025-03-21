import React from 'react';
import {
  Grid,
  Card,
  CardHeader,
  CardContent,
  Typography,
  Avatar,
  Box,
  Button,
  Chip, Paper,
  Tooltip, TableContainer, TableHead,
  TableRow, Table, TableBody, TableCell,
  useTheme, AppBar, CardActionArea, Toolbar,
  useMediaQuery
} from '@mui/material';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router';
import WelcomeBanner from 'sections/dashboard/analytics/WelcomeBanner';
import TotalAssetsSummary from 'modules/reportsMgt/pages/TotalAssetsSummary';
import { AddCircleOutline, History, PeopleAltOutlined, Group as GroupIcon, BarChart } from '@mui/icons-material';
import { useAuth0 } from 'contexts/Auth0Context';

import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { Bar, Pie } from 'react-chartjs-2';
import 'chart.js/auto';
const dummyTableData = [
  { id: 'EACOPDT231218001', type: 'New Application', status: 'Pending', date: '2025-03-01', amount: '$10,000' },
  { id: 'EACOPDT231218002', type: 'Local Supplies', status: 'Approved', date: '2025-03-05', amount: '$15,000' },
  { id: 'EACOPDT231218003', type: 'Import Goods', status: 'Verification', date: '2025-03-10', amount: '$8,500' },
];

// Dummy data for charts
const barChartData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [
    {
      label: 'Applications',
      data: [12, 19, 3, 5, 2, 3],
      backgroundColor: 'rgba(25, 118, 210, 0.5)',
      borderColor: 'rgba(25, 118, 210, 1)',
      borderWidth: 1,
    },
  ],
};

const pieChartData = {
  labels: ['Pending', 'Approved', 'Verification'],
  datasets: [
    {
      label: 'Application Status',
      data: [12, 9, 7],
      backgroundColor: [
        'rgba(255, 165, 0, 0.7)',
        'rgba(76, 175, 80, 0.7)',
        'rgba(244, 67, 54, 0.7)',
      ],
      borderColor: [
        'rgba(255, 165, 0, 1)',
        'rgba(76, 175, 80, 1)',
        'rgba(244, 67, 54, 1)',
      ],
      borderWidth: 1,
    },
  ],
};

const DashboardAnalytics = () => {
  const navigate = useNavigate();
  const { state } = useAuth0();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));


  // const userRoles = state.user?.roles || [];
  // const isSystemAdmin = userRoles.includes('system_admin');
  // const isAuctionUser =
  //   userRoles.includes('handling_officer') || userRoles.includes('auction_manager');


  const systemAdminCards = [
    {
      title: 'Manage Users',
      description: 'Browse and manage all system users.',
      icon: <PeopleAltOutlined fontSize="large" />,
      action: () => navigate('/usermgt/users_list'),
      tooltip: 'Click to view and manage system users'
    },
    {
      title: 'Manage Groups',
      description: 'Organize and configure user groups.',
      icon: <GroupIcon fontSize="large" />,
      action: () => navigate('/usermgt/users_list'),
      tooltip: 'Click to view and manage user groups'
    }
  ];


  const auctionCards = [
    {
      title: 'Create Auction Plan',
      description: 'Design and schedule new auction plans.',
      icon: <AddCircleOutline fontSize="large" />,
      action: () => navigate('/auction-management/create-auction'),
      tooltip: 'Click to create a new auction plan'
    },
    {
      title: 'Auction Reports',
      description: 'Review and analyze auction reports.',
      icon: <History fontSize="large" />,
      action: () => navigate('/reports/handover_reports'),
      tooltip: 'View the history of auctions'
    }
  ];

  return (
    <>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <WelcomeBanner />
        </Grid></Grid>
      <Box sx={{ flexGrow: 1 }}>

        {/* Header */}
        <AppBar position="static" sx={{ backgroundColor: '#003366' }}>

        </AppBar>



        <Box sx={{ padding: 3 }}>
          {/* Dashboard Cards */}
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
                <CardActionArea component={Link} to="/verifications/lvl1-verification">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <PendingActionsIcon sx={{ fontSize: 40, color: '#FFA500', mr: 1 }} />
                      <Typography variant="h5">Pending Verification</Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      Review applications waiting for Level 1 contractor verification.
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>

            {/* Approved Certificates Card */}
            <Grid item xs={12} sm={6} md={4}>
              <Card sx={{ minWidth: 275, cursor: 'pointer' }}>
                <CardActionArea component={Link} to="/approved-certificates">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <CheckCircleOutlineIcon sx={{ fontSize: 40, color: '#4caf50', mr: 1 }} />
                      <Typography variant="h5">Approved Certificates</Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      View all approved EACOP Transaction Certificates.
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>

            {/* Task Notifications Card */}
            <Grid item xs={12} sm={6} md={4}>
              <Card sx={{ minWidth: 275, cursor: 'pointer' }}>
                <CardActionArea component={Link} to="/applications/trial-application">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <NotificationsActiveIcon sx={{ fontSize: 40, color: '#f44336', mr: 1 }} />
                      <Typography variant="h5">Non-Resident Application</Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      EACOP Ltd and Level 1 users can apply for non resident suppliers
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>

            {/* Reports & Analytics Card */}
            <Grid item xs={12} sm={6} md={4}>
              <Card sx={{ minWidth: 275, cursor: 'pointer' }}>
                <CardActionArea component={Link} to="/verifications/eacop-verification">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <AssessmentIcon sx={{ fontSize: 40, color: '#9c27b0', mr: 1 }} />
                      <Typography variant="h5">EACOP Verification</Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      Review and action applications awaiting EACOP Ltd Verificaiton
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
            {/* Reports & Analytics Card */}
            <Grid item xs={12} sm={6} md={4}>
              <Card sx={{ minWidth: 275, cursor: 'pointer' }}>
                <CardActionArea component={Link} to="/reports">
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <PeopleAltOutlined sx={{ fontSize: 40, color: '#B5C25E', mr: 1 }} />
                      <Typography variant="h5">User Profile</Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      View User details and Manage Profile.
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          </Grid>

          {/* Data Table Section */}
          <Box sx={{ mt: 5 }}>
            <Typography variant="h5" gutterBottom>
              Recent Applications
            </Typography>
            <TableContainer component={Paper}>
              <Table aria-label="recent applications table">
                <TableHead>
                  <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {dummyTableData.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.id}</TableCell>
                      <TableCell>{row.type}</TableCell>
                      <TableCell>{row.status}</TableCell>
                      <TableCell>{row.date}</TableCell>
                      <TableCell>{row.amount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>


        </Box>
      </Box>

    </>
  );
};

export default DashboardAnalytics;
