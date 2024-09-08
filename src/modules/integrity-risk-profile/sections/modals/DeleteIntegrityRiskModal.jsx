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
// import { useNavigate } from 'react-router';
// assets
import DeleteFilled from '@ant-design/icons/DeleteFilled';
import IntegrityRiskProfileApis from 'modules/integrity-risk-profile/api/IntegrityRiskProfileApis';
export default function DeleteIntegrityRiskModal({ id, open, handleClose }) {
  // const handleDelete = () => {
  //   onDelete(id).then(() => {
  //     openSnackbar({
  //       open: true,
  //       message: 'Risk deleted successfully',
  //       anchorOrigin: { vertical: 'top', horizontal: 'right' },
  //       variant: 'alert',

  //       alert: {
  //         color: 'success'
  //       }
  //     }).then(() => {
  //       navigate(`/integrity-risk-profile/integrity-risks`);
  //     });
  //   });
  //   handleClose();
  // };

  const deletehandler = async () => {
    await IntegrityRiskProfileApis.deleteIntegrityRisk(id).then((result) => {
      console.log('here are the delete results', result);

      openSnackbar({
        open: true,
        message: 'Integrity Risk deleted successfully',
        anchorOrigin: { vertical: 'top', horizontal: 'right' },
        variant: 'alert',

        alert: {
          color: 'success'
        }
      });
      handleClose();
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
              Are you sure you want to delete this Item ?
            </Typography>
            <Typography align="center">By deleting this integrity Risk, you will not be able to submit it.</Typography>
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

DeleteIntegrityRiskModal.propTypes = { id: PropTypes.number, open: PropTypes.bool, handleClose: PropTypes.func };
