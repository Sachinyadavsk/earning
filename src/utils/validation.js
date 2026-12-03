
export const validateLogin = ({ email, password }) => {

    if (!email.trim()) {
        return 'Please enter your email address';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
        return 'Please enter a valid email address';
    }

    if (!password) {
        return 'Please enter your password';
    }

    if (password.length < 6) {
        return 'Password must be at least 6 characters';
    }

    return null;
};

export const validateRegister = ({ email, password, name, confirmPassword }) => {
    if (!name.trim()) {
        return 'Name is required';
    }

    if (!email.trim()) {
        return 'Email is required';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
        return 'Invalid email address';
    }

    // if (!validateMobile(data.phone)) {
    //     return 'Enter a valid mobile number';
    // }

    if (!password) {
        return 'Please enter your password';
    }

    if (password.length < 6) {
        return 'Password must be at least 6 characters';
    }

    if (password !== confirmPassword) {
        return 'Passwords do not match';
    }

    return null;
};