import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import IntegrityDetail from '../IntegrityDetail';
import MenuOutlined from '@ant-design/icons/MenuOutlined';

function IntegrityDetailModal({ integrityRiskDetails, open, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Integrity Risk Details</DialogTitle>
      <DialogContent dividers>
        <IntegrityDetail integrityRiskDetails={integrityRiskDetails} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function IntegrityRiskDetailsModal({ integrityRiskDetails }) {
  const [modalOpen, setModalOpen] = useState(false);

  const handleOpen = () => setModalOpen(true);
  const handleClose = () => setModalOpen(false);

  return (
    <div>
      <Button
        variant="outlined"
        size="small"
        sx={{
          fontSize: '0.75rem',
          padding: '2px 4px',
          minWidth: 'auto'
        }}
        color="primary"
        endIcon={<MenuOutlined fontSize="small" />}
        onClick={handleOpen}
      >
        Details
      </Button>
      <IntegrityDetailModal integrityRiskDetails={integrityRiskDetails} open={modalOpen} onClose={handleClose} />
    </div>
  );
}

export default IntegrityRiskDetailsModal;
