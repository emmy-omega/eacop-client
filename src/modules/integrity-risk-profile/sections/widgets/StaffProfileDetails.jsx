import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { Button, Grid, useTheme } from '@mui/material';
import Typography from '@mui/material/Typography';
import MainCard from 'components/MainCard';
import ProfileRadialChart from 'sections/apps/profiles/user/ProfileRadialChart';
import { ThemeDirection } from 'config';
import useMediaQuery from '@mui/material/useMediaQuery';

// material-ui

// project import
function StaffProfileDetails({ profile }) {
  const theme = useTheme();
  const downSM = useMediaQuery(theme.breakpoints.down('sm'));
  const [showStaffDetails, setShowStaffDetails] = useState(false);
  const handleShowStaffDetails = () => {
    setShowStaffDetails(true);
  };
  return (
    <>
      <MainCard border={false} content={false} sx={{ bgcolor: 'primary.lighter', position: 'relative' }}>
        <Box
          sx={{
            position: 'absolute',
            bottom: -7,
            left: 0,
            zIndex: 1,
            ...(theme.direction === ThemeDirection.RTL && { transform: 'rotate(180deg)', top: -7, bottom: 'unset' })
          }}
        >
          {/* <UserProfileBackLeft /> */}
        </Box>
        <Grid container justifyContent="space-between" alignItems="center" sx={{ position: 'relative', zIndex: 5 }}>
          <Grid item>
            <Stack direction="row" spacing={{ xs: 1, sm: 2 }} alignItems="center">
              <Box sx={{ ml: { xs: 0, sm: 1 } }}>{/* <ProfileRadialChart /> */}</Box>
              <Stack spacing={0.75}>
                <Typography variant="h5">Welcome {profile?.submittedByName}</Typography>
                <Typography variant="body2" color="secondary">
                  {profile?.staffRank}
                </Typography>
              </Stack>
            </Stack>
          </Grid>
          <Grid item sx={{ mx: { xs: 2, sm: 3 }, my: { xs: 1, sm: 0 }, mb: { xs: 2, sm: 0 } }} xs={downSM ? 12 : 'auto'}>
            <Box sx={{ flexGrow: 1 }}>
              <Button variant="contained" onClick={() => setShowStaffDetails((_prev) => !_prev)} size="small">
                {showStaffDetails ? 'Hide ' : 'View Details'}
              </Button>
            </Box>
            <Box sx={{ flexGrow: 0 }}>
              {showStaffDetails && (
                <>
                  <MainCard justifyContent="center" content={false}>
                    <Stack spacing={1}>
                      <Box sx={{ p: 0.2 }}>
                        <Grid container spacing={1}>
                          <Grid item xs={12} sm={6}>
                            <MainCard>
                              <Grid container spacing={1}>
                                <Grid item xs={3} md={9}>
                                  <Grid container spacing={1}>
                                    <Grid item xs={6}>
                                      <Typography>
                                        <b>Full Name:</b>
                                      </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                      <Typography>{profile.submittedByName}</Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                      <Typography>
                                        <b>Rank:</b>
                                      </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                      <Typography>{profile.staffRank}</Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                      <Typography>
                                        <b>Department:</b>
                                      </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                      <Typography>{profile.department}</Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                      <Typography>
                                        <b>Division:</b>
                                      </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                      <Typography>{profile.division}</Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                      <Typography>
                                        <b>Section:</b>
                                      </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                      <Typography>{profile.section}</Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                      <Typography>
                                        <b>Line Supervisor&lsquo;s Name:</b>
                                      </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                      <Typography> {profile.submittedToName}</Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                      <Typography>
                                        <b>Rank:</b>
                                      </Typography>
                                    </Grid>
                                    <Grid item xs={6}>
                                      <Typography> {profile.staffRank}</Typography>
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
                </>
              )}
            </Box>
          </Grid>
        </Grid>
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            zIndex: 1,
            ...(theme.direction === ThemeDirection.RTL && { transform: 'rotate(180deg)', top: -10, bottom: 'unset' })
          }}
        >
          {/* <UserProfileBackRight /> */}
        </Box>
      </MainCard>
    </>
  );
}

export default StaffProfileDetails;
