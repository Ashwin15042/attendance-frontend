import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  Button,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Chip,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  LinearProgress,
  Alert,
  AlertTitle,
  CircularProgress,
  Container,
  AppBar,
  Toolbar,
  Divider,
  Stack,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  TablePagination,
  Tooltip,
  IconButton,
  Badge,
  Breadcrumbs,
  Link,
} from "@mui/material";
import { styled, useTheme, alpha } from "@mui/material/styles";
import { useCallback, useMemo, useState } from "react";
import * as XLSX from "xlsx";
// MUI Icons (using Unicode symbols as fallback)
const UploadFileIcon = () => <span style={{ fontSize: "24px" }}>📁</span>;
const AssignmentIcon = () => <span style={{ fontSize: "24px" }}>📋</span>;
const AccessTimeIcon = () => <span style={{ fontSize: "24px" }}>⏰</span>;
const PeopleIcon = () => <span style={{ fontSize: "24px" }}>👥</span>;
const TrendingUpIcon = () => <span style={{ fontSize: "24px" }}>📈</span>;
const CalendarTodayIcon = () => <span style={{ fontSize: "24px" }}>📅</span>;
const BarChartIcon = () => <span style={{ fontSize: "24px" }}>📊</span>;
const PersonIcon = () => <span style={{ fontSize: "24px" }}>👤</span>;
const SearchIcon = () => <span style={{ fontSize: "24px" }}>🔍</span>;
const GetAppIcon = () => <span style={{ fontSize: "24px" }}>⬇️</span>;
const FilterListIcon = () => <span style={{ fontSize: "24px" }}>🔽</span>;
const HomeIcon = () => <span style={{ fontSize: "24px" }}>🏠</span>;
const RefreshIcon = () => <span style={{ fontSize: "24px" }}>🔄</span>;
const InfoIcon = () => <span style={{ fontSize: "24px" }}>ℹ️</span>;
// Professional Jira-like Styled Components
const JiraAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: "#0052CC",
  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  borderBottom: "1px solid #DFE1E6",
}));

const JiraCard = styled(Card)(({ theme }) => ({
  borderRadius: "8px",
  border: "1px solid #DFE1E6",
  boxShadow: "0 1px 3px rgba(9,30,66,0.25)",
  "&:hover": {
    boxShadow: "0 4px 8px rgba(9,30,66,0.25)",
  },
}));

const MetricCard = styled(Paper)(({ theme, color }) => ({
  padding: theme.spacing(3),
  textAlign: "center",
  borderRadius: "8px",
  border: "1px solid #DFE1E6",
  backgroundColor:
    color === "primary"
      ? "#E6F4FF"
      : color === "success"
      ? "#E6F7E1"
      : color === "warning"
      ? "#FFF7E6"
      : color === "error"
      ? "#FFEBEE"
      : "#FAFBFC",
  "&:hover": {
    transform: "translateY(-2px)",
    transition: "transform 0.2s ease",
  },
}));

const UploadZone = styled(Box)(({ theme, isDragActive, isLoading }) => ({
  border: `2px dashed ${isDragActive ? theme.palette.primary.main : "#DFE1E6"}`,
  borderRadius: "8px",
  padding: theme.spacing(6),
  textAlign: "center",
  cursor: isLoading ? "not-allowed" : "pointer",
  backgroundColor: isDragActive
    ? alpha(theme.palette.primary.main, 0.1)
    : "#FAFBFC",
  transition: "all 0.3s ease",
  "&:hover": {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.05),
  },
}));

const StyledBox = styled(Box)(({ theme }) => ({
  backgroundColor: "#F4F5F7",
  minHeight: "100vh",
  width: "100%",
}));

const JiraButton = styled(Button)(({ theme }) => ({
  textTransform: "none",
  fontWeight: 500,
  borderRadius: "3px",
  fontSize: "14px",
}));

const JiraTabs = styled(Tabs)(({ theme }) => ({
  borderBottom: "2px solid #DFE1E6",
  "& .MuiTab-root": {
    textTransform: "none",
    fontWeight: 500,
    fontSize: "14px",
    color: "#5E6C84",
    "&.Mui-selected": {
      color: "#0052CC",
    },
  },
  "& .MuiTabs-indicator": {
    backgroundColor: "#0052CC",
    height: "3px",
  },
}));

// Enhanced interfaces
interface AttendanceRecord {
  empCode: string;
  employeeName: string;
  attDate: string;
  inTime: string;
  outTime: string;
  shift: string;
  shiftInTime: string;
  shiftOutTime: string;
  workDur: string;
  ot: string;
  totDur: string;
  lateBy: string;
  earlyGoingBy: string;
  status: string;
  calculatedOutTime?: string;
  calculatedWorkDur?: string;
  normalizedStatus?: string;
}

interface EmployeeSummary {
  empCode: string;
  employeeName: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  weeklyOffs: number;
  halfDays: number;
  totalWorkHours: number;
  avgWorkHours: number;
  totalLateMinutes: number;
  avgLateMinutes: number;
  attendanceRate: number;
  punctualityScore: number;
}

interface GroupedData {
  [empCode: string]: {
    employeeName: string;
    records: AttendanceRecord[];
    summary: EmployeeSummary;
  };
}

// Status configurations
const STATUS_CONFIG = {
  Present: { color: "success", label: "Present", priority: 1 },
  "WeeklyOff Present": { color: "info", label: "WO Present", priority: 2 },
  "½Present": { color: "warning", label: "Half Day", priority: 3 },
  "WeeklyOff ½Present": { color: "warning", label: "WO Half", priority: 4 },
  Absent: { color: "error", label: "Absent", priority: 5 },
  WeeklyOff: { color: "default", label: "Weekly Off", priority: 6 },
};

