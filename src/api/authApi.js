import api from './axios';

import { API_ENDPOINTS } from '../config/constants';

export const authApi = {

    // Login
    login: async (formData) => {
        const response = await api.post(
            API_ENDPOINTS.LOGIN,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );
        return response.data;
    },

    // Register
    register: async (data) => {
        const response = await api.post(
            API_ENDPOINTS.REGISTER,
            {
                name: data.name,
                email: data.email,
                password: data.password,
            }
        );
        return response.data;
    },

    // Logout
    logout: async (token) => {
        const response = await api.post(
            API_ENDPOINTS.LOGOUT,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        return response.data;
    },
};