export const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email.trim());
};

export const validatePassword = (password) => {
    return password.length >= 8;
};

export const validateMobile = (mobile) => {
    return /^[0-9]{10,15}$/.test(mobile);
};

export const validateLogin = (data) => {
    if (!data.email.trim()) {
        return 'Email is required';
    }

    if (!validateEmail(data.email)) {
        return 'Invalid email address';
    }

    if (!data.password) {
        return 'Password is required';
    }

    return null;
};

export const validateRegister = (data) => {
    if (!data.name.trim()) {
        return 'Name is required';
    }

    if (!data.email.trim()) {
        return 'Email is required';
    }

    if (!validateEmail(data.email)) {
        return 'Invalid email address';
    }

    // if (!validateMobile(data.phone)) {
    //     return 'Enter a valid mobile number';
    // }

    if (!validatePassword(data.password)) {
        return 'Password must contain at least 8 characters';
    }

    if (data.password !== data.confirmPassword) {
        return 'Passwords do not match';
    }

    return null;
};