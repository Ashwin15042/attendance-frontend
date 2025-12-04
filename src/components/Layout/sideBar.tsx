import React from "react";
import { NavLink } from "react-router-dom";
import { Box, List, ListItem, ListItemText, Typography } from "@mui/material";

const Sidebar = () => {
  const links = [
    { label: "Dashboard", path: "/dashboard" },

    { label: "Attendance", path: "/dashboard/attendance" },
    { label: "Summary", path: "/dashboard/Summary" },
    { label: "Leave", path: "/dashboard/leave" },
  ];

  return (
    <Box
      sx={{
        width: 240,
        backgroundColor: "#003366",
        color: "white",
        height: "100vh",
        p: 2,
      }}
    >
      <Typography variant="h6" sx={{ mb: 3, fontWeight: "bold" }}>
        Attendance
      </Typography>

      <List>
        {links.map((item) => (
          <ListItem
            key={item.path}
            component={NavLink}
            to={item.path}
            sx={{
              color: "white",
              textDecoration: "none",
              "&.active": { backgroundColor: "#0052CC", borderRadius: "6px" },
              mb: 1,
            }}
          >
            <ListItemText primary={item.label} />
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

export default Sidebar;
