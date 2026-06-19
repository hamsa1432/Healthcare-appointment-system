import React from 'react';
import { Container, Typography, Box, Grid, Card, CardContent } from '@mui/material';
import Navbar from '../components/Navbar';

const About = () => {
  return (
    <Box sx={{ width: '100%', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />
      <Container maxWidth="lg" sx={{ pt: 12, pb: 8 }}>
        <Typography variant="h3" gutterBottom sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, mb: 4, textAlign: 'center' }}>
          About CareSync
        </Typography>
        
        <Grid container spacing={4} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h5" color="primary" fontWeight={600} gutterBottom>
              Empowering Patients. Empowering Doctors.
            </Typography>
            <Typography variant="body1" paragraph color="text.secondary">
              CareSync is a state-of-the-art healthcare appointment booking engine designed to remove barriers to medical assistance. We believe scheduling a checkup should be as simple as booking a ride.
            </Typography>
            <Typography variant="body1" paragraph color="text.secondary">
              By bringing patients, doctors, and hospitals onto a single unified system, we eliminate scheduling conflicts, decrease waiting times, and enable seamless communication regarding healthcare routines.
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card sx={{ p: 2, bgcolor: 'rgba(25, 118, 210, 0.04)' }}>
              <CardContent>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Our Mission
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  To establish reliable connections between patients and certified medical experts across specializations, ensuring high availability and robust data privacy controls.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default About;
