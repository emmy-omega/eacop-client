import React from 'react';
import IntegrityRiskIdentificationForm from '../sections/forms/IntegrityRiskIdentificationForm';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { Grid } from '@mui/material';

import { useNavigate } from 'react-router';
import { useParams } from 'react-router';

function IntegrityRiskIdentification() {
  const navigation = useNavigate();
  const { id } = useParams();
  return (
    <>
      <Grid item xs={12}>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            <Box sx={{ flexGrow: 1 }}>
              <Button variant="contained" onClick={() => navigation(`/integrity-risk-profile/individual-risk-profile`)}>
                My Integrity Risks
              </Button>
              &nbsp;
              {/* <Button variant="outlined" onClick={() => navigation(`/integrity-risk-profile/team-integrity-risks`)}>
                Team Integrity Submissions
              </Button> */}
            </Box>
          </Stack>
          <Stack>
            <IntegrityRiskIdentificationForm integrityRiskProfileId={id} />
          </Stack>
        </Stack>
      </Grid>
    </>
  );
}

export default IntegrityRiskIdentification;
