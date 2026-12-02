import api from './api';

export const userApi = {
    getProfile: async (token) => {
        const response = await api.get('v1/profile.php', {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
                'Cache-Control': 'no-cache',
            }
        });

        return response.data;
    },
};