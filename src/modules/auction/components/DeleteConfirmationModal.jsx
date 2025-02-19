import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Button, Modal } from '@mui/material';

const DeleteConfirmationModal = ({ open, onClose, onConfirm }) => (
  <Modal open={open} onClose={onClose}>
    <Box
      sx={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 400,
        bgcolor: 'background.paper',
        borderRadius: 2,
        boxShadow: 24,
        p: 4
      }}
    >
      <Typography variant="h6">Are you sure?</Typography>
      <Typography sx={{ mt: 2 }}>Do you really want to delete this document? This action cannot be undone.</Typography>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
        <Button variant="outlined" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="contained" color="error" onClick={onConfirm}>
          Delete
        </Button>
      </Box>
    </Box>
  </Modal>
);

DeleteConfirmationModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired
};

export default DeleteConfirmationModal;
