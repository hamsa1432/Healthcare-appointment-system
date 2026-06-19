import React from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Divider,
} from '@mui/material';
import {
  CalendarMonth as CalendarIcon,
  AccessTime as TimeIcon,
  Notes as NotesIcon,
  Person as PersonIcon,
  LocalHospital as HospitalIcon,
} from '@mui/icons-material';
import StatusBadge from './StatusBadge';
import dayjs from 'dayjs';

const AppointmentCard = ({ appointment, role, onCancel, onAction }) => {
  const formattedDate = dayjs(appointment.appointment_date).format('MMMM DD, YYYY');
  const formattedTime = appointment.appointment_time;

  const showCancelButton =
    role === 'patient' &&
    ['pending', 'approved'].includes(appointment.status.toLowerCase());

  const showDoctorActions =
    role === 'doctor' && appointment.status.toLowerCase() === 'pending';

  return (
    <Card sx={{ mb: 2, borderLeft: 6, borderLeftColor: 
      appointment.status === 'approved' ? 'primary.main' :
      appointment.status === 'completed' ? 'success.main' :
      appointment.status === 'pending' ? 'warning.main' : 'error.light'
    }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1.5}>
          <Box>
            <Typography variant="subtitle1" fontWeight={600} color="text.primary">
              {role === 'patient'
                ? `Dr. ${appointment.doctor_name || 'Doctor'}`
                : `Patient: ${appointment.patient_name || 'Patient'}`}
            </Typography>
            {role === 'patient' && (
              <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.2 }}>
                <HospitalIcon fontSize="inherit" />
                {appointment.doctor_specialization} • {appointment.hospital_name}
              </Typography>
            )}
          </Box>
          <StatusBadge status={appointment.status} />
        </Box>

        <Divider sx={{ my: 1, borderStyle: 'dashed' }} />

        <Box display="flex" gap={3} flexWrap="wrap" my={1.5}>
          <Box display="flex" alignItems="center" gap={0.5}>
            <CalendarIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {formattedDate}
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={0.5}>
            <TimeIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {formattedTime}
            </Typography>
          </Box>
        </Box>

        {appointment.notes && (
          <Box display="flex" alignItems="flex-start" gap={0.5} mt={1} p={1} bgcolor="rgba(241, 245, 249, 0.6)" borderRadius={1}>
            <NotesIcon fontSize="small" color="action" sx={{ mt: 0.2 }} />
            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
              Notes: {appointment.notes}
            </Typography>
          </Box>
        )}
      </CardContent>

      {(showCancelButton || showDoctorActions) && (
        <CardActions sx={{ px: 2, pb: 2, pt: 0, justifyContent: 'flex-end', gap: 1 }}>
          {showCancelButton && (
            <Button size="small" color="error" variant="outlined" onClick={() => onCancel(appointment.id)}>
              Cancel Appointment
            </Button>
          )}

          {showDoctorActions && (
            <>
              <Button size="small" color="error" variant="outlined" onClick={() => onAction(appointment.id, 'rejected')}>
                Reject
              </Button>
              <Button size="small" color="primary" variant="contained" onClick={() => onAction(appointment.id, 'approved')}>
                Approve
              </Button>
            </>
          )}

          {role === 'doctor' && appointment.status === 'approved' && (
            <Button size="small" color="success" variant="contained" onClick={() => onAction(appointment.id, 'completed')}>
              Mark Completed
            </Button>
          )}
        </CardActions>
      )}
    </Card>
  );
};

export default AppointmentCard;
