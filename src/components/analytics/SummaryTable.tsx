import React from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  Button,
  TextField,
  MenuItem,
  InputAdornment,
  TablePagination,
  Chip,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import * as XLSX from 'xlsx';
import { useAttendance } from '../Context/AttendanceContext';
import EmployeeAvatar from '../common/EmployeeAvatar';
import { formatToHHMM, timeToMinutes, minutesToTime } from '../Utilis/attendanceutilis';

const AssignmentIcon = () => <span style={{ fontSize: '20px' }}></span>;
const GetAppIcon = () => <span style={{ fontSize: '18px' }}></span>;
const SearchIcon = () => <span style={{ fontSize: '20px' }}></span>;

export default function SummaryTable() {
  const { groupedData, dispatch, searchTerm, page, rowsPerPage } = useAttendance();
  const [sortBy, setSortBy] = React.useState('name');
  const [sortOrder, setSortOrder] = React.useState('asc');
  const [filterBy, setFilterBy] = React.useState('all');
  const [localSearch, setLocalSearch] = React.useState('');

  // Filter and sort employees
  const processedEmployees = React.useMemo(() => {
    let employees = Object.values(groupedData);

    // Apply search filter
    if (localSearch) {
      employees = employees.filter(
        (emp) =>
          emp.employeeName.toLowerCase().includes(localSearch.toLowerCase()) ||
          emp.summary.empCode.toLowerCase().includes(localSearch.toLowerCase())
      );
    }

    // Apply performance filter
    // if (filterBy !== 'all') {
    //   employees = employees.filter((emp) => {
    //     switch (filterBy) {
    //       case 'excellent':
    //         return emp.summary.attendanceRate >= 95;
    //       case 'good':
    //         return emp.summary.attendanceRate >= 85 && emp.summary.attendanceRate < 95;
    //       case 'average':
    //         return emp.summary.attendanceRate >= 70 && emp.summary.attendanceRate < 85;
    //       case 'poor':
    //         return emp.summary.attendanceRate < 70;
    //       case 'high-absent':
    //         return emp.summary.absentDays > 3;
    //       case 'perfect':
    //         return emp.summary.absentDays === 0;
    //       default:
    //         return true;
    //     }
    //   });
    // }

    // Apply sorting
    employees.sort((a, b) => {
      let aValue, bValue;
      switch (sortBy) {
        case 'attendance':
          aValue = a.summary.attendanceRate;
          bValue = b.summary.attendanceRate;
          break;
        case 'workHours':
          aValue = a.summary.totalWorkHours;
          bValue = b.summary.totalWorkHours;
          break;
        case 'absent':
          aValue = a.summary.absentDays;
          bValue = b.summary.absentDays;
          break;
        case 'late':
          aValue = a.summary.avgLateMinutes;
          bValue = b.summary.avgLateMinutes;
          break;
        case 'empCode':
          aValue = a.summary.empCode;
          bValue = b.summary.empCode;
          return sortOrder === 'asc'
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        default: // name
          aValue = a.employeeName;
          bValue = b.employeeName;
          return sortOrder === 'asc'
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
      }
      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    });

    return employees;
  }, [groupedData, localSearch, filterBy, sortBy, sortOrder]);

  // Paginated data
  const paginatedEmployees = React.useMemo(() => {
    const startIndex = page * rowsPerPage;
    return processedEmployees.slice(startIndex, startIndex + rowsPerPage);
  }, [processedEmployees, page, rowsPerPage]);

  const exportToExcel = () => {
    if (Object.keys(groupedData).length === 0) return;

    const summaryData = processedEmployees.map((emp, index) => {
      const pending = emp.summary.presentDays * 8 - emp.summary.totalWorkHours;
      const extraMinutes = timeToMinutes(emp.summary.totalExtraHours);
      const pendingMinutes = timeToMinutes(formatToHHMM(pending));

      let shortfall = '00:00';
      if (pending > 0 && pendingMinutes > extraMinutes) {
        shortfall = minutesToTime(Math.abs(extraMinutes - pendingMinutes));
      }

      return {
        'S.No': index + 1,
        'Employee Code': emp.summary.empCode,
        'Employee Name': emp.summary.employeeName,
        'Total Days': emp.summary.totalDays,
        'Present Days': emp.summary.presentDays,
        'Absent Days': emp.summary.absentDays,
        'Weekly Offs': emp.summary.weeklyOffs,
        'Half Days': emp.summary.halfDays,
        'Attendance Rate (%)': emp.summary.attendanceRate,
        'Total Work Hours': formatToHHMM(emp.summary.totalWorkHours),
        'Expected Work Hours': formatToHHMM(emp.summary.presentDays * 8),
        'Average Work Hours': emp.summary.avgWorkHours,
        'Average Late Minutes': emp.summary.avgLateMinutes,
        'Total Extra Hours': emp.summary.totalExtraHours,
        'Total Pending Hours': pending <= 0 ? '00:00' : formatToHHMM(pending),
        'Shortfall Hours': shortfall,
        // 'Performance Rating': emp.summary.attendanceRate >= 95 ? 'Excellent' :
                            // emp.summary.attendanceRate >= 85 ? 'Good' :
                            // emp.summary.attendanceRate >= 70 ? 'Average' : 'Needs Improvement'
      };
    });

    const ws = XLSX.utils.json_to_sheet(summaryData);
    
    // Auto-size columns
    const colWidths = [];
    Object.keys(summaryData[0] || {}).forEach((key, i) => {
      const maxLength = Math.max(
        key.length,
        ...summaryData.map(row => String(row[key] || '').length)
      );
      colWidths[i] = { width: Math.min(maxLength + 2, 50) };
    });
    ws['!cols'] = colWidths;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Employee Summary');
    XLSX.writeFile(wb, `attendance_summary_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleEmployeeClick = (empCode) => {
    dispatch({ type: 'SET_SELECTED_EMPLOYEE', payload: empCode });
    // This could trigger navigation to employee details page
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return '↕️';
    return sortOrder === 'asc' ? '⬆️' : '⬇️';
  };

  const getPerformanceChip = (rate) => {
    if (rate >= 95) return <Chip label="Excellent" color="success" size="small" />;
    if (rate >= 85) return <Chip label="Good" color="info" size="small" />;
    if (rate >= 70) return <Chip label="Average" color="warning" size="small" />;
    return <Chip label="Poor" color="error" size="small" />;
  };

  return (
    <Card sx={{ border: '1px solid #DFE1E6' }}>
      <CardHeader
        title="Employee Performance Summary"
        subheader={`${processedEmployees.length} employees`}
        avatar={<AssignmentIcon />}
        action={
          <Button
            variant="outlined"
            startIcon={<GetAppIcon />}
            onClick={exportToExcel}
            sx={{ textTransform: 'none' }}
            disabled={processedEmployees.length === 0}
          >
            Export Summary
          </Button>
        }
      />
      
      <CardContent sx={{ pt: 0 }}>
        {/* Filters and Search */}
        <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
          <TextField
            size="small"
            placeholder="Search employees..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 250 }}
          />
          
          {/* <TextField
            select
            size="small"
            label="Filter by Performance"
            value={filterBy}
            onChange={(e) => setFilterBy(e.target.value)}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="all">All Employees</MenuItem>
            <MenuItem value="excellent">Excellent (≥95%)</MenuItem>
            <MenuItem value="good">Good (85-94%)</MenuItem>
            <MenuItem value="average">Average (70-84%)</MenuItem>
            <MenuItem value="poor">Poor (70%)</MenuItem>
            <MenuItem value="perfect">Perfect Attendance</MenuItem>
            <MenuItem value="high-absent">High Absenteeism (3 days)</MenuItem>
          </TextField> */}

          <TextField
            select
            size="small"
            label="Sort by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="name">Name</MenuItem>
            <MenuItem value="empCode">Employee Code</MenuItem>
            <MenuItem value="attendance">Attendance Rate</MenuItem>
            <MenuItem value="workHours">Work Hours</MenuItem>
            <MenuItem value="absent">Absent Days</MenuItem>
            <MenuItem value="late">Avg Late Time</MenuItem>
          </TextField>
        </Box>

        {/* Summary Stats */}
        <Box sx={{ display: 'flex', gap: 3, mb: 3, p: 2, bgcolor: '#F4F5F7', borderRadius: '8px' }}>
          <Typography variant="body2">
            <strong>Total:</strong> {processedEmployees.length} employees
          </Typography>
          {/* <Typography variant="body2">
            <strong>Avg Attendance:</strong> {
              processedEmployees.length > 0
                ? Math.round(processedEmployees.reduce((sum, emp) => sum + emp.summary.attendanceRate, 0) / processedEmployees.length)
                : 0
            }%
          </Typography> */}
          {/* <Typography variant="body2">
            <strong>Perfect Attendance:</strong> {processedEmployees.filter(emp => emp.summary.absentDays === 0).length}
          </Typography> */}
          {/* <Typography variant="body2">
            <strong>Need Attention:</strong> {processedEmployees.filter(emp => emp.summary.attendanceRate < 70).length}
          </Typography> */}
        </Box>
      </CardContent>

      <TableContainer sx={{ maxHeight: 600 }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600, bgcolor: '#F4F5F7', minWidth: 60 }}>
                S.No
              </TableCell>
              <TableCell 
                sx={{ fontWeight: 600, bgcolor: '#F4F5F7', minWidth: 200, cursor: 'pointer' }}
                onClick={() => handleSort('name')}
              >
                Employee {getSortIcon('name')}
              </TableCell>
              <TableCell 
                sx={{ fontWeight: 600, bgcolor: '#F4F5F7', minWidth: 100, cursor: 'pointer' }}
                onClick={() => handleSort('empCode')}
              >
                Code {getSortIcon('empCode')}
              </TableCell>
              <TableCell 
                sx={{ fontWeight: 600, bgcolor: '#F4F5F7', minWidth: 120, cursor: 'pointer' }}
                onClick={() => handleSort('attendance')}
                align="center"
              >
                Attendance {getSortIcon('attendance')}
              </TableCell>
              <TableCell 
                sx={{ fontWeight: 600, bgcolor: '#F4F5F7', minWidth: 100, cursor: 'pointer' }}
                onClick={() => handleSort('absent')}
                align="center"
              >
                Absent {getSortIcon('absent')}
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: '#F4F5F7', minWidth: 150 }} align="center">
                Work Hours
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: '#F4F5F7', minWidth: 120 }} align="center">
                Extra Hours
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: '#F4F5F7', minWidth: 130 }} align="center">
                Pending Hours
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: '#F4F5F7', minWidth: 100 }} align="center">
                Shortfall
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: '#F4F5F7', minWidth: 120 }} align="center">
                Performance
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedEmployees.map((employee, i) => {
              const pending = employee.summary.presentDays * 8 - employee.summary.totalWorkHours;
              const extraMinutes = timeToMinutes(employee.summary.totalExtraHours);
              const pendingMinutes = timeToMinutes(formatToHHMM(pending));
              const shortfall = (pending <= 0 || pendingMinutes <= extraMinutes) 
                ? minutesToTime(0)
                : minutesToTime(Math.abs(extraMinutes - pendingMinutes));

              return (
                <TableRow
                  key={employee.summary.empCode}
                  hover
                  sx={{
                    cursor: 'pointer',
                    '&:hover': {
                      bgcolor: alpha('#0052CC', 0.05),
                    },
                  }}
                  onClick={() => handleEmployeeClick(employee.summary.empCode)}
                >
                  <TableCell>{page * rowsPerPage + i + 1}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <EmployeeAvatar name={employee.employeeName} size={32} />
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {employee.employeeName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {employee.summary.totalDays} total days
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {employee.summary.empCode}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {employee.summary.attendanceRate}%
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {employee.summary.presentDays}/{employee.summary.totalDays}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Typography
                      variant="body2"
                      color={employee.summary.absentDays > 0 ? 'error.main' : 'text.secondary'}
                      sx={{ fontWeight: employee.summary.absentDays > 0 ? 600 : 400 }}
                    >
                      {employee.summary.absentDays}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ textAlign: 'center' }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {formatToHHMM(employee.summary.totalWorkHours)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        / {formatToHHMM(employee.summary.presentDays * 8)}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Typography
                      variant="body2"
                      color={employee.summary.totalExtraMinutes > 0 ? 'success.main' : 'text.secondary'}
                      sx={{ fontWeight: employee.summary.totalExtraMinutes > 0 ? 600 : 400 }}
                    >
                      {employee.summary.totalExtraHours}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography
                      variant="body2"
                      color={pending > 0 ? 'warning.main' : 'text.secondary'}
                      sx={{ fontWeight: pending > 0 ? 600 : 400 }}
                    >
                      {pending <= 0 ? '00:00' : formatToHHMM(pending)}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography
                      variant="body2"
                      color={timeToMinutes(shortfall) > 0 ? 'error.main' : 'success.main'}
                      sx={{ fontWeight: 500 }}
                    >
                      {shortfall}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    {getPerformanceChip(employee.summary.attendanceRate)}
                  </TableCell>
                </TableRow>
              );
            })}
            {paginatedEmployees.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    No employees found matching the current filters.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={processedEmployees.length}
        page={page}
        onPageChange={(e, newPage) => dispatch({ type: 'SET_PAGE', payload: newPage })}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => {
          dispatch({ type: 'SET_ROWS_PER_PAGE', payload: parseInt(e.target.value, 10) });
        }}
        rowsPerPageOptions={[10, 25, 50, 100]}
        sx={{
          borderTop: '1px solid #DFE1E6',
        }}
      />
    </Card>
  );
}