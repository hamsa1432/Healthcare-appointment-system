import React, { useState, useEffect } from 'react';
import { Typography, Box, CircularProgress, Card, CardContent, Tabs, Tab } from '@mui/material';
import DashboardLayout from '../components/DashboardLayout';
import AppointmentCard from '../components/AppointmentCard';
import appointmentService from '../services/appointmentService';
import Toast from '../components/Toast';

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const loadAppointments = async (statusVal = 'pending') => {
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
      setToast({ open: true, message: 'Failed to load appointments.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments(statusFilter);
  }, [statusFilter]);

  const handleTabChange = (event, newValue) => {
    setStatusFilter(newValue);
  };

  const handleAction = async (id, statusVal) => {
    try {
      await appointmentService.updateAppointment(id, { status: statusVal });
      setToast({ open: true, message: `Appointment status updated to ${statusVal}!`, severity: 'success' });
      loadAppointments(statusFilter);
    } catch (err) {
      setToast({ open: true, message: 'Failed to update status.', severity: 'error' });
    }
  };

  return (
    <DashboardLayout>
      <Typography variant="h4" fontWeight={700} mb={3} sx={{ fontFamily: 'Outfit, sans-serif' }}>
        Manage Appointments
      </Typography>

      <Tabs
        value={statusFilter}
        onChange={handleTabChange}
        sx={{ mb: 3, borderBottom: '1px solid rgba(226, 232, 240, 0.8)' }}
        textColor="primary"
        indicatorColor="primary"
      >
        <Tab label="Pending Requests" value="pending" />
        <Tab label="Approved Schedule" value="approved" />
        <Tab label="Completed Visits" value="completed" />
        <Tab label="Cancelled & Rejected" value="cancelled" />
        <Tab label="All" value="all" />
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
              role="doctor"
              onAction={handleAction}
            />
          ))}
        </Box>
      )}

      <Toast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={() => setToast({ ...toast, open: false })}
      />
    </DashboardLayout>
  );
};

export default DoctorAppointments;
