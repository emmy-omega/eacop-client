import React from 'react';
import { useNavigate, useParams } from 'react-router';
// material-ui
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
// project import
import MainCard from 'components/MainCard';

import EditOutlined from '@ant-design/icons/EditOutlined';
import { declarantsDetails } from 'data/declarantsDetails';
import { teamLeadResponse } from 'data/declarantsDetails';
export default function CoiDeclarantDetails() {
  const { id } = useParams();
  const navigation = useNavigate();
  const renderStatusChip = (coiStatus) => {
    if (coiStatus.includes('Conflicted')) {
      return <Chip color="info" label="Conflicted" size="small" variant="light" />;
    } else if (coiStatus.includes('Not-Conflicted')) {
      return <Chip color="success" label="Not Conflicted" size="small" variant="light" />;
    } else {
      return null;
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
  return (
    <>
      <MainCard>
        <Stack spacing={2}>
          <MainCard content={false} sx={{ p: 1.25, bgcolor: 'primary.lighter', borderColor: 'primary.100' }}>
            <Stack direction="row" justifyContent="flex-end" spacing={1}>
              <IconButton
                onClick={() => navigation(`modules/conflict-of-interest/pages/CoiDeclarantDetails/${declarantID}`)}
                sx={{ color: 'grey.900' }}
              >
                <EditOutlined />
              </IconButton>
            </Stack>
          </MainCard>
          <MainCard title="Declarant's Preview Details" justifyContent="center" content={false}>
            <Stack spacing={2.5}>
              <Box sx={{ p: 2.5 }}>
                <Grid container spacing={2.5}>
                  <Grid item xs={12} sm={12}>
                    <MainCard>
                      {declarantsDetails.map((declarant, index) => (
                        <Grid container spacing={2.5}>
                          <Grid item xs={12} md={12}>
                            <Grid container spacing={2.5}>
                              <Grid item xs={6}>
                                <Typography>Declarant's Name:</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>{declarant.DeclarantsName}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>Activity Date:</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>{declarant.ActivityDate}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography> Activity Name:</Typography>
                              </Grid>
                              <Grid item xs={12}>
                                <Typography>{declarant.Activity}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>Department:</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>{declarant.Department}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>Declarant's Status:</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography> {renderStatusChip(declarant.coiStatus)}</Typography>
                              </Grid>
                            </Grid>
                          </Grid>
                        </Grid>
                      ))}
                      <br />
                      {teamLeadResponse.map((teamLeadResponse, index) => (
                        <Grid container spacing={2.5}>
                          <Grid item xs={12} md={12}>
                            <Grid container spacing={2.5}>
                              <Grid item xs={12}>
                                <Typography variant="h5">Team Leader's Response Details</Typography>
                              </Grid>
                              <Grid item xs={12}>
                                <Divider />
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>Reviewed Status:</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>{reviewedStatusChip(teamLeadResponse.coiStatus)}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>Reason For Changing Status:</Typography>
                              </Grid>
                              <Grid item xs={12}>
                                <Typography>{teamLeadResponse.ReasonForChangingStatus}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography> Permitted To Participate:</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>{permissionStatusChip(teamLeadResponse.PermissionStatus)}</Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography>Participated:</Typography>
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
    </>
  );
}
