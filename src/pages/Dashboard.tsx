import React from 'react';
import { Box, Grid, Alert, AlertTitle } from '@mui/material';
import { useAttendance } from '../components/Context/AttendanceContext';
import FileUpload from '../components/common/fileUpload';
import MetricCard from '../components/common/EmployeeAvatar';

export default function Dashboard() {
  const { attendanceData, groupedData, isLoading } = useAttendance();

  const stats = React.useMemo(() => {
    const employees = Object.values(groupedData);
    const totalEmployees = employees.length;
    const totalRecords = attendanceData.length;
    const avgAttendanceRate =
      totalEmployees > 0
        ? Math.round(
            employees.reduce((sum, emp) => sum + emp.summary.attendanceRate, 0) / totalEmployees
          )
        : 0;
    const avgWorkHours =
      totalEmployees > 0
        ? Math.round(
            (employees.reduce((sum, emp) => sum + emp.summary.avgWorkHours, 0) / totalEmployees) * 100
          ) / 100
        : 0;

    return { totalEmployees, totalRecords, avgAttendanceRate, avgWorkHours };
  }, [groupedData, attendanceData]);

  return (
    <Box>
      <FileUpload />

      {stats.totalEmployees > 0 && (
        <>
          <Alert severity="success" sx={{ mb: 3 }}>
            <AlertTitle>Import Successful</AlertTitle>
            Successfully processed {stats.totalRecords} records for {stats.totalEmployees} employees
          </Alert>

          {/* <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <MetricCard
                title="Total Employees"
                value={stats.totalEmployees}
                icon=""
                color="primary"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <MetricCard
                title="Total Records"
                value={stats.totalRecords}
                icon=""
                color="info"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <MetricCard
                title="Avg Attendance"
                value={`${stats.avgAttendanceRate}%`}
                icon=""
                color="success"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <MetricCard
                title="Avg Work Hours"
                value={`${stats.avgWorkHours}h`}
                icon=""
                color="warning"
              />
            </Grid>
          </Grid> */}
        </>
      )}
    </Box>
  );
}