import React, { useEffect } from "react";
import {
    Box,
    Typography,
    Grid,
    Button
} from "@mui/material";
import { useLocation, useNavigate } from 'react-router-dom';
import PlanDetails from '../components/current-auction-page/PlanDetails';
import Divider from '@mui/material/Divider';
import GavelIcon from '@mui/icons-material/Gavel';
import LotDisplay from '../components/current-auction-page/LotDisplay';
import { ArrowBackIosNewOutlined } from '@mui/icons-material';

const PublishedAuctionPage = () => {
    const location = useLocation();
    const plan = location.state || {};
    const navigate = useNavigate();


  useEffect(() => {
    }, []);

    const goToPlansList = () => {
      navigate('/auction-management/past-auctions');
    };

    if(plan.lots == undefined){
      return (<Typography>Loading...</Typography>);
    }

    return (
      <Grid container spacing={0}>
        <Button
          variant="outlined"
          color="primary"
          startIcon={<ArrowBackIosNewOutlined />}
          onClick={goToPlansList}
          style={{ marginBottom: '20px' }}
        >
          Back
        </Button>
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
          </Box>
          {/*</AppBar>*/}
          <LotDisplay lotData={plan.lots} />
        </Grid>
      </Grid>
    );
};

export default PublishedAuctionPage;
