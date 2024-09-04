import { useRef } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import CardContent from '@mui/material/CardContent';
import Modal from '@mui/material/Modal';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import MainCard from 'components/MainCard';

export default function CoiResponseModal({ open, handleClose }) {
  return (
    <MainCard content={false}>
      <Modal open={open} onClose={handleClose}>
        <MainCard title="COI Response" modal darkTitle content={false}>
          <CardContent>
            <Typography id="modal-modal-description">Response Added Successfully</Typography>
          </CardContent>
          <Divider />
          <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ px: 2.5, py: 2 }}>
            <Button variant="contained" size="small" onClick={handleClose}>
              OK
            </Button>
          </Stack>
        </MainCard>
      </Modal>
    </MainCard>
  );
}
