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
import { useNavigate } from 'react-router';
// assets
import DeleteFilled from '@ant-design/icons/DeleteFilled';
import Swal from 'sweetalert2';
export default function DeleteIntegrityRiskModal({ id, open, handleClose, onDelete }) {
  const navigate = useNavigate();
  const handleDelete = () => {
    console.log('Delete function triggered'); // Log to verify it's called
    onDelete(id)
      .then(() => {
        console.log('Delete successful');
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: 'Risk deleted successfully',
          showConfirmButton: true,
          confirmButtonText: 'OK'
        }).then(() => {
          navigate(`/integrity-risk-profile/integrity-risks`);
        });
      })
      .catch((error) => {
        console.error('Error during deletion:', error); // Log errors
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
          <Avatar color="error" sx={{ width: 72, height: 72, fontSize: '1.75rem' }}>
            <DeleteFilled />
          </Avatar>
          <Stack spacing={2}>
            <Typography variant="h4" align="center">
              Are you sure you want to delete this Item ?
            </Typography>
          </Stack>

          <Stack direction="row" spacing={2} sx={{ width: 1 }}>
            <Button fullWidth onClick={handleClose} color="secondary" variant="outlined">
              Cancel
            </Button>
            <Button fullWidth color="error" variant="contained" onClick={handleDelete} autoFocus>
              Delete
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

DeleteIntegrityRiskModal.propTypes = { id: PropTypes.number, open: PropTypes.bool, handleClose: PropTypes.func };
