import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  IconButton,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { DRAWER_WIDTH, NAVIGATION_ITEMS } from '../Utilis/Constants';

const StyledDrawer = styled(Drawer)(({ theme }) => ({
  width: DRAWER_WIDTH,
  flexShrink: 0,
  whiteSpace: 'nowrap',
  boxSizing: 'border-box',
  '& .MuiDrawer-paper': {
    width: DRAWER_WIDTH,
    boxSizing: 'border-box',
    backgroundColor: '#FAFBFC',
    borderRight: '1px solid #DFE1E6',
  },
}));

const CloseIcon = () => <span style={{ fontSize: '24px' }}>✕</span>;

export default function Sidebar({ open, onDrawerClose }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <StyledDrawer variant="persistent" anchor="left" open={open}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          padding: '16px',
          justifyContent: 'space-between',
          minHeight: '64px',
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, color: '#172B4D' }}>
          Attendance
        </Typography>
        {/* <IconButton onClick={onDrawerClose}>
          <CloseIcon />
        </IconButton> */}
      </Box>
      
      <Divider />
      
      <List sx={{ px: 1, py: 2 }}>
        {NAVIGATION_ITEMS.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
            <ListItemButton
              onClick={() => handleNavigation(item.path)}
              selected={location.pathname === item.path}
              sx={{
                borderRadius: '6px',
                mx: 1,
                '&.Mui-selected': {
                  backgroundColor: '#E6F4FF',
                  borderLeft: '3px solid #0052CC',
                  '&:hover': {
                    backgroundColor: '#E6F4FF',
                  },
                },
                '&:hover': {
                  backgroundColor: '#F4F5F7',
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 36,
                  color: location.pathname === item.path ? '#0052CC' : '#5E6C84',
                }}
              >
                <span style={{ fontSize: '20px' }}>{item.icon}</span>
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                sx={{
                  '& .MuiListItemText-primary': {
                    fontWeight: location.pathname === item.path ? 600 : 500,
                    color: location.pathname === item.path ? '#0052CC' : '#172B4D',
                  },
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </StyledDrawer>
  );
}
