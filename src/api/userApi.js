
import api from "./api";

export const userApi = {
    // GET USER PROFILE
    getProfile: async (token) => {
        const response = await api.get("v1/profile.php", {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
                "Cache-Control": "no-cache",
            },
        });

        return response.data;
    },

    // GET PAYMENT DETAILS
    fetchPaymentdetails: async (token) => {
        try {
            const response = await api.get("v1/payment-methods.php", {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                    "Cache-Control": "no-cache",
                },
            });

            return response.data;
        } catch (error) {
            // No payment method saved
            if (error.response?.status === 404) {
                return null;
            }

            throw error;
        }
    },

    // SAVE PAYMENT DETAILS
    PaymentMethodSave: async (token, data) => {
        const response = await api.post(
            "v1/payment-methods-save.php",
            data,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
            }
        );

        return response.data;
    },

    // UPDATE PAYMENT DETAILS
    PaymentMethodEdit: async (token, data) => {
        const response = await api.put(
            "v1/payment-methods-edit.php",
            data,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
            }
        );

        return response.data;
    },

    // UPDATE USER PROFILE
    updateProfile: async (token, profileData) => {
        const response = await api.post(
            "v1/profileUpdate.php",
            profileData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
            }
        );

        return response.data;
    },

    changePassword: async (token, profileData) => {
        const response = await api.post(
            "v1/changepassword.php",
            profileData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
            }
        );

        return response.data;
    },

};
