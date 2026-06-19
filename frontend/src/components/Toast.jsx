import React from 'react';
import { Snackbar, Alert } from '@mui/material';

const Toast = ({ open, message, severity = 'success', onClose, duration = 4000 }) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={duration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    >
      <Alert
        onClose={onClose}
        severity={severity}
        variant="filled"
        sx={{ width: '100%', borderRadius: '8px', fontWeight: 500 }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};

export default Toast;
