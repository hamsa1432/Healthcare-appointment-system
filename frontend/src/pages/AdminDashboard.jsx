import React, { useState, useEffect } from 'react';
import {
  Typography,
  Grid,
  Box,
  Card,
  CardContent,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Paper,
  Divider,
} from '@mui/material';
import {
  People as PatientsIcon,
  LocalHospital as HospitalIcon,
  CalendarMonth as CalendarIcon,
  CheckCircle as SuccessIcon,
} from '@mui/icons-material';
import DashboardLayout from '../components/DashboardLayout';
import StatsCard from '../components/StatsCard';
import adminService from '../services/adminService';
import Toast from '../components/Toast';

const AdminDashboard = () => {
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
        setToast({ open: true, message: 'Failed to load system statistics.', severity: 'error' });
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  return (
    <DashboardLayout>
      <Typography variant="h4" fontWeight={700} mb={1} sx={{ fontFamily: 'Outfit, sans-serif' }}>
        System Administration
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Overview of users, hospital registrations, scheduling volume, and active database events.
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
                title="Registered Doctors"
                value={stats.total_doctors}
                icon={<HospitalIcon />}
                color="primary.main"
                bgLight="rgba(25, 118, 210, 0.08)"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatsCard
                title="Registered Patients"
                value={stats.total_patients}
                icon={<PatientsIcon />}
                color="secondary.main"
                bgLight="rgba(0, 176, 255, 0.08)"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatsCard
                title="Total Bookings"
                value={stats.total_appointments}
                icon={<CalendarIcon />}
                color="warning.main"
                bgLight="rgba(237, 108, 2, 0.08)"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatsCard
                title="Completed Visits"
                value={stats.completed_appointments}
                icon={<SuccessIcon />}
                color="success.main"
                bgLight="rgba(46, 125, 50, 0.08)"
              />
            </Grid>
          </Grid>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
                <Typography variant="h6" fontWeight={600} mb={2} sx={{ fontFamily: 'Outfit, sans-serif' }}>
                  System Statistics
                </Typography>
                <Box display="flex" flexDirection="column" gap={1.5}>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">Pending Approvals</Typography>
                    <Typography variant="body2" fontWeight={600}>{stats.pending_appointments}</Typography>
                  </Box>
                  <Divider />
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">Approved Bookings</Typography>
                    <Typography variant="body2" fontWeight={600}>{stats.approved_appointments}</Typography>
                  </Box>
                  <Divider />
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">Cancelled Bookings</Typography>
                    <Typography variant="body2" fontWeight={600}>{stats.cancelled_appointments}</Typography>
                  </Box>
                  <Divider />
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">Hospital Sites</Typography>
                    <Typography variant="body2" fontWeight={600}>{stats.total_hospitals}</Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
                <Typography variant="h6" fontWeight={600} mb={2} sx={{ fontFamily: 'Outfit, sans-serif' }}>
                  Recent System Activity Log
                </Typography>
                
                {stats.recent_activity.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    No system audits recorded.
                  </Typography>
                ) : (
                  <List sx={{ maxHeight: 300, overflow: 'auto', p: 0 }}>
                    {stats.recent_activity.slice(0, 10).map((log, idx) => (
                      <React.Fragment key={log.id}>
                        <ListItem alignItems="flex-start" sx={{ px: 0, py: 1 }}>
                          <ListItemText
                            primary={`${log.action} on ${log.resource}`}
                            primaryTypographyProps={{ variant: 'subtitle2', fontWeight: 600 }}
                            secondary={
                              <>
                                <Typography component="span" variant="caption" color="text.secondary" display="block">
                                  {log.details || `No details | IP: ${log.ip_address || 'N/A'}`}
                                </Typography>
                                <Typography component="span" variant="caption" color="text.secondary">
                                  User ID: {log.user_id || 'System'} • {log.created_at}
                                </Typography>
                              </>
                            }
                          />
                        </ListItem>
                        {idx < stats.recent_activity.slice(0, 10).length - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                )}
              </Paper>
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

export default AdminDashboard;
