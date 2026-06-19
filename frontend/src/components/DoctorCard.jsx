import React from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Avatar,
  Rating,
  Chip,
} from '@mui/material';
import {
  LocalHospital as HospitalIcon,
  LocationOn as LocationIcon,
  WorkHistory as ExperienceIcon,
} from '@mui/icons-material';

const DoctorCard = ({ doctor, onBook, showBookButton = true }) => {
  // Generate initials for avatar fallback
  const getInitials = (name) => {
    if (!name) return 'DR';
    return name
      .replace('Dr. ', '')
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  // Profile image URL parsing
  const imageUrl = doctor.profile_image
    ? doctor.profile_image.startsWith('http')
      ? doctor.profile_image
      : `http://localhost:5000${doctor.profile_image}`
    : null;

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1, display: 'flex', gap: 2 }}>
        <Avatar
          src={imageUrl}
          alt={doctor.name}
          sx={{
            width: 80,
            height: 80,
            borderRadius: '12px',
            bgcolor: 'primary.light',
            fontSize: '1.5rem',
            fontWeight: 600,
          }}
        >
          {getInitials(doctor.name)}
        </Avatar>

        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" fontWeight={600} gutterBottom sx={{ lineHeight: 1.2 }}>
            {doctor.name}
          </Typography>
          
          <Chip
            label={doctor.specialization || 'General Practitioner'}
            color="primary"
            variant="outlined"
            size="small"
            sx={{ mb: 1, fontWeight: 500, height: 24 }}
          />

          <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
            <ExperienceIcon fontSize="inherit" />
            {doctor.experience || 0} years experience
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
            <HospitalIcon fontSize="inherit" />
            {doctor.hospital_name || 'Independent Clinic'}
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <LocationIcon fontSize="inherit" />
            {doctor.location || 'Not Specified'}
          </Typography>
        </Box>
      </CardContent>

      <CardActions sx={{ p: 2, pt: 0, justifyContent: 'space-between', borderTop: '1px solid rgba(226, 232, 240, 0.5)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Rating value={4.5} precision={0.5} readOnly size="small" />
          <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
            (45 reviews)
          </Typography>
        </Box>
        {showBookButton && (
          <Button variant="contained" size="small" onClick={() => onBook(doctor.id)}>
            Book Now
          </Button>
        )}
      </CardActions>
    </Card>
  );
};

export default DoctorCard;
