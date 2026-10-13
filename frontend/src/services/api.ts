import axios from 'axios';

// Centralized Axios API instance configured with interceptors and base configuration
export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'https://api.vaultdemo.local/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    // Inject auth token from storage when available
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'A network error occurred.';
    return Promise.reject(new Error(message));
  }
);
