import React from 'react';
import { Box, CircularProgress } from '@mui/material';
import { useSimpleAuth } from '../../context/SimpleAuthContext';
import SimpleLogin from './SimpleLogin';

export default function SimpleProtectedRoute({ children }) {
  const { user, login, isLoading } = useSimpleAuth();

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return <SimpleLogin onLogin={login} />;
  }

  return children;
}
