import React, { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Button,
  CircularProgress,
} from "@mui/material";

import { FileDownload as FileDownloadIcon } from "@mui/icons-material";

import { getAttendanceSummaryData } from "../api";

export default function Summary() {
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);

      const data = await getAttendanceSummaryData();

      setSummary([...data].reverse());

      setLoading(false);
    }
    load();
  }, []);

  const exportCSV = () => {
    if (!summary.length) return;

    const headers = [
      "S.No,Month,Present,Absent,Work Hours,Extra Hours,Pending Hours,Shortfall",
    ];

    const rows = summary.map((item, index) => {
      return [
        index + 1,
        item.month,
        item.present,
        item.absent,
        item.work_hours,
        item.extra_hours,
        item.pending_hours,
        item.shortfall,
      ].join(",");
    });

    const csvContent = headers.concat(rows).join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "attendance_summary.csv";
    link.click();
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          bgcolor: "#f5f5f5",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, bgcolor: "#f5f5f5", minHeight: "100vh" }}>
      <Box sx={{ p: 3 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 500 }}>
            Monthly Attendance Summary
          </Typography>

          <Button
            variant="contained"
            color="success"
            startIcon={<FileDownloadIcon />}
            sx={{ textTransform: "none" }}
            onClick={exportCSV}
          >
            Export CSV
          </Button>
        </Box>

        <TableContainer component={Paper} elevation={1}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: "#1976d2" }}>
                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                  S.No
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                  User
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                  Month
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                  Present
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                  Absent
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                  Work Hours
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                  Extra Hours
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                  Pending Hours
                </TableCell>
                <TableCell sx={{ color: "white", fontWeight: 600 }}>
                  Shortfall
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {summary.map((item, index) => (
                <TableRow
                  key={index}
                  sx={{
                    "&:nth-of-type(odd)": { bgcolor: "#fafafa" },
                    "&:hover": { bgcolor: "#f5f5f5" },
                  }}
                >
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{item.user}</TableCell>
                  <TableCell>{item.month}</TableCell>
                  <TableCell>{item.present}</TableCell>
                  <TableCell>{item.absent}</TableCell>
                  <TableCell>{item.work_hours}</TableCell>
                  <TableCell>{item.extra_hours}</TableCell>
                  <TableCell>{item.pending_hours}</TableCell>
                  <TableCell>{item.shortfall}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
}
