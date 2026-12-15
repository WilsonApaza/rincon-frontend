import axios from 'axios';
export const SESSION_KEY = 'rincon-api-session';
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
    timeout: 20000,
    withCredentials: false
});
api.interceptors.request.use(config => {
    try {
        const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
        if (session?.accessToken) config.headers.Authorization = `Bearer ${session.accessToken}`;
    } catch { sessionStorage.removeItem(SESSION_KEY); }
    return config;
});
