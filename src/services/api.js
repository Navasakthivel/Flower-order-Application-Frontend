import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true, // Required for cookies to be sent/received
});

// Intercept requests to add auth token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Intercept responses to handle token refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If 401 error and not already retrying, try to refresh token
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
                try {
                    const response = await axios.post(
                        `${API_BASE_URL}/auth/refresh`,
                        { refreshToken },
                        { withCredentials: true }
                    );

                    const { token } = response.data;
                    localStorage.setItem('token', token);
                    originalRequest.headers.Authorization = `Bearer ${token}`;

                    return api(originalRequest);
                } catch (refreshError) {
                    // Refresh failed, clear tokens and redirect to login
                    localStorage.removeItem('token');
                    localStorage.removeItem('refreshToken');
                    localStorage.removeItem('user');
                    window.location.href = '/login';
                    return Promise.reject(refreshError);
                }
            }
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const authApi = {
    register: (userData) => api.post('/auth/register', userData),
    login: (credentials) => api.post('/auth/login', credentials),
    logout: () => api.post('/auth/logout'),
    refreshToken: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
    getCurrentUser: () => api.get('/auth/me'),
};

// Order APIs
export const orderApi = {
    createOrder: (orderData) => api.post('/orders', orderData),
    getUserOrders: (userId) => api.get(`/orders/user/${userId}`),
    getAllOrders: () => api.get('/orders'),
    updateOrderStatus: (orderId, status) => api.patch(`/orders/${orderId}/status`, { status }),
    getOrderById: (orderId) => api.get(`/orders/${orderId}`),
};

// Owner Dashboard APIs
export const dashboardApi = {
    getStats: () => api.get('/dashboard/stats'),
    getOrdersByEvent: () => api.get('/dashboard/orders-by-event'),
    getUpcomingDeliveries: () => api.get('/dashboard/upcoming-deliveries'),
};

// Product APIs (MySQL backend)
export const productApi = {
    getAll: () => api.get('/products'),
    getById: (id) => api.get(`/products/${id}`),
    create: (product) => api.post('/products', product),
    update: (id, product) => api.put(`/products/${id}`, product),
    delete: (id) => api.delete(`/products/${id}`),
    toggleEnabled: (id) => api.patch(`/products/${id}/toggle`),
};

// Billing APIs
export const billingApi = {
    downloadBill: (orderId) => api.get(`/billing/${orderId}/pdf`, { responseType: 'blob' }),
};

// Shop APIs (public info)
export const shopApi = {
    getContactDetails: () => api.get('/shop/contact'),
};

export default api;

