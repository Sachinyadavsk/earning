import api from './api';

export const transactionApi = {
    // Get all transactions
    getTransactions: async () => {
        try {
            const response = await api.get(
                'v1/transactions.php'
            );
            return response.data;
        } catch (error) {
            throw error.response?.data || {
                status: false,
                message: 'Unable to fetch transactions'
            };
        }
    },

    // Get transaction details
    getTransactionDetails: async (id) => {
        try {
            const response = await api.get(
                `v1/transactions/${id}`
            );
            return response.data;

        } catch (error) {
            throw error.response?.data || {
                status: false,
                message: 'Unable to fetch transaction details'
            };
        }
    },
};