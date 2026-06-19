import React from 'react';
import { Chip } from '@mui/material';

const StatusBadge = ({ status }) => {
  const getStatusConfig = (statusName) => {
    switch (statusName?.toLowerCase()) {
      case 'approved':
        return { color: 'primary', label: 'Approved' };
      case 'completed':
        return { color: 'success', label: 'Completed' };
      case 'pending':
        return { color: 'warning', label: 'Pending' };
      case 'rejected':
        return { color: 'error', label: 'Rejected' };
      case 'cancelled':
        return { color: 'default', label: 'Cancelled' };
      default:
        return { color: 'default', label: statusName || 'Unknown' };
    }
  };

  const config = getStatusConfig(status);

  return (
    <Chip
      label={config.label}
      color={config.color}
      size="small"
      sx={{
        fontWeight: 600,
        textTransform: 'capitalize',
        borderRadius: '6px',
        fontSize: '0.75rem',
      }}
    />
  );
};

export default StatusBadge;
