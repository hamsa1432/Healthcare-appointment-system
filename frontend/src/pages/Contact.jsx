import React, { useState } from 'react';
import { Container, Typography, Box, Grid, TextField, Button, Paper, Alert } from '@mui/material';
import Navbar from '../components/Navbar';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccess(true);
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <Box sx={{ width: '100%', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />
      <Container maxWidth="md" sx={{ pt: 12, pb: 8 }}>
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h3" gutterBottom sx={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, mb: 2, textAlign: 'center' }}>
            Contact CareSync Support
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph align="center" sx={{ mb: 4 }}>
            For system inquiries, billing assistance, or clinic integration partnerships, drop us a line below.
          </Typography>

          {success && (
            <Alert severity="success" sx={{ mb: 3 }}>
              Your inquiry has been submitted! Our healthcare administration team will contact you shortly.
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Message"
                  multiline
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} display="flex" justifyContent="center">
                <Button type="submit" variant="contained" size="large" sx={{ px: 6 }}>
                  Submit Inquiry
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default Contact;
