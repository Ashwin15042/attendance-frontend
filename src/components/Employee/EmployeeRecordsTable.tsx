import React from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import * as XLSX from "xlsx";
import { useAttendance } from "../Context/AttendanceContext";
import StatusChip from "../common/Statuschip";
import {
  formatDate,
  timeToMinutes,
  getExtraAndPendingHours,
} from "../Utilis/attendanceutilis";

const GetAppIcon = () => <span style={{ fontSize: "18px" }}></span>;

export default function EmployeeRecordsTable() {
  const { selectedEmployee, groupedData } = useAttendance();

  if (!selectedEmployee || !groupedData[selectedEmployee]) {
    return null;
  }

  const employee = groupedData[selectedEmployee];

  const calTotalWorkDur = (duration) => {
    const dur = timeToMinutes(duration);
    const minimum_hours = timeToMinutes("8:00");
    if (dur > minimum_hours) {
      return "8:00";
    } else {
      const hours = Math.floor(dur / 60);
      const mins = dur % 60;
      return `${hours.toString().padStart(2, "0")}:${mins
        .toString()
        .padStart(2, "0")}`;
    }
  };

  const handleExportRecords = () => {
    const employeeData = employee.records.map((record) => {
      const { extraHours, pendingHours } = getExtraAndPendingHours(
        record.calculatedWorkDur,
        record.status,
        record.inTime,
        record.outTime
      );

      return {
        Date: formatDate(record.attDate),
        "In Time": record.inTime || "-",
        "Out Time": record.outTime || "-",
        "Calculated Out": record.calculatedOutTime || "-",
        "Work Duration": record.calculatedWorkDur || "00:00",
        "Late By": record.lateBy || "00:00",
        "Early Going By": record.earlyGoingBy || "00:00",
        Status: record.status,
        "Extra Hours": extraHours,
        "Pending Hours": pendingHours,
        "Total Duration": record.calculatedWorkDur || "00:00",
      };
    });

    const ws = XLSX.utils.json_to_sheet(employeeData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Employee Records");
    XLSX.writeFile(wb, `${employee.employeeName}_attendance.xlsx`);
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, color: "#172B4D" }}>
          Detailed Attendance Records ({employee.records.length} days)
        </Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<GetAppIcon />}
          onClick={handleExportRecords}
          sx={{
            textTransform: "none",
            borderColor: "#0052CC",
            color: "#0052CC",
            "&:hover": {
              backgroundColor: alpha("#0052CC", 0.1),
              borderColor: "#0052CC",
            },
          }}
        >
          Export Records
        </Button>
      </Box>

      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{
          maxHeight: 500,
          border: "1px solid #DFE1E6",
          borderRadius: "8px",
          overflow: "auto",
        }}
      >
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {[
                "Date",
                "In Time",
                "Out Time",
                "Duration",
                "Late By",
                "Status",
                "Extra Hours",
                "Pending Hours",
                "Total Duration",
              ].map((header) => (
                <TableCell
                  key={header}
                  sx={{
                    fontWeight: 600,
                    bgcolor: "#F4F5F7",
                    color: "#172B4D",
                    borderBottom: "2px solid #DFE1E6",
                    fontSize: "14px",
                    position: "sticky",
                    top: 0,
                    zIndex: 1,
                  }}
                >
                  {header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {employee.records
              .sort((a, b) => {
                const parseDate = (dateStr) => {
                  if (!dateStr) return new Date(0);

                  const parts = dateStr.split("-");
                  if (parts.length === 3) {
                    return new Date(parts[2], parts[1] - 1, parts[0]);
                  }
                  return new Date(dateStr);
                };
                return parseDate(a.attDate) - parseDate(b.attDate);
              })
              .map((record, index) => {
                const { extraHours, pendingHours } = getExtraAndPendingHours(
                  record.calculatedWorkDur,
                  record.status,
                  record.inTime,
                  record.outTime
                );

                return (
                  <TableRow
                    key={`${record.empCode}-${record.attDate}-${index}`}
                    sx={{
                      "&:nth-of-type(odd)": {
                        bgcolor: "#FAFBFC",
                      },
                      "&:hover": {
                        bgcolor: alpha("#0052CC", 0.05),
                        cursor: "pointer",
                      },
                      transition: "background-color 0.2s ease",
                    }}
                  >
                    <TableCell sx={{ fontWeight: 500, fontSize: "13px" }}>
                      {formatDate(record.attDate)}
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          color: record.inTime
                            ? "text.primary"
                            : "text.secondary",
                          fontSize: "13px",
                        }}
                      >
                        {record.inTime || "-"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          color: record.outTime
                            ? "text.primary"
                            : "text.secondary",
                          fontSize: "13px",
                        }}
                      >
                        {record.outTime || "-"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={
                          calTotalWorkDur(record.calculatedWorkDur) || "00:00"
                        }
                        size="small"
                        color={
                          timeToMinutes(record.calculatedWorkDur) >= 480
                            ? "success"
                            : "warning"
                        }
                        variant="outlined"
                        sx={{ fontSize: "11px", height: "24px" }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          color:
                            timeToMinutes(record.lateBy) > 0
                              ? "error.main"
                              : "text.secondary",
                          fontWeight:
                            timeToMinutes(record.lateBy) > 0 ? 600 : 400,
                          fontSize: "13px",
                        }}
                      >
                        {record.lateBy || "00:00"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <StatusChip status={record.status} />
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          fontSize: "13px",
                          color:
                            timeToMinutes(extraHours) > 0
                              ? "success.main"
                              : "text.secondary",
                          fontWeight: timeToMinutes(extraHours) > 0 ? 500 : 400,
                        }}
                      >
                        {extraHours}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          fontSize: "13px",
                          color:
                            timeToMinutes(pendingHours) > 0
                              ? "warning.main"
                              : "text.secondary",
                          fontWeight:
                            timeToMinutes(pendingHours) > 0 ? 500 : 400,
                        }}
                      >
                        {pendingHours}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={record.calculatedWorkDur || "00:00"}
                        size="small"
                        color="info"
                        variant="filled"
                        sx={{
                          fontSize: "11px",
                          fontWeight: 600,
                          height: "24px",
                        }}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            {employee.records.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} sx={{ textAlign: "center", py: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    No attendance records found for this employee.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ mt: 2, p: 2, bgcolor: "#F4F5F7", borderRadius: "8px" }}>
        <Typography variant="body2" color="text.secondary">
          <strong>Summary:</strong> {employee.summary.presentDays} present days,{" "}
          {employee.summary.absentDays} absent days,
          {employee.summary.halfDays} half days out of{" "}
          {employee.summary.totalDays} total days recorded.
        </Typography>
      </Box>
    </Box>
  );
}
