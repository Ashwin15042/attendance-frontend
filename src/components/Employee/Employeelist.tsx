import React from "react";
import {
  Card,
  CardHeader,
  CardContent,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemButton,
  Typography,
  Box,
  Badge,
  TablePagination,
  Divider,
  Stack,
  TextField,
  MenuItem,
  InputAdornment,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useAttendance } from "../Context/AttendanceContext";
import EmployeeAvatar from "../common/EmployeeAvatar";

const SearchIcon = () => <span style={{ fontSize: "20px" }}></span>;
const FilterIcon = () => <span style={{ fontSize: "20px" }}></span>;

export default function EmployeeList({ onEmployeeSelect }) {
  const {
    groupedData,
    selectedEmployee,
    searchTerm,
    statusFilter,
    page,
    rowsPerPage,
    sortBy,
    sortOrder,
    dispatch,
  } = useAttendance();

  const employees = Object.values(groupedData);
  const handleEmployeeSelect = (empCode: any) => {
    dispatch({ type: "SET_SELECTED_EMPLOYEE", payload: empCode });
    onEmployeeSelect && onEmployeeSelect(empCode);
  };

  const filteredEmployees = React.useMemo(() => {
    let filtered = employees;

    if (searchTerm) {
      filtered = filtered.filter(
        (emp) =>
          emp.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          emp.summary.empCode.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((emp) => {
        switch (statusFilter) {
          case "high":
            return emp.summary.attendanceRate >= 90;
          case "medium":
            return (
              emp.summary.attendanceRate >= 70 &&
              emp.summary.attendanceRate < 90
            );
          case "low":
            return emp.summary.attendanceRate < 70;
          default:
            return true;
        }
      });
    }

    filtered.sort((a, b) => {
      let aValue, bValue;
      switch (sortBy) {
        case "attendance":
          aValue = a.summary.attendanceRate;
          bValue = b.summary.attendanceRate;
          break;
        case "workHours":
          aValue = a.summary.totalWorkHours;
          bValue = b.summary.totalWorkHours;
          break;
        default:
          aValue = a.employeeName;
          bValue = b.employeeName;
          return sortOrder === "asc"
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
      }
      return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
    });

    return filtered;
  }, [employees, searchTerm, statusFilter, sortBy, sortOrder]);

  const paginatedEmployees = React.useMemo(() => {
    const startIndex = page * rowsPerPage;
    return filteredEmployees.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredEmployees, page, rowsPerPage]);

  return (
    <Card variant="outlined">
      <CardHeader
        title={
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Badge badgeContent={filteredEmployees.length} color="primary">
              <span style={{ fontSize: "24px" }}>👥</span>
            </Badge>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Employee Directory
            </Typography>
          </Box>
        }
        subheader={`${filteredEmployees.length} of ${employees.length} employees`}
      />

      <CardContent sx={{ p: 2 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ mb: 2 }}
        >
          <TextField
            size="small"
            placeholder="Search employees..."
            value={searchTerm}
            onChange={(e) =>
              dispatch({ type: "SET_SEARCH_TERM", payload: e.target.value })
            }
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ flex: 1 }}
          />
          <TextField
            select
            size="small"
            label="Filter by Attendance"
            value={statusFilter}
            onChange={(e) =>
              dispatch({ type: "SET_STATUS_FILTER", payload: e.target.value })
            }
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="all">All Employees</MenuItem>
            <MenuItem value="high">High (≥90%)</MenuItem>
            <MenuItem value="medium">Medium (70-89%)</MenuItem>
            <MenuItem value="low">Low (70%)</MenuItem>
          </TextField>
        </Stack>

        <List sx={{ maxHeight: 500, overflow: "auto", p: 0 }}>
          {paginatedEmployees.map((employee) => (
            <ListItem
              key={employee.summary.empCode}
              disablePadding
              sx={{ mb: 1 }}
            >
              <ListItemButton
                selected={selectedEmployee === employee.summary.empCode}
                onClick={() => handleEmployeeSelect(employee.summary.empCode)}
                sx={{
                  border: selectedEmployee === employee.summary.empCode ? 2 : 1,
                  borderColor:
                    selectedEmployee === employee.summary.empCode
                      ? "#0052CC"
                      : "#DFE1E6",
                  borderRadius: "8px",
                  "&.Mui-selected": {
                    bgcolor: alpha("#0052CC", 0.1),
                  },
                  "&:hover": {
                    bgcolor: alpha("#0052CC", 0.05),
                    transform: "translateY(-1px)",
                    boxShadow: "0 4px 8px rgba(9,30,66,0.15)",
                  },
                  transition: "all 0.2s ease",
                }}
              >
                <ListItemAvatar>
                  <EmployeeAvatar name={employee.employeeName} />
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 600, color: "#172B4D" }}
                    >
                      {employee.employeeName}
                    </Typography>
                  }
                  secondary={
                    <Stack spacing={1}>
                      <Typography variant="caption" color="text.secondary">
                        {employee.summary.empCode}
                      </Typography>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Typography variant="caption" color="text.secondary">
                          {employee.summary.presentDays}/
                          {employee.summary.totalDays} days
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            color:
                              employee.summary.attendanceRate >= 90
                                ? "#36B37E"
                                : employee.summary.attendanceRate >= 70
                                ? "#FF8B00"
                                : "#DE350B",
                            fontWeight: 600,
                          }}
                        >
                          {employee.summary.attendanceRate}%
                        </Typography>
                      </Box>
                    </Stack>
                  }
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Divider />
        <TablePagination
          component="div"
          count={filteredEmployees.length}
          page={page}
          onPageChange={(e, newPage) =>
            dispatch({ type: "SET_PAGE", payload: newPage })
          }
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            dispatch({
              type: "SET_ROWS_PER_PAGE",
              payload: parseInt(e.target.value, 10),
            });
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
          sx={{
            borderTop: "1px solid #DFE1E6",
            "& .MuiTablePagination-toolbar": {
              minHeight: "52px",
            },
          }}
        />
      </CardContent>
    </Card>
  );
}
