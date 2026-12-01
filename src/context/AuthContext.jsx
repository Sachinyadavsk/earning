import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    useRef,
} from 'react';

import { authApi } from '../api/authApi';
import { userApi } from '../api/userApi';
import { storage } from '../utils/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const isLoggingOut = useRef(false);

    // Clear local authentication
    const clearAuthSession = useCallback(async () => {
        await storage.clear();

        setUser(null);
        setToken(null);
    }, []);

    // Restore login session
    const checkAuth = useCallback(async () => {
        if (isLoggingOut.current) return;

        try {
            const savedToken = await storage.getToken();
            if (isLoggingOut.current) return;
            if (!savedToken) {
                setUser(null);
                setToken(null);
                return;
            }

            setToken(savedToken);
            const response = await userApi.getProfile();
            if (isLoggingOut.current) return;
            if (response?.status === true && response?.user) {
                setUser(response.user);
                await storage.setUser(response.user);
            } else {
                await clearAuthSession();
            }
        } catch (error) {
            console.log('Auth Check Error:', error.message);
            if (!isLoggingOut.current) {
                await clearAuthSession();
            }
        } finally {
            setLoading(false);
        }
    }, [clearAuthSession]);

    // Login
    const login = async (formData) => {
        try {
            const response = await authApi.login(formData);
            if (response?.status !== true) {
                return {
                    success: false,
                    message: response?.message || 'Login failed',
                };
            }

            if (!response.token || !response.user) {
                return {
                    success: false,
                    message: 'Invalid server response',
                };
            }

            await storage.setToken(response.token);
            await storage.setUser(response.user);
            setToken(response.token);
            setUser(response.user);
            return {
                success: true,
                message: response.message,
            };

        } catch (error) {
            return {
                success: false,
                message:
                    error.response?.data?.message ||
                    error.message ||
                    'Server connection failed',
            };
        }
    };

    // Register
    const register = async (formData) => {
        try {
            const response = await authApi.register(formData);
            if (response?.status !== true) {
                throw new Error(
                    response?.message || 'Registration failed'
                );
            }

            if (response.token && response.user) {
                await storage.setToken(response.token);
                await storage.setUser(response.user);
                setToken(response.token);
                setUser(response.user);
            }
            return {
                success: true,
                message: response.message,
            };

        } catch (error) {
            return {
                success: false,
                message:
                    error.response?.data?.message ||
                    error.message ||
                    'Registration failed',
            };
        }
    };

    // Logout
    const logout = async () => {
        if (isLoggingOut.current) return;

        isLoggingOut.current = true;

        const oldToken = token;

        try {
            // Clear local session first
            await storage.clear();

            setToken(null);
            setUser(null);

            // Call logout API only if it exists
            if (oldToken && typeof authApi.logout === 'function') {
                await authApi.logout(oldToken);
            }

        } catch (error) {
            console.log('Logout Error:', error?.message || error);
        } finally {
            setToken(null);
            setUser(null);
        }
    };

    // Refresh profile
    const refreshProfile = async () => {
        try {
            const response = await userApi.getProfile();
            if (response?.status !== true || !response?.user) {
                throw new Error('Unable to fetch profile');
            }

            setUser(response.user);
            await storage.setUser(response.user);
            return response.user;

        } catch (error) {
            if (error.response?.status === 401) {
                await clearAuthSession();
            }

            throw error;
        }
    };

    // Check session on app start
    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,

                isAuthenticated: !!token && !!user,

                login,
                register,
                logout,
                refreshProfile,
                clearAuthSession,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error(
            'useAuth must be used inside AuthProvider'
        );
    }
    return context;
};