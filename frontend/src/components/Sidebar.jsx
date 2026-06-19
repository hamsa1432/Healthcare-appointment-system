import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
  Divider,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Person as PersonIcon,
  Search as SearchIcon,
  CalendarMonth as CalendarIcon,
  History as HistoryIcon,
  AccessTime as AccessTimeIcon,
  FolderShared as FolderIcon,
  AdminPanelSettings as AdminIcon,
  LocalHospital as HospitalIcon,
  TrendingUp as AnalyticsIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';

const drawerWidth = 260;

const Sidebar = ({ mobileOpen, onDrawerToggle }) => {
  const { user, logout } = useAuth();

  const getLinksByRole = (role) => {
    switch (role) {
      case 'patient':
        return [
          { text: 'Dashboard', path: '/patient/dashboard', icon: <DashboardIcon /> },
          { text: 'Search Doctors', path: '/patient/search-doctors', icon: <SearchIcon /> },
          { text: 'My Profile', path: '/patient/profile', icon: <PersonIcon /> },
          { text: 'Booking History', path: '/patient/history', icon: <HistoryIcon /> },
        ];
      case 'doctor':
        return [
          { text: 'Dashboard', path: '/doctor/dashboard', icon: <DashboardIcon /> },
          { text: 'Appointments', path: '/doctor/appointments', icon: <CalendarIcon /> },
          { text: 'Manage Availability', path: '/doctor/availability', icon: <AccessTimeIcon /> },
          { text: 'Patient Records', path: '/doctor/patients', icon: <FolderIcon /> },
        ];
      case 'admin':
        return [
          { text: 'Dashboard', path: '/admin/dashboard', icon: <AdminIcon /> },
          { text: 'Manage Doctors', path: '/admin/doctors', icon: <HospitalIcon /> },
          { text: 'Manage Patients', path: '/admin/patients', icon: <PersonIcon /> },
          { text: 'Manage Appointments', path: '/admin/appointments', icon: <CalendarIcon /> },
          { text: 'Analytics', path: '/admin/analytics', icon: <AnalyticsIcon /> },
        ];
      default:
        return [];
    }
  };

  const links = getLinksByRole(user?.role);

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <Box>
        <Toolbar /> {/* Spaces sidebar below Navbar */}
        <Divider sx={{ mb: 1 }} />
        <List sx={{ px: 1 }}>
          {links.map((link) => (
            <ListItem key={link.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={NavLink}
                to={link.path}
                onClick={onDrawerToggle}
                style={({ isActive }) => ({
                  borderRadius: '8px',
                  backgroundColor: isActive ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                  color: isActive ? '#1976d2' : '#64748b',
                })}
              >
                <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>{link.icon}</ListItemIcon>
                <ListItemText primary={link.text} primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 600 }} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      <Box sx={{ p: 1 }}>
        <Divider sx={{ mb: 1 }} />
        <ListItemButton onClick={logout} sx={{ borderRadius: '8px', color: 'error.main' }}>
          <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 600 }} />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{ keepMounted: true }} // Better open performance on mobile
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, borderRight: '1px solid rgba(226, 232, 240, 0.8)' },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, borderRight: '1px solid rgba(226, 232, 240, 0.8)' },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default Sidebar;
