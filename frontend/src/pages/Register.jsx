import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Tabs,
  Tab,
  MenuItem,
} from '@mui/material';
import Navbar from '../components/Navbar';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [roleTab, setRoleTab] = useState(0); // 0 = Patient, 1 = Doctor
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    specialization: '',
    qualification: '',
    experience: '',
    location: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTabChange = (event, newValue) => {
    setRoleTab(newValue);
    setError('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const payload = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: roleTab === 0 ? 'patient' : 'doctor',
      phone: formData.phone,
    };

    if (roleTab === 1) {
      payload.specialization = formData.specialization;
      payload.qualification = formData.qualification;
      payload.experience = parseInt(formData.experience) || 0;
      payload.location = formData.location;
    }

    try {
      await register(payload);
      if (roleTab === 0) navigate('/patient/dashboard');
      else navigate('/doctor/dashboard');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Registration failed. Check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ width: '100%', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />
      <Container maxWidth="sm" sx={{ pt: 16, pb: 8 }}>
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h4" align="center" fontWeight={700} gutterBottom sx={{ fontFamily: 'Outfit, sans-serif' }}>
            Create Account
          </Typography>
          <Tabs value={roleTab} onChange={handleTabChange} centered sx={{ mb: 3 }}>
            <Tab label="Register as Patient" />
            <Tab label="Register as Doctor" />
          </Tabs>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <Box display="flex" flexDirection="column" gap={2}>
              <TextField
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                fullWidth
                required
              />
              <TextField
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                fullWidth
                required
              />
              <TextField
                label="Password (min 6 characters)"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                fullWidth
                required
              />
              <TextField
                label="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                fullWidth
              />

              {roleTab === 1 && (
                <>
                  <TextField
                    select
                    label="Specialization"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    fullWidth
                    required
                  >
                    {['Cardiology', 'Dermatology', 'Pediatrics', 'Orthopedics', 'Neurology'].map((spec) => (
                      <MenuItem key={spec} value={spec}>{spec}</MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    label="Qualifications (e.g. MD, MBBS)"
                    name="qualification"
                    value={formData.qualification}
                    onChange={handleChange}
                    fullWidth
                    required
                  />
                  <TextField
                    label="Years of Experience"
                    name="experience"
                    type="number"
                    value={formData.experience}
                    onChange={handleChange}
                    fullWidth
                  />
                  <TextField
                    label="Location City"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    fullWidth
                  />
                </>
              )}

              <Button type="submit" variant="contained" size="large" fullWidth disabled={loading}>
                {loading ? 'Creating Account...' : 'Sign Up'}
              </Button>
            </Box>
          </form>

          <Box mt={3} textAlign="center">
            <Typography variant="body2" color="text.secondary">
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#1976d2', fontWeight: 600 }}>
                Sign in here
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Register;
