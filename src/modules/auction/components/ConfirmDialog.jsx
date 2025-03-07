import { Button, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';

const ConfirmDialog = ({ title, message, open, handleCancelConfirm, handleConfirmAdd }) => {
  return (
    <Dialog open={open} onClose={handleCancelConfirm}>
      <DialogTitle
        sx={{
          fontWeight: 'bold',
          textDecoration: 'underline',
          textDecorationColor: '#1976d2',
          textDecorationThickness: '3px',
          fontSize: '1.25rem'
        }}
      >
        {title}
      </DialogTitle>
      <DialogContent>
        <DialogContentText>{message}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button
          onClick={handleCancelConfirm}
          color="inherit"
          variant="outlined"
          sx={{
            textTransform: 'none',
            fontWeight: 'bold',
            backgroundColor: '#f1f1f1',
            '&:hover': { backgroundColor: '#e0e0e0' }
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleConfirmAdd}
          color="primary"
          variant="contained"
          sx={{
            textTransform: 'none',
            fontWeight: 'bold'
          }}
          autoFocus
        >
          Continue
        </Button>
      </DialogActions>
    </Dialog>
  );
};
export default ConfirmDialog;
