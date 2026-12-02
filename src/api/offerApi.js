import api from './api';

export const offerApi = {
    // Get all offers
    getOffers: async () => {
        try {
            const response = await api.get(
                'v1/offers.php'
            );
            return response.data;
        } catch (error) {
            throw error.response?.data || {
                status: false,
                message: 'Unable to fetch offers'
            };
        }
    },

    // Get offer details
    getOfferDetails: async (id) => {
        try {
            const response = await api.get(
                `v1/offers/${id}`
            );
            return response.data;
        } catch (error) {
            throw error.response?.data || {
                status: false,
                message: 'Unable to fetch offer details'
            };
        }
    },
};