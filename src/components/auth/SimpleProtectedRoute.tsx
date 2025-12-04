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
import React from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { isAuthenticated, isLoading } = useAuth0();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
};

export default ProtectedRoute;
