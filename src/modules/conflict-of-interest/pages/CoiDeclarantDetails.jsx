import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import { Button } from '@mui/material';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import MainCard from 'components/MainCard';
import Declarations from '../data/Declarations';
import ReviewDeclarantStatus from './ReviewDeclarantsStatus';
import teamLeadersResponse from '../data/teamLeadersData';

//project imports
import CoiActivitiesData from '../data/CoiActivities';

export default function CoiDeclarantDetails() {
  const { id } = useParams();
  const navigation = useNavigate();
  const [isRespondToDeclaration, setIsRespondToDeclaration] = useState(false);
  const declarationDetails = Declarations.data.find((item) => {
    return item['id'] == id;
  });
  const renderStatusChip = (coiStatus) => {
    if (coiStatus === 'conflicted') {
      return <Chip color="warning" label="Conflicted" size="small" variant="light" />;
    } else if (coiStatus === 'not conflicted') {
      return <Chip color="success" label="Not Conflicted" size="small" variant="light" />;
    } else {
      return <Chip color="info" label=" Not Declared " size="small" variant="light" />;
    }
  };
  const reviewedStatusChip = (coiStatus) => {
    if (coiStatus.includes('not-conflicted')) {
      return <Chip color="error" label="Not-Conflicted" size="small" variant="light" />;
    } else if (coiStatus.includes('conflicted')) {
      return <Chip color="success" label="Conflicted" size="small" variant="light" />;
    } else {
      return null;
    }
  };

  const permissionStatusChip = (permissionStatus) => {
    if (permissionStatus.includes('Permitted')) {
      return <Chip color="success" label="Permitted" size="small" variant="light" />;
    } else if (permissionStatus.includes('Not-Permitted')) {
      return <Chip color="error" label="Not-Permitted" size="small" variant="light" />;
    } else {
      return null;
    }
  };

  const participatedStatusChip = (participatedStatus) => {
    if (participatedStatus.includes('Participated')) {
      return <Chip color="success" label="Participated" size="small" variant="light" />;
    } else if (participatedStatus.includes('Not-Participated')) {
      return <Chip color="error" label="Not-Participated" size="small" variant="light" />;
    } else {
      return null;
    }
  };
  const activityStatusChip = (participatedStatus) => {
    if (participatedStatus.includes('open')) {
      return <Chip color="warning" label="Open" size="small" variant="light" />;
    } else if (participatedStatus.includes('in-Progress')) {
      return <Chip color="success" label="closed" size="small" variant="light" />;
    } else {
      return null;
    }
  };
  const handleReview = () => {
    setIsRespondToDeclaration(true);
  };
  const handleCloseModal = () => {
    setIsRespondToDeclaration(false);
  };
  console.log('teamLeadersDetails', teamLeadersResponse);
  return (
    <>
      <MainCard>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="flex-end" spacing={0}>
            <Box sx={{ flexGrow: 1 }}>
              <Button variant="contained" onClick={() => navigation(`/conflict-of-interest/activity-details/${1}`)}>
                Activity Details
              </Button>
            </Box>
            {declarationDetails.coiDeclarationStatus === 'conflicted' && declarationDetails.permissionToParticipate === '' && (
              <Button
                variant="outlined"
                onClick={() => {
                  handleReview();
                }}
              >
                Respond to Declaration
              </Button>
            )}
            {declarationDetails.coiDeclarationStatus === '' && (
              <Button variant="outlined" onClick={() => navigation(`/conflict-of-interest/declare-conflict-of-interest`)}>
                Declare Conflict Of Interest
              </Button>
            )}
          </Stack>
          <MainCard title="Declarant's Preview Details" justifyContent="center" content={false}>
            <Stack spacing={2.5}>
              <Box sx={{ p: 2.5 }}>
                <Grid container spacing={2.5}>
                  <Grid item xs={12} sm={12}>
                    <MainCard>
                      {declarationDetails?.id && (
                        <>
                          <Grid container spacing={2.5}>
                            <Grid item xs={12} md={12}>
                              <Grid container spacing={2.5}>
                                <Grid item xs={4}>
                                  <Typography>
                                    <b>Full Name:</b>
                                  </Typography>
                                </Grid>
                                <Grid item xs={8}>
                                  <Typography>{declarationDetails?.fullName}</Typography>
                                </Grid>
                                <Grid item xs={4}>
                                  <Typography>
                                    <b>ID No:</b>
                                  </Typography>
                                </Grid>
                                <Grid item xs={8}>
                                  <Typography>{declarationDetails?.id}</Typography>
                                </Grid>
                                <Grid item xs={4}>
                                  <Typography>
                                    <b>Activity Date:</b>
                                  </Typography>
                                </Grid>
                                <Grid item xs={8}>
                                  <Typography>{declarationDetails?.activityDate}</Typography>
                                </Grid>
                                <Grid item xs={4}>
                                  <Typography>
                                    <b>Activity:</b>
                                  </Typography>
                                </Grid>
                                <Grid item xs={8}>
                                  <Typography>{declarationDetails?.activity}</Typography>
                                </Grid>
                                <Grid item xs={4}>
                                  <Typography>
                                    <b>Department:</b>
                                  </Typography>
                                </Grid>
                                <Grid item xs={8}>
                                  <Typography>{declarationDetails?.department}</Typography>
                                </Grid>
                                <Grid item xs={4}>
                                  <Typography>
                                    <b>COI Declaration Status:</b>
                                  </Typography>
                                </Grid>
                                <Grid item xs={8}>
                                  <Typography> {renderStatusChip(declarationDetails?.coiDeclarationStatus)}</Typography>
                                </Grid>
                                <Grid item xs={4}>
                                  <Typography>
                                    <b>Activity Status:</b>
                                  </Typography>
                                </Grid>
                                <Grid item xs={8}>
                                  <Typography> {activityStatusChip(declarationDetails?.activityStatus)}</Typography>
                                </Grid>
                              </Grid>
                            </Grid>
                          </Grid>
                          <br />
                        </>
                      )}
                    </MainCard>
                  </Grid>
                </Grid>
              </Box>
            </Stack>
          </MainCard>
        </Stack>
      </MainCard>

      {teamLeadersResponse.coiStatus === 'conflicted' && (
        <>
          <Grid container spacing={2.5}>
            <Grid item xs={12} md={12}>
              <Grid container spacing={2.5}>
                <Grid item xs={12}>
                  <Typography variant="h5">Team Leader Response Details</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Divider />
                </Grid>
                <Grid item xs={6}>
                  <Typography>
                    <b>Reviewed Status:</b>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography>{teamLeadersResponse?.coiStatus}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography>
                    <b>Reason For Changing Status:</b>
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography>{teamLeadersResponse?.reasonForParticipating}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography>
                    <b>Permitted To Participate:</b>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography>{teamLeadersResponse?.permittedToParticite}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography>
                    <b>Participated:</b>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography>{teamLeadersResponse?.participated}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography>
                    <b>Response Date:</b>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography>{teamLeadersResponse?.responseDate}</Typography>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </>
      )}

      {isRespondToDeclaration && <ReviewDeclarantStatus open={isRespondToDeclaration} handleClose={handleCloseModal} />}
    </>
  );
}
