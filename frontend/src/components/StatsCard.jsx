import React from 'react';
import { Card, CardContent, Typography, Box, Avatar } from '@mui/material';

const StatsCard = ({ title, value, icon, color = 'primary.main', bgLight = 'rgba(25, 118, 210, 0.08)' }) => {
  return (
    <Card sx={{ height: '100%', display: 'flex', alignItems: 'center' }}>
      <CardContent sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', '&:last-child': { pb: 2 } }}>
        <Box>
          <Typography variant="body2" color="text.secondary" fontWeight={600} gutterBottom sx={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {title}
          </Typography>
          <Typography variant="h4" fontWeight={700} color="text.primary">
            {value}
          </Typography>
        </Box>
        <Avatar
          sx={{
            bgcolor: bgLight,
            color: color,
            width: 56,
            height: 56,
            borderRadius: '12px',
          }}
        >
          {icon}
        </Avatar>
      </CardContent>
    </Card>
  );
};

export default StatsCard;
