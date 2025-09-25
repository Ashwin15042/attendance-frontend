import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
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
  Alert,
  Divider,
  IconButton,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Styled Components
const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: '8px',
  border: '1px solid #DFE1E6',
  boxShadow: '0 1px 3px rgba(9,30,66,0.25)',
}));

const LeaveButton = styled(Button)(({ theme }) => ({
  backgroundColor: '#4C9AFF',
  color: 'white',
  textTransform: 'none',
  fontWeight: 600,
  borderRadius: '6px',
  '&:hover': {
    backgroundColor: '#0052CC',
  },
}));

const StatusChip = styled(Chip)(({ variant }) => {
  const getStatusColor = () => {
    switch (variant) {
      case 'approved': return { bg: '#E6F7E1', color: '#006644', border: '#36B37E' };
      case 'pending': return { bg: '#FFF7E6', color: '#974F00', border: '#FF8B00' };
      case 'rejected': return { bg: '#FFEBEE', color: '#BF2600', border: '#DE350B' };
      default: return { bg: '#F4F5F7', color: '#5E6C84', border: '#DFE1E6' };
    }
  };
  const colors = getStatusColor();
  return {
    backgroundColor: colors.bg,
    color: colors.color,
    border: `1px solid ${colors.border}`,
    fontWeight: 500,
  };
});

// Icons as emoji
const CalendarIcon = () => <span style={{ fontSize: '20px' }}>📅</span>;
const CloseIcon = () => <span style={{ fontSize: '18px' }}>✕</span>;
const PersonIcon = () => <span style={{ fontSize: '20px' }}>👤</span>;

