import React from 'react';
import { useNavigate, useParams } from 'react-router';
// material-ui
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
// project import
import MainCard from 'components/MainCard';

import EditOutlined from '@ant-design/icons/EditOutlined';
import { declarantsDetails } from 'data/declarants-details';
export default function CoiDeclarantDetails() {
  const { id } = useParams();
  const navigation = useNavigate();
  const renderStatusChip = (status) => {
    const effectiveStatus = status === 'Conflicted' ? 'Conflicted' : 'Not-Conflicted';

    switch (effectiveStatus) {
      case 'Not-Conflicted':
        return <Chip color="success" label="Not Conflicted" size="small" variant="light" />;
      case 'Conflicted':
      default:
        return <Chip color="info" label="Conflicted" size="small" variant="light" />;
    }
  };
  return (
    <>
      <MainCard>
        <Stack spacing={2}>
          <MainCard content={false} sx={{ p: 1.25, bgcolor: 'primary.lighter', borderColor: 'primary.100' }}>
            <Stack direction="row" justifyContent="flex-end" spacing={1}>
              <IconButton
                onClick={() => navigation(`modules/conflict-of-interest/pages/CoiDeclarantDetails/${id}`)}
                sx={{ color: 'grey.900' }}
              >
                <EditOutlined />
              </IconButton>
            </Stack>
          </MainCard>
          <MainCard title="Declarant's Preview Details" content={false}>
            <Stack spacing={2.5}>
              <Box sx={{ p: 2.5 }}>
                <Grid container spacing={2.5}>
                  <Grid item xs={12} sm={12}>
                    <MainCard>
                      {declarantsDetails.map((declarant, index) => (
                        <Grid item xs={12} sm={6} md={4} key={index}>
                          <Stack spacing={2}>
                            <Stack direction="row" justifyContent="space-between">
                              <Typography color="secondary">Name:</Typography>
                              <Typography>{declarant.DeclarantsName}</Typography>
                            </Stack>
                            <Stack direction="row" justifyContent="space-between">
                              <Typography color="secondary">ActivityDate:</Typography>
                              <Typography>{declarant.ActivityDate}</Typography>
                            </Stack>
                            <Stack direction="row" justifyContent="space-between">
                              <Typography color="secondary">Activity</Typography>
                              <Typography>{declarant.Activity}</Typography>
                            </Stack>
                            <Stack direction="row" justifyContent="space-between">
                              <Typography color="secondary">ID NO:</Typography>
                              <Typography variant="h6" color={'success.main'}>
                                {declarant.ID_No}
                              </Typography>
                            </Stack>
                            <Stack direction="row" justifyContent="space-between">
                              <Typography color="secondary">Department:</Typography>
                              <Typography>{declarant.Department}</Typography>
                            </Stack>
                            <Stack direction="row" justifyContent="space-between">
                              <Typography color="secondary">Status:</Typography>
                              <Typography> {renderStatusChip(declarant.coiStatus.Category, declarant.coiStatus.otherCategory)}</Typography>
                            </Stack>
                          </Stack>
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
