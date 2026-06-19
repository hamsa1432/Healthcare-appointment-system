import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Typography, Box, Grid, CircularProgress } from '@mui/material';
import DashboardLayout from '../components/DashboardLayout';
import DoctorCard from '../components/DoctorCard';
import SearchBar from '../components/SearchBar';
import doctorService from '../services/doctorService';

const SearchDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const loadDoctors = async (filters = {}) => {
    setLoading(true);
    try {
      const data = await doctorService.getDoctors(filters);
      setDoctors(data.doctors || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch doctors list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const handleBookRedirect = (id) => {
    navigate(`/patient/book/${id}`);
  };

  const handleSearch = (filters) => {
    loadDoctors(filters);
  };

  const specs = ['Cardiology', 'Dermatology', 'Pediatrics', 'Orthopedics', 'Neurology'];
  const locs = ['New York, NY'];

  return (
    <DashboardLayout>
      <Typography variant="h4" fontWeight={700} mb={3} sx={{ fontFamily: 'Outfit, sans-serif' }}>
        Find Doctors & Book
      </Typography>

      <SearchBar onSearch={handleSearch} specializations={specs} locations={locs} />

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="30vh">
          <CircularProgress />
        </Box>
      ) : error ? (
        <Typography color="error" align="center">{error}</Typography>
      ) : doctors.length === 0 ? (
        <Typography align="center" color="text.secondary">No doctors match your criteria.</Typography>
      ) : (
        <Grid container spacing={3}>
          {doctors.map((doctor) => (
            <Grid item xs={12} sm={6} md={4} key={doctor.id}>
              <DoctorCard doctor={doctor} onBook={handleBookRedirect} />
            </Grid>
          ))}
        </Grid>
      )}
    </DashboardLayout>
  );
};

export default SearchDoctors;
