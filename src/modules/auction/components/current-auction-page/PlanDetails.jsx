import React, { useState, useEffect } from 'react';
import { Typography, Tooltip, Box, Grid, Paper } from '@mui/material';
import EventIcon from '@mui/icons-material/Event';
import Countdown from 'react-countdown';
import { format, isValid } from 'date-fns';

const PlanDetails = ({
  year,
  serialNbr,
  financialYear,
  tenderFees,
  startDate,
  description,
  viewDate,
  bidDate,
  closeDate,
  status,
  department,
  reference
}) => {
  const [timeLeft, setTimeLeft] = useState(null);



  const formatDisplayDate = (dateString) => {
    if (!dateString) return '';
    const dateObj = new Date(dateString);
    if (!isValid(dateObj)) return dateString;
    return format(dateObj, 'EEEE, dd MMM yyyy');
  };

  useEffect(() => {
    const planDetails = {
      year,
      serialNbr,
      financialYear,
      tenderFees,
      startDate,
      description,
      viewDate,
      bidDate,
      closeDate,
      status,
      reference,
      department
    };
    console.log('Plan Details:', JSON.stringify(planDetails, null, 2));
  }, [year, serialNbr, financialYear, startDate, description, viewDate, bidDate, closeDate, status, department, reference]);


  const renderer = ({ days, hours, minutes, seconds }) => {
    return (
      <Typography variant="h5" sx={{ color: 'error.main' }}>
        {days}d {hours}h {minutes}m {seconds}s
      </Typography>
    );
  };

  useEffect(() => {
    const countdownEndDate = new Date(closeDate).getTime();
    const currentDate = new Date().getTime();
    const timeRemaining = countdownEndDate - currentDate;
    setTimeLeft(timeRemaining);
  }, [closeDate]);

  return (
    <Grid
      container
      spacing={2}
      sx={{
        p: { xs: 2, md: 0 },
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
      <Grid item xs={12}>
        <Paper
          sx={{
            p: 2,
            borderRadius: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                Disposal Reference Number:
              </Typography>
              <Typography variant="h5" sx={{ color: 'text.secondary' }}>
                {reference}
              </Typography>
              <Box
                sx={{
                  display: 'inline-block',
                  backgroundColor: status === 'OPEN' ? 'success.light' : 'error.light',
                  color: status === 'OPEN' ? 'success.dark' : 'error.dark',
                  fontWeight: 'bold',
                  px: 2,
                  py: 0,
                  borderRadius: 3,
                  ml: 2
                }}
              >
                {status}
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                Department:
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                {department}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>

              <Typography variant="h6" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                Auction Participation Fee:
              </Typography>
              <Typography variant="h5" sx={{ color: 'text.secondary' }}>
                UGX:{Number(tenderFees).toLocaleString('en-US')}/=
              </Typography>

            </Box>

            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                Subject of Disposal:
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  whiteSpace: 'normal',
                  maxWidth: '800px',
                  wordBreak: 'break-word'
                }}
              >
                {description}
              </Typography>
            </Box>

          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Financial Year:
            </Typography>
            <Typography variant="h5" sx={{ color: 'text.secondary' }}>
              {financialYear}
            </Typography>
          </Box>
        </Paper>

        <Paper
          sx={{
            p: 0,
            backgroundColor: 'error.light',
            borderRadius: 2,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
            Time Remaining for Auction
          </Typography>
          {timeLeft > 0 ? (
            <Countdown date={closeDate} renderer={renderer} />
          ) : (
            <Typography variant="h6" sx={{ color: 'text.primary' }}>
              Auction Closed
            </Typography>
          )}
        </Paper>
      </Grid>

      <Grid item xs={12} md={3}>
        <Tooltip title="The earliest date from which the auction is considered active" arrow>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <EventIcon sx={{ mr: 1 }} color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              Start Date: {formatDisplayDate(startDate)}
            </Typography>
          </Box>
        </Tooltip>
      </Grid>

      <Grid item xs={12} md={3}>
        <Tooltip title="Period when the items can be inspected" arrow>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <EventIcon sx={{ mr: 1 }} color="info" />
            <Typography variant="h6" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              Inspection Date: {formatDisplayDate(viewDate)}
            </Typography>
          </Box>
        </Tooltip>
      </Grid>

      <Grid item xs={12} md={3}>
        <Tooltip title="The date on which actual bidding begins" arrow>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <EventIcon sx={{ mr: 1 }} color="success" />
            <Typography variant="h6" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              Auction Date: {formatDisplayDate(bidDate)}
            </Typography>
          </Box>
        </Tooltip>
      </Grid>

      <Grid item xs={12} md={3}>
        <Tooltip title="Final day/time the auction will be closed" arrow>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <EventIcon sx={{ mr: 1 }} color="error" />
            <Typography variant="h6" sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              Close Date: {formatDisplayDate(closeDate)}
            </Typography>
          </Box>
        </Tooltip>
      </Grid>
    </Grid>
  );
};

export default PlanDetails;
