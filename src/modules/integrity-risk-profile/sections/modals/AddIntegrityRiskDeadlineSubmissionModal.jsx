import React from 'react';
import PropTypes from 'prop-types';
// material-ui
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';

// project import
import { PopupTransition } from 'components/@extended/Transitions';

import CreateIntegrityRiskDeadlineForm from '../forms/CreateIntegrityRiskDeadlineForm';

export default function AddIntegrityRiskSubmissionDeadlineModal({ open, onClose }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      keepMounted
      TransitionComponent={PopupTransition}
      maxWidth="xs"
      aria-labelledby="column-delete-title"
      aria-describedby="column-delete-description"
    >
      <DialogContent sx={{ mt: 2, my: 1 }}>
        <Stack alignItems="center" spacing={3.5}>
          <CreateIntegrityRiskDeadlineForm />
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

AddIntegrityRiskSubmissionDeadlineModal.propTypes = { open: PropTypes.bool, handleClose: PropTypes.func };
