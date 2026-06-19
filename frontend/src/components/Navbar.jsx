import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Box,
  Menu,
  MenuItem,
  Avatar,
  Badge,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  LocalActivity as ActivityIcon,
} from '@mui/icons-material';

const Navbar = ({ onSidebarToggle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleClose();
    await logout();
    navigate('/');
  };

  const handleProfileRedirect = () => {
    handleClose();
    if (user?.role === 'patient') navigate('/patient/profile');
    else if (user?.role === 'doctor') navigate('/doctor/appointments'); // redirects to profile edit in tabs usually
    else navigate('/admin/dashboard');
  };

  const getUserInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
  };

  return (
    <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Box display="flex" alignItems="center" gap={1}>
          {user && (
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={onSidebarToggle}
              sx={{ mr: 1, display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography
            variant="h6"
            component={Link}
            to="/"
            sx={{
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 700,
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
            }}
          >
            <span>🏥</span>
            <span style={{ color: '#1e293b' }}>Care</span>
            <span style={{ color: '#1976d2' }}>Sync</span>
          </Typography>
        </Box>

        <Box display="flex" alignItems="center" gap={2}>
          <Button component={Link} to="/doctors" color="inherit" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
            Find Doctors
          </Button>
          <Button component={Link} to="/about" color="inherit" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
            About
          </Button>

          {user ? (
            <Box display="flex" alignItems="center" gap={1.5}>
              <IconButton color="inherit">
                <Badge badgeContent={3} color="error">
                  <NotificationsIcon color="action" />
                </Badge>
              </IconButton>
              <IconButton
                size="large"
                aria-label="account of current user"
                aria-controls="menu-appbar"
                aria-haspopup="true"
                onClick={handleMenu}
                color="inherit"
                sx={{ p: 0.5 }}
              >
                <Avatar sx={{ bgcolor: 'secondary.main', width: 36, height: 36, fontSize: '0.9rem', fontWeight: 600 }}>
                  {getUserInitials(user.name)}
                </Avatar>
              </IconButton>
              <Menu
                id="menu-appbar"
                anchorEl={anchorEl}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right',
                }}
                keepMounted
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                open={Boolean(anchorEl)}
                onClose={handleClose}
              >
                <MenuItem onClick={handleProfileRedirect}>My Account</MenuItem>
                <MenuItem onClick={handleLogout}>Logout</MenuItem>
              </Menu>
            </Box>
          ) : (
            <Box display="flex" gap={1}>
              <Button component={Link} to="/login" variant="outlined" size="small">
                Login
              </Button>
              <Button component={Link} to="/register" variant="contained" size="small">
                Register
              </Button>
            </Box>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
