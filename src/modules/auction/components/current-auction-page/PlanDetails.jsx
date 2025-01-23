import React from 'react';
import { Typography, Tooltip, Box, Grid } from '@mui/material';
import EventIcon from '@mui/icons-material/Event';

const PlanDetails = ({ year, serialNbr, financialYear, startDate, description, viewDate, bidDate, closeDate, status }) => {
  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={12}>
        <Box className={status === 'OPEN' ? 'alert-banner open' : 'alert-banner closed'}>{status}</Box>
        <Grid item xs={12} md={6}>
          <Box
            sx={{
              p: 2,
              backgroundColor: (theme) => theme.palette.grey[100],
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              mb: 2
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              Disposal Reference Number:
            </Typography>
            <Typography variant="h5" sx={{ color: 'text.secondary' }}>
              URA/DISP/CS/{year}/{serialNbr}
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              Financial Year:
            </Typography>
            <Typography variant="h5" sx={{ color: 'text.secondary' }}>
              {year}/{serialNbr}
            </Typography>
          </Box>

          <Box sx={{
            p: 2,
            backgroundColor: (theme) => theme.palette.grey[100],
            borderRadius: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            mb: 2
          }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              Subject of Disposal: &nbsp;
            </Typography>
            <Typography variant="h5" sx={{ color: 'text.secondary' }}>
              {description}
            </Typography>
          </Box>
        </Grid>
      </Grid>

      <Grid item xs={12} md={3}>
        <Tooltip title="The earliest date from which the auction is considered active" arrow>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <EventIcon sx={{ mr: 1 }} color="secondary" />
            <Typography variant="body1" color="text.primary">
              Start Date: {startDate}
            </Typography>
          </Box>
        </Tooltip>
      </Grid>
      <Grid item xs={12} md={3}>
        <Tooltip title="Period when the items can be inspected" arrow>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <EventIcon sx={{ mr: 1 }} color="info" />
            <Typography variant="body1" color="text.primary">
              Inspection Date : {viewDate}
            </Typography>

          </Box>
        </Tooltip>
      </Grid>
      <Grid item xs={12} md={3}>
        <Tooltip title="The date on which actual bidding begins" arrow>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <EventIcon sx={{ mr: 1 }} color="success" />
            <Typography variant="body1" color="text.primary">
              Auction Date: {bidDate}
            </Typography>
          </Box>
        </Tooltip>
      </Grid>
      <Grid item xs={12} md={3}>
        <Tooltip title="Final day/time the auction will be closed" arrow>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <EventIcon sx={{ mr: 1 }} color="error" />
            <Typography variant="body1" color="text.primary">
              Close Date: {closeDate}
            </Typography>
          </Box>
        </Tooltip>
      </Grid>
    </Grid>
  );
};

export default PlanDetails;
