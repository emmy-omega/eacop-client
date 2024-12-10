import Grid from '@mui/material/Grid';
// import List from '@mui/material/List';
// import ListItemButton from '@mui/material/ListItemButton';
// import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
// import Typography from '@mui/material/Typography';

// project import
// import MainCard from 'components/MainCard';
// import AnalyticsDataCard from 'components/cards/statistics/AnalyticsDataCard';

import WelcomeBanner from 'sections/dashboard/analytics/WelcomeBanner';
// import MarketingCardChart from 'sections/dashboard/analytics/MarketingCardChart';
// import OrdersCardChart from 'sections/dashboard/analytics/OrdersCardChart';
// import OrdersList from 'sections/dashboard/analytics/OrdersList';
// import PageViews from 'sections/dashboard/analytics/PageViews';
// import ReportChart from 'sections/dashboard/analytics/ReportChart';
// import SalesCardChart from 'sections/dashboard/analytics/SalesCardChart';
// import TransactionHistory from 'sections/dashboard/analytics/TransactionHistory';
// import UsersCardChart from 'sections/dashboard/analytics/UsersCardChart';
// import LabelledTasks from 'sections/dashboard/analytics/LabelledTasks';
// import ReaderCard from 'sections/dashboard/analytics/ReaderCard';
// import AcquisitionChannels from 'sections/dashboard/analytics/AcquisitionChannels';
// import IncomeOverviewCard from 'sections/dashboard/analytics/IncomeOverviewCard';
// import SaleReportCard from 'sections/dashboard/analytics/SaleReportCard';
// import CoiDeclarationsTable from 'modules/conflict-of-interest/sections/tables/CoiDeclarationsTable';
import DeclareConflictOfInterestForm from 'modules/conflict-of-interest/sections/forms/DeclareConflictOfInterestForm';
import ReviewDeclarantStatusForm from 'modules/conflict-of-interest/sections/forms/ReviewDeclarantStatusForm';
import UpdateActivityForm from 'modules/conflict-of-interest/sections/forms/UpdateActivityForm';
import DashboardCardWidget from './DashboardCardWidget';
import FileAddFilled from '@ant-design/icons/FileAddFilled';
import { Box, Card, CardContent, Typography, Button } from '@mui/material';
import { AddCircleOutline, Visibility, TrendingUp, History } from '@mui/icons-material';
// import { Link } from '@mui/material';
import { NavLink } from 'react-router-dom';
import InviteDeclarantModal from 'modules/conflict-of-interest/sections/modals/InviteDeclarantModal';
import StaffProfilingForm from 'modules/integrity-risk-profile/sections/forms/StaffProfilingForm';

// ==============================|| DASHBOARD - ANALYTICS ||============================== //

