import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Typography, Grid, Button, Box, Alert, Card, CardContent } from '@mui/material';
import {
  CalendarMonth as CalendarIcon,
  Search as SearchIcon,
  CheckCircle as SuccessIcon,
  HourglassEmpty as PendingIcon,
} from '@mui/icons-material';
import DashboardLayout from '../components/DashboardLayout';
import StatsCard from '../components/StatsCard';
import AppointmentCard from '../components/AppointmentCard';
import appointmentService from '../services/appointmentService';
import ConfirmDialog from '../components/ConfirmDialog';
import Toast from '../components/Toast';

const PatientDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const navigate = useNavigate();

  const loadDashboardData = async () => {
    try {
      const data = await appointmentService.getAppointments({ per_page: 5 });
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleCancelClick = (id) => {
    setCancelId(id);
  };

  const handleCancelConfirm = async () => {
    try {
      await appointmentService.updateAppointment(cancelId, { status: 'cancelled' });
      setToast({ open: true, message: 'Appointment cancelled successfully.', severity: 'success' });
      loadDashboardData();
    } catch (err) {
      setToast({ open: true, message: 'Failed to cancel appointment.', severity: 'error' });
    } finally {
      setCancelId(null);
    }
  };

  const upcomingCount = appointments.filter(a => ['pending', 'approved'].includes(a.status.toLowerCase())).length;
  const completedCount = appointments.filter(a => a.status.toLowerCase() === 'completed').length;

  return (
    <DashboardLayout>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
        <Typography variant="h4" fontWeight={700} sx={{ fontFamily: 'Outfit, sans-serif' }}>
          Patient Dashboard
        </Typography>
        <Button
          component={Link}
          to="/patient/search-doctors"
          variant="contained"
          startIcon={<SearchIcon />}
        >
          Book New Appointment
        </Button>
      </Box>

      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Upcoming Appointments"
            value={upcomingCount}
            icon={<CalendarIcon />}
            color="primary.main"
            bgLight="rgba(25, 118, 210, 0.08)"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Completed Visits"
            value={completedCount}
            icon={<SuccessIcon />}
            color="success.main"
            bgLight="rgba(46, 125, 50, 0.08)"
          />
        </Grid>
      </Grid>

      <Typography variant="h5" fontWeight={600} mb={2} sx={{ fontFamily: 'Outfit, sans-serif' }}>
        Upcoming & Recent Appointments
      </Typography>

      {appointments.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <CardContent>
            <Typography variant="body1" color="text.secondary" paragraph>
              You have no scheduled appointments.
            </Typography>
            <Button component={Link} to="/patient/search-doctors" variant="outlined">
              Find a Doctor
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Box>
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt.id}
              appointment={appt}
              role="patient"
              onCancel={handleCancelClick}
            />
          ))}
        </Box>
      )}

      <ConfirmDialog
        open={!!cancelId}
        title="Cancel Appointment"
        content="Are you sure you want to cancel this appointment? This action cannot be undone."
        onConfirm={handleCancelConfirm}
        onCancel={() => setCancelId(null)}
        confirmText="Cancel Appointment"
        confirmColor="error"
      />

      <Toast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={() => setToast({ ...toast, open: false })}
      />
    </DashboardLayout>
  );
};

export default PatientDashboard;
