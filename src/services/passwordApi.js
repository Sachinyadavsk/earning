
const API_BASE_URL = 'https://reapbucks.com/api/v1';

const request = async (endpoint, data) => {
    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                "Cache-Control": "no-cache",
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Something went wrong');
        }

        return result;

    } catch (error) {
        throw new Error(error.message || 'Network error. Please try again.');
    }
};

export const forgotPasswordApi = async (email) => {
    return request('forgot-password.php', {
        email,
    });
};

export const verifyOtpApi = async (email, otp) => {
    return request('verify-otp.php', {
        email,
        otp,
    });
};

export const resetPasswordApi = async (email, otp, password) => {
    return request('reset-password.php', {
        email,
        otp,
        password,
    });
};
