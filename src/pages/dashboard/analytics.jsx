import React from 'react';
import { Grid, Card, Typography, Avatar, Box, Button } from '@mui/material';
import { useNavigate } from 'react-router';
import WelcomeBanner from 'sections/dashboard/analytics/WelcomeBanner';
import { AddCircleOutline, QueryStats, History, VerifiedUserSharp } from '@mui/icons-material';
import TotalAssetsSummary from 'modules/reportsMgt/pages/TotalAssetsSummary';

const DashboardAnalytics = () => {
  const navigate = useNavigate();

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

  const handleCardClick = (link) => {
    navigate(link);
  };

  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <WelcomeBanner />
        </Grid>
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
                      p: 2,
                      '&:hover': {
                        transform: 'scale(1.05)',
                        boxShadow: '0px 8px 20px rgba(0, 0, 0, 0.25)'
                      }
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
                      sx={{
                        color: 'text.secondary',
                        textAlign: 'center',
                        mb: 2
                      }}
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

        {/* --- Row 4: Auction Bidding/Revenue Trends (Chart) --- */}
        {/* <Grid item xs={12} md={7} lg={8}>
          <Card
            sx={{
              height: 400,
              borderRadius: '12px',
              boxShadow: '0px 4px 15px rgba(0, 0, 0, 0.15)',
              p: 2
            }}
          >
            <Typography
              variant="h6"
              sx={{ fontWeight: 'bold', mb: 2 }}
              color="text.primary"
            >
              Auction Bidding & Revenue Trends
            </Typography>
            <Box sx={{ width: '100%', height: '90%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="bids" stroke="#8884d8" strokeWidth={2} />
                  <Line type="monotone" dataKey="revenue" stroke="#82ca9d" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Card>
        </Grid> */}

        {/* --- Row 4: Top 5 Lots with Highest Reserve Prices (Table) --- */}
        {/* <Grid item xs={12} md={5} lg={4}>
          <Card
            sx={{
              height: 400,
              borderRadius: '12px',
              boxShadow: '0px 4px 15px rgba(0, 0, 0, 0.15)',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <Typography
              variant="h6"
              sx={{ fontWeight: 'bold', p: 2 }}
              color="text.primary"
            >
              Top 5 Lots (Highest Reserve)
            </Typography>
            <TableContainer sx={{ flex: 1 }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>Lot Name</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Reserve Price</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topLots.map((lot, i) => (
                    <TableRow key={i}>
                      <TableCell>{lot.lotName}</TableCell>
                      <TableCell>
                        UGX {lot.reservePrice.toLocaleString('en-UG')}
                      </TableCell>
                      <TableCell>{lot.category}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ textAlign: 'right', p: 2 }}>
              <Button
                variant="outlined"
                size="small"
                onClick={() => navigate('/lots/highest-reserve')} // example link
              >
                View All Lots
              </Button>
            </Box>
          </Card>
        </Grid> */}
      </Grid>
      <br />

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Box justifyContent="center">
            <TotalAssetsSummary />
          </Box>
        </Grid>

        {/* <Grid item xs={12} md={6}>

          <Box justifyContent="center" >
            <HandOverSummary />
          </Box>

        </Grid> */}

        {/* --- Lot Registration Overview --- */}
        {/* <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Lot Registration Overview
              </Typography>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Auction</TableCell>
                      <TableCell align="right">Lots</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {lotRegistrationData.map((row) => (
                      <TableRow key={row.auction}>
                        <TableCell>{row.auction}</TableCell>
                        <TableCell align="right">{row.lots}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid> */}

        {/* --- Settlement Data Overview --- */}
        {/* <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Settlement Data Overview
              </Typography>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {settlementData.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>{row.id}</TableCell>
                        <TableCell>{row.amount}</TableCell>
                        <TableCell>{row.date}</TableCell>
                        <TableCell>{row.status}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid> */}

        {/* --- Fully Paid Lots --- */}
        {/* <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Fully Paid Lots
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={fullyPaidLotsData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    label
                  >
                    {fullyPaidLotsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid> */}
      </Grid>
    </>
  );
};

export default DashboardAnalytics;
