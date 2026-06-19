import api from './api';

const adminService = {
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  getUsers: async (params) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  toggleUserActive: async (id) => {
    const response = await api.put(`/admin/users/${id}/toggle-active`);
    return response.data;
  },

  deleteUser: async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },

  // Hospital operations
  getHospitals: async () => {
    const response = await api.get('/hospitals');
    return response.data;
  },

  createHospital: async (data) => {
    const response = await api.post('/hospitals', data);
    return response.data;
  },

  updateHospital: async (id, data) => {
    const response = await api.put(`/hospitals/${id}`, data);
    return response.data;
  },

  deleteHospital: async (id) => {
    const response = await api.delete(`/hospitals/${id}`);
    return response.data;
  },
};

export default adminService;
