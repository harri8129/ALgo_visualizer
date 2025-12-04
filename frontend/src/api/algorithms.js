/**
 * Algorithms API
 */
import apiClient from './client';

export const algorithmsAPI = {
    /**
     * Get list of algorithms
     */
    getAlgorithms: async (params = {}) => {
        const response = await apiClient.get('/api/algorithms/', { params });
        return response.data;
    },

    /**
     * Get algorithm by ID
     */
    getAlgorithm: async (id) => {
        const response = await apiClient.get(`/api/algorithms/${id}`);
        return response.data;
    },

    /**
     * Create new algorithm
     */
    createAlgorithm: async (algorithmData) => {
        const response = await apiClient.post('/api/algorithms/', algorithmData);
        return response.data;
    },

    /**
     * Update algorithm
     */
    updateAlgorithm: async (id, algorithmData) => {
        const response = await apiClient.put(`/api/algorithms/${id}`, algorithmData);
        return response.data;
    },

    /**
     * Delete algorithm
     */
    deleteAlgorithm: async (id) => {
        await apiClient.delete(`/api/algorithms/${id}`);
    },
};
