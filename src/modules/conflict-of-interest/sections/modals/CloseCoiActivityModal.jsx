import { openSnackbar } from 'api/snackbar';
import React from 'react';
import { PopupTransition } from 'components/@extended/Transitions';
import { InfoCircleTwoTone } from '@ant-design/icons';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Avatar from 'components/@extended/Avatar';
import Typography from '@mui/material/Typography';

function CloseCoiActivityModal({ id, activityName, open, handleClose }) {
  const closeActivityHandler = () => {
    openSnackbar({
      open: true,
      message: 'COI Activity closed successfully',
      anchorOrigin: { vertical: 'top', horizontal: 'center' },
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
      maxWidth="xt"
      aria-labelledby="column-close-title"
      aria-describedby="column-close-description"
    >
      <DialogContent sx={{ mt: 2, my: 4 }}>
        <Stack alignItems="center" spacing={3.5}>
          <Avatar color="primary" sx={{ width: 72, height: 72, fontSize: '1.75rem' }}>
            <InfoCircleTwoTone />
          </Avatar>
          <Stack spacing={3}>
            <Typography variant="h4" align="center">
              Are you sure you want to close this COI activity?
            </Typography>
            <Typography align="center">
              By closing
              <Typography variant="subtitle1" component="span">
                {' '}
                &quot;{activityName}&quot;{' '}
              </Typography>
              activity, no further action will be taken.
            </Typography>
          </Stack>

          <Stack direction="row" spacing={2} sx={{ width: 1 }}>
            <Button fullWidth onClick={handleClose} color="secondary" variant="outlined">
              Cancel
            </Button>
            <Button
              fullWidth
              sx={{
                backgroundColor: '#4caf50',
                '&:hover': {
                  backgroundColor: '#388e3c'
                }
              }}
              variant="contained"
              onClick={closeActivityHandler}
              autoFocus
            >
              Close Activity
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

export default CloseCoiActivityModal;
