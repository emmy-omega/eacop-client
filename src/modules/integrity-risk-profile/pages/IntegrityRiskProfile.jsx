import React from 'react';
import IntegrityRiskProfileTable from '../sections/tables/IntegrityRiskProfileTable';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { Grid } from '@mui/material';
import { useNavigate } from 'react-router';
function IntegrityRiskProfile() {
  const navigation = useNavigate();
  return (
    <>
      <Grid item xs={12}>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            <Box sx={{ flexGrow: 1 }}>
              <Button variant="outlined" onClick={() => navigation(`/integrity-risk-profile/team-integrity-risks`)}>
                Team Integrity Risks
              </Button>
            </Box>
            <Box sx={{ flexGrow: 0 }}>
              <Button variant="contained" onClick={() => navigation(`/integrity-risk-profile/integrity-risks-dashboard`)}>
                Integrity Risk Profile Dashboard
              </Button>
            </Box>
          </Stack>

          <Stack>
            <IntegrityRiskProfileTable />
          </Stack>
        </Stack>
      </Grid>
    </>
  );
}

export default IntegrityRiskProfile;
