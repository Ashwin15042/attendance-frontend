import React from "react";
import {
  Card,
  CardContent,
  Box,
  Typography,
  Avatar,
  Grid,
  Paper,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useAttendance } from "../components/Context/AttendanceContext";
import MetricCard from "../components/common/Metriccard";
import { formatHoursMinutes } from "../components/Utilis/attendanceutilis";
import EmployeeRecordsTable from "./Employee/EmployeeRecordsTable";

const PersonIcon = () => <span style={{ fontSize: "48px" }}>👤</span>;

export const getWorkingDaysInMonth = (year, month) => {
  let workingDays = 0;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dayOfWeek = date.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      workingDays++;
    }
  }
  return workingDays;
};

export default function EmployeeDetails() {
  const { selectedEmployee, groupedData } = useAttendance();

  if (!selectedEmployee || !groupedData[selectedEmployee]) {
    return (
      <Card variant="outlined">
        <CardContent sx={{ p: 6 }}>
          <Box sx={{ textAlign: "center", py: 8, color: "text.secondary" }}>
            <PersonIcon />
            <Typography
              variant="h5"
              gutterBottom
              sx={{ mt: 2, color: "#5E6C84" }}
            >
              Select an Employee
            </Typography>
            <Typography variant="body1">
              Choose an employee from the list to view detailed attendance
              records and performance insights
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  const employee = groupedData[selectedEmployee];
  const summary = employee.summary;

  return (
    <Card variant="outlined">
      <CardContent sx={{ p: 3 }}>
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
                width: 64,
                height: 64,
                fontSize: "24px",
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
              variant="h4"
              gutterBottom
              sx={{ fontWeight: 700, color: "#172B4D" }}
            >
              {employee.employeeName}
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              Employee Code: {selectedEmployee}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Records: {employee.records.length} days
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={2} sx={{ mb: 4 }}>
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

        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={6} md={4}>
            <Paper sx={{ p: 2, textAlign: "center", bgcolor: "#F8F9FA" }}>
              <Typography variant="h6" color="primary" sx={{ fontWeight: 600 }}>
                {summary.attendanceRate}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Attendance Rate
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} md={4}>
            <Paper sx={{ p: 2, textAlign: "center", bgcolor: "#F8F9FA" }}>
              <Typography
                variant="h6"
                color="warning.main"
                sx={{ fontWeight: 600 }}
              >
                {Math.round(summary.avgLateMinutes)} min
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Avg Late Time
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={6} md={4}>
            <Paper sx={{ p: 2, textAlign: "center", bgcolor: "#F8F9FA" }}>
              <Typography
                variant="h6"
                color="info.main"
                sx={{ fontWeight: 600 }}
              >
                {summary.avgWorkHours} h
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Avg Daily Hours
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <EmployeeRecordsTable records={employee.records} />
      </CardContent>
    </Card>
  );
}
