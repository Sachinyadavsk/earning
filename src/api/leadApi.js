import api from './api';

export const leadApi = {
    // Get all leads
    getLeads: async () => {
        try {
            const response = await api.get(
                'v1/leads.php'
            );
            return response.data;
        } catch (error) {
            throw error.response?.data || {
                status: false,
                message: 'Unable to fetch leads'
            };
        }
    },

    // Get lead details
    getLeadDetails: async (id) => {
        try {
            const response = await api.get(
                `v1/leads/${id}`
            );
            return response.data;
        } catch (error) {
            throw error.response?.data || {
                status: false,
                message: 'Unable to fetch lead details'
            };
        }
    },

    // Create lead
    createLead: async (data) => {
        try {
            const response = await api.post(
                'leads/create.php',
                data
            );
            return response.data;
        } catch (error) {
            throw error.response?.data || {
                status: false,
                message: 'Unable to create lead'
            };
        }
    },
};