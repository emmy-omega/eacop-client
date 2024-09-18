import React from 'react';
import PropTypes from 'prop-types';

// material-ui
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { openSnackbar } from 'api/snackbar';

// project import
import Avatar from 'components/@extended/Avatar';
import { PopupTransition } from 'components/@extended/Transitions';

// assets
import DeleteFilled from '@ant-design/icons/DeleteFilled';
import UserMgtApis from './UserMgtApis';
export default function DeleteRoleModal({ roleDetails, open, handleClose }) {
  const deletehandler = async () => {
    var data = {
      roleId: roleDetails?.id
    };
    await UserMgtApis.deleteRole(data).then(() => {
      openSnackbar({
        open: true,
        message: 'Role Deleted successfully',
        anchorOrigin: { vertical: 'top', horizontal: 'center' },
        variant: 'alert',
        alert: {
          severity: 'success',
          color: 'success'
        }
      });
      handleClose();
      window.location.href = '/usermgt/roles';
    });
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      keepMounted
      TransitionComponent={PopupTransition}
      maxWidth="lg"
      aria-labelledby="column-delete-title"
      aria-describedby="column-delete-description"
    >
      <DialogContent sx={{ mt: 2, my: 1 }}>
        <Stack alignItems="center" spacing={3.5}>
          <Avatar color="error" sx={{ width: 72, height: 72, fontSize: '1.75rem' }}>
            <DeleteFilled />
          </Avatar>
          <Stack spacing={2}>
            <Typography variant="h4" align="center">
              Are you sure you want to delete this Role ?
            </Typography>
            <Typography align="center">This action can not be reversed </Typography>
          </Stack>

          <Stack direction="row" spacing={2} sx={{ width: 1 }}>
            <Button fullWidth onClick={handleClose} color="secondary" variant="outlined">
              Cancel
            </Button>
            <Button fullWidth color="error" variant="contained" onClick={deletehandler} autoFocus>
              Delete
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

DeleteRoleModal.propTypes = { id: PropTypes.number, open: PropTypes.bool, handleClose: PropTypes.func };
