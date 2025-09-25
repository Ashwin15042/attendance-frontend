import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
} from '@mui/material';
import { styled } from '@mui/material/styles';

// Styled Components
const LoginContainer = styled(Box)({
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#F4F5F7',
  padding: '20px',
});

const LoginCard = styled(Card)({
  width: '100%',
  maxWidth: '400px',
  padding: '20px',
  borderRadius: '8px',
  border: '1px solid #DFE1E6',
  boxShadow: '0 4px 8px rgba(9,30,66,0.25)',
});

const LoginButton = styled(Button)({
  height: '48px',
  fontSize: '16px',
  fontWeight: 600,
  textTransform: 'none',
  backgroundColor: '#0052CC',
  '&:hover': {
    backgroundColor: '#0747A6',
  },
});

// Simple icons using text
const UserIcon = () => <span style={{ fontSize: '18px', color: '#5E6C84' }}></span>;
const LockIcon = () => <span style={{ fontSize: '18px', color: '#5E6C84' }}></span>;
const EyeIcon = () => <span style={{ fontSize: '16px', color: '#5E6C84' }}></span>;
const EyeOffIcon = () => <span style={{ fontSize: '16px', color: '#5E6C84' }}></span>;

const SimpleLogin = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Demo credentials
  const validCredentials = {
    username: 'admin',
    password: '123456',
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (
        formData.username === validCredentials.username && 
        formData.password === validCredentials.password
      ) {
        // Store simple auth token
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('username', formData.username);
        
        // Call parent login handler
        onLogin({
          username: formData.username,
          name: 'Administrator',
        });
      } else {
        setError('Invalid username or password');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LoginContainer>
      <LoginCard>
        <CardContent>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography variant="h4" sx={{ fontWeight: 600, color: '#172B4D', mb: 1 }}>
              Login
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Attendance Management System
            </Typography>
          </Box>

          <form onSubmit={handleSubmit}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {error && (
                <Alert severity="error">
                  {error}
                </Alert>
              )}

              <TextField
                fullWidth
                label="Username"
                value={formData.username}
                onChange={(e) => handleChange('username', e.target.value)}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <UserIcon />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': {
                      borderColor: '#0052CC',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#0052CC',
                    },
                  },
                }}
              />

              <TextField
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => handleChange('password', e.target.value)}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '&:hover fieldset': {
                      borderColor: '#0052CC',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#0052CC',
                    },
                  },
                }}
              />

              <LoginButton
                type="submit"
                fullWidth
                variant="contained"
                disabled={isLoading || !formData.username || !formData.password}
              >
                {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Login'}
              </LoginButton>

              {/* Demo credentials hint */}
              <Box sx={{ textAlign: 'center', mt: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Demo: username: admin, password: 123456
                </Typography>
              </Box>
            </Box>
          </form>
        </CardContent>
      </LoginCard>
    </LoginContainer>
  );
};

export default Login;

