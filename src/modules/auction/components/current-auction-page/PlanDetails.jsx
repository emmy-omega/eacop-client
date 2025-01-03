import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
} from '@mui/material';
import EventIcon from '@mui/icons-material/Event';
import DescriptionIcon from '@mui/icons-material/Description';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import Divider from '@mui/material/Divider';

const PlanDetails = ({ year, serialNbr, financialYear, startDate, viewDate, bidDate, closeDate, description }) => {
  return (
        <Grid container spacing={2}>
          <Grid item xs={12} md={12}>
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
            <Divider sx={{ borderWidth: 1 }} />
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
            <Grid xs={12} md={12}>
              <Divider sx={{ borderWidth: 1 }} />
            </Grid>
        </Grid>
  );
};

export default PlanDetails;
