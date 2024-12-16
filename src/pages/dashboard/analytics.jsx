import React from 'react';
import Grid from '@mui/material/Grid';
import WelcomeBanner from 'sections/dashboard/analytics/WelcomeBanner';
import { Box, Card, CardContent, Typography, Button } from '@mui/material';
import { AddCircleOutline, Visibility, TrendingUp, History } from '@mui/icons-material';
import { useNavigate } from 'react-router';

// ==============================|| DASHBOARD - ANALYTICS ||============================== //

export default function DashboardAnalytics() {
  const navigate = useNavigate();
  const cards = [
    {
      title: 'Create Auction Plan',
      description: 'Design and schedule new auction plans for assets.',
      icon: <AddCircleOutline fontSize="large" color="primary" />,
      link: '/auction-management/auction-plan-form'
    },
    {
      title: 'View Auctions',
      description: 'Browse and manage ongoing auctions.',
      icon: <Visibility fontSize="large" color="primary" />,
      link: '/auction-management/auction-plans'
    },
    {
      title: 'Auction Reports',
      description: 'Analyze auction trends and performance metrics.',
      icon: <TrendingUp fontSize="large" color="primary" />,
      link: '/reports/auction_report'
    },
    {
      title: 'Auction History',
      description: 'Review historical auction data and reports.',
      icon: <History fontSize="large" color="primary" />,
      link: '/auction-history'
    }
  ];

  const handleCardClick = (link) => {
    navigate(link); // Use navigate for handling all card clicks
  };

  return (
    <Grid container rowSpacing={4.5} columnSpacing={3}>
      <Grid item xs={12}>
        <WelcomeBanner />
      </Grid>

      <Box sx={{ padding: '20px' }}>
        <Grid container spacing={3}>
          {cards.map((card, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                sx={{
                  cursor: 'pointer',
                  boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.1)',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'scale(1.05)'
                  }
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
                      color: 'primary.main'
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
    </Grid>
  );
}
