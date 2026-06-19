import React, { useState, useEffect } from 'react';
import { Typography, Grid, Paper, Box, CircularProgress, Button, Card, CardContent } from '@mui/material';
import { Download as DownloadIcon } from '@mui/icons-material';
import DashboardLayout from '../components/DashboardLayout';
import adminService from '../services/adminService';
import Toast from '../components/Toast';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await adminService.getStats();
        setStats(data);
      } catch (err) {
        console.error(err);
        setToast({ open: true, message: 'Failed to fetch analytics data.', severity: 'error' });
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const handleExportPDF = () => {
    if (!stats) return;

    try {
      const doc = new jsPDF();
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(20);
      doc.text('CareSync Healthcare Analytics Report', 14, 20);
      doc.setFontSize(10);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);

      // Section: Core System Metrics
      doc.setFontSize(14);
      doc.text('1. System Summary', 14, 40);
      doc.autoTable({
        startY: 45,
        head: [['Metric Description', 'Count']],
        body: [
          ['Total Patients Registered', stats.total_patients],
          ['Total Doctors Active', stats.total_doctors],
          ['Total Clinics & Hospitals', stats.total_hospitals],
          ['Total Appointments Booked', stats.total_appointments],
          ['Completed Consultations', stats.completed_appointments],
          ['Pending Scheduling Reviews', stats.pending_appointments],
          ['Approved Upcoming Visits', stats.approved_appointments],
          ['Cancelled/Rejected Bookings', stats.cancelled_appointments],
        ],
      });

      // Section: Specializations
      const specBody = stats.specialization_stats.map((s) => [s.specialization, s.count]);
      doc.setFontSize(14);
      doc.text('2. Doctors by Medical Specialization', 14, doc.lastAutoTable.finalY + 15);
      doc.autoTable({
        startY: doc.lastAutoTable.finalY + 20,
        head: [['Specialization Name', 'Doctor Count']],
        body: specBody,
      });

      doc.save(`CareSync_System_Report_${new Date().toISOString().split('T')[0]}.pdf`);
      setToast({ open: true, message: 'PDF exported successfully!', severity: 'success' });
    } catch (err) {
      console.error(err);
      setToast({ open: true, message: 'Export failed.', severity: 'error' });
    }
  };

  // Chart 1: Monthly Trends
  const trendData = {
    labels: stats?.monthly_stats?.map((m) => m.month) || [],
    datasets: [
      {
        label: 'Monthly Bookings',
        data: stats?.monthly_stats?.map((m) => m.count) || [],
        borderColor: '#1976d2',
        backgroundColor: 'rgba(25, 118, 210, 0.1)',
        tension: 0.3,
        fill: true,
      },
    ],
  };

  // Chart 2: Specialization
  const specData = {
    labels: stats?.specialization_stats?.map((s) => s.specialization) || [],
    datasets: [
      {
        data: stats?.specialization_stats?.map((s) => s.count) || [],
        backgroundColor: [
          '#1976d2',
          '#00b0ff',
          '#2e7d32',
          '#ed6c02',
          '#9c27b0',
        ],
      },
    ],
  };

  // Chart 3: Status Breakdown
  const statusData = {
    labels: ['Completed', 'Pending', 'Approved', 'Cancelled'],
    datasets: [
      {
        label: 'Appointments',
        data: [
          stats?.completed_appointments || 0,
          stats?.pending_appointments || 0,
          stats?.approved_appointments || 0,
          stats?.cancelled_appointments || 0,
        ],
        backgroundColor: [
          '#2e7d32',
          '#ed6c02',
          '#1976d2',
          '#d32f2f',
        ],
        borderRadius: 4,
      },
    ],
  };

  return (
    <DashboardLayout>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700} sx={{ fontFamily: 'Outfit, sans-serif' }}>
            System Analytics
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Visual reports on clinical scheduling load and practitioner demographics.
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<DownloadIcon />}
          onClick={handleExportPDF}
          disabled={loading || !stats}
        >
          Export PDF Report
        </Button>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card sx={{ p: 2, height: '100%' }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={600} mb={2} sx={{ fontFamily: 'Outfit, sans-serif' }}>
                  Appointment Volume Trends
                </Typography>
                <Box height={300}>
                  <Line
                    data={trendData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
                    }}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ p: 2, height: '100%' }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={600} mb={2} sx={{ fontFamily: 'Outfit, sans-serif' }}>
                  Doctors by Specialization
                </Typography>
                <Box height={300} display="flex" justifyContent="center">
                  <Doughnut
                    data={specData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { position: 'bottom', labels: { boxWidth: 12 } } },
                    }}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card sx={{ p: 2 }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={600} mb={2} sx={{ fontFamily: 'Outfit, sans-serif' }}>
                  Scheduling Status Distribution
                </Typography>
                <Box height={300}>
                  <Bar
                    data={statusData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
                    }}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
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

export default Analytics;
