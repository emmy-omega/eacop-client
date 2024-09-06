import React from 'react';
import TeamIntegrityRiskSubmissionsTable from '../sections/tables/TeamIntegrityRiskSubmissionsTable';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { Grid } from '@mui/material';
import { useNavigate } from 'react-router';

function TeamIntegrityRiskSubmissions() {
  const navigation = useNavigate();
  return (
    <>
      <Grid item xs={12}>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            <Box sx={{ flexGrow: 1 }}>
              <Button variant="contained" onClick={() => navigation(`/dashboard/analytics`)}>
                Main Page
              </Button>
              &nbsp;
              <Button variant="outlined" onClick={() => navigation(`/integrity-risk-profile/integrity-risk-profile`)}>
                Integrity Risk Profile
              </Button>
            </Box>
            <Box sx={{ flexGrow: 0 }}>
              <Button variant="outlined" onClick={() => navigation(`/integrity-risk-profile/identify-integrity-risk`)}>
                Identify Integrity Risk Form
              </Button>
              &nbsp;
              <Button
                variant="contained"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(true);
                }}
              >
                Submit Integrity Risks
              </Button>
            </Box>
          </Stack>

          <Stack>
            <TeamIntegrityRiskSubmissionsTable />
          </Stack>
        </Stack>
      </Grid>
    </>
  );
}

export default TeamIntegrityRiskSubmissions;
