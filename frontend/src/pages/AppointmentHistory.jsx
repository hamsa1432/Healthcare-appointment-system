import React, { useState, useEffect } from 'react';
import { Typography, Box, CircularProgress, Card, CardContent, Tabs, Tab } from '@mui/material';
import DashboardLayout from '../components/DashboardLayout';
import AppointmentCard from '../components/AppointmentCard';
import appointmentService from '../services/appointmentService';
import ConfirmDialog from '../components/ConfirmDialog';
import Toast from '../components/Toast';

const AppointmentHistory = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [cancelId, setCancelId] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const loadHistory = async (statusVal = 'all') => {
    setLoading(true);
    try {
      const params = {};
      if (statusVal !== 'all') {
        params.status = statusVal;
      }
      const data = await appointmentService.getAppointments(params);
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error(err);
      setToast({ open: true, message: 'Failed to load appointment history.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory(statusFilter);
  }, [statusFilter]);

  const handleTabChange = (event, newValue) => {
    setStatusFilter(newValue);
  };

  const handleCancelClick = (id) => {
    setCancelId(id);
  };

  const handleCancelConfirm = async () => {
    try {
      await appointmentService.updateAppointment(cancelId, { status: 'cancelled' });
      setToast({ open: true, message: 'Appointment cancelled successfully.', severity: 'success' });
      loadHistory(statusFilter);
    } catch (err) {
      setToast({ open: true, message: 'Failed to cancel appointment.', severity: 'error' });
    } finally {
      setCancelId(null);
    }
  };

  return (
    <DashboardLayout>
      <Typography variant="h4" fontWeight={700} mb={3} sx={{ fontFamily: 'Outfit, sans-serif' }}>
        Booking History
      </Typography>

      <Tabs
        value={statusFilter}
        onChange={handleTabChange}
        sx={{ mb: 3, borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}
        textColor="primary"
        indicatorColor="primary"
      >
        <Tab label="All Appointments" value="all" />
        <Tab label="Pending" value="pending" />
        <Tab label="Approved" value="approved" />
        <Tab label="Completed" value="completed" />
        <Tab label="Cancelled" value="cancelled" />
      </Tabs>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="30vh">
          <CircularProgress />
        </Box>
      ) : appointments.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <CardContent>
            <Typography variant="body1" color="text.secondary">
              No appointments found in this category.
            </Typography>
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

export default AppointmentHistory;
