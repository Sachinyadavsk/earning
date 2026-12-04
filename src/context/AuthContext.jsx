
import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
} from 'react';

import { authApi } from '../api/authApi';
import { userApi } from '../api/userApi';
import { storage } from '../utils/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);

    const [loading, setLoading] = useState(true);
    const [authLoading, setAuthLoading] = useState(false);
    const [profileLoading, setProfileLoading] = useState(false);

    // Fetch Profile API
    const fetchProfile = useCallback(async () => {

        try {

            setProfileLoading(true);

            const response = await userApi.getProfile();

            // Support different API response structures
            const profile =
                response?.user ||
                response?.data?.user ||
                response?.data ||
                response?.profile;

            if (!profile) {
                throw new Error('User profile not found');
            }

            // Get latest saved user
            const savedUser = await storage.getUser();

            // Merge existing user with API profile
            const updatedUser = {
                ...(savedUser || {}),
                ...profile,
                balance: profile.balance ?? savedUser?.balance ?? 0,
            };

            // Update global state
            setUser(updatedUser);

            // Update storage
            await storage.setUser(updatedUser);

            console.log('UPDATED USER:', updatedUser);
            console.log('UPDATED BALANCE:', updatedUser.balance);

            return updatedUser;

        } catch (error) {

            console.log('Profile API Error:', error.message);

            return null;

        } finally {

            setProfileLoading(false);

        }

    }, []);

    // Check saved session
    const checkAuth = useCallback(async () => {

        try {

            const savedToken = await storage.getToken();
            const savedUser = await storage.getUser();

            if (savedToken && savedUser) {

                setToken(savedToken);
                setUser(savedUser);

                // Fetch latest profile
                await fetchProfile();

            } else {

                await storage.clear();

                setToken(null);
                setUser(null);

            }

        } catch (error) {

            console.log('Check auth error:', error);

            await storage.clear();

            setToken(null);
            setUser(null);

        } finally {

            setLoading(false);

        }

    }, [fetchProfile]);

    useEffect(() => {

        checkAuth();

    }, [checkAuth]);

    // Register
    const register = async (data) => {

        try {

            setAuthLoading(true);

            return await authApi.register(data);

        } finally {

            setAuthLoading(false);

        }

    };

    // Login
    const login = async (data) => {

        try {

            setAuthLoading(true);

            await storage.clear();

            setUser(null);
            setToken(null);

            const result = await authApi.login(data);

            if (
                !result?.status ||
                !result?.token ||
                !result?.user
            ) {
                return result;
            }

            await storage.setToken(result.token);
            await storage.setUser(result.user);

            setToken(result.token);
            setUser(result.user);

            console.log('NEW LOGIN USER:', result.user);

            // Fetch latest profile and balance
            await fetchProfile();

            return result;

        } finally {

            setAuthLoading(false);

        }

    };

    // Logout
    const logout = async () => {

        try {

            setAuthLoading(true);

            await authApi.logout();

        } finally {

            await storage.clear();

            setUser(null);
            setToken(null);

            setAuthLoading(false);

        }

    };

    // Update user
    const updateUser = async (updatedUser) => {

        const newUser = {
            ...(user || {}),
            ...updatedUser,
        };

        setUser(newUser);

        await storage.setUser(newUser);

    };

    const value = {

        user,
        token,

        loading,
        authLoading,
        profileLoading,

        isAuthenticated: !!token,

        register,
        login,
        logout,

        updateUser,
        checkAuth,
        fetchProfile,

    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );

};

export const useAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth must be used inside AuthProvider'
        );
    }

    return context;

};
