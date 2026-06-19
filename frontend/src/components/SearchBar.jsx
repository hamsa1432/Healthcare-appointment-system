import React, { useState } from 'react';
import {
  Paper,
  InputBase,
  IconButton,
  Divider,
  Box,
  TextField,
  MenuItem,
  Button,
} from '@mui/material';
import { Search as SearchIcon, FilterList as FilterIcon, Clear as ClearIcon } from '@mui/icons-material';

const SearchBar = ({ onSearch, specializations = [], locations = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [location, setLocation] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onSearch({ name: searchTerm, specialization, location });
  };

  const handleClear = () => {
    setSearchTerm('');
    setSpecialization('');
    setLocation('');
    onSearch({ name: '', specialization: '', location: '' });
  };

  return (
    <Box sx={{ width: '100%', mb: 3 }}>
      <Paper
        component="form"
        onSubmit={handleSearchSubmit}
        sx={{
          p: '2px 4px',
          display: 'flex',
          alignItems: 'center',
          width: '100%',
          boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.05)',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          borderRadius: 2,
        }}
      >
        <IconButton sx={{ p: '10px' }} aria-label="search" type="submit">
          <SearchIcon />
        </IconButton>
        <InputBase
          sx={{ ml: 1, flex: 1, fontSize: '0.95rem' }}
          placeholder="Search doctors by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {(searchTerm || specialization || location) && (
          <IconButton sx={{ p: '10px' }} aria-label="clear" onClick={handleClear}>
            <ClearIcon />
          </IconButton>
        )}
        <Divider sx={{ height: 28, m: 0.5 }} orientation="vertical" />
        <IconButton
          color={showFilters ? 'primary' : 'default'}
          sx={{ p: '10px' }}
          aria-label="filters"
          onClick={() => setShowFilters(!showFilters)}
        >
          <FilterIcon />
        </IconButton>
      </Paper>

      {showFilters && (
        <Paper
          sx={{
            p: 2,
            mt: 1,
            display: 'flex',
            gap: 2,
            flexWrap: 'wrap',
            boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.05)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            borderRadius: 2,
            animation: 'fadeIn 0.3s ease-out',
          }}
        >
          <TextField
            select
            label="Specialization"
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            size="small"
            sx={{ minWidth: 200, flex: 1 }}
          >
            <MenuItem value="">All Specializations</MenuItem>
            {specializations.map((spec) => (
              <MenuItem key={spec} value={spec}>
                {spec}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            size="small"
            sx={{ minWidth: 200, flex: 1 }}
          >
            <MenuItem value="">All Locations</MenuItem>
            {locations.map((loc) => (
              <MenuItem key={loc} value={loc}>
                {loc}
              </MenuItem>
            ))}
          </TextField>

          <Box display="flex" gap={1} alignItems="center">
            <Button variant="contained" onClick={handleSearchSubmit} size="small">
              Apply Filters
            </Button>
            <Button variant="outlined" color="inherit" onClick={handleClear} size="small">
              Reset
            </Button>
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default SearchBar;
