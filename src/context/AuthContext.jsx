import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Initialize auth state from localStorage
        const initializeAuth = async () => {
            const token = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');
            const refreshToken = localStorage.getItem('refreshToken');

            if (token && storedUser && storedUser !== 'undefined' && storedUser !== 'null') {
                try {
                    const userData = JSON.parse(storedUser);
                    setUser(userData);

                    // For customers, verify session is still valid via API (validates cookie)
                    if (userData.role === 'CUSTOMER') {
                        verifySession();
                    }
                } catch (e) {
                    console.error('Invalid user data in localStorage:', e);
                    clearAllTokens();
                }
            } else if (refreshToken) {
                // No local token but have refresh token - try to refresh
                await tryRefreshSession(refreshToken);
            } else if (storedUser && storedUser !== 'undefined' && storedUser !== 'null') {
                // Have user data but no token - try to verify session via cookie
                await verifySessionFromCookie();
            } else if (storedUser === 'undefined' || storedUser === 'null') {
                clearAllTokens();
            }
            setLoading(false);
        };

        initializeAuth();
    }, []);

    // Verify session is still valid (silent check)
    const verifySession = async () => {
        try {
            const response = await authApi.getCurrentUser();
            // Update user data if needed
            localStorage.setItem('user', JSON.stringify(response.data));
        } catch (error) {
            // Session invalid - try refresh token
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
                await tryRefreshSession(refreshToken);
            } else {
                clearAllTokens();
                setUser(null);
            }
        }
    };

    // Try to verify session using HTTP-only cookie (no localStorage token)
    const verifySessionFromCookie = async () => {
        try {
            const response = await authApi.getCurrentUser();
            const userData = response.data;
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
        } catch (error) {
            // Cookie session invalid, try refresh token
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
                await tryRefreshSession(refreshToken);
            } else {
                clearAllTokens();
            }
        }
    };

    // Try to refresh session using stored refresh token
    const tryRefreshSession = async (refreshTokenValue) => {
        try {
            const response = await authApi.refreshToken(refreshTokenValue);
            const { token } = response.data;
            localStorage.setItem('token', token);

            // Fetch current user data
            const userResponse = await authApi.getCurrentUser();
            const userData = userResponse.data;
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
        } catch (error) {
            console.error('Failed to refresh session:', error);
            clearAllTokens();
        }
    };

    // Clear all auth tokens
    const clearAllTokens = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('refreshToken');
    };

    // Helper function to clear cart data
    const clearCartData = () => {
        localStorage.removeItem('cart');
        localStorage.removeItem('eventAllocations');
        localStorage.removeItem('deliveryDates');
    };

    const login = async (email, password) => {
        const response = await authApi.login({ email, password });
        const { token, user: userData, refreshToken, refreshTokenExpiry } = response.data;

        // Check if a different user is logging in - clear the old cart
        const previousUser = localStorage.getItem('user');
        if (previousUser && previousUser !== 'undefined' && previousUser !== 'null') {
            try {
                const prevUserData = JSON.parse(previousUser);
                if (prevUserData.id !== userData.id) {
                    clearCartData(); // Different user, clear cart
                }
            } catch {
                clearCartData(); // Invalid data, clear cart
            }
        }

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));

        // Store refresh token for customers (for session persistence)
        if (refreshToken) {
            localStorage.setItem('refreshToken', refreshToken);
            if (refreshTokenExpiry) {
                localStorage.setItem('refreshTokenExpiry', refreshTokenExpiry);
            }
        }

        setUser(userData);
        return userData;
    };

    const register = async (userData) => {
        const response = await authApi.register(userData);
        return response.data;
    };

    const logout = async () => {
        try {
            // Call backend logout to revoke refresh token
            await authApi.logout();
        } catch (error) {
            console.error('Logout API error:', error);
        } finally {
            // Always clear local data
            clearAllTokens();
            clearCartData();
            setUser(null);
        }
    };

    const isOwner = () => {
        return user?.role === 'OWNER';
    };

    const isCustomer = () => {
        return user?.role === 'CUSTOMER';
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        isOwner,
        isCustomer,
        isAuthenticated: !!user,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;

