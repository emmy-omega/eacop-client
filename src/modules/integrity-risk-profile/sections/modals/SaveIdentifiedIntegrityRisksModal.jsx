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
import LikeFilled from '@ant-design/icons/LikeFilled';

export default function SaveIdentifiedIntegrityRisksModal({ open, handleClose }) {
  const handleSave = () => {
    //onDelete(id).then(() => {
    openSnackbar({
      open: true,
      message: 'Integrirty risk saved successfully',
      anchorOrigin: { vertical: 'top', horizontal: 'right' },
      variant: 'alert',

      alert: {
        color: 'success'
      }
    });
    //});

    handleClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      keepMounted
      TransitionComponent={PopupTransition}
      maxWidth="false"
      aria-labelledby="column-delete-title"
      aria-describedby="column-delete-description"
      tyle={{ width: '90%' }}
    >
      <DialogContent sx={{ mt: 2, my: 1 }}>
        <Stack alignItems="center" spacing={3.5}>
          <Avatar color="success" sx={{ width: 72, height: 72, fontSize: '1.75rem' }}>
            <LikeFilled />
          </Avatar>
          <Stack spacing={2}>
            <Typography variant="h4" align="center">
              Integrity Risk has been saved successfully
            </Typography>
          </Stack>

          <Stack direction="row" spacing={2} sx={{ width: 1 }}>
            <Button
              fullWidth
              onClick={() => {
                window.location.href = '/integrity-risk-profile/individual-risk-profile';
              }}
              color="primary"
              variant="contained"
            >
              View Saved Risks
            </Button>

            <Button
              fullWidth
              color="success"
              variant="contained"
              onClick={() => {
                window.location.reload();
              }}
              autoFocus
            >
              Add Another Risk
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

SaveIdentifiedIntegrityRisksModal.propTypes = { open: PropTypes.bool, handleClose: PropTypes.func };
