import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Box,
  MenuItem,
} from '@mui/material';
import DashboardLayout from '../components/DashboardLayout';
import patientService from '../services/patientService';
import Toast from '../components/Toast';

const PatientProfile = () => {
  const { user, profile, updateLocalProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: profile?.phone || '',
    dob: profile?.dob || '',
    gender: profile?.gender || 'other',
    address: profile?.address || '',
    medical_history: profile?.medical_history || '',
  });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await patientService.updatePatient(profile.id, formData);
      updateLocalProfile(response.patient);
      setToast({ open: true, message: 'Profile updated successfully!', severity: 'success' });
    } catch (err) {
      console.error(err);
      setToast({ open: true, message: err.response?.data?.error || 'Failed to update profile.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <Typography variant="h4" fontWeight={700} mb={3} sx={{ fontFamily: 'Outfit, sans-serif' }}>
        My Profile
      </Typography>

      <Paper sx={{ p: 4, borderRadius: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Email Address"
                name="email"
                value={formData.email}
                fullWidth
                disabled
                helperText="Email cannot be changed."
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Date of Birth"
                name="dob"
                type="date"
                value={formData.dob}
                onChange={handleChange}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                label="Gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                fullWidth
              >
                <MenuItem value="male">Male</MenuItem>
                <MenuItem value="female">Female</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                fullWidth
                multiline
                rows={2}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Medical History / Allergies"
                name="medical_history"
                value={formData.medical_history}
                onChange={handleChange}
                fullWidth
                multiline
                rows={4}
                placeholder="Mention any prior chronic conditions, active prescriptions, drug allergies, or general medical notes."
              />
            </Grid>
            <Grid item xs={12} display="flex" justifyContent="flex-end">
              <Button type="submit" variant="contained" size="large" disabled={loading}>
                {loading ? 'Saving Changes...' : 'Save Profile'}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>

      <Toast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={() => setToast({ ...toast, open: false })}
      />
    </DashboardLayout>
  );
};

export default PatientProfile;
