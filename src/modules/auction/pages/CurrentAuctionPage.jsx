import React, { useEffect, useLayoutEffect, useState } from 'react';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import {
  Typography,
  Grid,

} from '@mui/material';
import GavelIcon from '@mui/icons-material/Gavel';
import PlanDetails from '../components/current-auction-page/PlanDetails';
import LotDisplay from '../components/current-auction-page/LotDisplay';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';
import { ArrowBackIosNewOutlined } from '@mui/icons-material';
import { Box } from '@mui/system';
import Divider from '@mui/material/Divider';
import useAuth from '../../../hooks/useAuth';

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
          if(result.data.lots){
            console.log(result.data.lots)
            setLots(result.data.lots);
          }
          console.log(plan);
        });
      } catch (err) {
        if (isMounted)  setError(err.message);
      } finally {
        if (isMounted) setIsFetching(false);
      }
    };

    const checkCanCreateLot = () => {
      let userRoles = user?.roles || [];
      const roleExists = userRoles.map((r) => r.toLowerCase()).includes('handling-officer'.toLowerCase());
      setCanCreateLot(roleExists);
    }

    fetchRunningPlan();
    checkCanCreateLot();

    return () => {
      isMounted = false; // Cleanup on unmount
    };
  }, []);

  const handleNavigateToCreateLot = () => {
    const state = {
      instanceId: plan.instanceId,
      auctionPlanName: plan.year+'/'+plan.serialNbr,
      bidDate: plan.bidDate,
      closeDate: plan.closeDate,
      description: plan.description,
      financialYear: plan.financialYear,
      startDate: plan.startDate,
      viewDate: plan.viewDate,
      nextLot: lots.length + 1
    };
    navigate("/auction-management/auction-lot-form", { state });
  };

  const handleCreatePlan = () => {
    navigate('/auction-management/auction-plan-form');
  };

  if(isFetching){
    return (<div> Loading...</div>)
  }

  if (!plan) {
    return (
      <div>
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
        {/*{setTimeout(() => navigate('/'), 3000)}*/}
      </div>
    );
  }

  return (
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
      <Grid xs={12} md={12} sx ={{ my: 2 }}>
        <Divider sx={{ borderWidth: 1 }} />
      </Grid>
      <Grid item xs={12} md={12}>
        {/*<AppBar position="static">*/}
          <Box
            sx={{
              display: "flex",
              alignItems: "center", // Vertically center the items
              my: 3,    // Add some horizontal padding
            }}
          >
            <GavelIcon />
            <Typography variant="h3" component="div" sx={{ mx: 1 }} >
              Auction Lots
            </Typography>

            {
              canCreateLot && (
                <Button
                  onClick={handleNavigateToCreateLot}
                  size="large"
                  type="submit"
                  variant="contained"
                  color="primary"
                  sx={{ mx: 5 }}
                >
                  Create new lot
                </Button>
              )
            }
          </Box>
        {/*</AppBar>*/}
          <LotDisplay lotData={lots} />
      </Grid>
    </Grid>
  );
}

export default CurrentAuctionPage;
