import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  IconButton,
  Link,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { applyLeave, getLeaveList, getLeaveBalance } from "../../api";

const StyledCard = styled(Card)({
  borderRadius: 8,
  border: "1px solid #DFE1E6",
  boxShadow: "0 1px 3px rgba(9,30,66,0.25)",
});

const LeaveButton = styled(Button)({
  backgroundColor: "#4C9AFF",
  color: "white",
  textTransform: "none",
  fontWeight: 600,
  borderRadius: 6,
  "&:hover": { backgroundColor: "#0052CC" },
});

const LeaveManagement: React.FC = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [balanceOpen, setBalanceOpen] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [leaveBalance, setLeaveBalance] = useState<any>({
    CL: { opening: 12, used: 0, pending: 0, balance: 12 },
    SL: { opening: 12, used: 0, pending: 0, balance: 12 },
    PL: { opening: 12, used: 0, pending: 0, balance: 12 },
  });

  const [loading, setLoading] = useState(false);

  const [leaveFormData, setLeaveFormData] = useState({
    leaveType: "",
    fromDate: null as Date | null,
    toDate: null as Date | null,
    fromDayType: "FULL_DAY",
    toDayType: "FULL_DAY",
    reason: "",
  });

  const leaveTypes = [
    { value: "CL", label: "Casual Leave (CL)" },
    { value: "SL", label: "Sick Leave (SL)" },
    { value: "PL", label: "Privilege Leave (PL)" },
  ];

  const dayTypes = [
    { value: "FULL_DAY", label: "Full Day" },
    { value: "FIRST_HALF", label: "First Half" },
    { value: "SECOND_HALF", label: "Second Half" },
  ];

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const data = await getLeaveList();
      setLeaveRequests(data);
    } catch (err) {
      console.error("Failed to fetch leave data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleInputChange = (field: string, value: any) => {
    setLeaveFormData((prev) => ({ ...prev, [field]: value }));
  };

  const openBalance = async () => {
    try {
      const data = await getLeaveBalance();

      if (!data || Object.keys(data).length === 0) {
        setBalanceOpen(true);
        return;
      }

      setLeaveBalance((prev: any) => ({
        CL: { ...prev.CL, ...data.CL },
        SL: { ...prev.SL, ...data.SL },
        PL: { ...prev.PL, ...data.PL },
      }));

      setBalanceOpen(true);
    } catch (err) {
      console.error("Failed to fetch leave balance:", err);
      alert("Could not fetch leave balance.");
    }
  };

  const handleSubmit = async () => {
    try {
      if (!leaveFormData.leaveType || !leaveFormData.fromDate) {
        alert("Please fill required fields.");
        return;
      }

      const payload = {
        leave_type: leaveFormData.leaveType,
        start_date: leaveFormData.fromDate.toISOString().split("T")[0],
        end_date: leaveFormData.toDate
          ? leaveFormData.toDate.toISOString().split("T")[0]
          : leaveFormData.fromDate.toISOString().split("T")[0],
        from_day_type: leaveFormData.fromDayType,
        to_day_type: leaveFormData.toDayType,
        reason: leaveFormData.reason,
      };

      await applyLeave(payload);
      await fetchLeaves();
      setOpenDialog(false);

      setLeaveFormData({
        leaveType: "",
        fromDate: null,
        toDate: null,
        fromDayType: "FULL_DAY",
        toDayType: "FULL_DAY",
        reason: "",
      });

      alert("Leave applied successfully.");
    } catch (err: any) {
      console.error("Failed to apply leave:", err);
      if (err?.response?.data) {
        alert("Server error: " + JSON.stringify(err.response.data));
      } else {
        alert("Error applying for leave.");
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "success";
      case "REJECTED":
        return "error";
      default:
        return "warning";
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            Leave Management
          </Typography>
          <Box>
            <Link
              component="button"
              underline="hover"
              onClick={openBalance}
              sx={{ mr: 2 }}
            >
              View Leave Balance
            </Link>
            <LeaveButton
              startIcon={<span>📅</span>}
              onClick={() => setOpenDialog(true)}
            >
              Apply Leave
            </LeaveButton>
          </Box>
        </Box>

        <StyledCard>
          <Tabs value={0}>
            <Tab label="Leave Requests" />
          </Tabs>
          <CardContent>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#F4F5F7" }}>
                    <TableCell>Date</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>From</TableCell>
                    <TableCell>To</TableCell>
                    <TableCell>Reason</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : leaveRequests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        No leave requests found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    leaveRequests.map((req) => (
                      <TableRow key={req.id} hover>
                        <TableCell>{req.created_at?.split("T")[0]}</TableCell>
                        <TableCell>{req.leave_type}</TableCell>
                        <TableCell>{req.from_date}</TableCell>
                        <TableCell>{req.to_date}</TableCell>
                        <TableCell>{req.reason}</TableCell>
                        <TableCell>
                          <Chip
                            label={req.status}
                            color={getStatusColor(req.status)}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </StyledCard>

        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          fullWidth
          maxWidth="md"
        >
          <DialogTitle>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <span style={{ fontSize: 20 }}>👤</span>
                <Typography sx={{ ml: 1 }}>Apply for Leave</Typography>
              </Box>
              <IconButton onClick={() => setOpenDialog(false)}>✕</IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={3}>
                <TextField
                  select
                  fullWidth
                  required
                  label="Type of Leave"
                  value={leaveFormData.leaveType}
                  onChange={(e) =>
                    handleInputChange("leaveType", e.target.value)
                  }
                >
                  {leaveTypes.map((t) => (
                    <MenuItem key={t.value} value={t.value}>
                      {t.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={3}>
                <DatePicker
                  label="From Date"
                  value={leaveFormData.fromDate}
                  onChange={(v) => handleInputChange("fromDate", v)}
                  renderInput={(params) => (
                    <TextField {...params} fullWidth required />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <DatePicker
                  label="To Date"
                  value={leaveFormData.toDate}
                  onChange={(v) => handleInputChange("toDate", v)}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <TextField
                  select
                  fullWidth
                  label="From Date Type"
                  value={leaveFormData.fromDayType}
                  onChange={(e) =>
                    handleInputChange("fromDayType", e.target.value)
                  }
                >
                  {dayTypes.map((dt) => (
                    <MenuItem key={dt.value} value={dt.value}>
                      {dt.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={3}>
                <TextField
                  select
                  fullWidth
                  label="To Date Type"
                  value={leaveFormData.toDayType}
                  onChange={(e) =>
                    handleInputChange("toDayType", e.target.value)
                  }
                >
                  {dayTypes.map((dt) => (
                    <MenuItem key={dt.value} value={dt.value}>
                      {dt.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  required
                  label="Reason"
                  value={leaveFormData.reason}
                  onChange={(e) => handleInputChange("reason", e.target.value)}
                />
              </Grid>
            </Grid>
          </DialogContent>

          <DialogActions sx={{ p: 3, justifyContent: "flex-end" }}>
            <Button
              variant="outlined"
              color="error"
              onClick={() => setOpenDialog(false)}
            >
              Cancel
            </Button>
            <Button variant="contained" color="success" onClick={handleSubmit}>
              Apply
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog
          open={balanceOpen}
          onClose={() => setBalanceOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Leave Balance</DialogTitle>
          <DialogContent>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Type</TableCell>
                    <TableCell>Opening</TableCell>
                    <TableCell>Used</TableCell>
                    <TableCell>Pending</TableCell>
                    <TableCell>Balance</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {["CL", "SL", "PL"].map((k) => (
                    <TableRow key={k}>
                      <TableCell>{k}</TableCell>

                      <TableCell>{leaveBalance?.[k]?.opening ?? 12}</TableCell>

                      <TableCell>{leaveBalance?.[k]?.used ?? 0}</TableCell>

                      <TableCell>{leaveBalance?.[k]?.pending ?? 0}</TableCell>

                      <TableCell>{leaveBalance?.[k]?.balance ?? 12}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setBalanceOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default LeaveManagement;
