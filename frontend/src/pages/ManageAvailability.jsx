import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Typography,
  Paper,
  Box,
  Button,
  Grid,
  Chip,
  TextField,
  Divider,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import DashboardLayout from '../components/DashboardLayout';
import doctorService from '../services/doctorService';
import Toast from '../components/Toast';

const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const ManageAvailability = () => {
  const { profile, updateLocalProfile } = useAuth();
  const [availability, setAvailability] = useState(profile?.availability || {});
  const [newSlot, setNewSlot] = useState('');
  const [selectedDay, setSelectedDay] = useState('monday');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const handleAddSlot = () => {
    if (!newSlot) return;
    
    // Basic time format check (HH:MM)
    if (!/^\d{2}:\d{2}$/.test(newSlot)) {
      setToast({ open: true, message: 'Please input time in HH:MM format.', severity: 'warning' });
      return;
    }

    const currentSlots = availability[selectedDay] || [];
    if (currentSlots.includes(newSlot)) {
      setToast({ open: true, message: 'Time slot already configured.', severity: 'warning' });
      return;
    }

    // Sort slots chronologically after adding
    const updatedSlots = [...currentSlots, newSlot].sort();
    
    setAvailability({
      ...availability,
      [selectedDay]: updatedSlots,
    });
    setNewSlot('');
  };

  const handleRemoveSlot = (day, slotToRemove) => {
    const updatedSlots = (availability[day] || []).filter((slot) => slot !== slotToRemove);
    setAvailability({
      ...availability,
      [day]: updatedSlots,
    });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await doctorService.updateDoctor(profile.id, { availability });
      updateLocalProfile(response.doctor);
      setToast({ open: true, message: 'Availability schedule saved!', severity: 'success' });
    } catch (err) {
      console.error(err);
      setToast({ open: true, message: 'Failed to update schedule.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <Typography variant="h4" fontWeight={700} mb={3} sx={{ fontFamily: 'Outfit, sans-serif' }}>
        Manage Availability
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={600} mb={2}>
              Add Time Slot
            </Typography>

            <Box display="flex" flexDirection="column" gap={2}>
              <TextField
                select
                label="Day of the Week"
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                fullWidth
                SelectProps={{ native: true }}
              >
                {daysOfWeek.map((day) => (
                  <option key={day} value={day}>
                    {day.charAt(0).toUpperCase() + day.slice(1)}
                  </option>
                ))}
              </TextField>

              <TextField
                label="Time (HH:MM)"
                type="time"
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />

              <Button variant="contained" onClick={handleAddSlot}>
                Add Slot to {selectedDay.charAt(0).toUpperCase() + selectedDay.slice(1)}
              </Button>

              <Divider sx={{ my: 1 }} />

              <Button
                variant="contained"
                color="success"
                onClick={handleSave}
                disabled={loading}
                fullWidth
              >
                {loading ? 'Saving Schedule...' : 'Save All Changes'}
              </Button>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={600} mb={2}>
              Weekly Time Slots Configuration
            </Typography>

            <List>
              {daysOfWeek.map((day) => {
                const slots = availability[day] || [];
                return (
                  <React.Fragment key={day}>
                    <ListItem sx={{ py: 1.5, px: 0, flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'flex-start', sm: 'center' } }}>
                      <ListItemText
                        primary={day.charAt(0).toUpperCase() + day.slice(1)}
                        primaryTypographyProps={{ fontWeight: 600, color: 'text.primary', width: 120 }}
                      />
                      <Box display="flex" gap={1} flexWrap="wrap" mt={{ xs: 1, sm: 0 }}>
                        {slots.length === 0 ? (
                          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                            No slots configured
                          </Typography>
                        ) : (
                          slots.map((slot) => (
                            <Chip
                              key={slot}
                              label={slot}
                              onDelete={() => handleRemoveSlot(day, slot)}
                              color="primary"
                              variant="outlined"
                              size="small"
                              sx={{ fontWeight: 600 }}
                            />
                          ))
                        )}
                      </Box>
                    </ListItem>
                    <Divider />
                  </React.Fragment>
                );
              })}
            </List>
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

export default ManageAvailability;
