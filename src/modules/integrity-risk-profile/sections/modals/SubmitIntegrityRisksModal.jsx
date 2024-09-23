import React, { useState } from 'react';
import PropTypes from 'prop-types';
// material-ui
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project import
import Avatar from 'components/@extended/Avatar';
import { PopupTransition } from 'components/@extended/Transitions';
import { openSnackbar } from 'api/snackbar';

// assets
import InfoCircleFilled from '@ant-design/icons/InfoCircleFilled';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';
import IntegrityRiskSumbissionSuccessModal from './IntegrityRiskSumbissionSuccessModal';

export default function SubmitIntegrityRisksModal({ profile, open, handleClose, setUserProfile }) {
  const [showSubmitSuccessModal, setShowSubmitSuccessModal] = useState(false);

  const handleShowSubmitSuccessModal = () => {
    setShowSubmitSuccessModal(true);
  };

  const handleCloseSubmitSuccessModal = () => {
    setShowSubmitSuccessModal(false);
  };

  const handleSave = () => {
    const form_data = { ...profile, isSubmitted: true };
    IntegrityRiskProfileApis.updateRiskProfile(form_data)
      .then(() => {
        setUserProfile(form_data);
        openSnackbar({
          open: true,
          message: 'Integrity risks submitted successfully',
          anchorOrigin: { vertical: 'top', horizontal: 'right' },
          variant: 'alert',

          alert: {
            color: 'success'
          }
        });
        window.location.reload();
      })
      .catch((error) => {
        console.log(' error ', error);
        openSnackbar({
          open: true,
          message: error || ' Error occured submitting your request',
          anchorOrigin: { vertical: 'top', horizontal: 'right' },
          variant: 'alert',

          alert: {
            color: 'error'
          }
        });
      });
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        keepMounted
        TransitionComponent={PopupTransition}
        maxWidth="xs"
        aria-labelledby="column-delete-title"
        aria-describedby="column-delete-description"
      >
        <DialogContent sx={{ mt: 2, my: 1 }}>
          <Stack alignItems="center" spacing={3.5}>
            <Avatar color="error" sx={{ width: 150, height: 150, fontSize: '2rem' }}>
              <InfoCircleFilled />
            </Avatar>
            <Stack spacing={2}>
              <Typography variant="h4" align="center" color="red">
                You are about to submit your Integrity Risks. This action cannot be undone!
              </Typography>
            </Stack>

            <Stack direction="row" spacing={2} sx={{ width: 1 }}>
              <Button fullWidth onClick={handleClose} color="primary" variant="contained">
                Cancel
              </Button>
              <Button fullWidth color="success" variant="contained" onClick={handleSave} autoFocus>
                Submit
              </Button>
            </Stack>
          </Stack>
        </DialogContent>
      </Dialog>
      <IntegrityRiskSumbissionSuccessModal open={showSubmitSuccessModal} handleClose={handleCloseSubmitSuccessModal} />
    </>
  );
}

SubmitIntegrityRisksModal.propTypes = { open: PropTypes.bool, handleClose: PropTypes.func };
