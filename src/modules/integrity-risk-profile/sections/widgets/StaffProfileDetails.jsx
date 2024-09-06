import React from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { Grid } from '@mui/material';
import Typography from '@mui/material/Typography';
import MainCard from 'components/MainCard';

function StaffProfileDetails() {
  return (
    <MainCard title="Staff Risk Profile Details" justifyContent="center" content={false}>
      <Stack spacing={2.5}>
        <Box sx={{ p: 2.5 }}>
          <Grid container spacing={2.5}>
            <Grid item xs={12} sm={12}>
              <MainCard>
                <Grid container spacing={2.5}>
                  <Grid item xs={12} md={12}>
                    <Grid container spacing={2.5}>
                      <Grid item xs={4}>
                        <Typography>
                          <b>Full Name:</b>
                        </Typography>
                      </Grid>
                      <Grid item xs={8}>
                        <Typography>Mr. Software Developper</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography>
                          <b>Rank:</b>
                        </Typography>
                      </Grid>
                      <Grid item xs={8}>
                        <Typography>Officer</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography>
                          <b>Department:</b>
                        </Typography>
                      </Grid>
                      <Grid item xs={8}>
                        <Typography>Information Technology</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography>
                          <b>Division:</b>
                        </Typography>
                      </Grid>
                      <Grid item xs={8}>
                        <Typography>Enterprise Architecture</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography>
                          <b>Section:</b>
                        </Typography>
                      </Grid>
                      <Grid item xs={8}>
                        <Typography>Software Enginnering</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography>
                          <b>Line Supervisor's Name:</b>
                        </Typography>
                      </Grid>
                      <Grid item xs={8}>
                        <Typography> Mr. Extra</Typography>
                      </Grid>
                      <Grid item xs={4}>
                        <Typography>
                          <b>Rank:</b>
                        </Typography>
                      </Grid>
                      <Grid item xs={8}>
                        <Typography> Supervisor</Typography>
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
                <br />
              </MainCard>
            </Grid>
          </Grid>
        </Box>
      </Stack>
    </MainCard>
  );
}

export default StaffProfileDetails;
