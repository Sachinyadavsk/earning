import api from './axios';

import { API_ENDPOINTS } from '../config/constants';

export const userApi = {

  // Get user profile
  getProfile: async () => {
    const response = await api.get(
      API_ENDPOINTS.PROFILE
    );

    return response.data;
  },

  // Update user profile
  updateProfile: async (data) => {
    const response = await api.post(
      API_ENDPOINTS.UPDATE_PROFILE,
      data
    );

    return response.data;
  },

  // Get user Leads
  getLead: async (token) => {
    const response = await api.get(API_ENDPOINTS.LEADS, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    return response.data;
  },

  // Get user Leads
  getEarnings: async (token) => {
    const response = await api.get(API_ENDPOINTS.EARNINGS, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    return response.data;
  },

};