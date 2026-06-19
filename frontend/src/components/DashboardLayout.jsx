import React, { useState } from 'react';
import { Box, Toolbar } from '@mui/material';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const DashboardLayout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      <Navbar onSidebarToggle={handleDrawerToggle} />
      
      <Sidebar mobileOpen={mobileOpen} onDrawerToggle={handleDrawerToggle} />
      
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 3 },
          width: { md: `calc(100% - 260px)` },
          bgcolor: 'background.default',
        }}
      >
        <Toolbar /> {/* Spaces content below fixed Navbar */}
        <Box className="fade-in">
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardLayout;
