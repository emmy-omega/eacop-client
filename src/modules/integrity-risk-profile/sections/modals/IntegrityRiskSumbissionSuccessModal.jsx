import React from 'react';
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

export default function IntegrityRiskSumbissionSuccessModal({ open, handleClose }) {
  const handleSave = () => {
    openSnackbar({
      open: true,
      message: 'Integrity risks submitted successfully',
      anchorOrigin: { vertical: 'top', horizontal: 'right' },
      variant: 'alert',

      alert: {
        color: 'success'
      }
    });

    handleClose();
  };

  return (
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
          <Avatar color="warning" sx={{ width: 100, height: 100, fontSize: '1.75rem' }}>
            <InfoCircleFilled />
          </Avatar>
          <Stack spacing={2}>
            <Typography variant="h4" align="center">
              You have successfully submitted your Integrity Risk(s)
            </Typography>
          </Stack>

          <Stack direction="row" spacing={2} sx={{ width: 1 }}>
            <Button fullWidth color="warning" variant="contained" onClick={handleSave} autoFocus>
              ok
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

IntegrityRiskSumbissionSuccessModal.propTypes = { open: PropTypes.bool, handleClose: PropTypes.func };
