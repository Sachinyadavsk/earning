import api from './axios';

import { API_ENDPOINTS } from '../config/constants';

export const walletApi = {

    // Get wallet balance
    getBalance: async () => {
        const response = await api.get(
            API_ENDPOINTS.WALLET
        );
        return response.data;
    },

    // Get transaction history
    getTransactions: async (page = 1) => {
        const response = await api.get(
            API_ENDPOINTS.TRANSACTIONS,
            {
                params: {
                    page,
                },
            }
        );
        return response.data;
    },

    // Add money
    addMoney: async (amount) => {
        const response = await api.post(
            API_ENDPOINTS.ADD_MONEY,
            {
                amount,
            }
        );
        return response.data;
    },
};