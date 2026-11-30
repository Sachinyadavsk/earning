import api from './axios';
import { API_ENDPOINTS } from '../config/constants';

export const offerApi = {

    // Get offers
    getOffer: async () => {
        const response = await api.get(API_ENDPOINTS.OFFERS);

        return response.data;
    },

};