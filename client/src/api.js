import axios from 'axios';
import { auth } from './firebase';
import { onAuthStateChanged } from "firebase/auth";

const isProduction = window.location.hostname !== 'localhost';
const API_URL = isProduction
    ? 'https://tradelock-czb3.onrender.com/api' // Verified Render URL
    : 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    timeout: 60000, // 60s timeout for Render cold starts
});

// Smart Interceptor: Wait for Auth Init before request if cached user exists
api.interceptors.request.use(async (config) => {
    // 1. Wait logic: If SDK not ready but we have cache, wait for init
    if (!auth.currentUser && localStorage.getItem('tradelock_user')) {
        console.log("⏳ Interceptor: Waiting for Firebase Auth...");
        await new Promise(resolve => {
            const unsubscribe = onAuthStateChanged(auth, (user) => {
                unsubscribe();
                resolve(user);
            });
        });
        console.log("✅ Interceptor: Auth Ready");
    }

    // 2. Get Token
    const user = auth.currentUser;
    if (user) {
        const token = await user.getIdToken(true); // Force refresh token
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
