import React from 'react';
import IntegrityRiskIdentificationForm from '../sections/forms/IntegrityRiskIdentificationForm';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { Grid } from '@mui/material';

import { useNavigate } from 'react-router';

function IntegrityRiskIdentification() {
  const navigation = useNavigate();
  return (
    <>
      <Grid item xs={12}>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            <Box sx={{ flexGrow: 1 }}>
              <Button variant="contained" onClick={() => navigation(`/integrity-risk-profile/integrity-risks`)}>
                My Integrity Risks
              </Button>
              &nbsp;
              <Button variant="outlined" onClick={() => navigation(`/integrity-risk-profile/team-integrity-risks`)}>
                Team Integrity Submissions
              </Button>
            </Box>
            {/* <Box sx={{ flexGrow: 0 }}>
              <Button variant="outlined" onClick={() => navigation(`/conflict-of-interest/edit-coi-activity`)}>
                Edit Activity
              </Button>
              &nbsp;
              <Button
                variant="contained"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(true);
                }}
              >
                Close Activity
              </Button>
            </Box> */}
          </Stack>
          <Stack>
            <IntegrityRiskIdentificationForm />
          </Stack>
        </Stack>
      </Grid>
    </>
  );
}

export default IntegrityRiskIdentification;
