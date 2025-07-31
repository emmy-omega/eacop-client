import React from 'react';
import { Snackbar, Alert, Slide, IconButton, Tooltip } from '@mui/material';
import ReportProblemRoundedIcon from '@mui/icons-material/ReportProblemRounded';
import CloseIcon from '@mui/icons-material/Close';

function SlideUp(props) {
  return <Slide {...props} direction="up" />;
}

export default function LoadingErrorSnackbar({ open, message, onClose }) {
  return (
    <Snackbar
      open={open}
      onClose={onClose}
      TransitionComponent={SlideUp}
      autoHideDuration={6000}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert
        severity="error"
        variant="filled"
        sx={{
          width: '100%',
          maxWidth: 480,
          borderRadius: 2,
          boxShadow: '0 6px 18px rgba(211,47,47,0.25)',
          pr: 1
        }}
        iconMapping={{
          error: (
            <Tooltip title="Fetch Error">
              <ReportProblemRoundedIcon />
            </Tooltip>
          )
        }}
        action={
          <IconButton
            size="small"
            aria-label="close"
            color="inherit"
            onClick={onClose}
            sx={{ opacity: 0.9 }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        }
      >
        {message}
      </Alert>
    </Snackbar>
  );
}
