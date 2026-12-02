
import api from './api';
import { storage } from '../utils/storage';

export const authApi = {

    // Login
    login: async (data) => {

        const response = await api.post(
            'v1/login.php',
            data
        );

        const result = response.data;

        if (result.status && result.token && result.user) {

            // Save new user session
            await storage.setToken(result.token);
            await storage.setUser(result.user);

        }

        return result;
    },

    // Register
    register: async (data) => {

        const response = await api.post(
            'v1/register.php',
            data
        );

        return response.data;
    },

    // Logout
    logout: async () => {

        try {

            const response = await api.post(
                'v1/logout.php'
            );

            return response.data;

        } finally {

            // Always clear old account details
            await storage.clear();

        }
    },
};
