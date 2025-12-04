import React from "react";
import { Avatar } from "@mui/material";

export default function EmployeeAvatar({ name, size = 32 }) {
  if (!name) return <Avatar sx={{ width: size, height: size }}>?</Avatar>;

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const colors = [
    "#FF5630",
    "#FF8B00",
    "#FFAB00",
    "#36B37E",
    "#00B8D9",
    "#6554C0",
  ];
  const colorIndex = name.charCodeAt(0) % colors.length;

  return (
    <Avatar
      sx={{
        bgcolor: colors[colorIndex],
        fontWeight: 600,
        fontSize: size <= 32 ? "14px" : "18px",
        width: size,
        height: size,
      }}
    >
      {initials}
    </Avatar>
  );
}