const AttendanceReportApp = () => {
  const theme = useTheme();
  const [attendanceData, setAttendanceData] = useState([]);
  const [groupedData, setGroupedData] = useState({});
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [fileName, setFileName] = useState("");
  // const totalWorkingDaysInMnth =
  const today = new Date();

  // Utility functions
  const timeToMinutes = useCallback((timeStr) => {
    if (!timeStr || timeStr === "00:00" || timeStr.trim() === "") return 0;
    const parts = timeStr.split(":").slice(0, 2);
    if (parts.length !== 2) return 0;
    const [hours, minutes] = parts.map(Number);
    return (isNaN(hours) ? 0 : hours) * 60 + (isNaN(minutes) ? 0 : minutes);
  }, []);

  const minutesToTime = useCallback((minutes) => {
    if (!minutes || minutes <= 0) return "00:00";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}`;
  }, []);

  const normalizeStatus = useCallback((status) => {
    const statusLower = status.toLowerCase().trim();

    if (statusLower.includes("present") && statusLower.includes("½")) {
      return statusLower.includes("weeklyoff")
        ? "WeeklyOff ½Present"
        : "½Present";
    }
    if (statusLower.includes("present")) {
      return statusLower.includes("weeklyoff")
        ? "WeeklyOff Present"
        : "Present";
    }
    if (statusLower === "absent") {
      return "Absent";
    }
    if (statusLower === "weeklyoff") {
      return "WeeklyOff";
    }
    return status;
  }, []);

  const calTotalWorkDur = (duration) => {
    const dur = timeToMinutes(duration);
    const minimum_hours = timeToMinutes("8:00");
    if (dur > minimum_hours) {
      return "8:00";
    } else {
      return minutesToTime(dur);
    }
  };
  const calculateWorkDuration = useCallback(
    (inTime, outTime, shiftInTime = "09:00", shiftOutTime = "19:00") => {
      if (!inTime || !outTime)
        return {
          calculatedOutTime: outTime || "",
          workDuration: "00:00",
          calculatedLateBy: "00:00",
        };

      const shiftStartMinutes = timeToMinutes(shiftInTime); // Use passed shiftInTime
      const shiftEndMinutes = timeToMinutes(shiftOutTime);
      // const maxDuration = 8 * 60;

      let inMinutes = timeToMinutes(inTime);
      let outMinutes = timeToMinutes(outTime);
      // Calculate late arrival - THIS IS THE KEY FIX
      const lateMinutes = Math.max(0, inMinutes - shiftStartMinutes);
      const calculatedLateBy = minutesToTime(lateMinutes);

      // Clamp inTime and outTime to the shift window
      inMinutes = Math.max(inMinutes, shiftStartMinutes);
      outMinutes = Math.min(outMinutes, shiftEndMinutes);

      let workMinutes = Math.max(0, outMinutes - inMinutes);

      const calculatedOutTime = minutesToTime(outMinutes);
      const workDuration = minutesToTime(workMinutes);

      return { calculatedOutTime, workDuration, calculatedLateBy };
    },
    [timeToMinutes, minutesToTime]
  );

  const processAttendanceData = useCallback(
    (data) => {
      return data
        .map((record) => {
          const { calculatedOutTime, workDuration, calculatedLateBy } =
            calculateWorkDuration(
              record.inTime,
              record.outTime,
              record.shiftInTime || "09:00",
              record.shiftOutTime || "19:00"
            );

          const normalizedStatus = normalizeStatus(record.status);

          return {
            ...record,
            calculatedOutTime,
            calculatedWorkDur: workDuration,
            totDur: workDuration,
            normalizedStatus,
            empCode: record.empCode?.toString().trim() || "",
            employeeName: record.employeeName?.toString().trim() || "",
            attDate: record.attDate?.toString().trim() || "",
            inTime: record.inTime?.toString().trim() || "",
            outTime: record.outTime?.toString().trim() || "",
            lateBy: calculatedLateBy,
            earlyGoingBy: record.earlyGoingBy?.toString().trim() || "00:00",
          };
        })
        .filter((record) => record.empCode && record.employeeName);
    },
    [calculateWorkDuration, normalizeStatus]
  );
  function timeStringToMinutes(timeStr) {
    if (!timeStr || !timeStr.includes(":")) return 0;
    const [hours, minutes] = timeStr.split(":").map(Number);
    return hours * 60 + minutes;
  }
  const getExtraAndPendingHours = (
    duration,
    status,
    inTime,
    outTime,
    shiftInTime = "09:00",
    shiftOutTime = "19:00"
  ) => {
    // Standard work duration in minutes (8 hours)
    const standardMinutes = 8 * 60;

    // Helper function to convert time string to minutes
    const parseToMinutes = (timeStr) => {
      if (!timeStr || timeStr.trim() === "" || timeStr === "00:00") return 0;
      const parts = timeStr.split(":").slice(0, 2);
      if (parts.length !== 2) return 0;
      const [h, m] = parts.map(Number);
      return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m);
    };

    // Helper function to format minutes back to HH:MM
    const formatMinutes = (mins) => {
      const hours = Math.floor(Math.abs(mins) / 60)
        .toString()
        .padStart(2, "0");
      const minutes = (Math.abs(mins) % 60).toString().padStart(2, "0");
      return `${hours}:${minutes}`;
    };

    // Handle absent case
    if (status === "Absent") {
      return {
        extraHours: "00:00",
        pendingHours: "00:00", //formatMinutes(standardMinutes), // Full 8 hours pending
      };
    }

    // Handle weekly off or cases with no in/out times
    if (!inTime || !outTime || inTime.trim() === "" || outTime.trim() === "") {
      return {
        extraHours: "00:00",
        pendingHours: status.includes("WeeklyOff")
          ? "00:00"
          : formatMinutes(standardMinutes),
      };
    }

    // Calculate actual worked minutes using the provided duration
    let workedMinutes = parseToMinutes(duration);

    // If duration is not provided or invalid, calculate it
    if (workedMinutes === 0 && inTime && outTime) {
      const shiftStartMinutes = parseToMinutes(shiftInTime);
      const shiftEndMinutes = parseToMinutes(shiftOutTime);

      let inMinutes = parseToMinutes(inTime);
      let outMinutes = parseToMinutes(outTime);

      // Clamp times to shift boundaries
      inMinutes = Math.max(inMinutes, shiftStartMinutes);
      outMinutes = Math.min(outMinutes, shiftEndMinutes);

      workedMinutes = Math.max(0, outMinutes - inMinutes);
    }

    // Handle half-day cases - typically should not exceed 4 hours of standard work
    if (status.includes("½Present") || status.includes("½")) {
      const halfDayStandard = 4 * 60; // 4 hours for half day
      const extra = Math.max(0, workedMinutes - halfDayStandard);
      const pending = Math.max(0, halfDayStandard - workedMinutes);

      return {
        extraHours: formatMinutes(extra),
        pendingHours: formatMinutes(
          pending + (standardMinutes - halfDayStandard)
        ), // Add remaining 4 hours as pending
      };
    }

    // For regular present days, calculate against 8-hour standard
    const extraMinutes = Math.max(0, workedMinutes - standardMinutes);
    const pendingMinutes = Math.max(0, standardMinutes - workedMinutes);

    return {
      extraHours: formatMinutes(extraMinutes),
      pendingHours: formatMinutes(pendingMinutes),
    };
  };

  const groupDataByEmployee = useCallback(
    (data) => {
      const grouped = {};

      data.forEach((record) => {
        if (!grouped[record.empCode]) {
          grouped[record.empCode] = {
            employeeName: record.employeeName,
            records: [],
            summary: {
              empCode: record.empCode,
              employeeName: record.employeeName,
              totalDays: 0,
              presentDays: 0,
              absentDays: 0,
              weeklyOffs: 0,
              halfDays: 0,
              totalWorkHours: 0,
              avgWorkHours: 0,
              totalLateMinutes: 0,
              avgLateMinutes: 0,
              totalExtraMinutes: 0,
              totalPendingMinutes: 0,
              totalExtraHours: "00:00",
              totalPendingHours: "00:00",
            },
          };
        }
        grouped[record.empCode].records.push(record);
      });

      // Calculate summaries
      Object.keys(grouped).forEach((empCode) => {
        if (empCode.normalizedStatus === "Absent") {
          return;
        }

        const employee = grouped[empCode];
        const records = employee.records;

        employee.summary.totalDays = records.length;
        employee.summary.presentDays = records.filter(
          (r) =>
            r.normalizedStatus === "Present" ||
            r.normalizedStatus === "WeeklyOff Present"
        ).length;
        employee.summary.absentDays = records.filter(
          (r) => r.normalizedStatus === "Absent"
        ).length;
        employee.summary.weeklyOffs = records.filter(
          (r) => r.normalizedStatus === "WeeklyOff"
        ).length;
        employee.summary.halfDays = records.filter((r) =>
          r.normalizedStatus?.includes("½Present")
        ).length;

        const totalMinutes = records.reduce((sum, record) => {
          return (
            sum +
            timeToMinutes(record.calculatedWorkDur || record.workDur || "00:00")
          );
        }, 0);

        const totalLateMinutes = records.reduce((sum, record) => {
          return sum + timeToMinutes(record.lateBy || "00:00");
        }, 0);

        // FIXED: Calculate total extra and pending hours by summing from individual records
        let totalExtraMinutes = 0;
        let totalPendingMinutes = 0;

        records.forEach((record) => {
          const { extraHours, pendingHours } = getExtraAndPendingHours(
            record.calculatedWorkDur ||
              record.workDur ||
              record.totDur ||
              "00:00",
            record.normalizedStatus,
            record.inTime || "",
            record.outTime || "",
            record.shiftInTime || "09:00",
            record.shiftOutTime || "19:00"
          );

          totalExtraMinutes += timeToMinutes(extraHours);
          totalPendingMinutes += timeToMinutes(pendingHours);
        });

        const presentRecords = records.filter(
          (r) =>
            r.normalizedStatus === "Present" ||
            r.normalizedStatus === "WeeklyOff Present"
        );

        employee.summary.totalWorkHours =
          Math.round((totalMinutes / 60) * 100) / 100;
        employee.summary.avgWorkHours =
          presentRecords.length > 0
            ? Math.round((totalMinutes / 60 / presentRecords.length) * 100) /
              100
            : 0;
        employee.summary.totalLateMinutes = Math.round(totalLateMinutes);
        employee.summary.avgLateMinutes =
          presentRecords.length > 0
            ? Math.round((totalLateMinutes / presentRecords.length) * 100) / 100
            : 0;

        // FIXED: Properly assign the calculated totals
        employee.summary.totalExtraMinutes = totalExtraMinutes;
        employee.summary.totalPendingMinutes = totalPendingMinutes;
        employee.summary.totalExtraHours = minutesToTime(totalExtraMinutes);
        employee.summary.totalPendingHours = minutesToTime(totalPendingMinutes);
      });

      return grouped;
    },
    [timeToMinutes, minutesToTime, getExtraAndPendingHours]
  );
  // Excel file upload handler
  const handleExcelUpload = useCallback(
    async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;

      setIsLoading(true);
      setError("");
      setFileName(file.name);

      try {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (jsonData.length < 2) {
          throw new Error(
            "Excel file must contain at least a header row and one data row"
          );
        }

        const headers = jsonData[0];
        const records = jsonData
          .slice(1)
          .map((row) => {
            const record = {};
            headers.forEach((header, index) => {
              const key = header
                .toString()
                .toLowerCase()
                .replace(/[^a-z0-9]/g, "");
              switch (key) {
                case "empcode":
                case "employeecode":
                case "ecode":
                case "code":
                  record.empCode = row[index]?.toString() || "";
                  break;
                case "employeename":
                case "name":
                case "ename":
                  record.employeeName = row[index]?.toString() || "";
                  break;
                case "attdate":
                case "date":
                case "attendancedate":
                case "attd":
                  record.attDate = row[index]?.toString() || "";
                  break;
                case "intime":
                case "checkin":
                case "timein":
                case "in":
                  record.inTime = row[index]?.toString() || "";
                  break;
                case "outtime":
                case "checkout":
                case "timeout":
                case "out":
                  record.outTime = row[index]?.toString() || "";
                  break;
                case "shift":
                case "shifttype":
                  record.shift = row[index]?.toString() || "";
                  break;
                case "shiftintime":
                case "shiftin":
                  record.shiftInTime = row[index]?.toString() || "";
                  break;
                case "shiftouttime":
                case "shiftout":
                  record.shiftOutTime = row[index]?.toString() || "";
                  break;
                case "workdur":
                case "workduration":
                case "workhours":
                  record.workDur = row[index]?.toString() || "";
                  break;
                case "ot":
                case "overtime":
                  record.ot = row[index]?.toString() || "";
                  break;
                case "totdur":
                case "totalduration":
                case "total":
                  record.totDur = row[index]?.toString() || "";
                  break;
                case "lateby":
                case "late":
                case "lateness":
                  record.lateBy = row[index]?.toString() || "";
                  break;
                case "earlygoingby":
                case "earlyleaving":
                case "early":
                  record.earlyGoingBy = row[index]?.toString() || "";
                  break;
                case "status":
                case "attendancestatus":
                  record.status = row[index]?.toString() || "";
                  break;
                default:
                  break;
              }
            });
            return record;
          })
          .filter((record) => record.empCode && record.employeeName);

        if (records.length === 0) {
          throw new Error(
            "No valid records found. Please check your Excel file format and ensure it contains employee data."
          );
        }

        const processedData = processAttendanceData(records);
        setAttendanceData(processedData);
        const grouped = groupDataByEmployee(processedData);
        setGroupedData(grouped);
      } catch (err) {
        setError(`Error processing Excel file: ${err.message}`);
        console.error("Excel parsing error:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [processAttendanceData, groupDataByEmployee]
  );

  // Enhanced filtering and sorting
  const filteredEmployees = useMemo(() => {
    let employees = Object.values(groupedData);

    if (searchTerm) {
      employees = employees.filter(
        (emp) =>
          emp.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          emp.summary.empCode.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      employees = employees.filter((emp) => {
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

    employees.sort((a, b) => {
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
        case "punctuality":
          aValue = a.summary.punctualityScore;
          bValue = b.summary.punctualityScore;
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

    return employees;
  }, [groupedData, searchTerm, statusFilter, sortBy, sortOrder]);

  // Utility function to calculate working days in a given month (excluding Sat & Sun)
  const getWorkingDaysInMonth = (year: number, month: number): number => {
    let workingDays = 0;
    const daysInMonth = new Date(year, month + 1, 0).getDate(); // total days in month

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        workingDays++;
      }
    }
    return workingDays;
  };
  const totalWorkingDaysInMonth = getWorkingDaysInMonth(
    today.getFullYear(),
    today.getMonth()
  );

  const paginatedEmployees = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return filteredEmployees.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredEmployees, page, rowsPerPage]);

  // Helper functions
  const getStatusChip = useCallback(
    (status) => {
      const normalizedStatus = normalizeStatus(status);
      const config = STATUS_CONFIG[normalizedStatus] || {
        color: "default",
        label: status,
      };
      return (
        <Chip
          label={config.label}
          color={config.color}
          size="small"
          variant="outlined"
        />
      );
    },
    [normalizeStatus]
  );

  const getEmployeeAvatar = useCallback((name) => {
    if (!name) return <Avatar>?</Avatar>;
    const initials = name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
    const colors = [
      "#FF5630",
      "#FF8B00",
      "#FFAB00",
      "#36B37E",
      "#00B8D9",
      "#6554C0",
    ];
    const colorIndex = name.charCodeAt(0) % colors.length;
    return (
      <Avatar
        sx={{
          bgcolor: colors[colorIndex],
          fontWeight: 600,
          fontSize: "14px",
          width: 32,
          height: 32,
        }}
      >
        {initials}
      </Avatar>
    );
  }, []);

  const formatDate = useCallback((dateStr) => {
    if (!dateStr) return "-";
    try {
      const [day, month, year] = dateStr.split("-");
      return `${day}/${month}/${year}`;
    } catch {
      return dateStr;
    }
  }, []);

  // Clear all data
  const clearData = useCallback(() => {
    setAttendanceData([]);
    setGroupedData({});
    setSelectedEmployee("");
    setError("");
    setFileName("");
    setSearchTerm("");
    setStatusFilter("all");
    setPage(0);
  }, []);
  const formatToHHMM = (hours: number) => {
    const totalMinutes = Math.round(hours * 60);
    const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
    const mm = String(totalMinutes % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  };

  // Export functionality
  const exportToExcel = useCallback(() => {
    if (Object.keys(groupedData).length === 0) return;

    const summaryData = Object.values(groupedData).map((emp) => {
      // Calculate shortfall for each employee
      const pending = emp.summary.presentDays * 8 - emp.summary.totalWorkHours;
      const extraMinutes = timeToMinutes(emp.summary.totalExtraHours);
      const pendingMinutes = timeToMinutes(formatToHHMM(pending));
      
      let shortfall = "00:00";
      if (pending > 0 && pendingMinutes > extraMinutes) {
        shortfall = minutesToTime(Math.abs(extraMinutes - pendingMinutes));
      }

      return {
        "Employee Code": emp.summary.empCode,
        "Employee Name": emp.summary.employeeName,
        "Total Days": emp.summary.totalDays,
        "Present Days": emp.summary.presentDays,
        "Absent Days": emp.summary.absentDays,
        "Weekly Offs": emp.summary.weeklyOffs,
        "Half Days": emp.summary.halfDays,
        "Total Work Hours": formatToHHMM(emp.summary.totalWorkHours),
        "Average Work Hours": emp.summary.avgWorkHours,
        "Average Late Minutes": emp.summary.avgLateMinutes,
        "Total Extra Hours": emp.summary.totalExtraHours,
        "Total Pending Hours": pending <= 0 ? "00:00" : formatToHHMM(pending),
        "Shortfall": shortfall,
      };
    });

    const ws = XLSX.utils.json_to_sheet(summaryData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Employee Summary");
    XLSX.writeFile(
      wb,
      `attendance_summary_${new Date().toISOString().split("T")[0]}.xlsx`
    );
  }, [groupedData, timeToMinutes, minutesToTime, formatToHHMM]);

  // Statistics
  const stats = useMemo(() => {
    const employees = Object.values(groupedData);
    const totalEmployees = employees.length;
    const totalRecords = attendanceData.length;
    const avgAttendanceRate =
      totalEmployees > 0
        ? Math.round(
            employees.reduce(
              (sum, emp) => sum + emp.summary.attendanceRate,
              0
            ) / totalEmployees
          )
        : 0;
    const avgWorkHours =
      totalEmployees > 0
        ? Math.round(
            (employees.reduce((sum, emp) => sum + emp.summary.avgWorkHours, 0) /
              totalEmployees) *
              100
          ) / 100
        : 0;

    return { totalEmployees, totalRecords, avgAttendanceRate, avgWorkHours };
  }, [groupedData, attendanceData]);

  const formatHoursMinutes = (hours: number) => {
    const totalMinutes = Math.round(hours * 60);
    const hh = Math.floor(totalMinutes / 60);
    const mm = totalMinutes % 60;
    return `${hh}h ${mm}m`;
  };
  return (
    <StyledBox>
      <Container maxWidth={false} disableGutters>
        {/* File Upload Section */}
        <JiraCard sx={{ mb: 3 }}>
          <CardHeader
            title="Import Excel File"
            subheader="Upload your attendance Excel file to begin comprehensive analysis and reporting"
          />
          <CardContent>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleExcelUpload}
              style={{ display: "none" }}
              id="excel-upload"
              disabled={isLoading}
            />
            <label htmlFor="excel-upload">
              <UploadZone component="div" isLoading={isLoading}>
                {isLoading ? (
                  <Box>
                    <CircularProgress
                      size={48}
                      sx={{ mb: 2, color: "#0052CC" }}
                    />
                    <Typography variant="h6" color="primary" gutterBottom>
                      Processing Excel file...
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Analyzing data structure and calculating metrics
                    </Typography>
                  </Box>
                ) : (
                  <Box>
                    <Typography
                      variant="h6"
                      color="primary"
                      gutterBottom
                      sx={{ mt: 2 }}
                    >
                      Click to upload Excel file
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      gutterBottom
                    >
                      Supports .xlsx and .xls files with attendance data
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Expected columns: Employee Code, Name, Date, In Time, Out
                      Time, Status
                    </Typography>
                  </Box>
                )}
              </UploadZone>
            </label>
            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                <AlertTitle>Import Error</AlertTitle>
                {error}
              </Alert>
            )}
            {stats.totalEmployees > 0 && (
              <Alert severity="success" sx={{ mt: 2 }}>
                <AlertTitle>Import Successful</AlertTitle>
                Successfully processed {stats.totalRecords} records for{" "}
                {stats.totalEmployees} employees
              </Alert>
            )}
          </CardContent>
        </JiraCard>

        {stats.totalEmployees > 0 && (
          <JiraCard>
            <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
              <JiraTabs
                value={activeTab}
                onChange={(e, newValue) => setActiveTab(newValue)}
              >
                <Tab
                  icon={<PeopleIcon />}
                  iconPosition="start"
                  label="Employee Details"
                  sx={{ minHeight: 48 }}
                />
                <Tab
                  icon={<BarChartIcon />}
                  iconPosition="start"
                  label="Analytics Dashboard"
                  sx={{ minHeight: 48 }}
                />
              </JiraTabs>
            </Box>

            {/* Employee Details Tab */}
            {activeTab === 0 && (
              <Box sx={{ p: 3 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} lg={5}>
                    <JiraCard variant="outlined">
                      <CardHeader
                        title={
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <Badge
                              badgeContent={filteredEmployees.length}
                              color="primary"
                            >
                              <PeopleIcon />
                            </Badge>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              Employee Directory
                            </Typography>
                          </Box>
                        }
                        subheader={`${filteredEmployees.length} of ${
                          Object.keys(groupedData).length
                        } employees`}
                      />
                      <CardContent sx={{ p: 0 }}>
                        <List sx={{ maxHeight: 500, overflow: "auto" }}>
                          {paginatedEmployees.map((employee) => (
                            <ListItem
                              key={employee.summary.empCode}
                              button
                              selected={
                                selectedEmployee === employee.summary.empCode
                              }
                              onClick={() =>
                                setSelectedEmployee(employee.summary.empCode)
                              }
                              sx={{
                                border:
                                  selectedEmployee === employee.summary.empCode
                                    ? 2
                                    : 1,
                                borderColor:
                                  selectedEmployee === employee.summary.empCode
                                    ? "#0052CC"
                                    : "#DFE1E6",
                                m: 1,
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
                                {getEmployeeAvatar(employee.employeeName)}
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
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      {employee.summary.empCode}
                                    </Typography>
                                    <Box
                                      sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                      }}
                                    >
                                      
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                      >
                                        {employee.summary.presentDays}/
                                        {employee.summary.totalDays} days
                                      </Typography>
                                    </Box>
                                  </Stack>
                                }
                              />
                            </ListItem>
                          ))}
                        </List>
                        <Divider />
                        <TablePagination
                          component="div"
                          count={filteredEmployees.length}
                          page={page}
                          onPageChange={(e, newPage) => setPage(newPage)}
                          rowsPerPage={rowsPerPage}
                          onRowsPerPageChange={(e) => {
                            setRowsPerPage(parseInt(e.target.value, 10));
                            setPage(0);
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
                    </JiraCard>
                  </Grid>

                  {/* Employee Details Panel */}
                  <Grid item xs={12} lg={7}>
                    <JiraCard variant="outlined">
                      <CardContent sx={{ p: 3 }}>
                        {selectedEmployee && groupedData[selectedEmployee] ? (
                          <Box>
                            {/* Employee Profile Header */}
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
                                  {groupedData[selectedEmployee].employeeName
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
                                  {groupedData[selectedEmployee].employeeName}
                                </Typography>
                                <Typography
                                  variant="body1"
                                  color="text.secondary"
                                  gutterBottom
                                >
                                  Employee Code: {selectedEmployee}
                                </Typography>
                              </Box>
                            </Box>

                            {/* Key Metrics Grid */}
                            <Grid container spacing={2} sx={{ mb: 4 }}>
                              <Grid item xs={6} md={3}>
                                <Paper
                                  sx={{
                                    p: 2.5,
                                    textAlign: "center",
                                    bgcolor: alpha("#36B37E", 0.1),
                                    border: "1px solid #36B37E",
                                    borderRadius: "8px",
                                  }}
                                >
                                  <Typography
                                    variant="h3"
                                    sx={{
                                      color: "#36B37E",
                                      fontWeight: 700,
                                      mb: 1,
                                    }}
                                  >
                                    {
                                      groupedData[selectedEmployee].summary
                                        .presentDays
                                    }
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    sx={{ color: "#006644", fontWeight: 500 }}
                                  >
                                    Present Days
                                  </Typography>
                                </Paper>
                              </Grid>
                              <Grid item xs={6} md={3}>
                                <Paper
                                  sx={{
                                    p: 2.5,
                                    textAlign: "center",
                                    bgcolor: alpha("#DE350B", 0.1),
                                    border: "1px solid #DE350B",
                                    borderRadius: "8px",
                                  }}
                                >
                                  <Typography
                                    variant="h3"
                                    sx={{
                                      color: "#DE350B",
                                      fontWeight: 700,
                                      mb: 1,
                                    }}
                                  >
                                    {
                                      groupedData[selectedEmployee].summary
                                        .absentDays
                                    }
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    sx={{ color: "#BF2600", fontWeight: 500 }}
                                  >
                                    Absent Days
                                  </Typography>
                                </Paper>
                              </Grid>
                              <Grid item xs={6} md={3}>
                                <Paper
                                  sx={{
                                    p: 2.5,
                                    textAlign: "center",
                                    bgcolor: alpha("#0052CC", 0.1),
                                    border: "1px solid #0052CC",
                                    borderRadius: "8px",
                                  }}
                                >
                                  <Typography
                                    variant="h3"
                                    sx={{
                                      color: "#0052CC",
                                      fontWeight: 700,
                                      mb: 1,
                                    }}
                                  >
                                    {formatHoursMinutes(
                                      groupedData[selectedEmployee].summary
                                        .totalWorkHours
                                    )}
                                  </Typography>

                                  <Typography
                                    variant="body2"
                                    sx={{ color: "#0747A6", fontWeight: 500 }}
                                  >
                                    Total Hours
                                  </Typography>
                                </Paper>
                              </Grid>
                              <Grid item xs={6} md={3}>
                                <Paper
                                  sx={{
                                    p: 2.5,
                                    textAlign: "center",
                                    bgcolor: alpha("#FF8B00", 0.1),
                                    border: "1px solid #FF8B00",
                                    borderRadius: "8px",
                                  }}
                                >
                                  <Typography
                                    variant="h3"
                                    sx={{
                                      color: "#FF8B00",
                                      fontWeight: 700,
                                      mb: 1,
                                    }}
                                  >
                                    {
                                      groupedData[selectedEmployee].summary
                                        .halfDays
                                    }
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    sx={{ color: "#974F00", fontWeight: 500 }}
                                  >
                                    Half Days
                                  </Typography>
                                </Paper>
                              </Grid>
                            </Grid>

                            {/* Attendance Records Table */}
                            <Box>
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  mb: 2,
                                }}
                              >
                                <Typography
                                  variant="h6"
                                  sx={{ fontWeight: 600, color: "#172B4D" }}
                                >
                                  Detailed Attendance Records
                                </Typography>
                                <JiraButton
                                  variant="outlined"
                                  size="small"
                                  startIcon={<GetAppIcon />}
                                  onClick={() => {
                                    const employeeData = groupedData[
                                      selectedEmployee
                                    ].records.map((record) => ({
                                      Date: formatDate(record.attDate),
                                      "In Time": record.inTime,
                                      "Out Time": record.outTime,
                                      "Calculated Out":
                                        record.calculatedOutTime,
                                      "Work Duration": record.calculatedWorkDur,
                                      "Late By": record.lateBy,
                                      Status: record.status,
                                      // 'Extra Hours': ExtraHours,
                                      // 'Pending Hours': PendingHours,
                                      // 'Total Duration' : TotalDuration,
                                    }));
                                    const ws =
                                      XLSX.utils.json_to_sheet(employeeData);
                                    const wb = XLSX.utils.book_new();
                                    XLSX.utils.book_append_sheet(
                                      wb,
                                      ws,
                                      "Employee Records"
                                    );
                                    XLSX.writeFile(
                                      wb,
                                      `${groupedData[selectedEmployee].employeeName}_attendance.xlsx`
                                    );
                                  }}
                                >
                                  Export Records
                                </JiraButton>
                              </Box>
                              <TableContainer
                                component={Paper}
                                variant="outlined"
                                sx={{
                                  maxHeight: 400,
                                  border: "1px solid #DFE1E6",
                                  borderRadius: "8px",
                                }}
                              >
                                <Table stickyHeader size="small">
                                  <TableHead>
                                    <TableRow>
                                      <TableCell
                                        sx={{
                                          fontWeight: 600,
                                          bgcolor: "#F4F5F7",
                                          color: "#172B4D",
                                        }}
                                      >
                                        Date
                                      </TableCell>
                                      <TableCell
                                        sx={{
                                          fontWeight: 600,
                                          bgcolor: "#F4F5F7",
                                          color: "#172B4D",
                                        }}
                                      >
                                        Intime
                                      </TableCell>
                                      <TableCell
                                        sx={{
                                          fontWeight: 600,
                                          bgcolor: "#F4F5F7",
                                          color: "#172B4D",
                                        }}
                                      >
                                        outTime
                                      </TableCell>
                                      <TableCell
                                        sx={{
                                          fontWeight: 600,
                                          bgcolor: "#F4F5F7",
                                          color: "#172B4D",
                                        }}
                                      >
                                        Duration
                                      </TableCell>
                                      <TableCell
                                        sx={{
                                          fontWeight: 600,
                                          bgcolor: "#F4F5F7",
                                          color: "#172B4D",
                                        }}
                                      >
                                        Late By
                                      </TableCell>
                                      <TableCell
                                        sx={{
                                          fontWeight: 600,
                                          bgcolor: "#F4F5F7",
                                          color: "#172B4D",
                                        }}
                                      >
                                        Status
                                      </TableCell>
                                      <TableCell
                                        sx={{
                                          fontWeight: 600,
                                          bgcolor: "#F4F5F7",
                                          color: "#172B4D",
                                        }}
                                      >
                                        ExtraHours
                                      </TableCell>
                                      <TableCell
                                        sx={{
                                          fontWeight: 600,
                                          bgcolor: "#F4F5F7",
                                          color: "#172B4D",
                                        }}
                                      >
                                        PendingHours
                                      </TableCell>
                                      <TableCell
                                        sx={{
                                          fontWeight: 600,
                                          bgcolor: "#F4F5F7",
                                          color: "#172B4D",
                                        }}
                                      >
                                        TotalDuration
                                      </TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {groupedData[selectedEmployee].records
                                      .sort(
                                        (a, b) =>
                                          new Date(a.attDate) -
                                          new Date(b.attDate)
                                      )
                                      .map((record, index) => (
                                        <TableRow
                                          key={index}
                                          sx={{
                                            "&:nth-of-type(odd)": {
                                              bgcolor: "#FAFBFC",
                                            },
                                            "&:hover": {
                                              bgcolor: alpha("#0052CC", 0.05),
                                              cursor: "pointer",
                                            },
                                            transition:
                                              "background-color 0.2s ease",
                                          }}
                                        >
                                          <TableCell sx={{ fontWeight: 500 }}>
                                            {formatDate(record.attDate)}
                                          </TableCell>
                                          <TableCell>
                                            <Typography
                                              variant="body2"
                                              color={
                                                record.inTime
                                                  ? "text.primary"
                                                  : "text.secondary"
                                              }
                                            >
                                              {record.inTime || "-"}
                                            </Typography>
                                          </TableCell>
                                          <TableCell>
                                            <Typography
                                              variant="body2"
                                              color={
                                                record.outTime
                                                  ? "text.primary"
                                                  : "text.secondary"
                                              }
                                            >
                                              {record.outTime || "-"}
                                            </Typography>
                                          </TableCell>

                                          <TableCell>
                                            <Chip
                                              label={
                                                calTotalWorkDur(
                                                  record.calculatedWorkDur
                                                ) || "00:00"
                                              }
                                              size="small"
                                              color={
                                                timeToMinutes(
                                                  record.calculatedWorkDur
                                                ) >= 480
                                                  ? "success"
                                                  : "warning"
                                              }
                                              variant="outlined"
                                              sx={{ fontSize: "12px" }}
                                            />
                                          </TableCell>
                                          <TableCell>
                                            <Typography
                                              variant="body2"
                                              color={
                                                timeToMinutes(record.lateBy) > 0
                                                  ? "error"
                                                  : "text.secondary"
                                              }
                                              sx={{
                                                fontWeight:
                                                  timeToMinutes(record.lateBy) >
                                                  0
                                                    ? 600
                                                    : 400,
                                              }}
                                            >
                                              {record.lateBy || "00:00"}
                                            </Typography>
                                          </TableCell>
                                          <TableCell>
                                            {getStatusChip(record.status)}
                                          </TableCell>
                                          <TableCell>
                                            <Typography variant="body2">
                                              {
                                                getExtraAndPendingHours(
                                                  record.calculatedWorkDur,
                                                  record.status,
                                                  record.inTime,
                                                  record.outTime
                                                ).extraHours
                                              }
                                            </Typography>
                                          </TableCell>

                                          <TableCell>
                                            <Typography variant="body2">
                                              {
                                                getExtraAndPendingHours(
                                                  record.calculatedWorkDur,
                                                  record.status,
                                                  record.inTime,
                                                  record.outTime
                                                ).pendingHours
                                              }
                                            </Typography>
                                          </TableCell>
                                          <TableCell>
                                            <Chip
                                              label={record.calculatedWorkDur}
                                              size="small"
                                              color="info"
                                              variant="filled"
                                              sx={{
                                                fontSize: "12px",
                                                fontWeight: 600,
                                              }}
                                            />
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                  </TableBody>
                                </Table>
                              </TableContainer>
                            </Box>
                          </Box>
                        ) : (
                          <Box
                            sx={{
                              textAlign: "center",
                              py: 8,
                              color: "text.secondary",
                            }}
                          >
                            <PersonIcon />
                            <Typography
                              variant="h5"
                              gutterBottom
                              sx={{ mt: 2, color: "#5E6C84" }}
                            >
                              Select an Employee
                            </Typography>
                            <Typography variant="body1">
                              Choose an employee from the list to view detailed
                              attendance records and performance insights
                            </Typography>
                          </Box>
                        )}
                      </CardContent>
                    </JiraCard>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Analytics Dashboard Tab */}
            {activeTab === 1 && (
              <Box sx={{ p: 3 }}>
                <Grid container spacing={3}>
                  {/* Overall Statistics */}
                  <Grid item xs={12}>
                    <Typography
                      variant="h5"
                      gutterBottom
                      sx={{ fontWeight: 600, color: "#172B4D", mb: 3 }}
                    >
                      Organization Analytics Overview
                    </Typography>
                  </Grid>

                  {/* Summary Table */}
                  <Grid item xs={12}>
                    <JiraCard>
                      <CardHeader
                        title="Complete Employee Summary"
                        subheader="Comprehensive overview of all employee attendance metrics"
                        avatar={<AssignmentIcon />}
                        action={
                          <JiraButton
                            variant="outlined"
                            startIcon={<GetAppIcon />}
                            onClick={exportToExcel}
                          >
                            Export Summary
                          </JiraButton>
                        }
                      />
                      <CardContent sx={{ p: 0 }}>
                        <TableContainer sx={{ maxHeight: 600 }}>
                          <Table stickyHeader>
                            <TableHead>
                              <TableRow>
                                <TableCell
                                  sx={{ fontWeight: 600, bgcolor: "#F4F5F7" }}
                                >
                                  S.No
                                </TableCell>
                                <TableCell
                                  sx={{ fontWeight: 600, bgcolor: "#F4F5F7" }}
                                >
                                  Employee
                                </TableCell>
                                <TableCell
                                  sx={{ fontWeight: 600, bgcolor: "#F4F5F7" }}
                                >
                                  Code
                                </TableCell>
                                <TableCell
                                  sx={{ fontWeight: 600, bgcolor: "#F4F5F7" }}
                                  align="center"
                                >
                                  Present Days
                                </TableCell>
                                <TableCell
                                  sx={{ fontWeight: 600, bgcolor: "#F4F5F7" }}
                                  align="center"
                                >
                                  Absent Days
                                </TableCell>
                                <TableCell
                                  sx={{ fontWeight: 600, bgcolor: "#F4F5F7" }}
                                  align="center"
                                >
                                  Total Hours
                                </TableCell>
                                <TableCell
                                  sx={{ fontWeight: 600, bgcolor: "#F4F5F7" }}
                                  align="center"
                                >
                                  Total ExtraHours
                                </TableCell>
                                <TableCell
                                  sx={{ fontWeight: 600, bgcolor: "#F4F5F7" }}
                                  align="center"
                                >
                                  Total Pendinghours
                                </TableCell>
                                <TableCell
                                  sx={{ fontWeight: 600, bgcolor: "#F4F5F7" }}
                                  align="center"
                                >
                                  Shortfall
                                </TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {Object.values(groupedData)
                                .sort(
                                  (a, b) =>
                                    b.summary.attendanceRate -
                                    a.summary.attendanceRate
                                )
                                .map((employee, i) => (
                                  <TableRow
                                    key={employee.summary.empCode}
                                    hover
                                    sx={{
                                      cursor: "pointer",
                                      "&:hover": {
                                        bgcolor: alpha("#0052CC", 0.05),
                                      },
                                    }}
                                    onClick={() => {
                                      setSelectedEmployee(
                                        employee.summary.empCode
                                      );
                                      setActiveTab(0);
                                    }}
                                  >
                                    <TableCell>{i + 1}</TableCell>
                                    <TableCell>
                                      <Box
                                        sx={{
                                          display: "flex",
                                          alignItems: "center",
                                          gap: 2,
                                        }}
                                      >
                                        {getEmployeeAvatar(
                                          employee.employeeName
                                        )}
                                        <Typography
                                          variant="body2"
                                          sx={{ fontWeight: 600 }}
                                        >
                                          {employee.employeeName}
                                        </Typography>
                                      </Box>
                                    </TableCell>
                                    <TableCell>
                                      <Typography
                                        variant="body2"
                                        color="text.secondary"
                                      >
                                        {employee.summary.empCode}
                                      </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                      <Typography
                                        variant="body2"
                                        color="success.main"
                                        sx={{ fontWeight: 600 }}
                                      >
                                        {employee.summary.presentDays}
                                      </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                      <Typography
                                        variant="body2"
                                        color={
                                          employee.summary.absentDays > 0
                                            ? "error.main"
                                            : "text.secondary"
                                        }
                                        sx={{
                                          fontWeight:
                                            employee.summary.absentDays > 0
                                              ? 600
                                              : 400,
                                        }}
                                      >
                                        {employee.summary.absentDays}
                                      </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                      <Typography
                                        variant="body2"
                                        sx={{ fontWeight: 600 }}
                                      >
                                        {formatToHHMM(
                                          employee.summary.totalWorkHours
                                        )}{" "}
                                        /{" "}
                                        {formatToHHMM(
                                          employee.summary.presentDays * 8
                                        )}
                                      </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                      <Typography
                                        variant="body2"
                                        color={
                                          employee.summary.totalExtraMinutes > 0
                                            ? "success.main"
                                            : "text.secondary"
                                        }
                                        sx={{
                                          fontWeight:
                                            employee.summary.totalExtraMinutes >
                                            0
                                              ? 600
                                              : 400,
                                        }}
                                      >
                                        {employee.summary.totalExtraHours}
                                      </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                      <Typography
                                        variant="body2"
                                        color={
                                          employee.summary.presentDays * 8 -
                                            employee.summary.totalWorkHours <
                                          0
                                            ? "success.main"
                                            : "warning.main"
                                        }
                                        sx={{
                                          fontWeight:
                                            employee.summary.presentDays * 8 -
                                              employee.summary
                                                .totalWorkHours !==
                                            0
                                              ? 600
                                              : 400,
                                        }}
                                      >
                                        {(() => {
                                          const pending =
                                            employee.summary.presentDays * 8 -
                                            employee.summary.totalWorkHours;
                                          return pending <= 0
                                            ? "00:00"
                                            : formatToHHMM(pending);
                                        })()}
                                      </Typography>
                                    </TableCell>
                                    <TableCell align="center">
                                      <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ fontWeight: 500 }}
                                      >
                                        
                                        {(() => {
                                          const pending =
                                            employee.summary.presentDays * 8 -
                                            employee.summary.totalWorkHours;

                                          const extraMinutes = timeToMinutes(
                                            employee.summary.totalExtraHours
                                          );
                                          const pendingMinutes = timeToMinutes(
                                            formatToHHMM(pending)
                                          );

                                          if (
                                            pending <= 0 ||
                                            pendingMinutes <= extraMinutes
                                          ) {
                                            return minutesToTime(0); // shortfall = 0
                                          }

                                          return minutesToTime(
                                            Math.abs(
                                              extraMinutes - pendingMinutes
                                            )
                                          );
                                        })()}
                                      </Typography>
                                    </TableCell>
                                  </TableRow>
                                ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </CardContent>
                    </JiraCard>
                  </Grid>
                </Grid>
              </Box>
            )}
          </JiraCard>
        )}
      </Container>
    </StyledBox>
  );
};

export default AttendanceReportApp;
