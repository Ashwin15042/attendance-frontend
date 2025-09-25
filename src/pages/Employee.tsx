import React from 'react';
import { Box, Grid, Alert, AlertTitle } from '@mui/material';
import { useAttendance } from '../components/Context/AttendanceContext';
import FileUpload from '../components/common/fileUpload';
import EmployeeList from '../components/Employee/Employeelist';
import EmployeeDetails from '../components/employee';

export default function Employees() {
  const { attendanceData, groupedData } = useAttendance();

  const stats = React.useMemo(() => {
    const employees = Object.values(groupedData);
    return {
      totalEmployees: employees.length,
      totalRecords: attendanceData.length,
    };
  }, [groupedData, attendanceData]);

  if (stats.totalEmployees === 0) {
    return (
      <Box>
        <FileUpload />
        <Alert severity="info" sx={{ mt: 2 }}>
          <AlertTitle>No Data Available</AlertTitle>
          Please upload an Excel file to view employee details and attendance records.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12} lg={5}>
          <EmployeeList />
        </Grid>
        <Grid item xs={12} lg={7}>
          <EmployeeDetails />
        </Grid>
      </Grid>
    </Box>
  );
}