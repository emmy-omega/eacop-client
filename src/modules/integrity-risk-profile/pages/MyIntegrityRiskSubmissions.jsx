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
import { CheckOutlined, PlusCircleOutlined, PlusOutlined } from '@ant-design/icons';

function MyIntegrityRiskSubmissions({ profile, setMySubmissionsCount, mySubmissionsCount, setUserProfile }) {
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

  const submissionCountToText = parseInt(mySubmissionsCount);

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
            {profile.isSubmitted ? (
              <Box sx={{ flexGrow: 0 }}>
                <Chip
                  color="success"
                  label="Risk(s) submitted already"
                  size="small"
                  variant="dark"
                  sx={{ fontSize: '1rem', height: '32px' }}
                />
              </Box>
            ) : (
              <Box sx={{ flexGrow: 0 }}>
                <Button
                  variant="contained"
                  onClick={() => navigation(`/integrity-risk-profile/identify-integrity-risk/${profile.integrityRiskProfileId}`)}
                >
                  <PlusOutlined />
                  Add New Integrity Risk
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
                    <CheckOutlined />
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
      {
        <SubmitIntegrityRisksModal
          open={showSubmitModal}
          handleClose={handleCloseModal}
          profile={profile}
          setUserProfile={setUserProfile}
        />
      }
    </>
  );
}

export default MyIntegrityRiskSubmissions;
