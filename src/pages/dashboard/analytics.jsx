import React, { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  CardHeader,
  CardContent,
  Typography,
  Avatar,
  Box,
  Button,
  Chip
} from '@mui/material';
import { useNavigate } from 'react-router';
import WelcomeBanner from 'sections/dashboard/analytics/WelcomeBanner';
import TotalAssetsSummary from 'modules/reportsMgt/pages/TotalAssetsSummary';
import {
  AddCircleOutline,
  QueryStats,
  History,
  PeopleAltOutlined,
  VerifiedUserSharp
} from '@mui/icons-material';
import { useAuth0 } from 'contexts/Auth0Context';
import AuctionUserMgtApis from 'modules/usermgt/apis/AuctionUserMgtApis';

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

import GroupIcon from '@mui/icons-material/Group';
import AssignmentInd from '@mui/icons-material/AssignmentInd';

const DashboardAnalytics = () => {
  const navigate = useNavigate();
  const { state } = useAuth0();

  // Get user roles from Auth0 context
  const userRoles = state.user?.roles || [];
  const isSystemAdmin = userRoles.includes('system_admin');
  const isAuctionUser = userRoles.includes('handling_officer') || userRoles.includes('auction_manager');

  // Distinguish system_admin vs. non-admin
  const isSystemAdminOnly = isSystemAdmin && userRoles.length === 1;
  const isSystemAdminWithMore = isSystemAdmin && userRoles.length > 1;

  // Show system admin section if the user has system_admin role
  const showSystemAdminSection = isSystemAdmin;
  // Show auction user section if the user is an auction user
  // or if they have system_admin plus at least one more role
  const showAuctionUserSection = isSystemAdminWithMore || (!isSystemAdmin && isAuctionUser);

  // Combined scenario: user is both system_admin and auction_user
  const isCombinedUser = isSystemAdmin && isAuctionUser;

  // Action cards (for auction users or system admin with extra roles)
  const actionCards = [
    {
      title: 'Create Auction Plan',
      description: 'Design and schedule new auction plans for assets.',
      icon: <AddCircleOutline fontSize="large" />,
      link: '/auction-management/running-auction-plan'
    },
    {
      title: 'Handover Management',
      description: 'Review and prepare assets for lotting.',
      icon: <History fontSize="large" />,
      link: '/assets-management/asset-handover'
    },
    {
      title: 'Auction Reports',
      description: 'Analyze auction trends and performance metrics.',
      icon: <QueryStats fontSize="large" />,
      link: '/reports/auction_report'
    },
    {
      title: 'User Management',
      description: 'Browse to manage PDU users.',
      icon: <VerifiedUserSharp fontSize="large" />,
      link: '/usermgt/users_list'
    }
  ];

  // Fetch user data
  const [users, setUsers] = useState([]);
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const result = await AuctionUserMgtApis.fetchGroupedUsers({ pageSize: 10000 });
        setUsers(result.data);
      } catch (error) {
        console.error('Failed to fetch users:', error);
      }
    };
    fetchUsers();
  }, []);

  // Compute summary metrics
  const totalUsers = users.length;
  const totalGroupsCount = users.reduce((acc, user) => acc + (user.groups ? user.groups.length : 0), 0);
  const avgGroups = totalUsers > 0 ? (totalGroupsCount / totalUsers).toFixed(2) : 0;
  const uniqueGroupsSet = new Set();
  users.forEach((user) => {
    user.groups?.forEach((group) => uniqueGroupsSet.add(group));
  });
  const uniqueGroups = uniqueGroupsSet.size;
  const totalRolesCount = users.reduce(
    (acc, user) => acc + (user.roles ? user.roles.length : 0),
    0
  );

  // Prepare data for the Group Distribution Pie Chart
  const groupFrequency = {};
  users.forEach((user) => {
    user.groups?.forEach((group) => {
      groupFrequency[group] = (groupFrequency[group] || 0) + 1;
    });
  });
  const pieData = Object.keys(groupFrequency).map((key) => ({
    name: key,
    value: groupFrequency[key]
  }));
  const pieColors = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#8dd1e1', '#a4de6c'];

  const handleViewAllGroups = () => {
    navigate('/usermgt/users_list');
  };

  const handleCardClick = (link) => {
    navigate(link);
  };

  return (
    <Grid container spacing={2}>
      {/* Always visible Welcome Banner */}
      <Grid item xs={12}>
        <WelcomeBanner />
      </Grid>

      {/* System Admin Section */}
      {showSystemAdminSection && (
        <>
          {/* Summary Cards */}
          <Grid item xs={12}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Card
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    p: 2,
                    borderRadius: '12px',
                    boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)'
                  }}
                >
                  <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56, mb: 1 }}>
                    <PeopleAltOutlined fontSize="large" />
                  </Avatar>
                  <Typography variant="subtitle1" color="textSecondary">
                    Total Users
                  </Typography>
                  <Typography variant="h5">{totalUsers}</Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    p: 2,
                    borderRadius: '12px',
                    boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)'
                  }}
                >
                  <Avatar sx={{ bgcolor: 'red', width: 56, height: 56, mb: 1 }}>
                    <GroupIcon fontSize="large" />
                  </Avatar>
                  <Typography variant="subtitle1" color="textSecondary">
                    Avg Groups/User
                  </Typography>
                  <Typography variant="h5">{avgGroups}</Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    p: 2,
                    borderRadius: '12px',
                    boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)'
                  }}
                >
                  <Avatar sx={{ bgcolor: 'success.main', width: 56, height: 56, mb: 1 }}>
                    <GroupIcon fontSize="large" />
                  </Avatar>
                  <Typography variant="subtitle1" color="textSecondary">
                    Unique Groups
                  </Typography>
                  <Typography variant="h5">{uniqueGroups}</Typography>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    p: 2,
                    borderRadius: '12px',
                    boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)'
                  }}
                >
                  <Avatar sx={{ bgcolor: 'warning.main', width: 56, height: 56, mb: 1 }}>
                    <AssignmentInd fontSize="large" />
                  </Avatar>
                  <Typography variant="subtitle1" color="textSecondary">
                    Total Roles Assigned
                  </Typography>
                  <Typography variant="h5">{totalRolesCount}</Typography>
                </Card>
              </Grid>
            </Grid>
          </Grid>

          {isCombinedUser ? (
            // If user is both system admin and auction user => side-by-side Group Distribution & Total Assets Summary
            <Grid item xs={12}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Card
                    sx={{
                      borderRadius: 2,
                      boxShadow: 3,
                      overflow: 'visible',
                      paddingBottom: 2
                    }}
                  >
                    <CardHeader
                      title={
                        <Box>
                          <Box display="flex" alignItems="center">
                            <GroupIcon sx={{ color: '#1976d2', mr: 1 }} />
                            <Typography variant="h6" component="div" fontWeight="bold">
                              Group Distribution
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              height: '2px',
                              mt: 0.5,
                              background: 'linear-gradient(to right, #1976d2, #42a5f5)'
                            }}
                          />
                        </Box>
                      }
                      action={
                        <Chip
                          label="View All Groups"
                          onClick={handleViewAllGroups}
                          icon={<GroupIcon />}
                          sx={{
                            background: 'linear-gradient(to right, #1976d2, #42a5f5)',
                            color: 'white',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            '&:hover': { opacity: 0.85 }
                          }}
                        />
                      }
                      sx={{ pb: 0 }}
                    />
                    <CardContent sx={{ pt: 0 }}>
                      <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                          <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                              <Pie
                                data={pieData}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={3}
                                label
                              >
                                {pieData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              height: '100%',
                              justifyContent: 'center'
                            }}
                          >
                            <Typography variant="h6" sx={{ mb: 2 }}>
                              Total Groups: {pieData.reduce((acc, cur) => acc + cur.value, 0)}
                            </Typography>
                            {pieData.map((item, index) => (
                              <Box key={item.name} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <Box
                                  sx={{
                                    width: 16,
                                    height: 16,
                                    borderRadius: '50%',
                                    backgroundColor: pieColors[index % pieColors.length],
                                    mr: 1.5
                                  }}
                                />
                                <Typography variant="body1">
                                  {item.name}: <strong>{item.value}</strong>
                                </Typography>
                              </Box>
                            ))}
                          </Box>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>

                  {/* Render TotalAssetsSummary inside this card for consistent styling */}
                  <Box sx={{ justifyContent: 'center' }}>
                    <TotalAssetsSummary />
                  </Box>

                </Grid>
              </Grid>
            </Grid>
          ) : (
            // If user is only system admin (no auction role), show Group Distribution on its own
            <Grid item xs={12} md={6}>
              <Card
                sx={{
                  borderRadius: 2,
                  boxShadow: 3,
                  overflow: 'visible',
                  paddingBottom: 2
                }}
              >
                <CardHeader
                  title={
                    <Box>
                      <Box display="flex" alignItems="center">
                        <GroupIcon sx={{ color: '#1976d2', mr: 1 }} />
                        <Typography variant="h6" component="div" fontWeight="bold">
                          Group Distribution
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          height: '2px',
                          mt: 0.5,
                          background: 'linear-gradient(to right, #1976d2, #42a5f5)'
                        }}
                      />
                    </Box>
                  }
                  action={
                    <Chip
                      label="View All Groups"
                      onClick={handleViewAllGroups}
                      icon={<GroupIcon />}
                      sx={{
                        background: 'linear-gradient(to right, #1976d2, #42a5f5)',
                        color: 'white',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        '&:hover': { opacity: 0.85 }
                      }}
                    />
                  }
                  sx={{ pb: 0 }}
                />
                <CardContent sx={{ pt: 0 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={pieData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={3}
                            label
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center' }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>
                          Total Groups: {pieData.reduce((acc, cur) => acc + cur.value, 0)}
                        </Typography>
                        {pieData.map((item, index) => (
                          <Box key={item.name} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Box
                              sx={{
                                width: 16,
                                height: 16,
                                borderRadius: '50%',
                                backgroundColor: pieColors[index % pieColors.length],
                                mr: 1.5
                              }}
                            />
                            <Typography variant="body1">
                              {item.name}: <strong>{item.value}</strong>
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          )}
        </>
      )}

      {/* Auction User Section (for users without system_admin OR system_admin with additional roles) */}
      {showAuctionUserSection && (
        <>
          {/* Action Cards Row */}
          <Grid item xs={12}>
            <Box sx={{ p: 2 }}>
              <Grid container spacing={4}>
                {actionCards.map((card, index) => (
                  <Grid item xs={12} sm={6} md={3} key={index}>
                    <Card
                      sx={{
                        cursor: 'pointer',
                        height: '260px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxShadow: '0px 4px 15px rgba(0, 0, 0, 0.15)',
                        borderRadius: '12px',
                        transition: 'transform 0.3s, box-shadow 0.3s',
                        p: 2
                      }}
                      onClick={() => handleCardClick(card.link)}
                    >
                      <Avatar
                        sx={{
                          backgroundColor: 'primary.main',
                          color: 'white',
                          width: 56,
                          height: 56,
                          mb: 2
                        }}
                      >
                        {card.icon}
                      </Avatar>
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 600,
                          color: 'text.primary',
                          textAlign: 'center',
                          mb: 1
                        }}
                      >
                        {card.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ color: 'text.secondary', textAlign: 'center', mb: 2 }}
                      >
                        {card.description}
                      </Typography>
                      <Button
                        variant="contained"
                        sx={{
                          alignSelf: 'center',
                          background: 'linear-gradient(45deg, #00e5ff, #0066ff)',
                          color: 'white',
                          borderRadius: '8px',
                          px: 4,
                          '&:hover': {
                            background: 'linear-gradient(45deg, #0066ff, #00e5ff)'
                          }
                        }}
                      >
                        Go to {card.title}
                      </Button>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Grid>

          {/* If user is ONLY Auction user (not system admin), show the TotalAssetsSummary below the cards */}
          {!isSystemAdmin && (
            <Grid item xs={12}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Box justifyContent="center">
                    <TotalAssetsSummary />
                  </Box>
                </Grid>
              </Grid>
            </Grid>
          )}
        </>
      )}
    </Grid>
  );
};

export default DashboardAnalytics;
