// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import CardContent from '@mui/material/CardContent';
import Modal from '@mui/material/Modal';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import MainCard from 'components/MainCard';
import { useNavigate } from 'react-router';

export default function CoiResponseModal({ open, handleClose }) {
  const navigation = useNavigate();
  return (
    <>
      <Modal open={open} onClose={handleClose} aria-labelledby="modal-title" aria-describedby="modal-description">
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
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center'
          }}
        >
          <Typography id="modal-title" variant="h6" component="h2" gutterBottom>
            Review Details Added Successfully
          </Typography>
          <Typography id="modal-description" variant="body2" color="green" sx={{ mb: 2 }}>
            Your details have been successfully added. You can now proceed with other tasks.
          </Typography>
          <Button
            variant="contained"
            onClick={() => {
              navigation(`/dashboard/analytics`);
            }}
            sx={{ mt: 2 }}
          >
            OK
          </Button>
        </Box>
      </Modal>
    </>
  );
}