export default function DashboardAnalytics() {
  const cards = [
    {
      title: 'Create Auction Plan',
      description: 'Design and schedule new auction plans for assets.',
      icon: <AddCircleOutline fontSize="large" color="primary" />,
      link: '/create-auction-plan',
    },
    {
      title: 'View Auctions',
      description: 'Browse and manage ongoing auctions.',
      icon: <Visibility fontSize="large" color="primary" />,
      link: '/auction/auction-plans',
      action: () => navigate('/auction/auction-plans')
    },
    {
      title: 'Auction Trends',
      description: 'Analyze auction trends and performance metrics.',
      icon: <TrendingUp fontSize="large" color="primary" />,
      link: '/auction-trends',
    },
    {
      title: 'Auction History',
      description: 'Review historical auction data and reports.',
      icon: <History fontSize="large" color="primary" />,
      link: '/auction-history',
    },
  ];
  return (
    <Grid container rowSpacing={4.5} columnSpacing={3}>
      <Grid item xs={12}>
        <WelcomeBanner />
      </Grid>

      <Box sx={{ padding: '20px' }}>
        <Typography variant="h4" sx={{ marginBottom: '20px', fontWeight: 600 }}>
          Auction Dashboard
        </Typography>
        <Grid container spacing={3}>
          {cards.map((card, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                sx={{
                  cursor: 'pointer',
                  boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.1)',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  },
                }}
                onClick={() => handleCardClick(card.link)}
              >
                <CardContent sx={{ textAlign: 'center' }}>
                  {card.icon}
                  <Typography variant="h6" sx={{ marginTop: '10px', fontWeight: 600 }}>
                    {card.title}
                  </Typography>
                  <Typography variant="body2" sx={{ marginTop: '5px', color: 'gray' }}>
                    {card.description}
                  </Typography>
                  <Button
                    variant="text"
                    sx={{
                      marginTop: '10px',
                      color: 'primary.main',
                    }}
                  >
                    Go to {card.title}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>



      {/* <Grid item xs={12} lg={4} sm={6}>
        <DashboardCardWidget primary="Declare Conflict Of Interest" secondary="" iconPrimary={RedditOutlined} color="default.dark" />
      </Grid> */}

      {/* <Grid item md={8} sx={{ display: { sm: 'none', md: 'block', lg: 'none' } }} /> */}

      {/* row 2 */}
      {/* <Grid item xs={12} md={7} lg={8}>
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid item>
            <Typography variant="h5">Income Overview</Typography>
          </Grid>
        </Grid>
        <IncomeOverviewCard />
      </Grid>
      <Grid item xs={12} md={5} lg={4}>
        <PageViews />
      </Grid> */}

      {/* row 3 */}
      {/* <Grid item xs={12} md={7} lg={8}>
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid item>
            <Typography variant="h5">Recent Orders</Typography>
          </Grid>
          <Grid item />
        </Grid>
        <MainCard sx={{ mt: 2 }} content={false}>
          <OrdersList />
        </MainCard>
      </Grid> */}
      {/* <Grid item xs={12} md={5} lg={4}>
        <Grid container alignItems="center" justifyContent="space-between">
          <Grid item>
            <Typography variant="h5">Analytics Report</Typography>
          </Grid>
          <Grid item />
        </Grid>
        <MainCard sx={{ mt: 2 }} content={false}>
          <List sx={{ p: 0, '& .MuiListItemButton-root': { py: 2 } }}>
            <ListItemButton divider>
              <ListItemText primary="Company Finance Growth" />
              <Typography variant="h5">+45.14%</Typography>
            </ListItemButton>
            <ListItemButton divider>
              <ListItemText primary="Company Expenses Ratio" />
              <Typography variant="h5">0.58%</Typography>
            </ListItemButton>
            <ListItemButton>
              <ListItemText primary="Business Risk Cases" />
              <Typography variant="h5">Low</Typography>
            </ListItemButton>
          </List>
          <ReportChart />
        </MainCard>
      </Grid> */}

      {/* <Grid item xs={12}>
        <Stack>
          <CoiDeclarationsTable />
        </Stack>
      </Grid> */}

      {/* row 5 */}
      {/* <Grid item xs={12} md={7} lg={8}>
        <Stack spacing={3}>
          <LabelledTasks />
          <ReaderCard />
        </Stack>
      </Grid>
      <Grid item xs={12} md={5} lg={4}>
        <AcquisitionChannels />
      </Grid> */}

      {/* row 6 */}
      {/* <Grid item xs={12} md={7} lg={12}>
        <Stack spacing={3}>
          <DeclareConflictOfInterestForm />
        </Stack>
      </Grid> */}

      {/* <Grid item xs={12} md={12} lg={12}>
        <Stack spacing={3}>
          <ReviewDeclarantStatusForm />
        </Stack>
      </Grid> */}
      {/* <Grid item xs={12} md={12} lg={12}>
        <Stack><CoiResponseModal /></Stack>
      </Grid> */}

      {/* <Grid item xs={12} md={12} lg={12}>
        <Stack>
          <UpdateActivityForm />
        </Stack>
      </Grid> */}
      {/* <Grid item xs={12} md={12} lg={12}>
        <Stack>
          <InviteDeclarantModal />
        </Stack>
      </Grid>
      <Grid item xs={12} md={12} lg={12}>
        <Stack>
          <StaffProfilingForm />
        </Stack>
      </Grid> */}
    </Grid>
  );
}
