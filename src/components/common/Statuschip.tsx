import React from 'react';
import { Chip } from '@mui/material';
import { STATUS_CONFIG } from './../Utilis/Constants'
import { normalizeStatus } from   './../Utilis/attendanceutilis'

export default function StatusChip({ status }) {
  const normalizedStatus = normalizeStatus(status);
  const config = STATUS_CONFIG[normalizedStatus] || { color: 'default', label: status };
  
  return (
    <Chip
      label={config.label}
      color={config.color}
      size="small"
      variant="outlined"
    />
  );
}