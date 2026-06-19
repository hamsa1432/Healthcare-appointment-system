import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Typography, Button, Container, Grid, Card, CardContent } from '@mui/material';
import {
  CalendarMonth as CalendarIcon,
  Search as SearchIcon,
  Security as SecurityIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import Navbar from '../components/Navbar';

const Home = () => {
  return (
    <Box sx={{ width: '100%', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />
      <Box sx={{ pt: 12, pb: 8, background: 'linear-gradient(135deg, #e0f2fe 0%, #ffffff 100%)' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h2" component="h1" gutterBottom sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, color: 'text.primary', lineHeight: 1.2 }}>
                Your Health, <br />
                <span style={{ color: '#1976d2' }}>Simplified and Unified</span>
              </Typography>
              <Typography variant="h6" color="text.secondary" paragraph sx={{ fontWeight: 400, mb: 4 }}>
                Book appointments with top-rated medical professionals, manage your schedule, and access virtual care from a single, secure platform.
              </Typography>
              <Box display="flex" gap={2} flexWrap="wrap">
                <Button component={Link} to="/register" variant="contained" size="large">
                  Get Started
                </Button>
                <Button component={Link} to="/doctors" variant="outlined" size="large">
                  Find Doctors
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={6} display="flex" justifyContent="center">
              <Box sx={{ fontSize: '12rem', animation: 'pulse 3s infinite' }}>🏥</Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" align="center" gutterBottom sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, mb: 6 }}>
          Why Choose CareSync?
        </Typography>
        <Grid container spacing={4}>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ height: '100%', textAlign: 'center', p: 2 }}>
              <CardContent>
                <Box color="primary.main" fontSize="3rem" mb={2}>🔍</Box>
                <Typography variant="h5" fontWeight={600} gutterBottom>
                  Find the Right Care
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Search specialists based on hospital affiliations, medical credentials, specializations, and patient reviews.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ height: '100%', textAlign: 'center', p: 2 }}>
              <CardContent>
                <Box color="primary.main" fontSize="3rem" mb={2}>📅</Box>
                <Typography variant="h5" fontWeight={600} gutterBottom>
                  Instant Booking
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Choose convenient, real-time slots and receive instant email alerts and automated calendar reminders.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ height: '100%', textAlign: 'center', p: 2 }}>
              <CardContent>
                <Box color="primary.main" fontSize="3rem" mb={2}>🛡️</Box>
                <Typography variant="h5" fontWeight={600} gutterBottom>
                  Secure Records
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  All profiles, consultations, medical histories, and credentials are protected by state-of-the-art encryption standards.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Home;
