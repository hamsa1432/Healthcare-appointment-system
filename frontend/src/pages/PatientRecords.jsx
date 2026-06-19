import React, { useState, useEffect } from 'react';
import {
  Typography,
  Paper,
  Box,
  CircularProgress,
  IconButton,
  Collapse,
  Card,
  CardContent,
  Grid,
  Divider,
  TextField,
  InputAdornment,
} from '@mui/material';
import {
  KeyboardArrowDown as ExpandMoreIcon,
  KeyboardArrowUp as ExpandLessIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import DashboardLayout from '../components/DashboardLayout';
import patientService from '../services/patientService';
import appointmentService from '../services/appointmentService';

const PatientRecords = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedPatientId, setExpandedPatientId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [patientAppointments, setPatientAppointments] = useState({});

  const loadPatients = async () => {
    try {
      const data = await patientService.getPatients();
      setPatients(data.patients || []);
    } catch (err) {
      console.error('Failed to load patient records', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handleExpandClick = async (patientId) => {
    if (expandedPatientId === patientId) {
      setExpandedPatientId(null);
      return;
    }

    setExpandedPatientId(patientId);

    // Fetch appointments for this specific patient to show treatment history
    if (!patientAppointments[patientId]) {
      try {
        const data = await appointmentService.getAppointments({ patient_id: patientId });
        setPatientAppointments({
          ...patientAppointments,
          [patientId]: data.appointments || [],
        });
      } catch (err) {
        console.error('Failed to fetch patient appointments history', err);
      }
    }
  };

  const filteredPatients = patients.filter((p) =>
    p.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <Typography variant="h4" fontWeight={700} mb={3} sx={{ fontFamily: 'Outfit, sans-serif' }}>
        Patient Records
      </Typography>

      <TextField
        placeholder="Search patient by name..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        fullWidth
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="30vh">
          <CircularProgress />
        </Box>
      ) : filteredPatients.length === 0 ? (
        <Typography color="text.secondary" align="center">No patient records found.</Typography>
      ) : (
        <Box display="flex" flexDirection="column" gap={2}>
          {filteredPatients.map((patient) => {
            const isExpanded = expandedPatientId === patient.id;
            const history = patientAppointments[patient.id] || [];

            return (
              <Card key={patient.id} sx={{ borderRadius: 2 }}>
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2, '&:last-child': { pb: 2 } }}>
                  <Box>
                    <Typography variant="h6" fontWeight={600}>
                      {patient.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Email: {patient.email} | Phone: {patient.phone || 'N/A'}
                    </Typography>
                  </Box>
                  <IconButton onClick={() => handleExpandClick(patient.id)}>
                    {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  </IconButton>
                </CardContent>

                <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                  <Divider />
                  <CardContent sx={{ bgcolor: 'rgba(248, 250, 252, 0.5)' }}>
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                          General Medical Details
                        </Typography>
                        <Box display="flex" flexDirection="column" gap={1}>
                          <Typography variant="body2">
                            <strong>Date of Birth:</strong> {patient.dob || 'Not Provided'}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Gender:</strong> {patient.gender || 'Not Provided'}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Address:</strong> {patient.address || 'Not Provided'}
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 1 }}>
                            <strong>Medical History:</strong>
                          </Typography>
                          <Paper variant="outlined" sx={{ p: 1.5, bgcolor: '#ffffff', minHeight: 60 }}>
                            <Typography variant="body2" color="text.secondary">
                              {patient.medical_history || 'No chronic records or allergies declared.'}
                            </Typography>
                          </Paper>
                        </Box>
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                          Consultation History
                        </Typography>
                        {history.length === 0 ? (
                          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                            No prior appointments recorded.
                          </Typography>
                        ) : (
                          <Box display="flex" flexDirection="column" gap={1.5} maxHeight={220} overflow="auto">
                            {history.map((appt) => (
                              <Paper key={appt.id} sx={{ p: 1.5, borderLeft: 4, borderLeftColor: appt.status === 'completed' ? 'success.main' : 'warning.main' }}>
                                <Typography variant="subtitle2" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <span>Dr. {appt.doctor_name}</span>
                                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569' }}>
                                    {appt.appointment_date}
                                  </span>
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontStyle: 'italic' }}>
                                  Notes: {appt.notes || 'None'}
                                </Typography>
                              </Paper>
                            ))}
                          </Box>
                        )}
                      </Grid>
                    </Grid>
                  </CardContent>
                </Collapse>
              </Card>
            );
          })}
        </Box>
      )}
    </DashboardLayout>
  );
};

export default PatientRecords;
