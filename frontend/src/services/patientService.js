import api from './api';

const patientService = {
  getPatients: async (params) => {
    const response = await api.get('/patients', { params });
    return response.data;
  },

  getPatientById: async (id) => {
    const response = await api.get(`/patients/${id}`);
    return response.data;
  },

  updatePatient: async (id, data) => {
    const response = await api.put(`/patients/${id}`, data);
    // Update local profile storage if current patient is updating their own profile
    const currentProfile = localStorage.getItem('profile');
    if (currentProfile) {
      const parsed = JSON.parse(currentProfile);
      if (parsed.id === response.data.patient.id) {
        localStorage.setItem('profile', JSON.stringify(response.data.patient));
      }
    }
    return response.data;
  },
};

export default patientService;
