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
  TextField,
  MenuItem,
} from '@mui/material';
import { Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';
import DashboardLayout from '../components/DashboardLayout';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import appointmentService from '../services/appointmentService';
import ConfirmDialog from '../components/ConfirmDialog';
import Toast from '../components/Toast';
import dayjs from 'dayjs';

const ManageAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [deleteId, setDeleteId] = useState(null);
  const [editAppt, setEditAppt] = useState(null);
  const [editData, setEditData] = useState({
    status: 'pending',
    appointment_date: '',
    appointment_time: '',
    notes: '',
  });

  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const [submitLoading, setSubmitLoading] = useState(false);

  const loadAppointmentsList = async () => {
    setLoading(true);
    try {
      const data = await appointmentService.getAppointments({
        page: page + 1,
        per_page: rowsPerPage,
      });
      setAppointments(data.appointments || []);
      setTotalCount(data.total || 0);
    } catch (err) {
      console.error(err);
      setToast({ open: true, message: 'Failed to load appointments.', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointmentsList();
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
      await appointmentService.deleteAppointment(deleteId);
      setToast({ open: true, message: 'Appointment deleted successfully!', severity: 'success' });
      loadAppointmentsList();
    } catch (err) {
      setToast({ open: true, message: 'Failed to delete appointment.', severity: 'error' });
    } finally {
      setDeleteId(null);
    }
  };

  const handleEditClick = (appt) => {
    setEditAppt(appt);
    setEditData({
      status: appt.status,
      appointment_date: appt.appointment_date,
      appointment_time: appt.appointment_time,
      notes: appt.notes || '',
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await appointmentService.updateAppointment(editAppt.id, editData);
      setToast({ open: true, message: 'Appointment updated successfully!', severity: 'success' });
      setEditAppt(null);
      loadAppointmentsList();
    } catch (err) {
      setToast({ open: true, message: 'Failed to update appointment.', severity: 'error' });
    } finally {
      setSubmitLoading(false);
    }
  };

  const columns = [
    { id: 'id', label: 'ID', minWidth: 60 },
    { id: 'patient_name', label: 'Patient', minWidth: 130 },
    { id: 'doctor_name', label: 'Doctor', minWidth: 130, render: (row) => `Dr. ${row.doctor_name}` },
    { id: 'doctor_specialization', label: 'Specialization', minWidth: 130 },
    { id: 'appointment_date', label: 'Date', minWidth: 120, render: (row) => dayjs(row.appointment_date).format('MMM DD, YYYY') },
    { id: 'appointment_time', label: 'Time', minWidth: 100 },
    { id: 'status', label: 'Status', minWidth: 110, render: (row) => <StatusBadge status={row.status} /> },
    {
      id: 'actions',
      label: 'Actions',
      minWidth: 120,
      align: 'right',
      render: (row) => (
        <Box display="flex" justifyContent="flex-end" gap={0.5}>
          <IconButton color="primary" onClick={() => handleEditClick(row)}>
            <EditIcon />
          </IconButton>
          <IconButton color="error" onClick={() => setDeleteId(row.id)}>
            <DeleteIcon />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <Typography variant="h4" fontWeight={700} mb={3} sx={{ fontFamily: 'Outfit, sans-serif' }}>
        Manage Appointments
      </Typography>

      <DataTable
        columns={columns}
        rows={appointments}
        totalCount={totalCount}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        loading={loading}
      />

      {/* Edit Dialog */}
      <Dialog open={!!editAppt} onClose={() => setEditAppt(null)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight={600}>Modify Appointment</DialogTitle>
        <form onSubmit={handleEditSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              select
              label="Status"
              value={editData.status}
              onChange={(e) => setEditData({ ...editData, status: e.target.value })}
              fullWidth
              required
            >
              {['pending', 'approved', 'rejected', 'completed', 'cancelled'].map((st) => (
                <MenuItem key={st} value={st} sx={{ textTransform: 'capitalize' }}>
                  {st}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Appointment Date"
              type="date"
              value={editData.appointment_date}
              onChange={(e) => setEditData({ ...editData, appointment_date: e.target.value })}
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="Appointment Time"
              type="time"
              value={editData.appointment_time}
              onChange={(e) => setEditData({ ...editData, appointment_time: e.target.value })}
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="Administrative Notes"
              value={editData.notes}
              onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
              fullWidth
              multiline
              rows={2}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setEditAppt(null)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={submitLoading}>
              {submitLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Dialog */}
      <ConfirmDialog
        open={!!deleteId}
        title="Delete Appointment"
        content="Are you sure you want to delete this appointment from the system database? All historical metrics for this ID will be removed."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
        confirmText="Delete Appointment"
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

export default ManageAppointments;
