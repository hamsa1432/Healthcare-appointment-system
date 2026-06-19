import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
} from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import DashboardLayout from '../components/DashboardLayout';
import DataTable from '../components/DataTable';
import doctorService from '../services/doctorService';
import ConfirmDialog from '../components/ConfirmDialog';
import Toast from '../components/Toast';

const ManageDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  const [deleteId, setDeleteId] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    specialization: 'Cardiology',
    qualification: '',
    experience: '',
    location: '',
  });

  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const [submitLoading, setSubmitLoading] = useState(false);

  const loadDoctorsList = async () => {
    setLoading(true);
    try {
      const data = await doctorService.getDoctors({
        page: page + 1,
        per_page: rowsPerPage,
      });
      setDoctors(data.doctors || []);
      setTotalCount(data.total || 0);
    } catch (err) {
      console.error(err);
      setToast({ open: true, message: 'Failed to load doctors list.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctorsList();
  }, [page, rowsPerPage]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleDeleteConfirm = async () => {
    try {
      await doctorService.deleteDoctor(deleteId);
      setToast({ open: true, message: 'Doctor profile deleted successfully!', severity: 'success' });
      loadDoctorsList();
    } catch (err) {
      setToast({ open: true, message: 'Failed to delete doctor profile.', severity: 'error' });
    } finally {
      setDeleteId(null);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await doctorService.createDoctor({
        ...formData,
        experience: parseInt(formData.experience) || 0,
      });
      setToast({ open: true, message: 'Doctor registered successfully!', severity: 'success' });
      setCreateOpen(false);
      setFormData({
        name: '',
        email: '',
        password: '',
        specialization: 'Cardiology',
        qualification: '',
        experience: '',
        location: '',
      });
      loadDoctorsList();
    } catch (err) {
      setToast({ open: true, message: err.response?.data?.error || 'Registration failed.', severity: 'error' });
    } finally {
      setSubmitLoading(false);
    }
  };

  const columns = [
    { id: 'name', label: 'Doctor Name', minWidth: 150 },
    { id: 'email', label: 'Email', minWidth: 180 },
    { id: 'specialization', label: 'Specialization', minWidth: 130 },
    { id: 'qualification', label: 'Qualifications', minWidth: 130 },
    { id: 'experience', label: 'Experience (Yrs)', minWidth: 110, render: (row) => `${row.experience || 0} years` },
    { id: 'location', label: 'Location', minWidth: 130 },
    {
      id: 'actions',
      label: 'Actions',
      minWidth: 100,
      align: 'right',
      render: (row) => (
        <IconButton color="error" onClick={() => setDeleteId(row.id)}>
          <DeleteIcon />
        </IconButton>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight={700} sx={{ fontFamily: 'Outfit, sans-serif' }}>
          Manage Doctors
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateOpen(true)}>
          Register Doctor
        </Button>
      </Box>

      <DataTable
        columns={columns}
        rows={doctors}
        totalCount={totalCount}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        loading={loading}
      />

      {/* Register Doctor Dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={600}>Register New Doctor</DialogTitle>
        <form onSubmit={handleCreateSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              label="Doctor Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Account Password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              fullWidth
              required
              helperText="Minimum 6 characters."
            />
            <TextField
              select
              label="Specialization"
              value={formData.specialization}
              onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
              fullWidth
              required
            >
              {['Cardiology', 'Dermatology', 'Pediatrics', 'Orthopedics', 'Neurology'].map((spec) => (
                <MenuItem key={spec} value={spec}>{spec}</MenuItem>
              ))}
            </TextField>
            <TextField
              label="Qualifications (e.g. MD, MBBS)"
              value={formData.qualification}
              onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Years of Experience"
              type="number"
              value={formData.experience}
              onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
              fullWidth
            />
            <TextField
              label="Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              fullWidth
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitLoading}>
              {submitLoading ? 'Registering...' : 'Register Doctor'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Dialog */}
      <ConfirmDialog
        open={!!deleteId}
        title="Delete Doctor Profile"
        content="Are you sure you want to delete this doctor? The associated user login and all their appointments will be removed from the system."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
        confirmText="Delete Profile"
        confirmColor="error"
      />

      <Toast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={() => setToast({ ...toast, open: false })}
      />
    </DashboardLayout>
  );
};

export default ManageDoctors;
