import React, { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import { Delete as DeleteIcon, Visibility as ViewIcon } from '@mui/icons-material';
import DashboardLayout from '../components/DashboardLayout';
import DataTable from '../components/DataTable';
import patientService from '../services/patientService';
import adminService from '../services/adminService';
import ConfirmDialog from '../components/ConfirmDialog';
import Toast from '../components/Toast';

const ManagePatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  const [deleteUserId, setDeleteUserId] = useState(null);
  const [viewPatient, setViewPatient] = useState(null);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const loadPatientsList = async () => {
    setLoading(true);
    try {
      const data = await patientService.getPatients({
        page: page + 1,
        per_page: rowsPerPage,
      });
      setPatients(data.patients || []);
      setTotalCount(data.total || 0);
    } catch (err) {
      console.error(err);
      setToast({ open: true, message: 'Failed to load patients list.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatientsList();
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
      // Deleting user account (cascades to patient profile)
      await adminService.deleteUser(deleteUserId);
      setToast({ open: true, message: 'Patient account deleted successfully!', severity: 'success' });
      loadPatientsList();
    } catch (err) {
      setToast({ open: true, message: 'Failed to delete patient account.', severity: 'error' });
    } finally {
      setDeleteUserId(null);
    }
  };

  const columns = [
    { id: 'name', label: 'Patient Name', minWidth: 150 },
    { id: 'email', label: 'Email Address', minWidth: 180 },
    { id: 'phone', label: 'Phone', minWidth: 130, render: (row) => row.phone || 'N/A' },
    { id: 'dob', label: 'Date of Birth', minWidth: 130, render: (row) => row.dob || 'N/A' },
    { id: 'gender', label: 'Gender', minWidth: 100, render: (row) => row.gender || 'N/A' },
    {
      id: 'actions',
      label: 'Actions',
      minWidth: 120,
      align: 'right',
      render: (row) => (
        <Box display="flex" justifyContent="flex-end" gap={0.5}>
          <IconButton color="primary" onClick={() => setViewPatient(row)}>
            <ViewIcon />
          </IconButton>
          <IconButton color="error" onClick={() => setDeleteUserId(row.user_id)}>
            <DeleteIcon />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <Typography variant="h4" fontWeight={700} mb={3} sx={{ fontFamily: 'Outfit, sans-serif' }}>
        Manage Patients
      </Typography>

      <DataTable
        columns={columns}
        rows={patients}
        totalCount={totalCount}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        loading={loading}
      />

      {/* View Details Dialog */}
      <Dialog open={!!viewPatient} onClose={() => setViewPatient(null)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={600}>Patient Profile Details</DialogTitle>
        <DialogContent>
          {viewPatient && (
            <List sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <ListItem sx={{ py: 0.5, px: 0 }}>
                <ListItemText primary="Full Name" secondary={viewPatient.name} />
              </ListItem>
              <Divider />
              <ListItem sx={{ py: 0.5, px: 0 }}>
                <ListItemText primary="Email Address" secondary={viewPatient.email} />
              </ListItem>
              <Divider />
              <ListItem sx={{ py: 0.5, px: 0 }}>
                <ListItemText primary="Phone Number" secondary={viewPatient.phone || 'Not provided'} />
              </ListItem>
              <Divider />
              <ListItem sx={{ py: 0.5, px: 0 }}>
                <ListItemText primary="Date of Birth" secondary={viewPatient.dob || 'Not provided'} />
              </ListItem>
              <Divider />
              <ListItem sx={{ py: 0.5, px: 0 }}>
                <ListItemText primary="Gender" secondary={viewPatient.gender || 'Not provided'} sx={{ textTransform: 'capitalize' }} />
              </ListItem>
              <Divider />
              <ListItem sx={{ py: 0.5, px: 0 }}>
                <ListItemText primary="Home Address" secondary={viewPatient.address || 'Not provided'} />
              </ListItem>
              <Divider />
              <ListItem sx={{ py: 0.5, px: 0 }}>
                <ListItemText primary="Medical History / Allergies" secondary={viewPatient.medical_history || 'No medical history reported.'} />
              </ListItem>
            </List>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setViewPatient(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteUserId}
        title="Delete Patient Account"
        content="Are you sure you want to delete this patient? The associated user login, profile info, and all their appointment records will be deleted."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteUserId(null)}
        confirmText="Delete Account"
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

export default ManagePatients;
