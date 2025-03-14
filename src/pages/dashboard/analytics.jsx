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
  Chip,
  Tooltip,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { useNavigate } from 'react-router';
import WelcomeBanner from 'sections/dashboard/analytics/WelcomeBanner';
import TotalAssetsSummary from 'modules/reportsMgt/pages/TotalAssetsSummary';
import { AddCircleOutline, History, PeopleAltOutlined, Group as GroupIcon, BarChart } from '@mui/icons-material';
import { useAuth0 } from 'contexts/Auth0Context';

const DashboardAnalytics = () => {
  const navigate = useNavigate();
  const { state } = useAuth0();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));


  const userRoles = state.user?.roles || [];
  const isSystemAdmin = userRoles.includes('system_admin');
  const isAuctionUser =
    userRoles.includes('handling_officer') || userRoles.includes('auction_manager');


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
    <Box sx={{ p: { xs: 2, md: 4 }, background: '#f4f6f8', minHeight: '100vh' }}>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <WelcomeBanner />
        </Grid>


        {isSystemAdmin && (
          <>
            <Grid item xs={12}>
              <Typography
                variant="h5"
                fontWeight="bold"
                color="primary"
                sx={{ borderBottom: 2, borderColor: 'primary.light', pb: 1 }}
              >
                System Administration
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Grid container spacing={isSmallScreen ? 2 : 3}>
                {systemAdminCards.map((card, index) => (
                  <Grid item xs={12} md={6} key={index}>
                    <Tooltip title={card.tooltip} arrow>
                      <Card
                        sx={{
                          borderRadius: 3,
                          boxShadow: 4,
                          p: 2,
                          cursor: 'pointer',
                          transition: 'transform 0.3s, box-shadow 0.3s',
                          background: 'white',
                          '&:hover': {
                            transform: 'scale(1.03)',
                            boxShadow: '0px 6px 20px rgba(0,0,0,0.15)'
                          }
                        }}
                        onClick={card.action}
                      >
                        <CardHeader
                          sx={{
                            p: 0,
                            '& .MuiCardHeader-title': { fontWeight: 'bold' }
                          }}
                          avatar={
                            <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                              {card.icon}
                            </Avatar>
                          }
                          title={card.title}
                        />
                        <CardContent sx={{ pt: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            {card.description}
                          </Typography>
                        </CardContent>
                        <Box textAlign="right" sx={{ mt: 1 }}>
                          <Button variant="contained" size="small" onClick={card.action}>
                            Go to {card.title}
                          </Button>
                        </Box>
                      </Card>
                    </Tooltip>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </>
        )}


        {isAuctionUser && (
          <>
            <Grid item xs={12} sx={{ mt: 4 }}>
              <Typography
                variant="h5"
                fontWeight="bold"
                color="primary"
                sx={{ borderBottom: 2, borderColor: 'primary.light', pb: 1 }}
              >
                Auction Operations
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Grid container spacing={isSmallScreen ? 2 : 3}>
                {auctionCards.map((card, index) => (
                  <Grid item xs={12} md={6} key={index}>
                    <Tooltip title={card.tooltip} arrow>
                      <Card
                        sx={{
                          borderRadius: 3,
                          boxShadow: 4,
                          p: 2,
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          cursor: 'pointer',
                          transition: 'transform 0.3s, box-shadow 0.3s',
                          background: 'white',
                          '&:hover': {
                            transform: 'scale(1.03)',
                            boxShadow: '0px 6px 20px rgba(0,0,0,0.15)'
                          }
                        }}
                        onClick={card.action}
                      >
                        <Box display="flex" alignItems="center" mb={2}>
                          <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56, mr: 2 }}>
                            {card.icon}
                          </Avatar>
                          <Box>
                            <Typography variant="h6" fontWeight="bold">
                              {card.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {card.description}
                            </Typography>
                          </Box>
                        </Box>
                        <Box textAlign="right">
                          <Button variant="contained" size="small" onClick={card.action}>
                            Go to {card.title}
                          </Button>
                        </Box>
                      </Card>
                    </Tooltip>
                  </Grid>
                ))}
              </Grid>
            </Grid>


            <Grid item xs={12} sx={{ mt: 4 }}>
              <Card
                sx={{
                  borderRadius: 3,
                  boxShadow: 4,
                  overflow: 'visible',
                  p: 2,
                  background: 'white'
                }}
              >
                <CardHeader
                  title={
                    <Box display="flex" alignItems="center">
                      <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56, mr: 2 }}>
                        <BarChart fontSize="large" />
                      </Avatar>
                      <Typography variant="h6" fontWeight="bold">
                        Assets Overview
                      </Typography>
                    </Box>
                  }
                  sx={{
                    pb: 0,
                    borderBottom: 1,
                    borderColor: 'grey.200'
                  }}
                />
                <CardContent>
                  <TotalAssetsSummary />
                </CardContent>
              </Card>
            </Grid>
          </>
        )}
      </Grid>
    </Box>
  );
};

export default DashboardAnalytics;
