import React, { useEffect, useState } from 'react';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import { Typography, Paper, Grid } from '@mui/material';
import GavelIcon from '@mui/icons-material/Gavel';
import PlanDetails from '../components/current-auction-page/PlanDetails';
import LotDisplay from '../components/current-auction-page/LotDisplay';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';
import { ArrowBackIosNewOutlined } from '@mui/icons-material';
import { Box } from '@mui/system';
import Divider from '@mui/material/Divider';
import useAuth from '../../../hooks/useAuth';
import { Gavel as AuctionIcon } from '@mui/icons-material';

const CurrentAuctionPage = () => {
  const [plan, setPlan] = useState(null);
  const [isFetching, setIsFetching] = useState(false);
  const [canCreateLot, setCanCreateLot] = useState(false);
  const [lots, setLots] = useState([]);
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const { state } = useAuth();
  const user = state.user;

  // Fetch auction plans
  useEffect(() => {
    let isMounted = true;

    const fetchRunningPlan = async () => {
      setIsFetching(true);
      setError(null);
      try {
        await AuctionPlanApis.getRunningPlan().then((result) => {
          setPlan(result.data);
          if (result.data.lots) {
            setLots(result.data.lots);
          }
          // Log auction plan data
          console.log('Fetched auction plan data:', result.data);
        });
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setIsFetching(false);
      }
    };

    const checkCanCreateLot = () => {
      let userRoles = user?.roles || [];
      const roleExists = userRoles.map((r) => r.toLowerCase()).includes('handling-officer'.toLowerCase());
      setCanCreateLot(roleExists);
    };

    fetchRunningPlan();
    checkCanCreateLot();

    return () => {
      isMounted = false; // Cleanup on unmount
    };
  }, []); // Fetch plan on component mount

  const handleNavigateToCreateLot = () => {
    const state = {
      instanceId: plan.instanceId,
      auctionPlanName: plan.year + '/' + plan.serialNbr,
      bidDate: plan.bidDate,
      closeDate: plan.closeDate,
      description: plan.description,
      financialYear: plan.financialYear,
      startDate: plan.startDate,
      viewDate: plan.viewDate,
      nextLot: lots.length + 1
    };
    navigate('/auction-management/auction-lot-form', { state });
  };

  const handleCreatePlan = () => {
    navigate('/auction-management/auction-plan-form');
  };

  if (isFetching) {
    return <div>Loading...</div>;
  }

  if (!plan) {
    return (
      <div>
        <Paper
          elevation={1}
          sx={{
            p: { xs: 1, md: 2 },
            borderRadius: 1,
            mb: 0,
            '&:hover': {
              boxShadow: 6,
              cursor: 'pointer',

            },
          }}
        >
          <Typography
            variant="h4"
            component="div"
            sx={{
              fontWeight: 'bold',
              mb: 1,
              textAlign: 'center',
              color: 'primary.main',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            Auction Management
          </Typography>
          <Typography
            variant="body1"
            sx={{
              mb: 1,
              textAlign: 'center',
              color: 'text.primary',
            }}
          >
            Manage your auctions below. Create Auctions, Lots and preview them here .
          </Typography>
        </Paper>
        <Typography variant="subtitle1">No upcoming plan available.</Typography>
        <br />
        <Button
          variant="contained"
          color="primary"
          startIcon={<ArrowBackIosNewOutlined />}
          onClick={handleCreatePlan}
          style={{ marginBottom: '20px' }}
        >
          Create plan
        </Button>
      </div>
    );
  }

  return (
    <>
      <Paper
        elevation={1}
        sx={{
          p: { xs: 1, md: 2 },
          borderRadius: 1,
          mb: 0,
          '&:hover': {
            boxShadow: 6,
            cursor: 'pointer',

          },
          position: 'relative',
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '100%',
            height: '5px',
            backgroundImage: 'linear-gradient(to right, #A2C2E1, #7EC8E2)',
          },
        }}
      >
        <Typography
          variant="h4"
          component="div"
          sx={{
            fontWeight: 'bold',
            mb: 1,
            textAlign: 'center',
            color: 'primary.main',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <AuctionIcon sx={{ mr: 1, color: 'primary.main' }} /> {/* Auction Icon */}
          Auction Management
        </Typography>
        <Typography
          variant="body1"
          sx={{
            mb: 1,
            textAlign: 'center',
            color: 'text.primary',
          }}
        >
          Manage your auctions below. Create Auctions, Lots and preview them here.
        </Typography>
      </Paper>
      <br />
      <Grid container spacing={0}>
        <Grid item xs={12} md={12}>
          <PlanDetails
            financialYear={plan.financialYear}
            startDate={plan.startDate}
            viewDate={plan.viewDate}
            bidDate={plan.bidDate}
            closeDate={plan.closeDate}
            year={plan.year}
            serialNbr={plan.serialNbr}
            description={plan.description}
            status={plan.status}
          />
        </Grid>

        <Grid item xs={12} md={12}
          sx={{
            p: { xs: 2, md: 4 },
            backgroundColor: '#f5f5f5',
            borderRadius: 0,
            position: 'relative',
            '&::after': {
              content: '""',
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: '100%',
              height: '5px',
              backgroundImage: 'linear-gradient(to right, #A2C2E1, #7EC8E2)',
            },
          }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              my: 1
            }}
          >

            <Typography
              variant="h4"
              component="div"
              sx={{
                fontWeight: 'bold',
                mb: 1,
                textAlign: 'center',
                color: 'primary.main',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <AuctionIcon sx={{ mr: 1, color: 'primary.main' }} />
              Auction Lots
            </Typography>

            {canCreateLot && (
              <Button onClick={handleNavigateToCreateLot} size="large" type="submit" variant="contained" color="primary" sx={{ mx: 3 }}>
                Create new lot
              </Button>
            )}
          </Box>
          <LotDisplay lotData={lots} />
        </Grid>
      </Grid>
    </>
  );
};

export default CurrentAuctionPage;
