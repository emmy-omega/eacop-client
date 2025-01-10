import React from 'react';
import {
  Typography,
  Box,
  Grid,
} from '@mui/material';
import EventIcon from '@mui/icons-material/Event';
import Divider from '@mui/material/Divider';

const PlanDetails = ({ year, serialNbr, financialYear, startDate, viewDate, bidDate, closeDate, status }) => {
  return (
        <Grid container spacing={2}>
          <Grid item xs={12} md={12}>
            <Box className={status === 'OPEN' ? "alert-banner open" : "alert-banner closed"}>
              {status}
            </Box>
            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Typography variant="body1" color="text.primary">
                  Auction Reference: &nbsp; {year}/{serialNbr}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Typography variant="body1" color="text.primary">
                  Financial Year:  &nbsp; {financialYear}
                </Typography>
              </Box>
            </Grid>
          </Grid>

            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <EventIcon sx={{ mr: 1 }} color="secondary" />
                <Typography variant="body1" color="text.primary">
                  Start Date: {startDate}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <EventIcon sx={{ mr: 1 }} color="info" />
                <Typography variant="body1" color="text.primary">
                  View Date: {viewDate}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <EventIcon sx={{ mr: 1 }} color="success" />
                <Typography variant="body1" color="text.primary">
                  Bid Date: {bidDate}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <EventIcon sx={{ mr: 1 }} color="error" />
                <Typography variant="body1" color="text.primary">
                  Close Date: {closeDate}
                </Typography>
              </Box>
            </Grid>
        </Grid>
  );
};

export default PlanDetails;
