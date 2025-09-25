import React from 'react';
import { Box, Alert, AlertTitle } from '@mui/material';
import { useAttendance } from '../components/Context/AttendanceContext';
import FileUpload from '../components/common/fileUpload';
import AnalyticsDashboard from '../components/analytics/AnalyticsDashboard';

export default function Analytics() {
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
          Please upload an Excel file to view analytics dashboard and comprehensive reports.
        </Alert>
      </Box>
    );
  }

  return <AnalyticsDashboard />;
}
