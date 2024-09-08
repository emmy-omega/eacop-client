import React, { useState } from 'react';
import IntegrityRiskSubmissionsTable from '../sections/tables/IntegrityRiskSubmissionsTable';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { Alert, Grid } from '@mui/material';
import { useNavigate } from 'react-router';

// assets
import SubmitIntegrityRisksModal from '../sections/modals/SubmitIntegrityRisksModal';
import Chip from '@mui/material/Chip';

function MyIntegrityRiskSubmissions({ profile, setMySubmissionsCount, mySubmissionsCount }) {
  const navigation = useNavigate();
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const handleShowSubmitModal = () => {
    setShowSubmitModal(true);
  };

  const handleCloseModal = () => {
    setShowSubmitModal(false);
  };

  const handleIntegrityRiskSubmit = () => {
    console.log('Submitting......');
    handleShowSubmitModal();

    openSnackbar({
      open: true,
      message: 'Integrity Risk Submission - Success',
      variant: 'alert',
      alert: {
        color: 'success'
      }
    });
  };
  console.log('mySubmissionsCount', mySubmissionsCount);

  const submissionCountToText = parseInt(mySubmissionsCount);

  console.log('is submitted', profile.isSubmitted); //false

  return (
    <>
      <Grid item xs={12}>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            {/* <Box sx={{ flexGrow: 1 }}>
              <Button variant="contained" onClick={() => navigation(`/integrity-risk-profile/individual-risk-profile`)}>
                Main Page
              </Button>
            </Box> */}
            {!profile.isSubmitted ? (
              <Box sx={{ flexGrow: 0 }}>
                <Chip
                  color="success"
                  label="Risk(s) submitted already"
                  size="small"
                  variant="dark"
                  sx={{ fontSize: '1rem', height: '32px' }}
                />
                {/* <Button
                  variant="contained"
                  onClick={() => navigation(`/integrity-risk-profile/identify-integrity-risk/${profile.integrityRiskProfileId}`)}
                >
                  + Add New Integrity Risk
                </Button>
                &nbsp;
                {submissionCountToText > 0 && (
                  <Button
                    variant="contained"
                    color="success"
                    onClick={() => {
                      handleIntegrityRiskSubmit();
                    }}
                  >
                    {'Submit Integrity Risks'}
                  </Button>
                )} */}
              </Box>
            ) : (
              <Box sx={{ flexGrow: 0 }}>
                <Button
                  variant="contained"
                  onClick={() => navigation(`/integrity-risk-profile/identify-integrity-risk/${profile.integrityRiskProfileId}`)}
                >
                  + Add New Integrity Risk
                </Button>
                &nbsp;
                {submissionCountToText > 0 && (
                  <Button
                    variant="contained"
                    color="success"
                    onClick={() => {
                      handleIntegrityRiskSubmit();
                    }}
                  >
                    {'Submit Integrity Risks'}
                  </Button>
                )}
              </Box>
            )}
            {profile.isSubmitted && (
              <Box sx={{ flexGrow: 0 }}>
                <Alert severity="success">Integrity Risks Submitted Already</Alert>
              </Box>
            )}
          </Stack>

          <Stack>
            <IntegrityRiskSubmissionsTable profile={profile} setMySubmissionsCount={setMySubmissionsCount} />
          </Stack>
        </Stack>
      </Grid>
      {true && <SubmitIntegrityRisksModal open={showSubmitModal} handleClose={handleCloseModal} />}
    </>
  );
}

export default MyIntegrityRiskSubmissions;
