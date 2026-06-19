import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Typography,
  Grid,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  CalendarMonth as CalendarIcon,
  People as PatientsIcon,
  CheckCircle as SuccessIcon,
  HourglassEmpty as PendingIcon,
} from '@mui/icons-material';
import DashboardLayout from '../components/DashboardLayout';
import StatsCard from '../components/StatsCard';
import AppointmentCard from '../components/AppointmentCard';
import appointmentService from '../services/appointmentService';
import Toast from '../components/Toast';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const DoctorDashboard = () => {
  const { user, profile } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const loadDashboardData = async () => {
    try {
      const data = await appointmentService.getAppointments();
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error(err);
      setToast({ open: true, message: 'Failed to load dashboard data.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleAction = async (id, statusVal) => {
    try {
      await appointmentService.updateAppointment(id, { status: statusVal });
      setToast({ open: true, message: `Appointment status updated to ${statusVal}.`, severity: 'success' });
      loadDashboardData();
    } catch (err) {
      setToast({ open: true, message: 'Failed to update status.', severity: 'error' });
    }
  };

  // Compute metrics
  const pendingList = appointments.filter((a) => a.status === 'pending');
  const approvedList = appointments.filter((a) => a.status === 'approved');
  const completedList = appointments.filter((a) => a.status === 'completed');

  // Count distinct patient names as total patients
  const distinctPatients = new Set(appointments.map((a) => a.patient_id)).size;

  // Chart configuration
  const chartData = {
    labels: ['Pending', 'Approved', 'Completed', 'Cancelled/Rejected'],
    datasets: [
      {
        label: 'Appointments',
        data: [
          pendingList.length,
          approvedList.length,
          completedList.length,
          appointments.filter((a) => ['cancelled', 'rejected'].includes(a.status)).length,
        ],
        backgroundColor: [
          'rgba(237, 108, 2, 0.7)',  // Warning Orange
          'rgba(25, 118, 210, 0.7)', // Primary Blue
          'rgba(46, 125, 50, 0.7)',  // Success Green
          'rgba(211, 47, 47, 0.7)',  // Error Red
        ],
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Appointment Breakdown',
        font: {
          family: 'Outfit, sans-serif',
          size: 16,
          weight: 'bold',
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
        },
      },
    },
  };

  return (
    <DashboardLayout>
      <Typography variant="h4" fontWeight={700} mb={1} sx={{ fontFamily: 'Outfit, sans-serif' }}>
        Welcome, {user?.name || 'Doctor'}
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Here is your clinic schedule summary and patient count.
      </Typography>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
          <CircularProgress />
        </Box>
      ) : (
        <Box>
          <Grid container spacing={3} mb={4}>
            <Grid item xs={12} sm={6} md={3}>
              <StatsCard
                title="Total Patients"
                value={distinctPatients}
                icon={<PatientsIcon />}
                color="secondary.main"
                bgLight="rgba(0, 176, 255, 0.08)"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatsCard
                title="Pending Approvals"
                value={pendingList.length}
                icon={<PendingIcon />}
                color="warning.main"
                bgLight="rgba(237, 108, 2, 0.08)"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatsCard
                title="Approved (Upcoming)"
                value={approvedList.length}
                icon={<CalendarIcon />}
                color="primary.main"
                bgLight="rgba(25, 118, 210, 0.08)"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatsCard
                title="Completed Visited"
                value={completedList.length}
                icon={<SuccessIcon />}
                color="success.main"
                bgLight="rgba(46, 125, 50, 0.08)"
              />
            </Grid>
          </Grid>

          <Grid container spacing={3}>
            <Grid item xs={12} md={7}>
              <Typography variant="h6" fontWeight={600} mb={2} sx={{ fontFamily: 'Outfit, sans-serif' }}>
                Pending Appointment Requests
              </Typography>
              
              {pendingList.length === 0 ? (
                <Card sx={{ p: 3, textAlign: 'center', border: '1px dashed rgba(226, 232, 240, 1)' }}>
                  <Typography variant="body2" color="text.secondary">
                    No pending appointment requests to review.
                  </Typography>
                </Card>
              ) : (
                pendingList.slice(0, 5).map((appt) => (
                  <AppointmentCard
                    key={appt.id}
                    appointment={appt}
                    role="doctor"
                    onAction={handleAction}
                  />
                ))
              )}

              <Typography variant="h6" fontWeight={600} mt={4} mb={2} sx={{ fontFamily: 'Outfit, sans-serif' }}>
                Approved Schedule for Today
              </Typography>

              {approvedList.length === 0 ? (
                <Card sx={{ p: 3, textAlign: 'center', border: '1px dashed rgba(226, 232, 240, 1)' }}>
                  <Typography variant="body2" color="text.secondary">
                    No approved appointments scheduled.
                  </Typography>
                </Card>
              ) : (
                approvedList.slice(0, 5).map((appt) => (
                  <AppointmentCard
                    key={appt.id}
                    appointment={appt}
                    role="doctor"
                    onAction={handleAction}
                  />
                ))
              )}
            </Grid>

            <Grid item xs={12} md={5}>
              <Card sx={{ p: 2, height: '100%' }}>
                <CardContent>
                  <Bar data={chartData} options={chartOptions} />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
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

export default DoctorDashboard;
