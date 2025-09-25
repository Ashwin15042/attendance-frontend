import React from 'react';
import { 
  Box, 
  Grid, 
  Typography, 
  Card, 
  CardContent, 
  CardHeader,
  Paper,
  Divider
} from '@mui/material';
import { useAttendance } from '../Context/AttendanceContext';
import MetricCard from '../common/Metriccard';
import { formatHoursMinutes, formatToHHMM } from '../Utilis/attendanceutilis'
import SummaryTable from './SummaryTable';

export default function AnalyticsDashboard() {
  const { attendanceData, groupedData } = useAttendance();

  // Calculate comprehensive statistics
  const stats = React.useMemo(() => {
    const employees = Object.values(groupedData);
    const totalEmployees = employees.length;
    const totalRecords = attendanceData.length;
    
    if (totalEmployees === 0) {
      return {
        totalEmployees: 0,
        totalRecords: 0,
        avgAttendanceRate: 0,
        avgWorkHours: 0,
        totalPresentDays: 0,
        totalAbsentDays: 0,
        totalWorkHours: 0,
        totalExtraHours: 0,
        totalPendingHours: 0,
        highPerformers: 0,
        lowPerformers: 0,
        avgLateMinutes: 0,
      };
    }

    const totalPresentDays = employees.reduce((sum, emp) => sum + emp.summary.presentDays, 0);
    const totalAbsentDays = employees.reduce((sum, emp) => sum + emp.summary.absentDays, 0);
    const totalWorkHours = employees.reduce((sum, emp) => sum + emp.summary.totalWorkHours, 0);
    const totalLateMinutes = employees.reduce((sum, emp) => sum + emp.summary.totalLateMinutes, 0);
    const totalExtraMinutes = employees.reduce((sum, emp) => sum + emp.summary.totalExtraMinutes, 0);
    const totalPendingMinutes = employees.reduce((sum, emp) => sum + emp.summary.totalPendingMinutes, 0);

    const avgAttendanceRate = Math.round(
      employees.reduce((sum, emp) => sum + emp.summary.attendanceRate, 0) / totalEmployees
    );
    
    const avgWorkHours = Math.round(
      (employees.reduce((sum, emp) => sum + emp.summary.avgWorkHours, 0) / totalEmployees) * 100
    ) / 100;

    const avgLateMinutes = Math.round(totalLateMinutes / totalEmployees);
    
    const highPerformers = employees.filter(emp => emp.summary.attendanceRate >= 95).length;
    const lowPerformers = employees.filter(emp => emp.summary.attendanceRate < 70).length;

    return {
      totalEmployees,
      totalRecords,
      avgAttendanceRate,
      avgWorkHours,
      totalPresentDays,
      totalAbsentDays,
      totalWorkHours,
      totalExtraHours: Math.round(totalExtraMinutes / 60 * 100) / 100,
      totalPendingHours: Math.round(totalPendingMinutes / 60 * 100) / 100,
      highPerformers,
      lowPerformers,
      avgLateMinutes,
    };
  }, [groupedData, attendanceData]);

  // Performance distribution
  const performanceDistribution = React.useMemo(() => {
    const employees = Object.values(groupedData);
    const excellent = employees.filter(emp => emp.summary.attendanceRate >= 95).length;
    const good = employees.filter(emp => emp.summary.attendanceRate >= 85 && emp.summary.attendanceRate < 95).length;
    const average = employees.filter(emp => emp.summary.attendanceRate >= 70 && emp.summary.attendanceRate < 85).length;
    const poor = employees.filter(emp => emp.summary.attendanceRate < 70).length;

    return { excellent, good, average, poor };
  }, [groupedData]);

  return (
    <Box>
      <Typography
        variant="h4"
        gutterBottom
        sx={{ fontWeight: 600, color: '#172B4D', mb: 4 }}
      >
        Organization Analytics Dashboard
      </Typography>

      {/* Key Performance Indicators */}
      <Card sx={{ mb: 4, border: '1px solid #DFE1E6' }}>
        <CardHeader
          title="Key Performance Indicators"
          sx={{ backgroundColor: '#F4F5F7' }}
        />
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <MetricCard
                title="Total Employees"
                value={stats.totalEmployees}
                icon="
                "
                color="primary"
                subtitle={`Processing ${stats.totalRecords} records`}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <MetricCard
                title="Average Attendance"
                value={`${stats.avgAttendanceRate}%`}
                icon=""
                color="success"
                subtitle="Organization-wide rate"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <MetricCard
                title="Average Work Hours"
                value={`${stats.avgWorkHours}h`}
                icon=""
                color="info"
                subtitle="Per employee daily"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <MetricCard
                title="Average Late Time"
                value={`${stats.avgLateMinutes}min`}
                icon=""
                color="warning"
                subtitle="Per employee daily"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Attendance Overview */}
      {/* <Grid container spacing={3} sx={{ mb: 4 }}> */}
        {/* <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%', border: '1px solid #DFE1E6' }}>
            <CardHeader
              title="Attendance Overview"
              sx={{ backgroundColor: '#F4F5F7' }}
            />
            <CardContent>
              <Grid container spacing={3}>
                <Grid item xs={6} md={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ color: '#36B37E', fontWeight: 700 }}>
                      {stats.totalPresentDays}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Present Days
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ color: '#DE350B', fontWeight: 700 }}>
                      {stats.totalAbsentDays}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Absent Days
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ color: '#0052CC', fontWeight: 700 }}>
                      {formatHoursMinutes(stats.totalWorkHours)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Work Hours
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ color: '#FF8B00', fontWeight: 700 }}>
                      {formatHoursMinutes(stats.totalExtraHours)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Extra Hours
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid> */}

        {/* <Grid item xs={12} md={4}> */}
          {/* <Card sx={{ height: '100%', border: '1px solid #DFE1E6' }}>
            <CardHeader
              title="Performance Distribution"
              sx={{ backgroundColor: '#F4F5F7' }}
            />
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#36B37E' }} />
                    <Typography variant="body2">Excellent (≥95%)</Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {performanceDistribution.excellent}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#4C9AFF' }} />
                    <Typography variant="body2">Good (85-94%)</Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {performanceDistribution.good}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#FF8B00' }} />
                    <Typography variant="body2">Average (70-84%)</Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {performanceDistribution.average}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#DE350B' }} />
                    <Typography variant="body2">Needs Improvement (70%)</Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {performanceDistribution.poor}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card> */}
        {/* </Grid> */}
      {/* </Grid> */}

      {/* Top Insights */}
      {/* <Card sx={{ mb: 4, border: '1px solid #DFE1E6' }}>
        <CardHeader
          title="Key Insights"
          sx={{ backgroundColor: '#F4F5F7' }}
        />
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 3, textAlign: 'center', bgcolor: '#E6F7E1', border: '1px solid #36B37E' }}>
                <Typography variant="h5" sx={{ color: '#36B37E', fontWeight: 700, mb: 1 }}>
                  {stats.highPerformers}
                </Typography>
                <Typography variant="body2" sx={{ color: '#006644' }}>
                  High Performers (≥95%)
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {stats.totalEmployees > 0 ? Math.round((stats.highPerformers / stats.totalEmployees) * 100) : 0}% of total employees
                </Typography>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 3, textAlign: 'center', bgcolor: '#FFF7E6', border: '1px solid #FF8B00' }}>
                <Typography variant="h5" sx={{ color: '#FF8B00', fontWeight: 700, mb: 1 }}>
                  {formatToHHMM(stats.totalPendingHours)}
                </Typography>
                <Typography variant="body2" sx={{ color: '#974F00' }}>
                  Total Pending Hours
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Hours short of standard work time
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 3, textAlign: 'center', bgcolor: '#FFEBEE', border: '1px solid #DE350B' }}>
                <Typography variant="h5" sx={{ color: '#DE350B', fontWeight: 700, mb: 1 }}>
                  {stats.lowPerformers}
                </Typography>
                <Typography variant="body2" sx={{ color: '#BF2600' }}>
                  Need Attention 
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Employees requiring support
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card> */}

      {/* Employee Summary Table */}
      <SummaryTable />
    </Box>
  );
}