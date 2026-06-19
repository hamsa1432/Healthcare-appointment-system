import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Paper,
  Box,
  TextField,
  Button,
  Grid,
  CircularProgress,
  Divider,
  Chip,
} from '@mui/material';
import DashboardLayout from '../components/DashboardLayout';
import doctorService from '../services/doctorService';
import appointmentService from '../services/appointmentService';
import DoctorCard from '../components/DoctorCard';
import Toast from '../components/Toast';
import dayjs from 'dayjs';

const BookAppointment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [selectedTime, setSelectedTime] = useState('');
  const [notes, setNotes] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const data = await doctorService.getDoctorById(id);
        setDoctor(data.doctor);
      } catch (err) {
        console.error(err);
        setToast({ open: true, message: 'Failed to load doctor profile.', severity: 'error' });
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [id]);

  useEffect(() => {
    if (!doctor) return;

    // Resolve day of week name (e.g. 'monday')
    const dayOfWeek = dayjs(selectedDate).format('dddd').toLowerCase();
    const schedule = doctor.availability || {};
    const slots = schedule[dayOfWeek] || [];
    setAvailableSlots(slots);
    setSelectedTime(''); // Reset selection when date changes
  }, [selectedDate, doctor]);

  const handleBook = async () => {
    if (!selectedTime) {
      setToast({ open: true, message: 'Please select a time slot.', severity: 'warning' });
      return;
    }

    setBookingLoading(true);
    try {
      await appointmentService.createAppointment({
        doctor_id: parseInt(id),
        appointment_date: selectedDate,
        appointment_time: selectedTime,
        notes,
      });

      setToast({ open: true, message: 'Appointment booked successfully!', severity: 'success' });
      setTimeout(() => {
        navigate('/patient/dashboard');
      }, 1500);
    } catch (err) {
      console.error(err);
      setToast({
        open: true,
        message: err.response?.data?.error || 'Failed to book appointment.',
        severity: 'error',
      });
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
          <CircularProgress />
        </Box>
      </DashboardLayout>
    );
  }

  if (!doctor) {
    return (
      <DashboardLayout>
        <Typography color="error">Doctor not found.</Typography>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Typography variant="h4" fontWeight={700} mb={3} sx={{ fontFamily: 'Outfit, sans-serif' }}>
        Book Appointment
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <DoctorCard doctor={doctor} showBookButton={false} />
        </Grid>

        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={600} mb={2}>
              Schedule Appointment Details
            </Typography>
            
            <Box display="flex" flexDirection="column" gap={3}>
              <TextField
                label="Choose Appointment Date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: dayjs().format('YYYY-MM-DD') }}
              />

              <Box>
                <Typography variant="body2" color="text.secondary" mb={1} fontWeight={600}>
                  Available Time Slots ({dayjs(selectedDate).format('dddd')})
                </Typography>
                
                {availableSlots.length === 0 ? (
                  <Typography variant="body2" color="error" sx={{ fontStyle: 'italic' }}>
                    No time slots configured or available for this day of the week.
                  </Typography>
                ) : (
                  <Box display="flex" gap={1} flexWrap="wrap">
                    {availableSlots.map((slot) => (
                      <Chip
                        key={slot}
                        label={slot}
                        clickable
                        color={selectedTime === slot ? 'primary' : 'default'}
                        variant={selectedTime === slot ? 'filled' : 'outlined'}
                        onClick={() => setSelectedTime(slot)}
                        sx={{ fontSize: '0.85rem', fontWeight: 600, py: 1.5 }}
                      />
                    ))}
                  </Box>
                )}
              </Box>

              <TextField
                label="Notes for the Doctor (Symptoms/Reason for Visit)"
                multiline
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                fullWidth
                placeholder="Mention any symptoms, recurring pains, prescription refills requested, or health targets."
              />

              <Divider />

              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={handleBook}
                disabled={bookingLoading || !selectedTime}
              >
                {bookingLoading ? 'Processing Booking...' : 'Confirm Appointment Booking'}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Toast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={() => setToast({ ...toast, open: false })}
      />
    </DashboardLayout>
  );
};

export default BookAppointment;
