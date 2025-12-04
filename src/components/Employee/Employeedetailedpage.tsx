import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Paper,
  Avatar,
  Divider,
  Breadcrumbs,
  Link,
  Chip,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import EmployeeRecordsTable from "./EmployeeRecordsTable";
import MetricCard from "../common/Metriccard";
import {
  formatHoursMinutes,
  formatToHHMM,
  timeToMinutes,
  minutesToTime,
} from "../Utilis/attendanceutilis";
import { useAttendance } from "../Context/AttendanceContext";

const BackIcon = () => <span style={{ fontSize: "18px" }}>←</span>;
const HomeIcon = () => <span style={{ fontSize: "18px" }}>🏠</span>;

export default function EmployeeDetailPage() {
  const { empCode } = useParams();
  const navigate = useNavigate();
  const { groupedData, dispatch } = useAttendance();

  React.useEffect(() => {
    if (empCode) {
      dispatch({ type: "SET_SELECTED_EMPLOYEE", payload: empCode });
    }
  }, [empCode, dispatch]);

  const employee = groupedData[empCode];

  if (!employee) {
    return (
      <Box sx={{ p: 3 }}>
        <Card>
          <CardContent sx={{ textAlign: "center", py: 8 }}>
            <Typography variant="h5" color="text.secondary" gutterBottom>
              Employee Not Found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              The employee with code "{empCode}" does not exist in the system.
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate("/employees")}
              startIcon={<BackIcon />}
            >
              Back to Employees
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  const summary = employee.summary;

  const pending = summary.presentDays * 8 - summary.totalWorkHours;
  const extraMinutes = timeToMinutes(summary.totalExtraHours);
  const pendingMinutes = timeToMinutes(formatToHHMM(pending));
  const shortfall =
    pending <= 0 || pendingMinutes <= extraMinutes
      ? minutesToTime(0)
      : minutesToTime(Math.abs(extraMinutes - pendingMinutes));

  return (
    <Box sx={{ p: 3 }}>
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link
          underline="hover"
          sx={{ display: "flex", alignItems: "center", cursor: "pointer" }}
          color="inherit"
          onClick={() => navigate("/dashboard")}
        >
          <HomeIcon />
          <Typography sx={{ ml: 0.5 }}>Dashboard</Typography>
        </Link>
        <Link
          underline="hover"
          sx={{ cursor: "pointer" }}
          color="inherit"
          onClick={() => navigate("/employees")}
        >
          Employees
        </Link>
        <Typography color="text.primary">{employee.employeeName}</Typography>
      </Breadcrumbs>

      <Button
        variant="outlined"
        startIcon={<BackIcon />}
        onClick={() => navigate("/employees")}
        sx={{ mb: 3 }}
      >
        Back to Employee Directory
      </Button>

      <Card sx={{ mb: 3, border: "1px solid #DFE1E6" }}>
        <CardContent>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              mb: 3,
              p: 3,
              bgcolor: alpha("#0052CC", 0.05),
              borderRadius: "8px",
              border: "1px solid #DFE1E6",
            }}
          >
            <Box sx={{ mr: 3 }}>
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  fontSize: "32px",
                  fontWeight: 700,
                  bgcolor: "#0052CC",
                }}
              >
                {employee.employeeName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .substring(0, 2)}
              </Avatar>
            </Box>
            <Box sx={{ flexGrow: 1 }}>
              <Typography
                variant="h3"
                gutterBottom
                sx={{ fontWeight: 700, color: "#172B4D" }}
              >
                {employee.employeeName}
              </Typography>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Employee Code: {empCode}
              </Typography>
              <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
                <Chip
                  label={`${summary.attendanceRate}% Attendance`}
                  color={
                    summary.attendanceRate >= 90
                      ? "success"
                      : summary.attendanceRate >= 70
                      ? "warning"
                      : "error"
                  }
                  sx={{ fontWeight: 600 }}
                />
                <Chip
                  label={`${summary.totalDays} Total Days`}
                  variant="outlined"
                />
              </Box>
            </Box>
          </Box>

          <Typography
            variant="h6"
            sx={{ mb: 2, fontWeight: 600, color: "#172B4D" }}
          >
            Performance Overview
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={6} md={3}>
              <MetricCard
                title="Present Days"
                value={summary.presentDays}
                color="success"
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <MetricCard
                title="Absent Days"
                value={summary.absentDays}
                color="error"
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <MetricCard
                title="Total Hours"
                value={formatHoursMinutes(summary.totalWorkHours)}
                color="primary"
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <MetricCard
                title="Half Days"
                value={summary.halfDays}
                color="warning"
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={2}>
            <Grid item xs={6} md={3}>
              <Paper sx={{ p: 2, textAlign: "center", bgcolor: "#F8F9FA" }}>
                <Typography
                  variant="h6"
                  color="primary"
                  sx={{ fontWeight: 600 }}
                >
                  {summary.attendanceRate}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Attendance Rate
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} md={3}>
              <Paper sx={{ p: 2, textAlign: "center", bgcolor: "#F8F9FA" }}>
                <Typography
                  variant="h6"
                  color="warning.main"
                  sx={{ fontWeight: 600 }}
                >
                  {Math.round(summary.avgLateMinutes)}min
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Avg Late Time
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} md={3}>
              <Paper sx={{ p: 2, textAlign: "center", bgcolor: "#F8F9FA" }}>
                <Typography
                  variant="h6"
                  color="info.main"
                  sx={{ fontWeight: 600 }}
                >
                  {summary.avgWorkHours}h
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Avg Daily Hours
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} md={3}>
              <Paper sx={{ p: 2, textAlign: "center", bgcolor: "#F8F9FA" }}>
                <Typography
                  variant="h6"
                  color="success.main"
                  sx={{ fontWeight: 600 }}
                >
                  {summary.totalExtraHours}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Extra Hours
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} md={3}>
              <Paper sx={{ p: 2, textAlign: "center", bgcolor: "#F8F9FA" }}>
                <Typography
                  variant="h6"
                  color="error.main"
                  sx={{ fontWeight: 600 }}
                >
                  {pending <= 0 ? "00:00" : formatToHHMM(pending)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Pending Hours
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} md={3}>
              <Paper sx={{ p: 2, textAlign: "center", bgcolor: "#F8F9FA" }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {shortfall}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Shortfall
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} md={3}>
              <Paper sx={{ p: 2, textAlign: "center", bgcolor: "#F8F9FA" }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {summary.weeklyOffs}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Weekly Offs
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} md={3}>
              <Paper sx={{ p: 2, textAlign: "center", bgcolor: "#F8F9FA" }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {employee.records.length}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Records
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ border: "1px solid #DFE1E6" }}>
        <CardContent>
          <EmployeeRecordsTable />
        </CardContent>
      </Card>
    </Box>
  );
}
