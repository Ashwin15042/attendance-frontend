export const STATUS_CONFIG = {
  Present: { color: 'success', label: 'Present', priority: 1 },
  'WeeklyOff Present': { color: 'info', label: 'WO Present', priority: 2 },
  '½Present': { color: 'warning', label: 'Half Day', priority: 3 },
  'WeeklyOff ½Present': { color: 'warning', label: 'WO Half', priority: 4 },
  Absent: { color: 'error', label: 'Absent', priority: 5 },
  WeeklyOff: { color: 'default', label: 'Weekly Off', priority: 6 },
};

export const DRAWER_WIDTH = 240;

export const NAVIGATION_ITEMS = [
  {
    text: 'Dashboard',
    icon: '',
    path: '/dashboard',
  },
  {
    text: 'Employees',
    icon: '',
    path: '/employees',
  },
  {
    text: 'Analytics',
    icon: '',
    path: '/analytics',
  },
  // {
  //   text: 'Leave Management',
  //   path:'/leave'
  // }
];

export const COLORS = {
  primary: '#0052CC',
  secondary: '#36B37E',
  error: '#DE350B',
  warning: '#FF8B00',
  info: '#4C9AFF',
  success: '#36B37E',
  background: '#F4F5F7',
  paper: '#FFFFFF',
  border: '#DFE1E6',
  textPrimary: '#172B4D',
  textSecondary: '#5E6C84',
};