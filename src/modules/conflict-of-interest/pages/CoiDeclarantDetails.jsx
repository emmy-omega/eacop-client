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

import { declarantsDetails } from 'data/declarantsDetails';
import { teamLeadResponse } from 'data/declarantsDetails';
import Declarations from '../data/Declarations';
import ReviewDeclarantStatus from './ReviewDeclarantsStatus';
export default function CoiDeclarantDetails() {
  const { id } = useParams();

  const declarationDetails = Declarations.data.find((item) => {
    return item['id'] == id;
  });

  console.log('  declarationDetails', declarationDetails);
  const navigation = useNavigate();
  const [isRespondToDecalaration, setIsRespondToDeclaration] = useState(false);
  const renderStatusChip = (coiStatus) => {
    if (coiStatus.includes('Conflicted')) {
      return <Chip color="info" label="Conflicted" size="small" variant="light" />;
    } else if (coiStatus.includes('Not-Conflicted')) {
      return <Chip color="success" label="Not Conflicted" size="small" variant="light" />;
    } else {
      return <Chip color="success" label=" Not Declared " size="small" variant="light" />;
    }
  };
  const reviewedStatusChip = (coiStatus) => {
    if (coiStatus.includes('Not-Conflicted')) {
      return <Chip color="error" label="Not-Conflicted" size="small" variant="light" />;
    } else if (coiStatus.includes('Conflicted')) {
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
    if (participatedStatus.includes('Open')) {
      return <Chip color="success" label="Open" size="small" variant="light" />;
    } else if (participatedStatus.includes('In Progress')) {
      return <Chip color="error" label="Not-Closed" size="small" variant="light" />;
    } else {
      return null;
    }
  };
  const handleReview = () => {
    setIsRespondToDeclaration(true);
  };
  return (
    <>
      <MainCard>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="flex-end" spacing={0}>
            <Box sx={{ flexGrow: 1 }}>
              <Button variant="contained" onClick={() => navigation(`/conflict-of-interest/activities`)}>
                Activity Details
              </Button>
            </Box>
            <Box sx={{ flexGrow: 0 }}>
              <Button
                variant="outlined"
                onClick={() => {
                  handleReview();
                }}
              >
                Respond to Declaration
              </Button>
            </Box>
          </Stack>
          <MainCard title="Declarant's Preview Details" justifyContent="center" content={false}>
            <Stack spacing={2.5}>
              <Box sx={{ p: 2.5 }}>
                <Grid container spacing={2.5}>
                  <Grid item xs={12} sm={12}>
                    <MainCard>
                      {declarantsDetails.map((declarant, index) => (
                        <Grid container spacing={2.5} key={index}>
                          <Grid item xs={12} md={12}>
                            <Grid container spacing={2.5}>
                              <Grid item xs={6}>
                                <Typography>
                                  <b>Full Name:</b>
                                </Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>{declarationDetails.declarantsName}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>
                                  <b>ID No:</b>
                                </Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>{declarant.IDNo}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>
                                  <b>Activity Date:</b>
                                </Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>{declarant.activityDate}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>
                                  <b>Activity:</b>
                                </Typography>
                              </Grid>
                              <Grid item xs={12}>
                                <Typography>
                                  {declarationDetails.activity} {JSON.stringify(declarationDetails)}
                                </Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>
                                  <b>Department:</b>
                                </Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>{declarant.department}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>
                                  <b>COI Declaration Status:</b>
                                </Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography> {renderStatusChip(declarant.coiStatus)}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>
                                  <b>Activity Status:</b>
                                </Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography> {activityStatusChip(declarant.ActivityStatus)}</Typography>
                              </Grid>
                            </Grid>
                          </Grid>
                        </Grid>
                      ))}
                      <br />
                      {teamLeadResponse.map((teamLeadResponse, index) => (
                        <Grid container spacing={2.5} key={index}>
                          <Grid item xs={12} md={12}>
                            <Grid container spacing={2.5}>
                              <Grid item xs={12}>
                                <Typography variant="h5">Team Leader&lsquos Response Details</Typography>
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
                                <Typography>{reviewedStatusChip(teamLeadResponse.coiStatus)}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>
                                  <b>Reason For Changing Status:</b>
                                </Typography>
                              </Grid>
                              <Grid item xs={12}>
                                <Typography>{teamLeadResponse.ReasonForChangingStatus}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>
                                  <b>Permitted To Participate:</b>
                                </Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>{permissionStatusChip(teamLeadResponse.PermissionStatus)}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>
                                  <b>Participated:</b>
                                </Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>{participatedStatusChip(teamLeadResponse.participateDetails)}</Typography>
                              </Grid>
                            </Grid>
                          </Grid>
                        </Grid>
                      ))}
                    </MainCard>
                  </Grid>
                </Grid>
              </Box>
            </Stack>
          </MainCard>
        </Stack>
      </MainCard>
      {!isRespondToDecalaration && <ReviewDeclarantStatus />}
    </>
  );
}
