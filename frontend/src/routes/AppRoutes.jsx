import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import RoleRoute from './RoleRoute';

// Public Pages
import Home from '../pages/Home';
import About from '../pages/About';
import Contact from '../pages/Contact';
import DoctorDirectory from '../pages/DoctorDirectory';
import Login from '../pages/Login';
import Register from '../pages/Register';

// Patient Pages
import PatientDashboard from '../pages/PatientDashboard';
import PatientProfile from '../pages/PatientProfile';
import SearchDoctors from '../pages/SearchDoctors';
import BookAppointment from '../pages/BookAppointment';
import AppointmentHistory from '../pages/AppointmentHistory';

// Doctor Pages
import DoctorDashboard from '../pages/DoctorDashboard';
import DoctorAppointments from '../pages/DoctorAppointments';
import ManageAvailability from '../pages/ManageAvailability';
import PatientRecords from '../pages/PatientRecords';

// Admin Pages
import AdminDashboard from '../pages/AdminDashboard';
import ManageDoctors from '../pages/ManageDoctors';
import ManagePatients from '../pages/ManagePatients';
import ManageAppointments from '../pages/ManageAppointments';
import Analytics from '../pages/Analytics';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/doctors" element={<DoctorDirectory />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Patient Protected Routes */}
      <Route
        path="/patient/dashboard"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['patient']}>
              <PatientDashboard />
            </RoleRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/patient/profile"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['patient']}>
              <PatientProfile />
            </RoleRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/patient/search-doctors"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['patient']}>
              <SearchDoctors />
            </RoleRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/patient/book/:id"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['patient']}>
              <BookAppointment />
            </RoleRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/patient/history"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['patient']}>
              <AppointmentHistory />
            </RoleRoute>
          </PrivateRoute>
        }
      />

      {/* Doctor Protected Routes */}
      <Route
        path="/doctor/dashboard"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['doctor']}>
              <DoctorDashboard />
            </RoleRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/doctor/appointments"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['doctor']}>
              <DoctorAppointments />
            </RoleRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/doctor/availability"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['doctor']}>
              <ManageAvailability />
            </RoleRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/doctor/patients"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['doctor']}>
              <PatientRecords />
            </RoleRoute>
          </PrivateRoute>
        }
      />

      {/* Admin Protected Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </RoleRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/doctors"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['admin']}>
              <ManageDoctors />
            </RoleRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/patients"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['admin']}>
              <ManagePatients />
            </RoleRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/appointments"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['admin']}>
              <ManageAppointments />
            </RoleRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/analytics"
        element={
          <PrivateRoute>
            <RoleRoute allowedRoles={['admin']}>
              <Analytics />
            </RoleRoute>
          </PrivateRoute>
        }
      />

      {/* Fallback Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
