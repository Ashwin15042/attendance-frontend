import React from "react";
import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import { useAuth0 } from "@auth0/auth0-react";

const Topbar = () => {
  const { logout } = useAuth0();

  return (
    <AppBar
      position="static"
      sx={{
        backgroundColor: "#0052CC",
        boxShadow: "none",
      }}
    >
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <Typography variant="h6" sx={{ fontWeight: "bold" }}>
          Attendance Management System
        </Typography>
        <Button
          variant="outlined"
          color="inherit"
          sx={{
            backgroundColor: "white",
            color: "#0052CC",
            fontWeight: "bold",
          }}
          onClick={() =>
            logout({ logoutParams: { returnTo: window.location.origin } })
          }
        >
          Logout
        </Button>
      </Toolbar>
    </AppBar>
  );
};

export default Topbar;
