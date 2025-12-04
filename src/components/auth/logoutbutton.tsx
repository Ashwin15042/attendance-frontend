import React from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import Button from '@mui/material/Button';

const LogoutButton: React.FC = () => {
  const { logout } = useAuth0();

  const do_logout = () => {
    logout({ logoutParams: { returnTo: window.location.origin } })
    localStorage.removeItem("authToken")
  }

  return (
    <Button
      variant="outlined"
      color="inherit"
      onClick={() => do_logout}
    >
      Logout
    </Button>
  );
};

export default LogoutButton;
