import React, { useState } from 'react';
import IntegrityRiskSubmissionsTable from '../sections/tables/IntegrityRiskSubmissionsTable';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { Alert, Grid, Typography } from '@mui/material';
import { useNavigate } from 'react-router';

// assets
import SubmitIntegrityRisksModal from '../sections/modals/SubmitIntegrityRisksModal';
import { CheckOutlined, PlusOutlined } from '@ant-design/icons';
import AnimateButton from 'components/@extended/AnimateButton';

function MyIntegrityRiskSubmissions({ profile, setMySubmissionsCount, mySubmissionsCount, setUserProfile, submissionWindowDetails }) {
  const navigation = useNavigate();
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const handleShowSubmitModal = () => {
    setShowSubmitModal(true);
  };

  const handleCloseModal = () => {
    setShowSubmitModal(false);
  };

  const handleIntegrityRiskSubmit = () => {
    handleShowSubmitModal();
  };
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);

    const day = date.getDate();
    const dayWithSuffix = day + getDaySuffix(day);
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();

    return `${dayWithSuffix} ${month} ${year}`;
  };
  const getDaySuffix = (day) => {
    if (day % 10 === 1 && day !== 11) return 'st';
    if (day % 10 === 2 && day !== 12) return 'nd';
    if (day % 10 === 3 && day !== 13) return 'rd';
    return 'th';
  };

  const submissionCountToText = parseInt(mySubmissionsCount);

  return (
    <>
      <Grid item xs={12}>
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="flex-end" spacing={1}>
            {!profile.isSubmitted && submissionWindowDetails.isWithinRange && (
              <Box sx={{ display: 'flex', alignItems: 'right' }}>
                <Button
                  variant="contained"
                  onClick={() => navigation(`/integrity-risk-profile/identify-integrity-risk/${profile?.integrityRiskProfileId}`)}
                >
                  <PlusOutlined />
                  Add New Integrity Risk
                </Button>
                &nbsp;
                {submissionCountToText > 0 && (
                  <AnimateButton type="shake" direction="left">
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
                  </AnimateButton>
                )}
              </Box>
            )}
            {profile.isSubmitted && (
              <>
                <Box sx={{ flexGrow: 0 }}>
                  <Alert severity="success">
                    <Typography variant="h4">Integrity Risk Submitted Successfully.</Typography>
                  </Alert>
                </Box>
              </>
            )}
          </Stack>
          {profile?.dateSubmitted && (
            <b>
              <Typography variant="h5">
                {' '}
                <p style={{ color: 'green', textAlign: 'right' }}>Date Submitted: {formatDate(profile?.dateSubmitted)}</p>
              </Typography>{' '}
            </b>
          )}

          <Stack>
            <IntegrityRiskSubmissionsTable
              integrityRiskProfileId={profile?.integrityRiskProfileId}
              isSubmitted={profile?.isSubmitted}
              setMySubmissionsCount={setMySubmissionsCount}
              submissionWindowDetails={submissionWindowDetails}
            />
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
