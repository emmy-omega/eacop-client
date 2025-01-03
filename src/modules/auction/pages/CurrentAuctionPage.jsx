import React, { useEffect, useState } from 'react';
import AuctionPlanApis from '../apis/AuctionPlanApis';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Box,
} from '@mui/material';
import GavelIcon from '@mui/icons-material/Gavel';
import LotComponent from '../components/current-auction-page/LotComponent';
import PlanDetails from '../components/current-auction-page/PlanDetails';
import LotDisplay from '../components/current-auction-page/LotDisplay';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';

const CurrentAuctionPage = () => {

  const [plan, setPlan] = useState(null);
  const [isFetching, setIsFetching] = useState(false);
  const [lots, setLots] = useState([]);
  const navigate = useNavigate();

  // Fetch auction plans
  useEffect(() => {
    setIsFetching(true);
    fetchRunningPlan();
    console.log(plan);
    setIsFetching(false)
  }, []);

  const fetchRunningPlan = () => {
    AuctionPlanApis.getRunningPlan().then((result) => {
      setPlan(result.data);
      if(result.data.lots){
        console.log(result.data.lots)
        setLots(result.data.lots);
      }
      console.log(plan);
    });
  };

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

  if(isFetching){
    return (<div> Fetching...</div>)
  }

  if (!plan) {
    return (
      <div>
        <p>No plan data available. Redirecting...</p>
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
        />
      </Grid>
      <Grid item xs={12} md={12}>
        {/*<AppBar position="static">*/}
          <Toolbar>
            <GavelIcon sx={{ mr: 2 }} />
            <Typography variant="h3" component="div" sx={{ flexGrow: 1 }}>
              Auction Lots
            </Typography>
            <Button onClick={handleNavigateToCreateLot}>Create new lot</Button>
          </Toolbar>
        {/*</AppBar>*/}
          <LotDisplay lotData={lots} />
      </Grid>
    </Grid>
  );
}

export default CurrentAuctionPage;
