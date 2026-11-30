// config/constants.js

export const API_BASE_URL = 'https://reapbucks.com/api/';

export const API_ENDPOINTS = {
    LOGIN: 'v1/login.php',
    REGISTER: 'v1/register.php',
    LOGOUT: 'v1/logout.php',

    PROFILE: 'v1/profile.php',
    UPDATE_PROFILE: 'v1/update-profile.php',

    WALLET: 'v1/balance.php',
    TRANSACTIONS: 'v1/transactions.php',
    ADD_MONEY: 'v1/add-money.php',

    OFFERS: 'v1/offers.php',
    LEADS: 'v1/leads.php',
    EARNINGS: 'v1/earnings.php',
};

export const STORAGE_KEYS = {
    TOKEN: '@auth_token',
    USER: '@auth_user',
};

export const REQUEST_TIMEOUT = 15000; 