import api from './api';

const doctorService = {
  getDoctors: async (params) => {
    const response = await api.get('/doctors', { params });
    return response.data;
  },

  getDoctorById: async (id) => {
    const response = await api.get(`/doctors/${id}`);
    return response.data;
  },

  createDoctor: async (data) => {
    const response = await api.post('/doctors', data);
    return response.data;
  },

  updateDoctor: async (id, data) => {
    const response = await api.put(`/doctors/${id}`, data);
    // Update local profile storage if current doctor is updating their own profile
    const currentProfile = localStorage.getItem('profile');
    if (currentProfile) {
      const parsed = JSON.parse(currentProfile);
      if (parsed.id === response.data.doctor.id) {
        localStorage.setItem('profile', JSON.stringify(response.data.doctor));
      }
    }
    return response.data;
  },

  deleteDoctor: async (id) => {
    const response = await api.delete(`/doctors/${id}`);
    return response.data;
  },

  uploadImage: async (id, imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    const response = await api.post(`/doctors/${id}/upload-image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export default doctorService;
