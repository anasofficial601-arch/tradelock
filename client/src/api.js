import axios from 'axios';
import { auth } from './firebase';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    timeout: 60000, // 60s timeout for Render cold starts
});

api.interceptors.request.use(async (config) => {
    const user = auth.currentUser;
    if (user) {
        const token = await user.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

const MAX_RETRIES = 3;

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const config = error.config;

        // Skip retry if not set or max retries reached or request was cancelled
        if (!config || config.__isRetryRequest || config.retryCount >= MAX_RETRIES || axios.isCancel(error)) {
            return Promise.reject(error);
        }

        // Only retry on network errors or idempotent requests (GET)
        // ECONNABORTED = Timeout
        if (error.code === 'ECONNABORTED' || error.message.includes('Network Error') || (error.response && error.response.status >= 500)) {
            config.retryCount = config.retryCount || 0;
            config.retryCount += 1;

            // Exponential backoff: 1s, 2s, 4s
            const delay = Math.pow(2, config.retryCount) * 1000;
            console.log(`Retrying request... Attempt ${config.retryCount} in ${delay}ms`);

            await new Promise(resolve => setTimeout(resolve, delay));
            return api(config);
        }

        return Promise.reject(error);
    }
);

export default api;
