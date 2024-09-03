import { Grid } from '@mui/material';
import MainCard from 'components/MainCard';
import Stack from '@mui/material/Stack';
import React, { useState, useEffect } from 'react';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';

//project imports
import CoiActivityParticipantsTable from '../sections/tables/CoiActivityParticipantsTable';
import CoiActivitiesData from '../data/CoiActivities';

import { useNavigate, useParams } from 'react-router';

function CoiActivityDetails() {
  const [activityData, setActivityData] = useState({});

  const { id } = useParams();
  const today = new Date().toLocaleDateString('en-GB', {
    month: 'numeric',
    day: 'numeric',
    year: 'numeric'
  });

  useEffect(() => {
    if (id) {
      setActivityData(CoiActivitiesData.filter((item) => item.id === id)[0]);
    }
  }, [id]);

  console.log('bRUUU', activityData);
  const navigation = useNavigate();
  return (
    <MainCard>
      <Stack spacing={2}>
        <Stack direction="row" justifyContent="flex-end" spacing={0}>
          <Box sx={{ flexGrow: 1 }}>
            <Button variant="contained" onClick={() => navigation(`/conflict-of-interest/activities`)}>
              Team Leader Activities
            </Button>
            &nbsp;
            <Button variant="outlined" onClick={() => navigation(`/conflict-of-interest/declarations`)}>
              My COI Declarations
            </Button>
          </Box>
          <Box sx={{ flexGrow: 0 }}>
            <Button variant="outlined" onClick={() => navigation(`/conflict-of-interest/edit-coi-activity`)}>
              Edit Activity
            </Button>
            &nbsp;
            <Button variant="contained" onClick={() => navigation(`/conflict-of-interest/declarations`)}>
              Close Activity
            </Button>
          </Box>
        </Stack>
        <Grid>
          <Grid item xs={12} sm={6}>
            <MainCard title="COI Activity">
              <Grid item xs={12} sm={6}>
                <Grid>
                  <Grid item xs={12} sm={12}>
                    <Stack spacing={1}>
                      <Typography variant="h5">Name:</Typography>
                      <Typography color="secondary">{details.activityName}</Typography>
                    </Stack>
                  </Grid>
                  <Grid item xs={6} sm={12}>
                    <Stack spacing={1}>
                      <Typography variant="h5">Activity Ref No:</Typography>
                      <Typography color="secondary">{details.activityReferenceNumber}</Typography>
                    </Stack>
                  </Grid>
                </Grid>
                <Grid>
                  <Grid item xs={6} sm={3}>
                    <Stack spacing={1}>
                      <Typography variant="h5">COI Ref No:</Typography>
                      <Typography color="secondary">{details.coiReferenceNumber}</Typography>
                    </Stack>
                  </Grid>
                  <Grid item xs={6} sm={6}>
                    <Stack spacing={1}>
                      <Typography variant="h5">Scheduled For:</Typography>
                      <Typography color="secondary">{details.activityDate}</Typography>
                    </Stack>
                  </Grid>
                </Grid>
                <Grid item xs={6} sm={6}>
                  <Stack spacing={1}>
                    <Typography variant="h5">URA Team Leader:</Typography>
                    <Typography color="secondary">{details.uraTeamLeader}</Typography>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography color="secondary">{details.personInvolved}</Typography>
                  <Typography color="secondary">Bruh 2</Typography>
                </Grid>
              </Grid>
            </MainCard>
          </Grid>
        </Grid>
      </Stack>
      <Grid item xs={12}>
        <Divider sx={{ borderWidth: 5 }} />
      </Grid>
      <Stack>
        <MainCard title="Conflict of Interest Activity Description">
          <Typography>Bruh, Conflict of Interest Activity Detailed Description</Typography>
        </MainCard>
      </Stack>
      <Grid item xs={12}>
        <Divider sx={{ borderWidth: 5 }} />
      </Grid>
      <CoiActivityParticipantsTable />
    </MainCard>
  );
}

export default CoiActivityDetails;