const LeaveManagement = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);
  const [leaveFormData, setLeaveFormData] = useState({
    leaveType: '',
    fromDate: null,
    toDate: null,
    fromDateType: 'full',
    toDateType: 'full',
    reason: '',
  });

  // Sample leave balance data
  const leaveBalance = [
    { type: 'CF', opening: 0, credit: 1, used: 1, balance: 0 },
    { type: 'CL', opening: 12, credit: 0, used: 8, balance: 4 },
    { type: 'SL', opening: 12, credit: 0, used: 3, balance: 9 },
    { type: 'EL', opening: 24, credit: 0, used: 24, balance: 0 },
    { type: 'ML', opening: 0, credit: 0, used: 0, balance: 0 },
  ];

  // Sample leave requests data
  const [leaveRequests, setLeaveRequests] = useState([
    {
      id: 1,
      requestDate: '2024-01-15',
      leaveType: 'CL',
      fromDate: '2024-01-20',
      toDate: '2024-01-22',
      days: 3,
      fromDayType: 'Full Day',
      toDayType: 'Full Day',
      reason: 'Personal work',
      status: 'approved'
    },
    {
      id: 2,
      requestDate: '2024-01-10',
      leaveType: 'SL',
      fromDate: '2024-01-12',
      toDate: '2024-01-12',
      days: 1,
      fromDayType: 'Full Day',
      toDayType: 'Full Day',
      reason: 'Medical checkup',
      status: 'pending'
    }
  ]);

  const leaveTypes = [
    { value: 'CL', label: 'Casual Leave (CL)' },
    { value: 'SL', label: 'Sick Leave (SL)' },
    { value: 'EL', label: 'Earned Leave (EL)' },
    { value: 'CF', label: 'Comp Off (CF)' },
    { value: 'ML', label: 'Maternity Leave (ML)' },
  ];

  const dayTypes = [
    { value: 'full', label: 'Full Day' },
    { value: 'first-half', label: 'First Half' },
    { value: 'second-half', label: 'Second Half' },
  ];

  const handleInputChange = (field, value) => {
    setLeaveFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const calculateLeaveDays = () => {
    if (!leaveFormData.fromDate || !leaveFormData.toDate) return 0;
    
    const from = new Date(leaveFormData.fromDate);
    const to = new Date(leaveFormData.toDate);
    const diffTime = Math.abs(to - from);
    let diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    // Adjust for half days
    if (leaveFormData.fromDateType !== 'full') diffDays -= 0.5;
    if (leaveFormData.toDateType !== 'full' && from.getTime() !== to.getTime()) diffDays -= 0.5;

    return Math.max(0, diffDays);
  };

  const handleSubmit = () => {
    const newRequest = {
      id: leaveRequests.length + 1,
      requestDate: new Date().toISOString().split('T')[0],
      leaveType: leaveFormData.leaveType,
      fromDate: leaveFormData.fromDate?.toISOString().split('T')[0],
      toDate: leaveFormData.toDate?.toISOString().split('T')[0],
      days: calculateLeaveDays(),
      fromDayType: dayTypes.find(t => t.value === leaveFormData.fromDateType)?.label,
      toDayType: dayTypes.find(t => t.value === leaveFormData.toDateType)?.label,
      reason: leaveFormData.reason,
      status: 'pending'
    };

    setLeaveRequests(prev => [newRequest, ...prev]);
    setOpenDialog(false);
    setLeaveFormData({
      leaveType: '',
      fromDate: null,
      toDate: null,
      fromDateType: 'full',
      toDateType: 'full',
      reason: '',
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'error';
      default: return 'default';
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: 3 }}>
        {/* Header with Leave Button */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, color: '#172B4D' }}>
            Leave Management
          </Typography>
          <LeaveButton
            startIcon={<CalendarIcon />}
            onClick={() => setOpenDialog(true)}
            size="large"
          >
            Apply Leave
          </LeaveButton>
        </Box>

        {/* Tabs */}
        <StyledCard sx={{ mb: 3 }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs 
              value={activeTab} 
              onChange={(e, newValue) => setActiveTab(newValue)}
              sx={{
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontWeight: 500,
                  fontSize: '14px',
                },
              }}
            >
              <Tab label="Leave Requests" />
              <Tab label="Leave Balance" />
              <Tab label="Leave Policy" />
            </Tabs>
          </Box>

          {/* Leave Requests Tab */}
          {activeTab === 0 && (
            <CardContent>
              <Box sx={{ mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  My Leave Requests
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Track your leave applications and their approval status
                </Typography>
              </Box>

              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#F4F5F7' }}>
                      <TableCell sx={{ fontWeight: 600 }}>Request Date</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Leave Type</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>From Date</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>To Date</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>No of Days</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>From Day Type</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>To Day Type</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Reason</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {leaveRequests.map((request) => (
                      <TableRow key={request.id} hover>
                        <TableCell>{request.requestDate}</TableCell>
                        <TableCell>
                          <Chip label={request.leaveType} size="small" color="primary" />
                        </TableCell>
                        <TableCell>{request.fromDate}</TableCell>
                        <TableCell>{request.toDate}</TableCell>
                        <TableCell>{request.days}</TableCell>
                        <TableCell>{request.fromDayType}</TableCell>
                        <TableCell>{request.toDayType}</TableCell>
                        <TableCell>{request.reason}</TableCell>
                        <TableCell>
                          <Chip
                            label={request.status.toUpperCase()}
                            color={getStatusColor(request.status)}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                    {leaveRequests.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={9} sx={{ textAlign: 'center', py: 4 }}>
                          <Typography color="text.secondary">
                            No leave requests found
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          )}

          {/* Leave Balance Tab */}
          {activeTab === 1 && (
            <CardContent>
              <Box sx={{ mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Leave Balance Overview
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Current leave balance and utilization details
                </Typography>
              </Box>

              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#F4F5F7' }}>
                      <TableCell sx={{ fontWeight: 600 }}>Leave Type</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Opening</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Credit</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Used</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Balance</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {leaveBalance.map((leave) => (
                      <TableRow key={leave.type} hover>
                        <TableCell>
                          <Typography sx={{ fontWeight: 600 }}>
                            {leave.type}
                          </Typography>
                        </TableCell>
                        <TableCell>{leave.opening}</TableCell>
                        <TableCell>{leave.credit}</TableCell>
                        <TableCell>
                          <Typography 
                            color={leave.used > 0 ? 'warning.main' : 'text.secondary'}
                            sx={{ fontWeight: leave.used > 0 ? 600 : 400 }}
                          >
                            {leave.used}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography 
                            color={leave.balance > 0 ? 'success.main' : 'text.secondary'}
                            sx={{ fontWeight: 600 }}
                          >
                            {leave.balance}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          )}

          {/* Leave Policy Tab */}
          {activeTab === 2 && (
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Leave Policy Guidelines
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 3, bgcolor: '#F8F9FA' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                      Leave Types
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography variant="body2"><strong>CL:</strong> Casual Leave - 12 days/year</Typography>
                      <Typography variant="body2"><strong>SL:</strong> Sick Leave - 12 days/year</Typography>
                      <Typography variant="body2"><strong>EL:</strong> Earned Leave - 24 days/year</Typography>
                      <Typography variant="body2"><strong>CF:</strong> Comp Off - As earned</Typography>
                      <Typography variant="body2"><strong>ML:</strong> Maternity Leave - 180 days</Typography>
                    </Box>
                  </Paper>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 3, bgcolor: '#F8F9FA' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                      Policy Guidelines
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography variant="body2">• Apply leave at least 1 day in advance</Typography>
                      <Typography variant="body2">• Sick leave requires medical certificate for 3+ days</Typography>
                      <Typography variant="body2">• Maximum 3 consecutive casual leaves</Typography>
                      <Typography variant="body2">• Comp off must be used within 90 days</Typography>
                      <Typography variant="body2">• Unused leave may be carried forward as per policy</Typography>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          )}
        </StyledCard>

        {/* Leave Application Dialog */}
        <Dialog 
          open={openDialog} 
          onClose={() => setOpenDialog(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PersonIcon />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Apply for Leave
                </Typography>
              </Box>
              <IconButton onClick={() => setOpenDialog(false)}>
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          
          <DialogContent dividers>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="primary" sx={{ textDecoration: 'underline', cursor: 'pointer' }}>
                View Leave Balance
              </Typography>
            </Box>

            <Grid container spacing={3}>
              {/* Leave Type */}
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Type Of Leave"
                  value={leaveFormData.leaveType}
                  onChange={(e) => handleInputChange('leaveType', e.target.value)}
                  required
                  size="medium"
                >
                  <MenuItem value="" disabled>
                    SELECT LEAVE TYPE
                  </MenuItem>
                  {leaveTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* Date Fields */}
              <Grid item xs={12} md={6}>
                <DatePicker
                  label="From Date"
                  value={leaveFormData.fromDate}
                  onChange={(newValue) => handleInputChange('fromDate', newValue)}
                  renderInput={(params) => (
                    <TextField {...params} fullWidth required />
                  )}
                  minDate={new Date()}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <DatePicker
                  label="To Date"
                  value={leaveFormData.toDate}
                  onChange={(newValue) => handleInputChange('toDate', newValue)}
                  renderInput={(params) => (
                    <TextField {...params} fullWidth required />
                  )}
                  minDate={leaveFormData.fromDate || new Date()}
                />
              </Grid>

              {/* Day Type Fields */}
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="From Date Type"
                  value={leaveFormData.fromDateType}
                  onChange={(e) => handleInputChange('fromDateType', e.target.value)}
                  required
                >
                  {dayTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  select
                  fullWidth
                  label="To Date Type"
                  value={leaveFormData.toDateType}
                  onChange={(e) => handleInputChange('toDateType', e.target.value)}
                  required
                >
                  {dayTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              {/* Calculated Days */}
              {leaveFormData.fromDate && leaveFormData.toDate && (
                <Grid item xs={12}>
                  <Alert severity="info">
                    <Typography variant="body2">
                      <strong>Total Leave Days: {calculateLeaveDays()}</strong>
                    </Typography>
                  </Alert>
                </Grid>
              )}

              {/* Reason */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Reason"
                  multiline
                  rows={4}
                  value={leaveFormData.reason}
                  onChange={(e) => handleInputChange('reason', e.target.value)}
                  required
                  placeholder="Please provide reason for leave application..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          
          <DialogActions sx={{ p: 3 }}>
            <Button 
              onClick={() => setOpenDialog(false)}
              variant="outlined"
              color="error"
              sx={{ textTransform: 'none', mr: 1 }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              variant="contained"
              color="success"
              sx={{ textTransform: 'none' }}
              disabled={!leaveFormData.leaveType || !leaveFormData.fromDate || !leaveFormData.toDate || !leaveFormData.reason}
            >
              Apply
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default LeaveManagement;