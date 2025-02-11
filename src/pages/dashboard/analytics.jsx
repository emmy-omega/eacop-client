import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper, Avatar, Box, Button
} from '@mui/material';
import { useNavigate } from 'react-router';
import WelcomeBanner from 'sections/dashboard/analytics/WelcomeBanner';
import {
  AddCircleOutline,
  Visibility,
  QueryStats,
  History,
  ArrowForward,
  PeopleAltOutlined,
  MonetizationOnOutlined
} from '@mui/icons-material';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis, LineChart,
  Line, Legend,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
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
      title: 'View Auctions',
      description: 'Browse and manage ongoing auctions.',
      icon: <Visibility fontSize="large" />,
      link: '/auction-management/auction-plans'
    },
    {
      title: 'Auction Reports',
      description: 'Analyze auction trends and performance metrics.',
      icon: <QueryStats fontSize="large" />,
      link: '/reports/auction_report'
    },
    {
      title: 'Asset Management',
      description: 'Review and prepare assets for lotting.',
      icon: <History fontSize="large" />,
      link: '/assets-management/assets-list'
    }
  ];


  const summaryStats = [
    {
      title: 'Total Auctions',
      value: 32,
      icon: <QueryStats />,
      color: 'primary.main'
    },
    {
      title: 'Active Bidders',
      value: 124,
      icon: <PeopleAltOutlined />,
      color: 'success.main'
    },
    {
      title: 'Expected Revenue',
      value: 'UGX 450M',
      icon: <MonetizationOnOutlined />,
      color: 'warning.main'
    },
    {
      title: 'Scheduled Auctions',
      value: 5,
      icon: <ArrowForward />,
      color: 'error.main'
    }
  ];


  const chartData = [
    { name: 'Jan', bids: 40, revenue: 120 },
    { name: 'Feb', bids: 60, revenue: 200 },
    { name: 'Mar', bids: 75, revenue: 300 },
    { name: 'Apr', bids: 100, revenue: 450 },
    { name: 'May', bids: 90, revenue: 400 },
    { name: 'Jun', bids: 110, revenue: 510 }
  ];


  const topLots = [
    {
      lotName: 'Lot A - Vehicles',
      category: 'Automobile',
      reservePrice: 70000000,
      highestBidder: 'BidderX'
    },
    {
      lotName: 'Lot B - Computers',
      category: 'Electronics',
      reservePrice: 50000000,
      highestBidder: 'BidderY'
    },
    {
      lotName: 'Lot C - Furniture',
      category: 'Office Supplies',
      reservePrice: 45000000,
      highestBidder: 'BidderZ'
    },
    {
      lotName: 'Lot D - Generators',
      category: 'Equipment',
      reservePrice: 35000000,
      highestBidder: 'BidderX'
    },
    {
      lotName: 'Lot E - Motorcycles',
      category: 'Automobile',
      reservePrice: 32000000,
      highestBidder: 'BidderW'
    }
  ];

  const handleCardClick = (link) => {
    navigate(link);
  };

  const assetStatusData = [
    { name: 'Approved', value: 40 },
    { name: 'Rejected', value: 20 },
    { name: 'Draft', value: 25 },
    { name: 'Registered', value: 15 },
  ];

  const handoverStatusData = [
    { name: 'Pending', value: 30 },
    { name: 'Approved', value: 50 },
    { name: 'Finalized', value: 15 },
    { name: 'Rejected', value: 5 },
  ];

  const fullyPaidLotsData = [
    { name: 'Fully Paid', value: 70 },
    { name: 'Pending Payment', value: 30 },
  ];

  const lotRegistrationData = [
    { auction: 'Auction A', lots: 50 },
    { auction: 'Auction B', lots: 30 },
    { auction: 'Auction C', lots: 20 },
  ];

  const settlementData = [
    { id: 1, amount: '$1,000', date: '2025-02-01', status: 'Completed' },
    { id: 2, amount: '$500', date: '2025-02-03', status: 'Pending' },
    { id: 3, amount: '$700', date: '2025-02-05', status: 'Completed' },
  ];

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042'];

  return (
    <>
      <Grid container spacing={2}>

        <Grid item xs={12}>
          <WelcomeBanner />
        </Grid>

        {/* --- Row 2: Summary Stats (4 cards) --- */}
        {/* <Grid item xs={12}>
          <Grid container spacing={2}>
            {summaryStats.map((stat, idx) => (
              <Grid item xs={12} sm={6} md={3} key={idx}>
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
                  <Avatar
                    sx={{
                      backgroundColor: stat.color,
                      width: 56,
                      height: 56,
                      mb: 2
                    }}
                  >
                    {stat.icon}
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                    {stat.title}
                  </Typography>
                  <Typography variant="h5" color="text.secondary">
                    {stat.value}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid> */}

        {/* --- Row 3: Main Action Cards (4 clickable) --- */}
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
        {/* --- Total Assets Summary --- */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
                Total Assets Summary
              </Typography>
              <Box justifyContent="center" >
                <TotalAssetsSummary />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* --- Handover Status --- */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Handover Status
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={handoverStatusData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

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
      </Grid></>
  );
};

export default DashboardAnalytics;
