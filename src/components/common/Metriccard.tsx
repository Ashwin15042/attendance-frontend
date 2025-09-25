import React from 'react';
import { Paper, Typography, Box } from '@mui/material';
import { alpha } from '@mui/material/styles';

const getColorConfig = (color) => {
  const configs = {
    primary: { bg: '#E6F4FF', border: '#0052CC', text: '#0052CC' },
    success: { bg: '#E6F7E1', border: '#36B37E', text: '#36B37E' },
    warning: { bg: '#FFF7E6', border: '#FF8B00', text: '#FF8B00' },
    error: { bg: '#FFEBEE', border: '#DE350B', text: '#DE350B' },
    info: { bg: '#E6F4FF', border: '#4C9AFF', text: '#4C9AFF' },
  };
  return configs[color] || configs.primary;
};

export default function MetricCard({ 
  title, 
  value, 
  subtitle, 
  icon, 
  color = 'primary',
  onClick 
}) {
  const colorConfig = getColorConfig(color);
  
  return (
    <Paper
      sx={{
        p: 3,
        textAlign: 'center',
        borderRadius: '8px',
        border: `1px solid ${colorConfig.border}`,
        backgroundColor: colorConfig.bg,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
        '&:hover': onClick ? {
          transform: 'translateY(-2px)',
          boxShadow: '0 4px 8px rgba(9,30,66,0.25)',
        } : {},
      }}
      onClick={onClick}
    >
      {icon && (
        <Box sx={{ mb: 1, fontSize: '24px' }}>
          {icon}
        </Box>
      )}
      <Typography
        variant="h3"
        sx={{
          color: colorConfig.text,
          fontWeight: 700,
          mb: 1,
        }}
      >
        {value}
      </Typography>
      <Typography
        variant="body2"
        sx={{ 
          color: alpha(colorConfig.text, 0.8), 
          fontWeight: 500,
          mb: subtitle ? 0.5 : 0,
        }}
      >
        {title}
      </Typography>
      {subtitle && (
        <Typography
          variant="caption"
          sx={{ color: alpha(colorConfig.text, 0.6) }}
        >
          {subtitle}
        </Typography>
      )}
    </Paper>
  );
}