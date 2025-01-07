import React from 'react';
import Grid from '@mui/material/Grid';
import WelcomeBanner from 'sections/dashboard/analytics/WelcomeBanner';
import { Box, Card, CardContent, Typography, Button, Avatar } from '@mui/material';
import { AddCircleOutline, Visibility, BarChart, History } from '@mui/icons-material';
import { useNavigate } from 'react-router';

// ==============================|| DASHBOARD - ANALYTICS ||============================== //

export default function DashboardAnalytics() {
  const navigate = useNavigate();

  const cards = [
    {
      title: 'Create Auction Plan',
      description: 'Design and schedule new auction plans for assets.',
      icon: <AddCircleOutline fontSize="large" />,
      link: '/auction-management/auction-plan-form'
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
      icon: <BarChart fontSize="large" />,
      link: '/reports/auction_report'
    },
    {
      title: 'Auction History',
      description: 'Review historical auction data and reports.',
      icon: <History fontSize="large" />,
      link: '/auction-history'
    }
  ];

  const handleCardClick = (link) => {
    navigate(link); // Use navigate for handling all card clicks
  };

  return (
    <Grid container rowSpacing={4} columnSpacing={3}>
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
                  height: '250px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: '0px 4px 15px rgba(0, 0, 0, 0.15)',
                  borderRadius: '12px',
                  transition: 'transform 0.3s, box-shadow 0.3s',
                  '&:hover': {
                    transform: 'scale(1.05)',
                    boxShadow: '0px 8px 20px rgba(0, 0, 0, 0.25)'
                  },
                  padding: '20px'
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
                    backgroundColor: 'primary.main',
                    color: 'white',
                    borderRadius: '8px',
                    px: 4,
                    '&:hover': {
                      backgroundColor: 'primary.dark'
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
  );
}
