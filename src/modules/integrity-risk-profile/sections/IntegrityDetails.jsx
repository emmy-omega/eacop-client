import { Grid } from '@mui/material';
import MainCard from 'components/MainCard';
import Stack from '@mui/material/Stack';
// import React, { useState } from 'react';
import React from 'react';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';

//project imports
import CoiActivitiesData from 'modules/conflict-of-interest/data/CoiActivities';
import { useNavigate, useParams } from 'react-router';
// import CloseCoiActivityModal from '../sections/modals/CloseCoiActivityModal';

function IntegrityDetails() {
  const { id } = useParams();
  // const [open, setOpen] = useState(false);
  // const today = new Date().toLocaleDateString('en-GB', {
  //   month: 'numeric',
  //   day: 'numeric',
  //   year: 'numeric'
  // });

  const activityData = CoiActivitiesData.find((item) => {
    return item['id'] == id;
  });

  // const handleClose = () => {
  //   setOpen(!open);
  // };

  const navigation = useNavigate();
  return (
    <MainCard>
      <Stack spacing={1}>
        <Stack direction="row" justifyContent="flex-end" spacing={0}>
          <Box sx={{ flexGrow: 1 }}>
            {/* <Button variant="contained" onClick={() => navigation(`/conflict-of-interest/activities`)}>
              Team Leader Activities
            </Button>
            &nbsp;
            <Button variant="outlined" onClick={() => navigation(`/conflict-of-interest/declarations`)}>
              
            </Button> */}
          </Box>
          <Box sx={{ flexGrow: 0 }}>
            <Button variant="outlined" onClick={() => navigation(`/conflict-of-interest/edit-coi-activity`)}>
              Edit Activity
            </Button>
            &nbsp;
            <Button
              variant="contained"
              onClick={(e) => {
                e.stopPropagation();
                /* setOpen(true); */
              }}
            >
              Close Activity
            </Button>
          </Box>
        </Stack>
        <Grid item xs={12}>
          <MainCard title={activityData?.activityName + '.'}>
            <Grid container spacing={0}>
              <Grid item xs={12} sm={6}>
                <Stack spacing={0}>
                  <Typography variant="h5">Name:</Typography>
                  <Typography color="secondary">{activityData?.activityName}</Typography>
                </Stack>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Stack spacing={0}>
                  <Typography variant="h5">Activity Ref No:</Typography>
                  <Typography color="secondary">{activityData?.activityReferenceNumber}</Typography>
                </Stack>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Stack spacing={0}>
                  <Typography variant="h5">COI Ref No:</Typography>
                  <Typography color="secondary">{activityData?.coiReferenceNumber}</Typography>
                </Stack>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Stack spacing={0}>
                  <Typography variant="h5">Scheduled For:</Typography>
                  <Typography color="secondary">{activityData?.activityDate}</Typography>
                </Stack>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Stack spacing={0}>
                  <Typography variant="h5">URA Team Leader:</Typography>
                  <Typography color="secondary">{activityData?.uraTeamLeader}</Typography>
                </Stack>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Stack spacing={0}>
                  <Typography variant="h5">Person/Organization Involved:</Typography>
                  <Typography color="secondary">{activityData?.personInvolved}</Typography>
                </Stack>
              </Grid>
              <Grid item xs={12} sm={12}>
                <Stack spacing={0}>
                  <Typography variant="h5">Activity Description:</Typography>
                  <Typography color="secondary">{activityData?.activityDescription}</Typography>
                </Stack>
              </Grid>
            </Grid>
          </MainCard>
        </Grid>
      </Stack>
      <Grid item xs={12}>
        <Divider sx={{ borderWidth: 5 }} />
      </Grid>
      {/* <CloseCoiActivityModal id={id} activityName={activityData?.activityName} open={open} handleClose={handleClose} /> */}
    </MainCard>
  );
}

export default IntegrityDetails;
