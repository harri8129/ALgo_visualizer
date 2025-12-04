/**
 * Authentication API
 */
import apiClient from './client';

export const authAPI = {
    /**
     * Register a new user
     */
    register: async (userData) => {
        const response = await apiClient.post('/api/auth/register', userData);
        return response.data;
    },

    /**
     * Login user
     */
    login: async (credentials) => {
        const response = await apiClient.post('/api/auth/login', credentials);
        if (response.data.access_token) {
            localStorage.setItem('access_token', response.data.access_token);
        }
        return response.data;
    },

    /**
     * Get current user profile
     */
    getCurrentUser: async () => {
        const response = await apiClient.get('/api/auth/me');
        return response.data;
    },

    /**
     * Logout user
     */
    logout: () => {
        localStorage.removeItem('access_token');
    },
};
