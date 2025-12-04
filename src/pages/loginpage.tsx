import React from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Box, Button, Card, CardContent, Typography } from "@mui/material";

const LoginPage = () => {
  const { loginWithRedirect, isAuthenticated } = useAuth0();

  const handleLogin = () => {
    loginWithRedirect({
      appState: { returnTo: "/dashboard" },
    });
  };

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #0052CC, #4C9AFF)",
      }}
    >
      <Card
        sx={{
          width: "400px",
          textAlign: "center",
          borderRadius: "16px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.2)",
          p: 3,
          backgroundColor: "white",
        }}
      >
        <CardContent>
          <Typography
            variant="h4"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: "bold",
              color: "#003366",
            }}
          >
            Attendance Management
          </Typography>

          <Typography
            variant="subtitle1"
            sx={{
              color: "gray",
              mb: 3,
            }}
          >
            Login to manage employees and attendance
          </Typography>

          <Button
            variant="contained"
            size="large"
            sx={{
              backgroundColor: "#0052CC",
              "&:hover": { backgroundColor: "#0747A6" },
              borderRadius: "10px",
              px: 4,
              py: 1.5,
            }}
            onClick={handleLogin}
          >
            LOGIN WITH AUTH0
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LoginPage;
