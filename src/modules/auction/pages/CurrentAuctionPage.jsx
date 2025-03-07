import React, { useState, useEffect, useRef } from 'react';
import { Typography, Paper, CircularProgress, Grid, Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ArrowBackIosNewOutlined, Gavel as AuctionIcon } from '@mui/icons-material';
import URALogo from 'assets/images/uganda_revenue_authority_ura_logo.jpg';

import AuctionPlanApis from '../apis/AuctionPlanApis';
import PlanDetails from '../components/current-auction-page/PlanDetails';
import LotDisplay from '../components/current-auction-page/LotDisplay';
import useAuth from '../../../hooks/useAuth';

const CurrentAuctionPage = () => {
  const [plan, setPlan] = useState(null);
  const [isFetching, setIsFetching] = useState(false);
  const [canCreateLot, setCanCreateLot] = useState(false);
  const [lots, setLots] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { state } = useAuth();
  const user = state.user;

  // Fetch auction plan and lots
  useEffect(() => {
    let isMounted = true;

    const fetchRunningPlan = async () => {
      setIsFetching(true);
      setError(null);
      try {
        const result = await AuctionPlanApis.getRunningPlan();
        if (isMounted) {
          setPlan(result.data);
          if (result.data.lots) {
            setLots(result.data.lots);
          }
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setIsFetching(false);
      }
    };

    fetchRunningPlan();

    // Check if the user has the 'handling_officer' role (case-insensitive)
    if (user && user.roles) {
      const roleExists = user.roles
        .map((r) => r.toLowerCase())
        .includes('handling_officer');
      setCanCreateLot(roleExists);
    }

    return () => {
      isMounted = false;
    };
  }, [user]);

  const handleNavigateToCreateLot = () => {
    const stateData = {
      instanceId: plan.instanceId,
      auctionPlanName: plan.year + '/' + plan.serialNbr,
      bidDate: plan.bidDate,
      closeDate: plan.closeDate,
      description: plan.description,
      reference: plan.reference,
      department: plan.department,
      year: plan.year,
      financialYear: plan.financialYear,
      tenderFees: plan.tenderFees,
      startDate: plan.startDate,
      viewDate: plan.viewDate,
      nextLot: lots.length + 1
    };
    navigate('/auction-management/auction-lot-form', { state: stateData });
  };

  const handleCreatePlan = () => {
    navigate('/auction-management/auction-plan-form');
  };

  if (isFetching) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="100vh"
      >
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading, please wait...
        </Typography>
      </Box>
    );
  }

  if (!plan) {
    return (
      <>
        <br />
        <Paper
          elevation={2}
          sx={{
            p: { xs: 3, md: 2 },
            mb: 1,
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
            '&:hover': {
              transform: 'scale(1.02)',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
            }
          }}
        >
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 600 }}>
              <AuctionIcon sx={{ mr: 1, color: 'primary.main' }} /> Auction Management
            </Typography>
            <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
              Manage your auctions below. Create Auctions, Lots and preview them here.
            </Typography>
          </Box>
          <Box
            sx={{
              width: '5%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <img src={URALogo} alt="URA Logo" width="70" />
          </Box>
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
          Create an Auction plan
        </Button>
      </>
    );
  }

  return (
    <>
      <br />
      <Paper
        elevation={2}
        sx={{
          p: { xs: 3, md: 2 },
          mb: 1,
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #e0f7fa 0%, #80deea 100%)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.2)'
          }
        }}
      >

        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            <AuctionIcon sx={{ mr: 1, color: 'primary.main' }} /> Auction Management
          </Typography>
          <Typography variant="subtitle1" sx={{ marginTop: '8px' }}>
            Manage your auctions below. Create Auctions, Lots and preview them here.
          </Typography>
        </Box>

        <Box
          sx={{
            width: '5%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <img src={URALogo} alt="URA Logo" width="70" />
        </Box>
      </Paper>

      <br />
      <Grid container spacing={0}>
        <Grid item xs={12} md={12}>
          <PlanDetails
            financialYear={plan.financialYear}
            tenderFees={plan.tenderFees}
            startDate={plan.startDate}
            viewDate={plan.viewDate}
            bidDate={plan.bidDate}
            closeDate={plan.closeDate}
            year={plan.year}
            reference={plan.reference}
            department={plan.department}
            serialNbr={plan.serialNbr}
            description={plan.description}
            status={plan.status}
          />
        </Grid>

        <Grid
          item
          xs={12}
          md={12}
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
              backgroundImage: 'linear-gradient(to right, #A2C2E1, #7EC8E2)'
            }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', my: 1 }}>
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
                alignItems: 'center'
              }}
            >
              <AuctionIcon sx={{ mr: 1, color: 'primary.main' }} />
              Auction Lots
            </Typography>
            {canCreateLot && (
              <Button
                onClick={handleNavigateToCreateLot}
                size="large"
                variant="contained"
                color="primary"
                sx={{ mx: 3 }}
              >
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
