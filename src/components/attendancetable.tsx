import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  Grid,
  Collapse,
  InputAdornment,
  Divider,
} from "@mui/material";

import {
  ChevronLeft,
  ChevronRight,
  Download,
  FilterList,
  Search,
  CalendarToday,
  People,
} from "@mui/icons-material";

import { getAttendanceData } from "../api";

const getUserProfile = async () => {
  return { is_superuser: true, name: "Admin User" };
};

const AttendanceDashboard = () => {
  const today = new Date();
  const currentMonth = today.getMonth() + 1;
  const currentYear = today.getFullYear();

  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSuperUser, setIsSuperUser] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadUserProfile();
  }, []);

  useEffect(() => {
    loadAttendance();
  }, [month, year, selectedUser]);

  const loadUserProfile = async () => {
    try {
      const profile = await getUserProfile();
      setIsSuperUser(profile.is_superuser);
    } catch (err) {
      console.error("Error loading profile:", err);
    }
  };

  const loadAttendance = async () => {
    try {
      setLoading(true);
      const userId = selectedUser ? parseInt(selectedUser) : null;
      const data = await getAttendanceData(month, year, userId);
      setAttendance(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching attendance:", err);
      setError("Failed to load attendance data");
    } finally {
      setLoading(false);
    }
  };

  const handlePrevMonth = () => {
    let newMonth = month - 1;
    let newYear = year;
    if (newMonth === 0) {
      newMonth = 12;
      newYear -= 1;
    }
    setMonth(newMonth);
    setYear(newYear);
  };

  const handleNextMonth = () => {
    if (month === currentMonth && year === currentYear) return;
    let newMonth = month + 1;
    let newYear = year;
    if (newMonth === 13) {
      newMonth = 1;
      newYear += 1;
    }
    setMonth(newMonth);
    setYear(newYear);
  };

  const monthName = new Date(year, month - 1).toLocaleString("default", {
    month: "long",
  });

  const formatDuration = (value) => {
    if (!value || value === "-" || value === "0h 0m") return "-";
    if (value.includes("h")) return value;
    if (value.includes(":")) {
      const [hours, minutes] = value.split(":").map(Number);
      if (hours === 0 && minutes === 0) return "-";
      return `${hours}h ${minutes}m`;
    }
    return value;
  };

  const exportToCSV = () => {
    const headers = [
      "Date",
      "Employee",
      "In Time",
      "Out Time",
      "Duration",
      "Extra Hours",
      "Pending Hours",
      "Status",
    ];

    const rows = attendance.map((r) => [
      r.date,
      r.user || "-",
      r.in_time,
      r.out_time,
      formatDuration(r.duration),
      formatDuration(r.extra_hours),
      formatDuration(r.pending_hours),
      r.status,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance_${monthName}_${year}.csv`;
    a.click();
  };

  const filteredAttendance = attendance.filter((record) => {
    const matchesSearch =
      searchTerm === "" ||
      record.date.includes(searchTerm) ||
      (record.user &&
        record.user.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      filterStatus === "ALL" || record.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f5f7fa", p: 1 }}>
      <Box sx={{ maxWidth: 1400, mx: "auto" }}>
        {/* ================= TOP CONTROL PANEL ================= */}
        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ py: 1.5, px: 2 }}>
            {" "}
            {/* ⬅ Reduced Height */}
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1.5,
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Button
                  variant="contained"
                  startIcon={<ChevronLeft />}
                  onClick={handlePrevMonth}
                  sx={{ textTransform: "none", py: 0.8, px: 2 }}
                >
                  Previous
                </Button>

                <Chip
                  label={`${monthName} ${year}`}
                  color="primary"
                  sx={{
                    fontSize: 14,
                    fontWeight: 600,
                    px: 1.5,
                    py: 1.2,
                  }}
                />

                <Button
                  variant="contained"
                  endIcon={<ChevronRight />}
                  onClick={handleNextMonth}
                  disabled={month === currentMonth && year === currentYear}
                  sx={{ textTransform: "none", py: 0.8, px: 2 }}
                >
                  Next
                </Button>
              </Box>

              {/* Action Buttons */}
              <Box sx={{ display: "flex", gap: 1.5 }}>
                <Button
                  variant="outlined"
                  startIcon={<FilterList />}
                  onClick={() => setShowFilters(!showFilters)}
                  sx={{ textTransform: "none", py: 0.8, px: 2 }}
                >
                  Filters
                </Button>

                <Button
                  variant="contained"
                  color="success"
                  startIcon={<Download />}
                  onClick={exportToCSV}
                  sx={{ textTransform: "none", py: 0.8, px: 2 }}
                >
                  Export CSV
                </Button>
              </Box>
            </Box>
            {/* Filters UI */}
            <Collapse in={showFilters}>
              <Divider sx={{ my: 2 }} />

              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Search"
                    placeholder="Search by date or name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    select
                    label="Status Filter"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <MenuItem value="ALL">All Status</MenuItem>
                    <MenuItem value="PRESENT">Present</MenuItem>
                    <MenuItem value="ABSENT">Absent</MenuItem>
                    <MenuItem value="HALF_DAY">Half Day</MenuItem>
                  </TextField>
                </Grid>
              </Grid>
            </Collapse>
          </CardContent>
        </Card>

        {/* ================= TABLE ================= */}
        <Card>
          {loading ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                py: 8,
              }}
            >
              <CircularProgress />
            </Box>
          ) : error ? (
            <Box sx={{ p: 4 }}>
              <Alert severity="error">{error}</Alert>
            </Box>
          ) : filteredAttendance.length === 0 ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <CalendarToday sx={{ fontSize: 60, color: "text.disabled" }} />
              <Typography sx={{ mt: 2 }} color="text.secondary">
                No attendance records found
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: "primary.main" }}>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                      Date
                    </TableCell>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                      In Time
                    </TableCell>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                      Out Time
                    </TableCell>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                      Duration
                    </TableCell>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                      Extra
                    </TableCell>
                    <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                      Pending
                    </TableCell>
                    <TableCell
                      sx={{ color: "white", fontWeight: "bold" }}
                      align="center"
                    >
                      Status
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredAttendance.map((record, index) => (
                    <TableRow key={index} hover>
                      <TableCell>
                        {new Date(record.date).toLocaleDateString("en-US", {
                          weekday: "short",
                          day: "2-digit",
                          month: "short",
                        })}
                      </TableCell>
                      <TableCell>{record.in_time || "-"}</TableCell>
                      <TableCell>{record.out_time || "-"}</TableCell>
                      <TableCell>{formatDuration(record.duration)}</TableCell>
                      <TableCell>
                        {formatDuration(record.extra_hours)}
                      </TableCell>
                      <TableCell>
                        {formatDuration(record.pending_hours)}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={record.status || "-"}
                          color={
                            record.status === "PRESENT"
                              ? "success"
                              : record.status === "ABSENT"
                              ? "error"
                              : "warning"
                          }
                          size="small"
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Card>

        {/* Footer */}
        <Typography
          variant="body2"
          sx={{ mt: 2, textAlign: "center", color: "text.secondary" }}
        >
          Showing {filteredAttendance.length} records
        </Typography>
      </Box>
    </Box>
  );
};

export default AttendanceDashboard;
