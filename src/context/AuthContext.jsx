
import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
} from 'react';

import { authApi } from '../api/authApi';
import { storage } from '../utils/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);

    const [loading, setLoading] = useState(true);
    const [authLoading, setAuthLoading] = useState(false);

    // Check saved session
    const checkAuth = useCallback(async () => {

        try {

            const savedToken = await storage.getToken();
            const savedUser = await storage.getUser();

            if (savedToken && savedUser) {

                setToken(savedToken);
                setUser(savedUser);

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

    }, []);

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

            // Remove previous account data
            await storage.clear();

            setUser(null);
            setToken(null);

            // Login API
            const result = await authApi.login(data);

            if (!result?.status || !result?.token || !result?.user) {
                return result;
            }

            // Save new account details
            await storage.setToken(result.token);
            await storage.setUser(result.user);

            // Update React state immediately
            setUser({ ...result.user });
            setToken(result.token);

            console.log('NEW LOGIN USER:', result.user);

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

            // Always reset React Native authentication state
            await storage.clear();

            setUser(null);
            setToken(null);

            setAuthLoading(false);

        }
    };

    // Update user
    const updateUser = async (updatedUser) => {

        await storage.setUser(updatedUser);

        setUser(updatedUser);
    };

    const value = {

        user,
        token,

        loading,
        authLoading,

        isAuthenticated: !!token,

        register,
        login,
        logout,

        updateUser,
        checkAuth,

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
